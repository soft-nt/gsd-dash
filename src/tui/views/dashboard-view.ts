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
  readonly type: 'phase' | 'wave' | 'plan';
  readonly label: string;
  readonly metadata?: {
    phaseNumber?: number;
    wave?: number;
  };
}

/**
 * Extracts a flat list of navigable items from dashboard data.
 * Items include all phases with their waves, enabling drill-down into any phase.
 * @param data - The dashboard data
 * @returns Array of navigable items
 */
export function extractNavigableItems(data: DashboardData): NavigableItem[] {
  const items: NavigableItem[] = [];

  // Add all phases (current and completed) as navigable items
  for (const phase of data.roadmap.phases) {
    const status = phase.completed ? '✓' : '○';
    const plansInfo = `${phase.plansComplete}/${phase.plansTotal}`;

    items.push({
      id: `phase-${phase.number}`,
      type: 'phase',
      label: `${status} Phase ${phase.number}: ${phase.name} (${plansInfo})`,
      metadata: { phaseNumber: phase.number },
    });
  }

  return items;
}

/**
 * Extracts wave-level navigable items for a specific phase.
 * Uses actual wave data from phase directory plan files.
 * @param data - The dashboard data
 * @param phaseNumber - The phase number to extract waves from
 * @returns Array of navigable wave items
 */
export function extractWaveItemsForPhase(
  data: DashboardData,
  phaseNumber: number
): NavigableItem[] {
  const items: NavigableItem[] = [];

  // Get actual wave data from phaseWaves map
  const waveGroups = data.phaseWaves.get(phaseNumber);
  if (!waveGroups || waveGroups.length === 0) {
    return items;
  }

  // Find phase in roadmap for plan descriptions
  const phase = data.roadmap.phases.find((p) => p.number === phaseNumber);

  // Create navigable items for each wave
  for (const waveGroup of waveGroups) {
    const completedCount = waveGroup.plans.filter((p) => p.completed).length;
    const totalCount = waveGroup.plans.length;
    const status = waveGroup.allComplete ? '✓' : `${completedCount}/${totalCount}`;

    // Generate wave summary from plan IDs (try to get descriptions from roadmap if available)
    let summary = '';
    if (phase && phase.plans.length > 0) {
      const planDescriptions = waveGroup.plans
        .map((wp) => {
          const roadmapPlan = phase.plans.find((p) => p.id === wp.planId);
          return roadmapPlan?.description || wp.planId;
        })
        .join('; ');
      summary = planDescriptions.length > 60
        ? `${planDescriptions.substring(0, 57)}...`
        : planDescriptions;
    } else {
      // Fallback to plan IDs if roadmap doesn't have plan details
      const planIds = waveGroup.plans.map((p) => p.planId).join(', ');
      summary = planIds.length > 60
        ? `${planIds.substring(0, 57)}...`
        : planIds;
    }

    items.push({
      id: `phase-${phaseNumber}-wave-${waveGroup.wave}`,
      type: 'wave',
      label: `Wave ${waveGroup.wave} [${status}]: ${summary}`,
      metadata: { phaseNumber, wave: waveGroup.wave },
    });
  }

  return items;
}

/**
 * Extracts plan-level navigable items for a specific phase.
 * Uses actual wave data from phase directory plan files.
 * @param data - The dashboard data
 * @param phaseNumber - The phase number to extract plans from
 * @returns Array of navigable plan items
 */
