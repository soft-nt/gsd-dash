/**
 * Data adapter that transforms gsd-tools.js output into DashboardData.
 *
 * This module bridges between gsd-tools.js JSON output and the existing
 * DashboardData interface used by renderers. It handles gsd-tools.js
 * limitations by supplementing with direct file reads where needed.
 */

import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  analyzeRoadmap,
  getPhasePlanIndex,
} from './gsd-tools-client.js';
import type {
  GsdToolsRoadmap,
  GsdPhase,
  GsdPhasePlanIndex,
  GsdPlan,
} from './gsd-tools-types.js';
import type {
  DashboardData,
  WaveGroup,
  WavePlan,
  PhaseInfo,
  PlanEntry,
  ProjectState,
  RequirementsSummary,
  RequirementCategory,
  RequirementItem,
  RoadmapData,
  PhaseScanResult,
} from '../dashboard/types.js';

/**
 * Determines milestone name from phase number.
 * Maps phases to their milestone versions based on roadmap structure.
 *
 * @param phaseNumber - Phase number
 * @returns Milestone name (e.g., "v1.0 MVP")
 */
function getMilestoneForPhase(phaseNumber: number): string {
  if (phaseNumber >= 1 && phaseNumber <= 4) {
    return 'v1.0 MVP';
  } else if (phaseNumber === 5) {
    return 'v1.1 Enhanced Detail Views';
  } else if (phaseNumber === 6) {
    return 'v1.2 Architecture Refactoring';
  }
  return 'Unknown';
}

/**
 * Adapts gsd-tools.js roadmap phases to PhaseInfo format.
 *
 * Transforms GsdPhase objects into the PhaseInfo structure expected by
 * the dashboard. Strips trailing status text from phase names (e.g.,
 * "— completed 2026-02-22").
 *
 * @param gsdRoadmap - Roadmap analysis from gsd-tools.js
 * @returns Array of PhaseInfo objects
 */
export function adaptRoadmapPhases(gsdRoadmap: GsdToolsRoadmap): PhaseInfo[] {
  return gsdRoadmap.phases.map((gsdPhase: GsdPhase): PhaseInfo => {
    // Strip trailing status text from name (e.g., "— completed 2026-02-22")
    const cleanName = gsdPhase.name.replace(/\s*—.*$/, '').trim();
    const phaseNumber = parseInt(gsdPhase.number, 10);

    return {
      number: phaseNumber,
      name: cleanName,
      goal: gsdPhase.goal || '',
      completed: gsdPhase.disk_status === 'complete',
      dependsOn: gsdPhase.depends_on || '',
      requirements: [], // Not provided by gsd-tools.js
      plansTotal: gsdPhase.plan_count,
      plansComplete: gsdPhase.summary_count,
      plans: [], // Loaded separately via phase-plan-index
      milestone: getMilestoneForPhase(phaseNumber),
    };
  });
}

/**
 * Parses STATE.md content into ProjectState.
 *
 * Uses regex patterns copied from state-parser.ts since gsd-tools.js
 * state-snapshot returns null fields for this STATE.md format.
 *
 * @param content - Raw content of STATE.md
 * @returns ProjectState object with extracted data
 */
