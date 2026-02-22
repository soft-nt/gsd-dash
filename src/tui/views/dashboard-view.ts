/**
 * Interactive dashboard view with selection highlighting.
 * Pure function that renders dashboard with visual selection indicators.
 */

import type { DashboardData, WaveGroup } from '../../dashboard/types.js';
import type { SelectionState } from '../types.js';
import {
  bold,
  dim,
  green,
  yellow,
  cyan,
  progressBar,
  sectionHeader,
  statusBadge,
} from '../../dashboard/formatter.js';

/** Represents a navigable item in the dashboard */
export interface NavigableItem {
  readonly id: string;
  readonly type: 'wave' | 'plan';
  readonly label: string;
}

/**
 * Extracts a flat list of navigable items from dashboard data.
 * Items are ordered: Wave 1 plans, Wave 2 plans, etc.
 * @param data - The dashboard data
 * @returns Array of navigable items
 */
export function extractNavigableItems(data: DashboardData): NavigableItem[] {
  const items: NavigableItem[] = [];

  for (const waveGroup of data.currentPhaseWaves) {
    for (const plan of waveGroup.plans) {
      // Find matching plan in roadmap for description
      const currentPhase = data.roadmap.phases.find(
        (p) => p.number === data.state.currentPhase
      );
      const roadmapPlan = currentPhase?.plans.find((p) => p.id === plan.planId);
      const description = roadmapPlan?.description || plan.planId;

      items.push({
        id: plan.planId,
        type: 'plan',
        label: `${plan.planId} ${description}`,
      });
    }
  }

  return items;
}

/**
 * Renders an interactive dashboard with selection highlighting.
 * @param data - The dashboard data to render
 * @param selection - The current selection state
 * @returns Formatted dashboard string with ANSI colors and selection highlight
 */
export function renderInteractiveDashboard(
  data: DashboardData,
  selection: SelectionState
): string {
  const sections: string[] = [];

  // Header section
  sections.push(renderHeader(data));
  sections.push('');

  // Progress section
  sections.push(renderProgress(data));
  sections.push('');

  // Current Phase section (with selection highlighting)
  const navigableItems = extractNavigableItems(data);
  sections.push(renderCurrentPhaseInteractive(data, navigableItems, selection));
  sections.push('');

  // Remaining Phases section
  sections.push(renderRemainingPhases(data));
  sections.push('');

  // Footer with key hints
  sections.push(renderInteractiveFooter());

  return sections.join('\n');
}

/**
 * Renders the header section with phase name, goal, and progress bar.
 */
function renderHeader(data: DashboardData): string {
  const lines: string[] = [];

  lines.push(sectionHeader('GSD Dashboard (Interactive)'));
  lines.push('');

  // Find current phase in roadmap
  const currentPhase = data.roadmap.phases.find(
    (p) => p.number === data.state.currentPhase
  );

  if (currentPhase) {
    const phaseStatus = currentPhase.completed ? 'DONE' : 'IN PROGRESS';
    const statusTag = statusBadge(phaseStatus);

    lines.push(
      `  Phase ${currentPhase.number} of ${data.state.totalPhases}: ${bold(currentPhase.name)}         ${statusTag}`
    );

    if (currentPhase.goal) {
      lines.push(`  Goal: ${currentPhase.goal}`);
    }

    lines.push('');

    // Overall progress bar (based on completed phases / total phases)
    const completedPhases = data.roadmap.phases.filter((p) => p.completed).length;
    const percent = Math.round((completedPhases / data.state.totalPhases) * 100);
    lines.push(`  ${progressBar(percent, 30)}`);
  }

  return lines.join('\n');
}

/**
 * Renders the progress statistics section.
 */
function renderProgress(data: DashboardData): string {
  const lines: string[] = [];

  lines.push(sectionHeader('Progress'));
  lines.push('');

  // Phases
  const completedPhases = data.roadmap.phases.filter((p) => p.completed).length;
  lines.push(
    `  Phases:        ${green(completedPhases.toString())}/${dim(data.state.totalPhases.toString())} complete`
  );

  // Plans (current phase)
  lines.push(
    `  Plans:         ${green(data.state.plansComplete.toString())}/${dim(data.state.totalPlans.toString())} complete (current phase)`
  );

  // Requirements
  lines.push(
    `  Requirements:  ${green(data.requirements.completed.toString())}/${dim(data.requirements.total.toString())} done`
  );

  return lines.join('\n');
}