export function extractPlanItemsForPhase(
  data: DashboardData,
  phaseNumber: number
): NavigableItem[] {
  const items: NavigableItem[] = [];

  // Get actual wave data from phaseWaves map
  const waveGroups = data.phaseWaves.get(phaseNumber);
  if (!waveGroups || waveGroups.length === 0) {
    return items;
  }

  // Find phase in roadmap for plan descriptions
  const phase = data.roadmap.phases.find((p) => p.number === phaseNumber);

  // Create navigable items for each plan (organized by wave)
  for (const waveGroup of waveGroups) {
    for (const plan of waveGroup.plans) {
      // Find plan description from roadmap if available
      const roadmapPlan = phase?.plans.find((p) => p.id === plan.planId);
      const description = roadmapPlan?.description || plan.filename;

      items.push({
        id: `plan-${plan.planId}`,
        type: 'plan',
        label: `${plan.planId} - ${description}`,
        metadata: { phaseNumber, wave: waveGroup.wave },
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
 * Renders all phases section with interactive selection.
 */
function renderCurrentPhaseInteractive(
  data: DashboardData,
  navigableItems: NavigableItem[],
  selection: SelectionState
): string {
  const lines: string[] = [];

  lines.push(sectionHeader('All Phases (Press Enter to View Waves)'));
  lines.push('');

  if (navigableItems.length === 0) {
    lines.push(`  ${dim('No phases found')}`);
    return lines.join('\n');
  }

  // Render each phase as a selectable item
  navigableItems.forEach((item, idx) => {
    const isSelected = idx === selection.selectedIndex;

    // Apply selection highlighting
    let formattedText: string;
    if (isSelected) {
      // Highlight selected item with "►" prefix and green color
      formattedText = `  ${green('►')} ${green(item.label)}`;
    } else {
      // Unselected items show normally
      formattedText = `    ${item.label}`;
    }

    lines.push(formattedText);
  });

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

/**
 * Renders a phase detail view showing waves with summaries.
 * @param data - The dashboard data
 * @param phaseNumber - The phase number to display
 * @param selection - The current selection state
 * @returns Formatted phase detail string
 */
export function renderPhaseDetailView(
  data: DashboardData,
  phaseNumber: number,
  selection: SelectionState
): string {
  const sections: string[] = [];

  // Find the phase
  const phase = data.roadmap.phases.find((p) => p.number === phaseNumber);
  if (!phase) {
    return `${dim('Phase not found')}`;
  }

  // Header
  sections.push(
    sectionHeader(`Phase ${phase.number}: ${phase.name}`)
  );
  sections.push('');

  // Phase info
  if (phase.goal) {
    sections.push(`  ${bold('Goal:')} ${phase.goal}`);
    sections.push('');
  }

  if (phase.dependsOn) {
    sections.push(`  ${bold('Depends on:')} ${phase.dependsOn}`);
    sections.push('');
  }

  // Progress
  const status = phase.completed ? statusBadge('complete') : statusBadge('in progress');
  sections.push(`  ${bold('Status:')} ${status}`);
  sections.push(
    `  ${bold('Plans:')} ${green(phase.plansComplete.toString())}/${dim(phase.plansTotal.toString())} complete`
  );
  sections.push('');

  // Plans section (grouped by wave)
  sections.push(sectionHeader('Plans'));
  sections.push('');

  const waveGroups = data.phaseWaves.get(phaseNumber);

  if (!waveGroups || waveGroups.length === 0) {
    sections.push(`  ${dim('No plans found for this phase')}`);
  } else {
    // Render all plans organized by wave
    let itemIndex = 0;
    for (const waveGroup of waveGroups) {
      // Wave header
      sections.push(`  ${bold(`Wave ${waveGroup.wave}`)}`);
      sections.push('');

      // Render each plan in the wave
      for (const plan of waveGroup.plans) {
        const isSelected = itemIndex === selection.selectedIndex;

        // Find plan description from roadmap if available
        const roadmapPlan = phase?.plans.find((p) => p.id === plan.planId);
        const description = roadmapPlan?.description || plan.filename;

        const statusIcon = plan.completed ? green('✓') : yellow('○');
        const planText = `${statusIcon} ${plan.planId} - ${description}`;

        let formattedText: string;
        if (isSelected) {
          formattedText = `    ${green('►')} ${green(planText)}`;
        } else {
          formattedText = `      ${plan.completed ? dim(planText) : planText}`;
        }

        sections.push(formattedText);
        itemIndex++;
      }

      sections.push('');
    }
  }

  sections.push('');
  sections.push('');

  // Footer
  sections.push(renderInteractiveFooter());

  return sections.join('\n');
}
