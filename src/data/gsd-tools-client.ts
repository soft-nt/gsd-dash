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
import type {
  GsdToolsRoadmap,
  GsdStateSnapshot,
  GsdPhasePlanIndex,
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
 * Get plan index for a specific phase with wave groupings
 *
 * NOTE: gsd-tools.js does not have a phase-plan-index command yet.
 * This function returns empty index until the command is implemented.
 * TODO: Implement phase scanning or wait for gsd-tools.js phase-plan-index command
 *
 * Executes: node gsd-tools.js phase-plan-index <phase> (NOT YET IMPLEMENTED)
 *
 * @param projectDir - Directory containing .planning/ folder
 * @param phaseNumber - Phase number (e.g., 1, 2, 3)
 * @returns Plans grouped by wave with completion status
 */
export function getPhasePlanIndex(projectDir: string, phaseNumber: number): GsdPhasePlanIndex {
  // TEMPORARY: phase-plan-index command doesn't exist yet.
  // Return empty plan index until command is added or we implement scanning here.
  const phaseStr = phaseNumber.toString().padStart(2, '0');
  return {
    phase: phaseStr,
    plans: [],
    waves: {},
    incomplete: [],
    has_checkpoints: false,
  };
}
