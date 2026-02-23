import type { DashboardData, WaveGroup } from './types.js';
import {
  bold,
  dim,
  green,
  yellow,
  cyan,
  progressBar,
  sectionHeader,
  statusBadge,
} from './formatter.js';

/**
 * Renders a complete dashboard from DashboardData.
 * Returns a formatted string with all sections.
 * @param data - The dashboard data to render
 * @returns Formatted dashboard string with ANSI colors
 */
export function renderDashboard(data: DashboardData): string {
  const sections: string[] = [];

  // Header section
  sections.push(renderHeader(data));
  sections.push('');

  // Progress section
  sections.push(renderProgress(data));
  sections.push('');

  // Completed Phases section
  sections.push(renderCompletedPhases(data));
  sections.push('');

  // Current Phase section (wave display)
  sections.push(renderCurrentPhase(data));
  sections.push('');

  // Next Action section
  sections.push(renderNextAction(data));
  sections.push('');

  // Remaining Phases section
  sections.push(renderRemainingPhases(data));
  sections.push('');

  // Footer
  sections.push(renderFooter());

  return sections.join('\n');
}

/**
 * Renders the header section with phase name, goal, and progress bar.
 */
function renderHeader(data: DashboardData): string {
  const lines: string[] = [];

  lines.push(sectionHeader('GSD Dashboard'));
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

  // Requirements
  lines.push(
    `  Requirements:  ${green(data.requirements.completed.toString())}/${dim(data.requirements.total.toString())} done`
  );

  return lines.join('\n');
}

/**
 * Renders the completed phases section grouped by milestone.
 */
function renderCompletedPhases(data: DashboardData): string {
  const lines: string[] = [];

  lines.push(sectionHeader('Completed Phases'));
  lines.push('');

  const completedPhases = data.roadmap.phases.filter((p) => p.completed);

  if (completedPhases.length === 0) {
    lines.push(`  ${dim('No phases completed yet')}`);
  } else {
    // Group phases by milestone
    const phasesByMilestone = new Map<string, typeof completedPhases>();
    for (const phase of completedPhases) {
      const milestone = phase.milestone || 'Unknown';
      if (!phasesByMilestone.has(milestone)) {
        phasesByMilestone.set(milestone, []);
      }
      phasesByMilestone.get(milestone)!.push(phase);
    }

    // Render each milestone group
    for (const [milestone, phases] of phasesByMilestone.entries()) {
      // Calculate milestone status - all phases in this section are completed
      const allComplete = phases.every(p => p.completed);
      const milestoneStatus = allComplete ? green('✓') : yellow('○');

      // Check if milestone is archived
      const isArchived = data.archivedMilestones.has(milestone);
      const archiveLabel = isArchived ? dim(' (archived)') : '';

      lines.push(`  ${milestoneStatus} ${bold(milestone)}${archiveLabel}`);
      lines.push('');

      for (const phase of phases) {
        const status = green('✓');
        lines.push(
          `    ${status} Phase ${phase.number}: ${bold(phase.name)}`
        );

        if (phase.goal) {
          lines.push(`      ${dim(phase.goal)}`);
        }

        // Show plan count
        const planCount = phase.plansTotal ?? phase.plans.length;
        const completedCount = phase.plansComplete ?? phase.plans.filter((p) => p.completed).length;
        lines.push(`      Plans: ${green(completedCount.toString())}/${planCount}`);
        lines.push('');
      }
    }
  }

  return lines.join('\n');
}

/**
 * Renders the current phase section with wave groupings.
 */
function renderCurrentPhase(data: DashboardData): string {
  const lines: string[] = [];

  lines.push(sectionHeader('Current Phase'));
  lines.push('');

  if (data.currentPhaseWaves.length === 0) {
    lines.push(`  ${dim('No plan files found')}`);
    return lines.join('\n');
  }

  // Render each wave group
  for (const waveGroup of data.currentPhaseWaves) {
    lines.push(renderWaveGroup(waveGroup, data));
  }

  return lines.join('\n');
}

/**
 * Renders a single wave group with its plans.
 */
function renderWaveGroup(waveGroup: WaveGroup, data: DashboardData): string {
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

  // Build plan descriptions
  const planDescriptions = waveGroup.plans
    .map((plan) => {
      // Find matching plan in roadmap for description
      const currentPhase = data.roadmap.phases.find(
        (p) => p.number === data.state.currentPhase
      );
      const roadmapPlan = currentPhase?.plans.find((p) => p.id === plan.planId);
      const description = roadmapPlan?.description || plan.planId;

      // Format: completed plans are dim, incomplete are normal
      const text = `${plan.planId} ${description}`;
      return plan.completed ? dim(text) : text;
    })
    .join(', ');

  return `  Wave ${waveGroup.wave}:  ${waveStatus}  ${planDescriptions}`;
}

/**
 * Renders the next action section.
 */
function renderNextAction(data: DashboardData): string {
  const lines: string[] = [];

  lines.push(sectionHeader('Next Action'));
  lines.push('');

  // Determine next action based on state
  const allPhasesComplete = data.roadmap.phases.every((p) => p.completed);

  if (allPhasesComplete) {
    lines.push(`  ${bold(green('All phases complete!'))}`);
  } else if (data.state.status === 'Complete' && data.state.plansComplete === data.state.totalPlans) {
    // Current phase is done, suggest next phase
    const nextPhase = data.roadmap.phases.find(
      (p) => p.number === data.state.currentPhase + 1
    );
    if (nextPhase) {
      const command = `/gsd:plan-phase ${nextPhase.number.toString().padStart(2, '0')}-${nextPhase.name.toLowerCase().replace(/\s+/g, '-')}`;
      lines.push(`  ▸ Run: ${cyan(command)}`);
    }
  } else if (data.state.totalPlans > 0 && data.state.plansComplete < data.state.totalPlans) {
    // Has plans but not all complete, suggest execute
    const currentPhase = data.roadmap.phases.find(
      (p) => p.number === data.state.currentPhase
    );
    if (currentPhase) {
      const command = `/gsd:execute-phase ${currentPhase.number.toString().padStart(2, '0')}-${currentPhase.name.toLowerCase().replace(/\s+/g, '-')}`;
      lines.push(`  ▸ Run: ${cyan(command)}`);
    }
  } else {
    // No plans, suggest planning
    const currentPhase = data.roadmap.phases.find(
      (p) => p.number === data.state.currentPhase
    );
    if (currentPhase) {
      const command = `/gsd:plan-phase ${currentPhase.number.toString().padStart(2, '0')}-${currentPhase.name.toLowerCase().replace(/\s+/g, '-')}`;
      lines.push(`  ▸ Run: ${cyan(command)}`);
    }
  }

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
      // Use plansTotal/plansComplete from parser (includes checklist counts)
      // Fall back to plans array length if not available
      const planCount = phase.plansTotal ?? phase.plans.length;
      const completedCount = phase.plansComplete ?? phase.plans.filter((p) => p.completed).length;
      lines.push(`    Plans: ${completedCount}/${planCount}`);
      lines.push('');
    }
  }

  return lines.join('\n');
}

/**
 * Renders the footer line.
 */
function renderFooter(): string {
  return dim('━'.repeat(50));
}