export function parseStateContent(content: string): ProjectState {
  // Regex patterns for parsing STATE.md content
  const PHASE_PATTERN = /Phase:\s*(\d+)\s*of\s*(\d+)\s*\(([^)]+)\)/;
  const MILESTONE_COMPLETION_PATTERN = /Phase:\s*All phases complete\s*\((\d+)(?:-(\d+))?\)/;
  const PLAN_PATTERN = /Plan:\s*(\d+)\s*of\s*(\d+)\s*(complete)?/;
  const STATUS_PATTERN = /Status:\s*(.+)/;
  const PROGRESS_PATTERN = /(\d+)%/;
  const LAST_ACTIVITY_PATTERN = /Last activity:\s*(.+)/;

  const lines = content.split('\n');

  let currentPhase = 0;
  let totalPhases = 0;
  let phaseName = 'Unknown';
  let currentPlan = 0;
  let totalPlans = 0;
  let plansComplete = 0;
  let status = 'Unknown';
  let progressPercent = 0;
  let lastActivity = 'Unknown';

  for (const line of lines) {
    // Parse phase information - try standard format first
    const phaseMatch = line.match(PHASE_PATTERN);
    if (phaseMatch) {
      currentPhase = parseInt(phaseMatch[1], 10);
      totalPhases = parseInt(phaseMatch[2], 10);
      phaseName = phaseMatch[3].trim();
      continue;
    }

    // Try milestone completion format: "Phase: All phases complete (1-6)" or "Phase: All phases complete (6)"
    const milestoneMatch = line.match(MILESTONE_COMPLETION_PATTERN);
    if (milestoneMatch) {
      const startPhase = parseInt(milestoneMatch[1], 10);
      const endPhase = milestoneMatch[2] ? parseInt(milestoneMatch[2], 10) : startPhase;

      // Set currentPhase to the last phase in the range
      currentPhase = endPhase;
      totalPhases = endPhase;
      phaseName = 'All phases complete';
      continue;
    }

    // Parse plan information
    const planMatch = line.match(PLAN_PATTERN);
    if (planMatch) {
      const planNum = parseInt(planMatch[1], 10);
      const planTotal = parseInt(planMatch[2], 10);
      const isComplete = planMatch[3] === 'complete';

      if (isComplete) {
        // "Plan: X of Y complete" means X plans completed out of Y total
        plansComplete = planNum;
        totalPlans = planTotal;
      } else {
        // "Plan: X of Y" means currently on plan X out of Y total
        currentPlan = planNum;
        totalPlans = planTotal;
      }
      continue;
    }

    // Parse status
    const statusMatch = line.match(STATUS_PATTERN);
    if (statusMatch) {
      status = statusMatch[1].trim();
      continue;
    }

    // Parse progress percentage
    if (line.includes('Progress:')) {
      const progressMatch = line.match(PROGRESS_PATTERN);
      if (progressMatch) {
        progressPercent = parseInt(progressMatch[1], 10);
      }
      continue;
    }

    // Parse last activity
    const lastActivityMatch = line.match(LAST_ACTIVITY_PATTERN);
    if (lastActivityMatch) {
      lastActivity = lastActivityMatch[1].trim();
      continue;
    }
  }

  return {
    currentPhase,
    totalPhases,
    phaseName,
    currentPlan,
    totalPlans,
    plansComplete,
    status,
    progressPercent,
    lastActivity,
  };
}

/**
 * Parses REQUIREMENTS.md content into RequirementsSummary.
 *
 * Uses regex patterns copied from requirements-parser.ts since
 * gsd-tools.js has no requirements command.
 *
 * @param content - Raw content of REQUIREMENTS.md
 * @returns RequirementsSummary object with extracted data
 */
