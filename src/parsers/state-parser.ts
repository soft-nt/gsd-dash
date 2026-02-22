import { ProjectState } from './types.js';

// Regex patterns for parsing STATE.md content
const PHASE_PATTERN = /Phase:\s*(\d+)\s*of\s*(\d+)\s*\(([^)]+)\)/;
const PLAN_PATTERN = /Plan:\s*(\d+)\s*of\s*(\d+)\s*(complete)?/;
const STATUS_PATTERN = /Status:\s*(.+)/;
const PROGRESS_PATTERN = /(\d+)%/;
const LAST_ACTIVITY_PATTERN = /Last activity:\s*(.+)/;

/**
 * Parses STATE.md content and extracts the current project position.
 * @param content - Raw content of STATE.md
 * @returns ProjectState object with extracted data
 */
export function parseState(content: string): ProjectState {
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
    // Parse phase information
    const phaseMatch = line.match(PHASE_PATTERN);
    if (phaseMatch) {
      currentPhase = parseInt(phaseMatch[1], 10);
      totalPhases = parseInt(phaseMatch[2], 10);
      phaseName = phaseMatch[3].trim();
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
