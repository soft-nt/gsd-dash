import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import type { DashboardData, WaveGroup, WavePlan, PlanMetrics } from './types.js';
import {
  parseState,
  parseRequirements,
  parseRoadmap,
  scanPhases,
  type ProjectState,
  type RoadmapData,
  type RequirementsSummary,
  type PhaseScanResult,
} from '../parsers/index.js';

/**
 * Loads all .planning files and returns a unified DashboardData object.
 * @param planningDir - Path to the .planning directory
 * @returns Promise resolving to DashboardData with all parsed content
 */
export async function loadDashboardData(planningDir: string): Promise<DashboardData> {
  // Read all core .planning files
  const stateContent = await readFileSafe(join(planningDir, 'STATE.md'));
  const roadmapContent = await readFileSafe(join(planningDir, 'ROADMAP.md'));
  const requirementsContent = await readFileSafe(join(planningDir, 'REQUIREMENTS.md'));

  // Parse all content
  const state = parseState(stateContent);
  const roadmap = parseRoadmap(roadmapContent);
  const requirements = parseRequirements(requirementsContent);
  const phaseScans = await scanPhases(planningDir);

  // Build wave groupings for the current phase (legacy)
  const currentPhaseWaves = await buildWaveGroups(
    planningDir,
    phaseScans,
    state,
    roadmap
  );

  // Build wave groupings for ALL phases
  const phaseWavesMap = new Map<number, readonly WaveGroup[]>();
  for (const phaseScan of phaseScans) {
    const phaseNumber = parseInt(phaseScan.phaseNumber, 10);
    const waves = await buildWaveGroupsForPhase(
      planningDir,
      phaseScans,
      phaseNumber,
      roadmap
    );
    phaseWavesMap.set(phaseNumber, waves);
  }

  return {
    state,
    roadmap,
    requirements,
    phaseScans,
    currentPhaseWaves,
    phaseWaves: phaseWavesMap,
  };
}

/**
 * Safely reads a file, returning empty string if it doesn't exist.
 */
async function readFileSafe(filePath: string): Promise<string> {
  try {
    return await readFile(filePath, 'utf-8');
  } catch {
    return '';
  }
}

/**
 * Builds wave groupings for a specific phase.
 * Extracts wave numbers from plan frontmatter and groups plans by wave.
 * @param planningDir - Path to .planning directory
 * @param phaseScans - All phase scan results
 * @param phaseNumber - Phase number to build waves for (as number, will be padded)
 * @param roadmap - Roadmap data for plan completion status
 * @returns Array of wave groups for the specified phase
 */
export async function buildWaveGroupsForPhase(
  planningDir: string,
  phaseScans: readonly PhaseScanResult[],
  phaseNumber: number,
  roadmap: RoadmapData
): Promise<WaveGroup[]> {
  // Find the specified phase scan result
  const phaseNumberStr = phaseNumber.toString().padStart(2, '0');
  const phaseScan = phaseScans.find(
    (scan) => scan.phaseNumber === phaseNumberStr
  );

  if (!phaseScan || phaseScan.planFiles.length === 0) {
    return [];
  }

  // Build WavePlan objects for each plan file
  const wavePlans: WavePlan[] = [];
  const phasesDir = join(planningDir, 'phases');
  const phaseDir = join(
    phasesDir,
    `${phaseScan.phaseNumber}-${phaseScan.phaseName}`
  );

  for (const planFile of phaseScan.planFiles) {
    const planPath = join(phaseDir, planFile);
    const planContent = await readFileSafe(planPath);

    // Extract wave number from frontmatter
    const wave = extractWaveNumber(planContent);

    // Extract plan ID from filename (e.g., "01-02-PLAN.md" -> "01-02")
    const planId = planFile.replace('-PLAN.md', '');

    // Determine if plan is completed
    const completed = isPlanCompleted(
      planId,
      phaseNumberStr,
      roadmap,
      phaseScan.summaryFiles
    );

    // Load summary description
    const summary = await loadPlanSummary(
      phaseDir,
      planId,
      completed,
      planContent
    );

    // Load metrics from SUMMARY file (only for completed plans)
    const metrics = completed
      ? await loadPlanMetrics(phaseDir, planId)
      : undefined;

    wavePlans.push({
      planId,
      filename: planFile,
      wave,
      completed,
      summary,
      metrics,
    });
  }

  // Group plans by wave number
  const waveMap = new Map<number, WavePlan[]>();
  for (const plan of wavePlans) {
    const existing = waveMap.get(plan.wave) || [];
    existing.push(plan);
    waveMap.set(plan.wave, existing);
  }

  // Convert to WaveGroup objects, sorted by wave number
  const waveGroups: WaveGroup[] = [];
  const sortedWaves = Array.from(waveMap.keys()).sort((a, b) => a - b);

  for (const wave of sortedWaves) {
    const plans = waveMap.get(wave)!;
    const allComplete = plans.every((plan) => plan.completed);

    waveGroups.push({
      wave,
      plans,
      allComplete,
    });
  }

  return waveGroups;
}

/**
 * Builds wave groupings for the current phase.
 * Wrapper around buildWaveGroupsForPhase for backward compatibility.
 */