export function parseRequirementsContent(content: string): RequirementsSummary {
  // Regex patterns for parsing REQUIREMENTS.md content
  const V1_SECTION_START = /## v1 Requirements/;
  const NEXT_SECTION = /^## /;
  const CATEGORY_HEADING = /^### (.+)/;
  const REQUIREMENT_ITEM = /^- \[([ x])\] \*\*(\w+-\d+)\*\*:\s*(.+)/;

  const lines = content.split('\n');
  const categories: RequirementCategory[] = [];

  // Find the v1 Requirements section
  let inV1Section = false;
  let currentCategory: string | null = null;
  let currentItems: RequirementItem[] = [];

  for (const line of lines) {
    // Check if we've entered the v1 section
    if (V1_SECTION_START.test(line)) {
      inV1Section = true;
      continue;
    }

    // Check if we've left the v1 section (entered another ## section)
    if (inV1Section && NEXT_SECTION.test(line)) {
      // Save any pending category before leaving
      if (currentCategory && currentItems.length > 0) {
        categories.push(createCategory(currentCategory, currentItems));
        currentCategory = null;
        currentItems = [];
      }
      break;
    }

    // Only process lines within the v1 section
    if (!inV1Section) {
      continue;
    }

    // Check for category heading
    const categoryMatch = line.match(CATEGORY_HEADING);
    if (categoryMatch) {
      // Save previous category if exists
      if (currentCategory && currentItems.length > 0) {
        categories.push(createCategory(currentCategory, currentItems));
        currentItems = [];
      }
      currentCategory = categoryMatch[1].trim();
      continue;
    }

    // Check for requirement item
    const itemMatch = line.match(REQUIREMENT_ITEM);
    if (itemMatch && currentCategory) {
      const completed = itemMatch[1] === 'x';
      const id = itemMatch[2];
      const description = itemMatch[3].trim();

      currentItems.push({
        id,
        description,
        completed,
      });
    }
  }

  // Save the last category if exists
  if (currentCategory && currentItems.length > 0) {
    categories.push(createCategory(currentCategory, currentItems));
  }

  // Calculate totals
  const total = categories.reduce((sum, cat) => sum + cat.total, 0);
  const completed = categories.reduce((sum, cat) => sum + cat.completed, 0);
  const pending = total - completed;

  return {
    total,
    completed,
    pending,
    categories,
  };
}

/**
 * Helper function to create a RequirementCategory from name and items.
 */
function createCategory(name: string, items: RequirementItem[]): RequirementCategory {
  const total = items.length;
  const completed = items.filter((item) => item.completed).length;

  return {
    name,
    total,
    completed,
    items,
  };
}

/**
 * Adapts phase-plan-index to WaveGroup format.
 *
 * Transforms GsdPhasePlanIndex into wave-grouped plan structure
 * used by the dashboard.
 *
 * @param planIndex - Plan index from gsd-tools.js
 * @param roadmapPhase - Optional phase info for additional context
 * @returns Array of WaveGroup objects sorted by wave number
 */
export function adaptWaveGroups(
  planIndex: GsdPhasePlanIndex,
  roadmapPhase: PhaseInfo | undefined
): WaveGroup[] {
  if (planIndex.plans.length === 0) {
    return [];
  }

  // Group plans by wave number
  const waveMap = new Map<number, WavePlan[]>();

  for (const gsdPlan of planIndex.plans) {
    const wavePlan: WavePlan = {
      planId: gsdPlan.id,
      filename: `${gsdPlan.id}-PLAN.md`,
      wave: gsdPlan.wave,
      completed: gsdPlan.has_summary,
      summary: gsdPlan.objective || gsdPlan.id,
      // metrics would be loaded from SUMMARY.md if needed
    };

    const existing = waveMap.get(gsdPlan.wave) || [];
    existing.push(wavePlan);
    waveMap.set(gsdPlan.wave, existing);
  }

  // Convert map to WaveGroup array
  const waveGroups: WaveGroup[] = [];
  for (const [wave, plans] of waveMap.entries()) {
    const allComplete = plans.every((p) => p.completed);
    waveGroups.push({
      wave,
      plans,
      allComplete,
    });
  }

  // Sort by wave number
  waveGroups.sort((a, b) => a.wave - b.wave);

  return waveGroups;
}

/**
 * Scans .planning/milestones/ directory to discover archived milestones.
 *
 * Archived milestones have their roadmap files stored in the milestones directory.
 * For example, v1.0 would have a file like "v1.0-ROADMAP.md".
 *
 * @param planningDir - Path to .planning directory
 * @returns Set of archived milestone names (e.g., "v1.0 MVP")
 */
