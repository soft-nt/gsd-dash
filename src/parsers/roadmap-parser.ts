import type { RoadmapData, PhaseInfo, PlanEntry } from './types.js';

/**
 * Parse ROADMAP.md content into structured RoadmapData.
 * @param content - The raw ROADMAP.md file content
 * @returns Structured roadmap data with phases, plans, and completion status
 */
export function parseRoadmap(content: string): RoadmapData {
  const overview = extractOverview(content);
  const phaseCompletionMap = extractPhaseCompletionFromChecklist(content);
  const phases = extractPhaseDetails(content, phaseCompletionMap);

  return {
    overview,
    phases,
  };
}

/**
 * Extract overview text between ## Overview and next ## heading.
 */
function extractOverview(content: string): string {
  const overviewMatch = content.match(/## Overview\s*\n\n([\s\S]*?)(?=\n##|$)/);
  if (!overviewMatch) return '';

  return overviewMatch[1].trim();
}

/**
 * Extract phase completion status and basic info from the checklist section.
 * Returns a Map of phase number -> {completed, name, plansComplete?, plansTotal?}.
 */
function extractPhaseCompletionFromChecklist(content: string): Map<number, { completed: boolean; name: string; plansComplete?: number; plansTotal?: number }> {
  const map = new Map<number, { completed: boolean; name: string; plansComplete?: number; plansTotal?: number }>();
  const checklistRegex = /- \[([ x])\] \*\*Phase (\d+): ([^*]+)\*\*(?:\s*\((\d+)\/(\d+) plans\))?/g;

  let match;
  while ((match = checklistRegex.exec(content)) !== null) {
    const completed = match[1] === 'x';
    const phaseNumber = parseInt(match[2], 10);
    const phaseName = match[3].trim();
    const plansComplete = match[4] ? parseInt(match[4], 10) : undefined;
    const plansTotal = match[5] ? parseInt(match[5], 10) : undefined;
    map.set(phaseNumber, { completed, name: phaseName, plansComplete, plansTotal });
  }

  return map;
}

/**
 * Extract detailed phase information from Phase Details section.
 * If no details found for a phase in checklist, create minimal phase entry.
 */
function extractPhaseDetails(
  content: string,
  checklistMap: Map<number, { completed: boolean; name: string; plansComplete?: number; plansTotal?: number }>
): readonly PhaseInfo[] {
  const phases: PhaseInfo[] = [];
  const detailsMap = new Map<number, PhaseInfo>();

  // First, extract detailed phase sections
  // Support both ### (h3) and #### (h4) headings for flexibility
  const phaseDetailRegex = /####? Phase (\d+): ([^\n]+)\n([\s\S]*?)(?=\n####? Phase |\n## |$)/g;

  let match;
  while ((match = phaseDetailRegex.exec(content)) !== null) {
    const phaseNumber = parseInt(match[1], 10);
    const phaseName = match[2].trim();
    const phaseContent = match[3];

    const plans = extractPlans(phaseContent);
    const plansComplete = plans.filter(p => p.completed).length;
    const checklistInfo = checklistMap.get(phaseNumber);

    const phase: PhaseInfo = {
      number: phaseNumber,
      name: phaseName,
      goal: extractGoal(phaseContent),
      completed: checklistInfo?.completed ?? false,
      dependsOn: extractDependsOn(phaseContent),
      requirements: extractRequirements(phaseContent),
      plansTotal: extractPlansTotal(phaseContent),
      plans,
      plansComplete,
    };

    detailsMap.set(phaseNumber, phase);
  }

  // Merge checklist with details
  // Priority: Include all phases from details map, then add any checklist-only phases
  for (const [phaseNumber, phaseDetail] of detailsMap.entries()) {
    phases.push(phaseDetail);
  }

  // Add checklist-only phases (phases in checklist but not in detail sections)
  for (const [phaseNumber, checklistInfo] of checklistMap.entries()) {
    if (!detailsMap.has(phaseNumber)) {
      // Create minimal phase from checklist
      phases.push({
        number: phaseNumber,
        name: checklistInfo.name,
        goal: '',
        completed: checklistInfo.completed,
        dependsOn: '',
        requirements: [],
        plansTotal: checklistInfo.plansTotal ?? 0,
        plans: [],
        plansComplete: checklistInfo.plansComplete ?? 0,
      });
    }
  }

  // Sort by phase number
  phases.sort((a, b) => a.number - b.number);

  return phases;
}

/**
 * Extract goal text from a phase section.
 */
function extractGoal(phaseContent: string): string {
  const goalMatch = phaseContent.match(/\*\*Goal\*\*:\s*(.+?)(?=\n|$)/);
  return goalMatch ? goalMatch[1].trim() : '';
}

/**
 * Extract depends on text from a phase section.
 */
function extractDependsOn(phaseContent: string): string {
  const dependsMatch = phaseContent.match(/\*\*Depends on\*\*:\s*(.+?)(?=\n|$)/);
  return dependsMatch ? dependsMatch[1].trim() : '';
}

/**
 * Extract requirements from a phase section.
 */
function extractRequirements(phaseContent: string): readonly string[] {
  const reqMatch = phaseContent.match(/\*\*Requirements\*\*:\s*(.+?)(?=\n|$)/);
  if (!reqMatch) return [];

  const reqText = reqMatch[1].trim();
  return reqText.split(/,\s*/).map(r => r.trim()).filter(r => r.length > 0);
}

/**
 * Extract total plans count from a phase section.
 */
function extractPlansTotal(phaseContent: string): number {
  // Match both **Plans:** and **Plans**: (colon inside or outside bold)
  const plansMatch = phaseContent.match(/\*\*Plans:?\*\*:?\s*(.+?)(?=\n|$)/i);
  if (!plansMatch) return 0;

  const plansText = plansMatch[1].trim();

  // Check for "TBD" or similar
  if (/tbd/i.test(plansText)) return 0;

  // Extract number
  const numberMatch = plansText.match(/(\d+)/);
  return numberMatch ? parseInt(numberMatch[1], 10) : 0;
}

/**
 * Extract plan entries from a phase section.
 */
function extractPlans(phaseContent: string): readonly PlanEntry[] {
  const plans: PlanEntry[] = [];

  // Find the Plans: section and extract plan entries
  const plansSectionMatch = phaseContent.match(/Plans:\s*\n([\s\S]*?)(?=\n###|\n##|$)/);
  if (!plansSectionMatch) return plans;

  const plansSection = plansSectionMatch[1];
  const planRegex = /- \[([ x])\] (\d+-\d+)(?:-PLAN\.md)?\s*[—\-]\s*(.+?)(?=\n|$)/g;

  let match;
  while ((match = planRegex.exec(plansSection)) !== null) {
    const completed = match[1] === 'x';
    const planId = match[2];
    const description = match[3].trim();

    plans.push({
      id: planId,
      filename: `${planId}-PLAN.md`,
      description,
      completed,
    });
  }

  return plans;
}