async function buildWaveGroups(
  planningDir: string,
  phaseScans: readonly PhaseScanResult[],
  state: ProjectState,
  roadmap: RoadmapData
): Promise<WaveGroup[]> {
  return buildWaveGroupsForPhase(
    planningDir,
    phaseScans,
    state.currentPhase,
    roadmap
  );
}

/**
 * Extracts frontmatter from markdown content and parses it as YAML.
 * Returns the parsed object or null if frontmatter is missing/invalid.
 */
function extractFrontmatter(content: string): Record<string, any> | null {
  // Find frontmatter section (between --- delimiters at start of file)
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatterMatch) {
    return null;
  }

  try {
    return parseYaml(frontmatterMatch[1]) as Record<string, any>;
  } catch {
    return null;
  }
}

/**
 * Extracts the wave number from plan frontmatter.
 * Returns 1 if wave field is missing or frontmatter is invalid.
 */
function extractWaveNumber(planContent: string): number {
  const frontmatter = extractFrontmatter(planContent);
  if (!frontmatter || typeof frontmatter.wave !== 'number') {
    return 1; // Default to wave 1
  }
  return frontmatter.wave;
}

/**
 * Determines if a plan is completed by checking:
 * 1. If it's marked as completed in the roadmap
 * 2. If a corresponding SUMMARY file exists
 */
function isPlanCompleted(
  planId: string,
  currentPhaseNumber: string,
  roadmap: RoadmapData,
  summaryFiles: readonly string[]
): boolean {
  // Check roadmap
  const phaseNumber = parseInt(currentPhaseNumber, 10);
  const phase = roadmap.phases.find((p) => p.number === phaseNumber);
  if (phase) {
    const plan = phase.plans.find((p) => p.id === planId);
    if (plan?.completed) {
      return true;
    }
  }

  // Check for summary file (e.g., "01-02-SUMMARY.md")
  const summaryFilename = `${planId}-SUMMARY.md`;
  return summaryFiles.includes(summaryFilename);
}

/**
 * Extracts content from an XML-like tag in markdown.
 * Example: <objective>content</objective> returns "content"
 */
function extractTagContent(content: string, tagName: string): string | null {
  const openTag = `<${tagName}>`;
  const closeTag = `</${tagName}>`;

  const startIdx = content.indexOf(openTag);
  if (startIdx === -1) return null;

  const contentStart = startIdx + openTag.length;
  const endIdx = content.indexOf(closeTag, contentStart);
  if (endIdx === -1) return null;

  return content.substring(contentStart, endIdx).trim();
}

/**
 * Loads the plan summary description.
 * For completed plans: extracts "One-liner" from SUMMARY.md frontmatter
 * For incomplete plans: extracts first line from PLAN.md <objective> tag
 */
async function loadPlanSummary(
  phaseDir: string,
  planId: string,
  completed: boolean,
  planContent: string
): Promise<string> {
  if (completed) {
    // Try to read SUMMARY.md
    const summaryPath = join(phaseDir, `${planId}-SUMMARY.md`);
    const summaryContent = await readFileSafe(summaryPath);

    // First try to extract from markdown heading
    const headingMatch = summaryContent.match(/\*\*One-liner:\*\*\s*(.+?)(?=\n\n|$)/s);
    if (headingMatch) {
      return headingMatch[1].trim();
    }
  }

  // Fallback: extract brief description from PLAN.md <objective> tag
  const objective = extractTagContent(planContent, 'objective');
  if (objective) {
    // Get just the first line or sentence
    const firstLine = objective.split('\n')[0].trim();
    return firstLine;
  }

  // Final fallback: use filename
  return `${planId}-PLAN.md`;
}

/**
 * Loads plan metrics from SUMMARY.md frontmatter.
 * Returns undefined if SUMMARY doesn't exist or has no metrics.
 */
async function loadPlanMetrics(
  phaseDir: string,
  planId: string
): Promise<PlanMetrics | undefined> {
  const summaryPath = join(phaseDir, `${planId}-SUMMARY.md`);
  const summaryContent = await readFileSafe(summaryPath);

  if (!summaryContent) {
    return undefined;
  }

  const frontmatter = extractFrontmatter(summaryContent);
  if (!frontmatter || !frontmatter.metrics) {
    return undefined;
  }

  const metrics = frontmatter.metrics as Record<string, any>;

  return {
    duration: typeof metrics.duration === 'number' ? metrics.duration : undefined,
    tasks_completed: typeof metrics.tasks_completed === 'number' ? metrics.tasks_completed : undefined,
    tasks_planned: typeof metrics.tasks_planned === 'number' ? metrics.tasks_planned : undefined,
    commits: typeof metrics.commits === 'number' ? metrics.commits : undefined,
    files_created: typeof metrics.files_created === 'number' ? metrics.files_created : undefined,
    files_modified: typeof metrics.files_modified === 'number' ? metrics.files_modified : undefined,
    tests_added: typeof metrics.tests_added === 'number' ? metrics.tests_added : undefined,
    lines_added: typeof metrics.lines_added === 'number' ? metrics.lines_added : undefined,
    completed_date: typeof metrics.completed_date === 'string' ? metrics.completed_date : undefined,
  };
}