async function scanArchivedMilestones(planningDir: string): Promise<Set<string>> {
  const milestonesDir = join(planningDir, 'milestones');
  const archivedMilestones = new Set<string>();

  // Guard: return empty set if milestones directory doesn't exist
  if (!existsSync(milestonesDir)) {
    return archivedMilestones;
  }

  try {
    // Read all files in milestones directory
    const files = await readdir(milestonesDir);

    // Look for files matching pattern: v*.*.md (e.g., "v1.0-ROADMAP.md")
    const versionPattern = /^v(\d+\.\d+)-.+\.md$/;

    for (const file of files) {
      const match = file.match(versionPattern);
      if (match) {
        const version = match[1]; // e.g., "1.0"
        // Try to match against known milestone names
        // This is a simple heuristic - if we find v1.0, it likely maps to "v1.0 MVP"
        if (version === '1.0') {
          archivedMilestones.add('v1.0 MVP');
        } else if (version === '1.1') {
          archivedMilestones.add('v1.1 Enhanced Detail Views');
        } else if (version === '1.2') {
          archivedMilestones.add('v1.2 Architecture Refactoring');
        } else {
          // Generic fallback - just add "v{version}"
          archivedMilestones.add(`v${version}`);
        }
      }
    }

    return archivedMilestones;
  } catch (error) {
    // If any error occurs during scanning, return empty set
    return archivedMilestones;
  }
}

/**
 * Scans .planning/phases/ directory to discover phases on disk.
 *
 * This supplements gsd-tools.js roadmap analyze which misses phases
 * inside HTML <details> tags in ROADMAP.md.
 *
 * @param planningDir - Path to .planning directory
 * @returns Array of phase scan results
 */
/**
 * Scans a single directory for phase subdirectories.
 * Helper function used by scanPhasesOnDisk.
 */
async function scanPhaseDirectory(baseDir: string): Promise<PhaseScanResult[]> {
  if (!existsSync(baseDir)) {
    return [];
  }

  try {
    const entries = await readdir(baseDir, { withFileTypes: true });
    const phasePattern = /^\d{2}-.+/;
    const phaseDirectories = entries
      .filter((entry) => entry.isDirectory() && phasePattern.test(entry.name))
      .map((entry) => entry.name);

    const results: PhaseScanResult[] = [];

    for (const phaseDirName of phaseDirectories) {
      const phasePath = join(baseDir, phaseDirName);
      const files = await readdir(phasePath);

      // Extract phase number and name
      const phaseNumber = phaseDirName.substring(0, 2);
      const phaseName = phaseDirName.substring(3); // Everything after "XX-"

      // Filter files by type
      const planFiles = files.filter((f) => f.endsWith('-PLAN.md'));
      const summaryFiles = files.filter((f) => f.endsWith('-SUMMARY.md'));
      const hasVerification = files.some((f) => f.endsWith('-VERIFICATION.md'));
      const hasUat = files.some((f) => f.endsWith('-UAT.md'));

      results.push({
        phaseNumber,
        phaseName,
        planFiles,
        summaryFiles,
        hasVerification,
        hasUat,
      });
    }

    return results;
  } catch (error) {
    return [];
  }
}

async function scanPhasesOnDisk(planningDir: string): Promise<PhaseScanResult[]> {
  const allResults: PhaseScanResult[] = [];

  // Scan active phases in .planning/phases/
  const phasesDir = join(planningDir, 'phases');
  const activePhases = await scanPhaseDirectory(phasesDir);
  allResults.push(...activePhases);

  // Scan archived phases in .planning/milestones/v*-phases/
  const milestonesDir = join(planningDir, 'milestones');
  if (existsSync(milestonesDir)) {
    try {
      const entries = await readdir(milestonesDir, { withFileTypes: true });
      const archivePattern = /^v[\d.]+-phases$/;
      const archiveDirs = entries
        .filter((entry) => entry.isDirectory() && archivePattern.test(entry.name))
        .map((entry) => entry.name);

      for (const archiveDir of archiveDirs) {
        const archivePath = join(milestonesDir, archiveDir);
        const archivedPhases = await scanPhaseDirectory(archivePath);
        allResults.push(...archivedPhases);
      }
    } catch (error) {
      // Ignore errors scanning milestones directory
    }
  }

  // Sort by phase number descending (newest first)
  allResults.sort((a, b) => b.phaseNumber.localeCompare(a.phaseNumber));

  return allResults;
}