/**
 * Renders the current phase section with interactive selection.
 */
function renderCurrentPhaseInteractive(
  data: DashboardData,
  navigableItems: NavigableItem[],
  selection: SelectionState
): string {
  const lines: string[] = [];

  lines.push(sectionHeader('Current Phase'));
  lines.push('');

  if (data.currentPhaseWaves.length === 0) {
    lines.push(`  ${dim('No plan files found')}`);
    return lines.join('\n');
  }

  // Track item index for selection highlighting
  let itemIndex = 0;

  // Render each wave group with selectable plans
  for (const waveGroup of data.currentPhaseWaves) {
    lines.push(renderWaveGroupInteractive(waveGroup, data, navigableItems, selection, itemIndex));
    itemIndex += waveGroup.plans.length;
  }

  return lines.join('\n');
}

/**
 * Renders a single wave group with selectable plans.
 */
function renderWaveGroupInteractive(
  waveGroup: WaveGroup,
  data: DashboardData,
  navigableItems: NavigableItem[],
  selection: SelectionState,
  startIndex: number
): string {
  // Determine wave status
  let waveStatus: string;
  if (waveGroup.allComplete) {
    waveStatus = statusBadge('complete');
  } else {
    const hasAnyComplete = waveGroup.plans.some((p) => p.completed);
    waveStatus = hasAnyComplete
      ? statusBadge('in progress')
      : statusBadge('not started');
  }

  const lines: string[] = [];
  lines.push(`  Wave ${waveGroup.wave}:  ${waveStatus}`);

  // Render each plan as a selectable item
  waveGroup.plans.forEach((plan, idx) => {
    const itemIndex = startIndex + idx;
    const isSelected = itemIndex === selection.selectedIndex;

    // Find matching plan in roadmap for description
    const currentPhase = data.roadmap.phases.find(
      (p) => p.number === data.state.currentPhase
    );
    const roadmapPlan = currentPhase?.plans.find((p) => p.id === plan.planId);
    const description = roadmapPlan?.description || plan.planId;

    const planText = `${plan.planId} ${description}`;

    // Apply selection highlighting
    let formattedText: string;
    if (isSelected) {
      // Highlight selected item with ">" prefix and green color
      formattedText = `    ${green('►')} ${green(planText)}`;
    } else {
      // Unselected items: dim if completed, normal otherwise
      formattedText = `      ${plan.completed ? dim(planText) : planText}`;
    }

    lines.push(formattedText);
  });

  return lines.join('\n');
}

/**
 * Renders the remaining phases section.
 */
function renderRemainingPhases(data: DashboardData): string {
  const lines: string[] = [];

  lines.push(sectionHeader('Remaining Phases'));
  lines.push('');

  const remainingPhases = data.roadmap.phases.filter((p) => !p.completed);

  if (remainingPhases.length === 0) {
    lines.push(`  ${green('All phases complete!')}`);
  } else {
    for (const phase of remainingPhases) {
      const status = statusBadge('not started');
      lines.push(
        `  Phase ${phase.number}: ${bold(phase.name)}                ${status}`
      );

      if (phase.goal) {
        lines.push(`    Goal: ${phase.goal}`);
      }

      // Show plan count if available
      const planCount = phase.plans.length;
      const completedCount = phase.plans.filter((p) => p.completed).length;
      lines.push(`    Plans: ${completedCount}/${planCount}`);
      lines.push('');
    }
  }

  return lines.join('\n');
}

/**
 * Renders the interactive footer with key hints.
 */
function renderInteractiveFooter(): string {
  const hints = dim('[j/k ↑↓] navigate  [enter →] details  [esc ←] back  [q] quit');
  return `${dim('━'.repeat(50))}\n${hints}`;
}
