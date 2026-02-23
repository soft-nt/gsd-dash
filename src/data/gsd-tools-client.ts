/**
 * Shell integration layer for gsd-tools.js commands.
 *
 * This module provides typed functions that execute gsd-tools.js commands
 * via Node.js child_process and return structured JSON data.
 *
 * Error handling: All functions gracefully return default/empty objects
 * on failure instead of throwing, ensuring dashboard stays operational
 * even when .planning directory is missing or malformed.
 */

import { execSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import type {
  GsdToolsRoadmap,
  GsdStateSnapshot,
  GsdPhasePlanIndex,
  GsdPlan,
} from './gsd-tools-types.js';

/**
 * Absolute path to gsd-tools.js installed in GSD framework directory
 */
const GSD_TOOLS_PATH = join(homedir(), '.claude/get-shit-done/bin/gsd-tools.js');

/**
 * Common execSync options for all gsd-tools.js calls
 */
const EXEC_OPTIONS = {
  encoding: 'utf-8' as const,
  stdio: ['pipe', 'pipe', 'pipe'] as ['pipe', 'pipe', 'pipe'],
  maxBuffer: 10 * 1024 * 1024, // 10MB buffer for large projects
};

/**
 * Helper function to run gsd-tools.js commands with consistent error handling
 *
 * @param projectDir - Directory containing .planning/ folder
 * @param args - Command arguments to pass to gsd-tools.js
 * @returns JSON string output from gsd-tools.js
 * @throws Error if command fails or returns non-JSON output
 */
function runGsdTools(projectDir: string, args: string): string {
  const command = `node "${GSD_TOOLS_PATH}" ${args}`;
  return execSync(command, {
    ...EXEC_OPTIONS,
    cwd: projectDir,
  });
}

/**
 * Analyze roadmap structure and return phase/plan metrics
 *
 * Executes: node gsd-tools.js roadmap analyze
 *
 * @param projectDir - Directory containing .planning/ folder
 * @returns Complete roadmap analysis with phases, milestones, progress
 */
export function analyzeRoadmap(projectDir: string): GsdToolsRoadmap {
  const emptyRoadmap: GsdToolsRoadmap = {
    milestones: [],
    phases: [],
    phase_count: 0,
    completed_phases: 0,
    total_plans: 0,
    total_summaries: 0,
    progress_percent: 0,
    current_phase: null,
    next_phase: null,
  };

  try {
    const output = runGsdTools(projectDir, 'roadmap analyze');
    const parsed = JSON.parse(output);

    // gsd-tools.js returns {error: "..."} on failure, normalize to empty roadmap
    if (parsed.error) {
      return emptyRoadmap;
    }

    // Fill in missing fields with defaults (gsd-tools.js may omit some fields)
    return {
      milestones: parsed.milestones || [],
      phases: parsed.phases || [],
      phase_count: parsed.phase_count || 0,
      completed_phases: parsed.completed_phases || 0,
      total_plans: parsed.total_plans || 0,
      total_summaries: parsed.total_summaries || 0,
      progress_percent: parsed.progress_percent || 0,
      current_phase: parsed.current_phase || null,
      next_phase: parsed.next_phase || null,
    };
  } catch (error) {
    // Return empty roadmap on any error (missing .planning/, parse failure, etc.)
    return emptyRoadmap;
  }
}

/**
 * Get current project state snapshot
 *
 * NOTE: gsd-tools.js does not have a state-snapshot command yet.
 * This function returns empty state until the command is implemented.
 * TODO: Implement state parsing or wait for gsd-tools.js state-snapshot command
 *
 * Executes: node gsd-tools.js state (returns raw STATE.md, not parsed)
 *
 * @param projectDir - Directory containing .planning/ folder
 * @returns Current phase, plan, status, decisions, blockers
 */
export function getStateSnapshot(projectDir: string): GsdStateSnapshot {
  const emptyState: GsdStateSnapshot = {
    current_phase: null,
    current_phase_name: null,
    total_phases: null,
    current_plan: null,
    total_plans_in_phase: null,
    status: null,
    progress_percent: null,
    last_activity: null,
    last_activity_desc: null,
    decisions: [],
    blockers: [],
    paused_at: null,
    session: {
      last_date: null,
      stopped_at: null,
      resume_file: null,
    },
  };

  // TEMPORARY: gsd-tools.js state command exists but returns raw markdown,
  // not parsed data. Return empty state until state-snapshot command is added
  // or we implement parsing here.
  return emptyState;
}

/**
 * Scans a phase directory and extracts plan information from PLAN.md files
 *
 * @param phaseDir - Path to phase directory
 * @param phaseNumber - Phase number string (e.g., '02')
 * @returns Array of GsdPlan objects
 */
function scanPhasePlans(phaseDir: string, phaseNumber: string): GsdPlan[] {
  const plans: GsdPlan[] = [];

  try {
    if (!existsSync(phaseDir)) {
      return plans;
    }

    const files = readdirSync(phaseDir);
    const planFiles = files.filter(f => f.match(/^\d{2}-\d{2}-PLAN\.md$/));

    for (const planFile of planFiles) {
      // Extract plan ID from filename (e.g., '02-01' from '02-01-PLAN.md')
      const planId = planFile.replace('-PLAN.md', '');
      const [, planNum] = planId.split('-');

      // Read PLAN.md to extract wave and objective
      const planPath = join(phaseDir, planFile);
      const content = readFileSync(planPath, 'utf-8');

      // Extract wave number from frontmatter
      let wave = 1;
      const waveMatch = content.match(/^wave:\s*(\d+)/m);
      if (waveMatch) {
        wave = parseInt(waveMatch[1], 10);
      }

      // Extract objective from <objective> section
      let objective: string | null = null;
      const objectiveMatch = content.match(/<objective>\s*([\s\S]*?)\s*<\/objective>/);
      if (objectiveMatch) {
        objective = objectiveMatch[1].trim();
      }

      // Extract autonomous flag from frontmatter
      let autonomous = false;
      const autonomousMatch = content.match(/^autonomous:\s*(true|false)/m);
      if (autonomousMatch) {
        autonomous = autonomousMatch[1] === 'true';
      }

      // Extract files_modified from frontmatter
      const filesModified: string[] = [];
      const filesMatch = content.match(/^files:\s*\[([\s\S]*?)\]/m);
      if (filesMatch) {
        const filesList = filesMatch[1]
          .split(',')
          .map(f => f.trim().replace(/["']/g, ''))
          .filter(f => f.length > 0);
        filesModified.push(...filesList);
      }

      // Extract task count from tasks section
      let taskCount = 0;
      const tasksMatch = content.match(/^## Tasks\s*([\s\S]*?)(?=^##|\n$)/m);
      if (tasksMatch) {
        const taskLines = tasksMatch[1].match(/^- \[/gm);
        if (taskLines) {
          taskCount = taskLines.length;
        }
      }

      // Check if summary exists
      const summaryFile = planFile.replace('-PLAN.md', '-SUMMARY.md');
      const hasSummary = files.includes(summaryFile);

      plans.push({
        id: planId,
        wave,
        autonomous,
        objective,
        files_modified: filesModified,
        task_count: taskCount,
        has_summary: hasSummary,
      });
    }

    // Sort plans by ID
    plans.sort((a, b) => a.id.localeCompare(b.id));

    return plans;
  } catch (error) {
    return plans;
  }
}

/**
 * Get plan index for a specific phase with wave groupings
 *
 * NOTE: gsd-tools.js does not have a phase-plan-index command yet.
 * This implementation scans the phase directory directly to build the index.
 *
 * @param projectDir - Directory containing .planning/ folder
 * @param phaseNumber - Phase number (e.g., 1, 2, 3)
 * @returns Plans grouped by wave with completion status
 */
export function getPhasePlanIndex(projectDir: string, phaseNumber: number): GsdPhasePlanIndex {
  const phaseStr = phaseNumber.toString().padStart(2, '0');

  try {
    let phasePath: string | null = null;

    // First, try to find phase in active .planning/phases/
    const phasesDir = join(projectDir, '.planning/phases');
    if (existsSync(phasesDir)) {
      const entries = readdirSync(phasesDir, { withFileTypes: true });
      const phaseDir = entries.find(
        e => e.isDirectory() && e.name.startsWith(`${phaseStr}-`)
      );
      if (phaseDir) {
        phasePath = join(phasesDir, phaseDir.name);
      }
    }

    // If not found in active phases, search archived phases in .planning/milestones/v*-phases/
    if (!phasePath) {
      const milestonesDir = join(projectDir, '.planning/milestones');
      if (existsSync(milestonesDir)) {
        const entries = readdirSync(milestonesDir, { withFileTypes: true });
        const archivePattern = /^v[\d.]+-phases$/;
        const archiveDirs = entries.filter(
          e => e.isDirectory() && archivePattern.test(e.name)
        );

        // Search each archive directory for the phase
        for (const archiveDir of archiveDirs) {
          const archivePath = join(milestonesDir, archiveDir.name);
          const archiveEntries = readdirSync(archivePath, { withFileTypes: true });
          const phaseDir = archiveEntries.find(
            e => e.isDirectory() && e.name.startsWith(`${phaseStr}-`)
          );
          if (phaseDir) {
            phasePath = join(archivePath, phaseDir.name);
            break;
          }
        }
      }
    }

    // If phase not found anywhere, return empty index
    if (!phasePath) {
      return {
        phase: phaseStr,
        plans: [],
        waves: {},
        incomplete: [],
        has_checkpoints: false,
      };
    }

    // Scan phase directory for plans
    const plans = scanPhasePlans(phasePath, phaseStr);

    // Build waves map
    const waves: Record<string, string[]> = {};
    const incomplete: string[] = [];

    for (const plan of plans) {
      const waveKey = plan.wave.toString();
      if (!waves[waveKey]) {
        waves[waveKey] = [];
      }
      waves[waveKey].push(plan.id);

      if (!plan.has_summary) {
        incomplete.push(plan.id);
      }
    }

    return {
      phase: phaseStr,
      plans,
      waves,
      incomplete,
      has_checkpoints: false, // Would need to scan for checkpoint files
    };
  } catch (error) {
    // Return empty index on error
    return {
      phase: phaseStr,
      plans: [],
      waves: {},
      incomplete: [],
      has_checkpoints: false,
    };
  }
}