/**
 * Merges gsd-tools.js phases with disk-scanned phases to create complete picture.
 *
 * gsd-tools.js roadmap analyze misses phases in collapsed <details> tags,
 * so we need to supplement with directory scanning.
 *
 * @param gsdPhases - Phases from gsd-tools.js roadmap analyze
 * @param diskPhases - Phases discovered by scanning directories
 * @returns Complete array of PhaseInfo objects
 */
function mergePhases(gsdPhases: PhaseInfo[], diskPhases: PhaseScanResult[]): PhaseInfo[] {
  const merged = new Map<number, PhaseInfo>();

  // Start with gsd-tools.js phases (authoritative source for phase metadata)
  for (const phase of gsdPhases) {
    merged.set(phase.number, phase);
  }

  // Add missing phases from disk scan
  for (const diskPhase of diskPhases) {
    const phaseNum = parseInt(diskPhase.phaseNumber, 10);

    // Only add if not already present from gsd-tools.js
    if (!merged.has(phaseNum)) {
      const plansComplete = diskPhase.summaryFiles.length;
      const plansTotal = diskPhase.planFiles.length;

      merged.set(phaseNum, {
        number: phaseNum,
        name: diskPhase.phaseName,
        goal: '', // Not available from disk scan
        completed: plansTotal > 0 && plansComplete === plansTotal,
        dependsOn: '',
        requirements: [],
        plansTotal,
        plansComplete,
        plans: [], // Will be loaded via phase-plan-index
        milestone: getMilestoneForPhase(phaseNum),
      });
    }
  }

  // Convert map to sorted array (descending order - newest first)
  const result = Array.from(merged.values());
  result.sort((a, b) => b.number - a.number);

  return result;
}

/**
 * Parses MILESTONES.md to extract duration text for each milestone.
 * Returns a map of milestone name → duration string (as-is from file).
 *
 * Example MILESTONES.md format:
 * ## v1.1 Enhanced Detail Views (Shipped: 2026-02-23)
 * **Metrics:**
 * - Duration: ~8.5 hours (1 day)
 */
