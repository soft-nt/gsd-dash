/**
 * Interactive dashboard view with selection highlighting.
 * Pure function that renders dashboard with visual selection indicators.
 */

import type { DashboardData, WaveGroup, PlanMetrics, PhaseInfo } from '../../dashboard/types.js';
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
    milestone?: string;
  };
}

/**
 * Aggregates metrics from all completed plans in a phase.
 * Returns totals for each metric type.
 */
function aggregatePhaseMetrics(waveGroups: readonly WaveGroup[]): PlanMetrics {
  let totalDuration = 0;
  let totalTasksCompleted = 0;
  let totalTasksPlanned = 0;
  let totalCommits = 0;
  let totalFilesCreated = 0;
  let totalFilesModified = 0;
  let totalTestsAdded = 0;
  let totalLinesAdded = 0;
  let metricsCount = 0;

  for (const waveGroup of waveGroups) {
    for (const plan of waveGroup.plans) {
      if (plan.metrics) {
        metricsCount++;
        totalDuration += plan.metrics.duration ?? 0;
        totalTasksCompleted += plan.metrics.tasks_completed ?? 0;
        totalTasksPlanned += plan.metrics.tasks_planned ?? 0;
        totalCommits += plan.metrics.commits ?? 0;
        totalFilesCreated += plan.metrics.files_created ?? 0;
        totalFilesModified += plan.metrics.files_modified ?? 0;
        totalTestsAdded += plan.metrics.tests_added ?? 0;
        totalLinesAdded += plan.metrics.lines_added ?? 0;
      }
    }
  }

  // Return undefined for all if no metrics found
  if (metricsCount === 0) {
    return {};
  }

  return {
    duration: totalDuration || undefined,
    tasks_completed: totalTasksCompleted || undefined,
    tasks_planned: totalTasksPlanned || undefined,
    commits: totalCommits || undefined,
    files_created: totalFilesCreated || undefined,
    files_modified: totalFilesModified || undefined,
    tests_added: totalTestsAdded || undefined,
    lines_added: totalLinesAdded || undefined,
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
      metadata: {
        phaseNumber: phase.number,
        milestone: phase.milestone,
      },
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
      items.push({
        id: `plan-${plan.planId}`,
        type: 'plan',
        label: `${plan.planId}: ${plan.summary}`,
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

  // All Phases section (with selection highlighting)
  const navigableItems = extractNavigableItems(data);
  sections.push(renderAllPhasesInteractive(data, navigableItems, selection));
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

  // Plans (current phase) - get accurate count from roadmap
  const currentPhaseData = data.roadmap.phases.find(
    (p) => p.number === data.state.currentPhase
  );
  const currentPhasePlansComplete = currentPhaseData?.plansComplete ?? 0;
  const currentPhasePlansTotal = currentPhaseData?.plansTotal ?? 0;
  lines.push(
    `  Plans:         ${green(currentPhasePlansComplete.toString())}/${dim(currentPhasePlansTotal.toString())} complete (current phase)`
  );

  return lines.join('\n');
}

/**
 * Renders all phases section with interactive selection, grouped by milestone.
 */
function renderAllPhasesInteractive(
  data: DashboardData,
  navigableItems: NavigableItem[],
  selection: SelectionState
): string {
  const lines: string[] = [];

  lines.push(sectionHeader('All Phases (Press Enter to View Plans)'));
  lines.push('');

  if (navigableItems.length === 0) {
    lines.push(`  ${dim('No phases found')}`);
    return lines.join('\n');
  }

  // Group items by milestone
  const itemsByMilestone = new Map<string, { item: NavigableItem; index: number }[]>();
  navigableItems.forEach((item, idx) => {
    const milestone = item.metadata?.milestone || 'Unknown';
    if (!itemsByMilestone.has(milestone)) {
      itemsByMilestone.set(milestone, []);
    }
    itemsByMilestone.get(milestone)!.push({ item, index: idx });
  });

  // Render each milestone group
  for (const [milestone, items] of itemsByMilestone.entries()) {
    // Determine milestone completion status by checking all phases
    const phasesInMilestone = items
      .map(({ item }) => data.roadmap.phases.find(p => p.number === item.metadata?.phaseNumber))
      .filter((p): p is PhaseInfo => p !== undefined);

    const allComplete = phasesInMilestone.length > 0 && phasesInMilestone.every(p => p.completed);
    const milestoneStatus = allComplete ? green('✓') : yellow('○');

    // Check if milestone is archived
    const isArchived = data.archivedMilestones.has(milestone);
    const archiveLabel = isArchived ? dim(' (archived)') : '';

    lines.push(`  ${milestoneStatus} ${bold(milestone)}${archiveLabel}`);
    lines.push('');

    items.forEach(({ item, index }) => {
      const isSelected = index === selection.selectedIndex;

      // Apply selection highlighting
      let formattedText: string;
      if (isSelected) {
        // Highlight selected item with "►" prefix and green color
        formattedText = `    ${green('►')} ${green(item.label)}`;
      } else {
        // Unselected items show normally
        formattedText = `      ${item.label}`;
      }

      lines.push(formattedText);
    });

    lines.push('');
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

  // Display milestone with duration if available
  const milestone = phase.milestone;
  if (milestone) {
    const durationText = data.milestoneDurations.get(milestone);
    if (durationText) {
      sections.push(`  ${bold('Milestone:')} ${milestone} ${dim(`(Duration: ${durationText})`)}`);
    } else {
      sections.push(`  ${bold('Milestone:')} ${milestone}`);
    }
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

  // Metrics section (if available)
  const waveGroups = data.phaseWaves.get(phaseNumber);
  if (waveGroups && waveGroups.length > 0) {
    const metrics = aggregatePhaseMetrics(waveGroups);
    const hasMetrics = Object.keys(metrics).length > 0;

    if (hasMetrics) {
      sections.push(sectionHeader('Metrics'));
      sections.push('');

      const metricLines: string[] = [];

      if (metrics.duration !== undefined) {
        const hours = Math.floor(metrics.duration / 60);
        const mins = metrics.duration % 60;
        const timeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
        metricLines.push(`  Duration:        ${cyan(timeStr)}`);
      }

      if (metrics.tasks_completed !== undefined) {
        const taskStr = metrics.tasks_planned !== undefined
          ? `${metrics.tasks_completed}/${metrics.tasks_planned}`
          : metrics.tasks_completed.toString();
        metricLines.push(`  Tasks:           ${cyan(taskStr)}`);
      }

      if (metrics.commits !== undefined) {
        metricLines.push(`  Commits:         ${cyan(metrics.commits.toString())}`);
      }

      if (metrics.files_created !== undefined || metrics.files_modified !== undefined) {
        const created = metrics.files_created ?? 0;
        const modified = metrics.files_modified ?? 0;
        metricLines.push(`  Files:           ${cyan(`${created}`)} created, ${cyan(`${modified}`)} modified`);
      }

      if (metrics.tests_added !== undefined) {
        metricLines.push(`  Tests added:     ${cyan(metrics.tests_added.toString())}`);
      }

      if (metrics.lines_added !== undefined) {
        metricLines.push(`  Lines added:     ${cyan(`~${metrics.lines_added}`)}`);
      }

      sections.push(...metricLines);
      sections.push('');
    }
  }

  // Plans section (grouped by wave)
  sections.push(sectionHeader('Plans'));
  sections.push('');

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

        const statusIcon = plan.completed ? green('✓') : yellow('○');

        // Extract first line (title) and Purpose section from summary
        const summaryText = plan.summary || plan.planId;
        const lines = summaryText.split('\n');
        const firstLine = lines[0] || plan.planId;

        // Extract Purpose section only
        let purposeText = '';
        const purposeMatch = summaryText.match(/Purpose:\s*([\s\S]*?)(?=\n\n(?:Output:|$)|$)/i);
        if (purposeMatch) {
          purposeText = purposeMatch[1].trim();
        }

        // Main plan line
        const planText = `${statusIcon} ${plan.planId}: ${firstLine}`;
        let formattedText: string;
        if (isSelected) {
          formattedText = `    ${green('►')} ${green(planText)}`;
        } else {
          formattedText = `      ${plan.completed ? dim(planText) : planText}`;
        }
        sections.push(formattedText);

        // Show Purpose only when selected
        if (isSelected && purposeText) {
          sections.push('');

          // Word wrap the purpose text to fit terminal width
          const maxWidth = 70; // Maximum characters per line
          const indent = '          '; // 10 spaces
          const words = purposeText.split(/\s+/);
          let currentLine = '';

          for (const word of words) {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            if (testLine.length <= maxWidth) {
              currentLine = testLine;
            } else {
              // Output current line and start new one
              if (currentLine) {
                const indentedLine = `${indent}${currentLine}`;
                sections.push(plan.completed ? dim(indentedLine) : indentedLine);
              }
              currentLine = word;
            }
          }

          // Output final line
          if (currentLine) {
            const indentedLine = `${indent}${currentLine}`;
            sections.push(plan.completed ? dim(indentedLine) : indentedLine);
          }

          sections.push('');
        }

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