async function parseMilestoneDurations(planningDir: string): Promise<Map<string, string>> {
  const durationsMap = new Map<string, string>();
  const milestonesPath = join(planningDir, 'MILESTONES.md');

  try {
    if (!existsSync(milestonesPath)) return durationsMap;

    const content = await readFile(milestonesPath, 'utf-8');

    // Split content by milestone headers (using positive lookahead to keep headers)
    const parts = content.split(/(?=^## v[\d.]+)/gm);

    // Build sections from each part
    const sections: { name: string; content: string }[] = [];

    for (const part of parts) {
      if (!part.trim()) continue; // Skip empty parts

      // Extract milestone name from header: ## v1.1 Enhanced Detail Views (Shipped: ...)
      const headerMatch = part.match(/^## (v[\d.]+\s+[^(]+?)(?:\s*\(Shipped:[^)]+\))?$/m);
      if (!headerMatch) continue; // Skip if not a valid milestone header

      const milestoneName = headerMatch[1].trim();
      sections.push({ name: milestoneName, content: part });
    }

    // Extract duration from each section
    for (const section of sections) {
      // Pattern to match: - Duration: ~8.5 hours (1 day)
      const durationPattern = /^-\s*Duration:\s*(.+)$/m;
      const durationMatch = section.content.match(durationPattern);

      if (durationMatch) {
        const durationText = durationMatch[1].trim();
        durationsMap.set(section.name, durationText);
      }
    }

    return durationsMap;
  } catch (error) {
    // Return empty map on error - milestone durations are optional metadata
    // If MILESTONES.md is malformed or missing, dashboard still functions normally
    return durationsMap;
  }
}

/**
 * Loads complete dashboard data using gsd-tools.js client with supplementary file reads.
 *
 * This is the main integration function that combines:
 * - gsd-tools.js roadmap analysis (with disk-scanned phases for completeness)
 * - Direct STATE.md parsing (gsd-tools.js state-snapshot returns nulls)
 * - Direct REQUIREMENTS.md parsing (no gsd-tools.js equivalent)
 * - Phase-plan-index for wave groupings
 *
 * @param planningDir - Path to .planning directory
 * @returns Complete DashboardData structure
 */
export async function loadDashboardDataViaGsdTools(
  planningDir: string
): Promise<DashboardData> {
  try {
    // 1. Get roadmap analysis from gsd-tools.js
    const projectDir = join(planningDir, '..');
    const gsdRoadmap = analyzeRoadmap(projectDir);
    let gsdPhases = adaptRoadmapPhases(gsdRoadmap);

    // 2. Supplement with disk-scanned phases (handles collapsed <details> tags)
    const diskPhases = await scanPhasesOnDisk(planningDir);
    gsdPhases = mergePhases(gsdPhases, diskPhases);

    // 2.5. Scan for archived milestones
    const archivedMilestones = await scanArchivedMilestones(planningDir);

    // 3. Read and parse STATE.md directly (gsd-tools.js returns nulls)
    const statePath = join(planningDir, 'STATE.md');
    let state: ProjectState = {
      currentPhase: 0,
      totalPhases: 0,
      phaseName: 'Unknown',
      currentPlan: 0,
      totalPlans: 0,
      plansComplete: 0,
      status: 'Unknown',
      progressPercent: 0,
      lastActivity: 'Unknown',
    };

    if (existsSync(statePath)) {
      const stateContent = await readFile(statePath, 'utf-8');
      state = parseStateContent(stateContent);
    }

    // 4. Read and parse REQUIREMENTS.md directly (no gsd-tools.js command)
    const requirementsPath = join(planningDir, 'REQUIREMENTS.md');
    let requirements: RequirementsSummary = {
      total: 0,
      completed: 0,
      pending: 0,
      categories: [],
    };

    if (existsSync(requirementsPath)) {
      const requirementsContent = await readFile(requirementsPath, 'utf-8');
      requirements = parseRequirementsContent(requirementsContent);
    }

    // 5. Build wave groups for all phases
    const phaseWaves = new Map<number, readonly WaveGroup[]>();

    for (const phase of gsdPhases) {
      const planIndex = getPhasePlanIndex(projectDir, phase.number);
      const waveGroups = adaptWaveGroups(planIndex, phase);
      phaseWaves.set(phase.number, waveGroups);
    }

    // 6. Parse milestone durations from MILESTONES.md
    const milestoneDurations = await parseMilestoneDurations(planningDir);

    // 7. Get current phase waves for legacy field
    const currentPhaseWaves = phaseWaves.get(state.currentPhase) || [];

    // 8. Build RoadmapData structure
    const roadmap: RoadmapData = {
      overview: '', // Not provided by gsd-tools.js
      phases: gsdPhases,
    };

    // 9. Return complete DashboardData
    return {
      state,
      roadmap,
      requirements,
      phaseScans: diskPhases,
      currentPhaseWaves,
      phaseWaves,
      archivedMilestones,
      milestoneDurations,
    };
  } catch (error) {
    // Return safe defaults on error
    return {
      state: {
        currentPhase: 0,
        totalPhases: 0,
        phaseName: 'Unknown',
        currentPlan: 0,
        totalPlans: 0,
        plansComplete: 0,
        status: 'Unknown',
        progressPercent: 0,
        lastActivity: 'Unknown',
      },
      roadmap: {
        overview: '',
        phases: [],
      },
      requirements: {
        total: 0,
        completed: 0,
        pending: 0,
        categories: [],
      },
      phaseScans: [],
      currentPhaseWaves: [],
      phaseWaves: new Map(),
      archivedMilestones: new Set(),
      milestoneDurations: new Map(),
    };
  }
}
