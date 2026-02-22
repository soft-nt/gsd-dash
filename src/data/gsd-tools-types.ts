/**
 * TypeScript type definitions matching gsd-tools.js JSON output schemas.
 * These interfaces provide type safety when calling gsd-tools.js via shell integration.
 */

/**
 * Milestone metadata from ROADMAP.md
 * Matches: node gsd-tools.js roadmap analyze
 */
export interface GsdMilestone {
  readonly heading: string;
  readonly version: string;
}

/**
 * Phase information from ROADMAP.md with disk status
 * Matches: node gsd-tools.js roadmap analyze
 */
export interface GsdPhase {
  readonly number: string;
  readonly name: string;
  readonly goal: string | null;
  readonly depends_on: string | null;
  readonly plan_count: number;
  readonly summary_count: number;
  readonly has_context: boolean;
  readonly has_research: boolean;
  readonly disk_status: 'complete' | 'partial' | 'planned' | 'researched' | 'discussed' | 'empty' | 'no_directory';
  readonly roadmap_complete: boolean;
}

/**
 * Complete roadmap analysis result
 * Matches: node gsd-tools.js roadmap analyze
 */
export interface GsdToolsRoadmap {
  readonly milestones: readonly GsdMilestone[];
  readonly phases: readonly GsdPhase[];
  readonly phase_count: number;
  readonly completed_phases: number;
  readonly total_plans: number;
  readonly total_summaries: number;
  readonly progress_percent: number;
  readonly current_phase: string | null;
  readonly next_phase: string | null;
}

/**
 * Decision recorded in STATE.md
 * Matches: node gsd-tools.js state-snapshot
 */
export interface GsdDecision {
  readonly phase: string;
  readonly summary: string;
  readonly rationale: string;
}

/**
 * Session continuity information from STATE.md
 * Matches: node gsd-tools.js state-snapshot
 */
export interface GsdSession {
  readonly last_date: string | null;
  readonly stopped_at: string | null;
  readonly resume_file: string | null;
}

/**
 * Complete project state snapshot
 * Matches: node gsd-tools.js state-snapshot
 */
export interface GsdStateSnapshot {
  readonly current_phase: string | null;
  readonly current_phase_name: string | null;
  readonly total_phases: number | null;
  readonly current_plan: string | null;
  readonly total_plans_in_phase: number | null;
  readonly status: string | null;
  readonly progress_percent: number | null;
  readonly last_activity: string | null;
  readonly last_activity_desc: string | null;
  readonly decisions: readonly GsdDecision[];
  readonly blockers: readonly string[];
  readonly paused_at: string | null;
  readonly session: GsdSession;
}

/**
 * Single plan metadata from phase directory
 * Matches: node gsd-tools.js phase-plan-index <phase>
 */
export interface GsdPlan {
  readonly id: string;
  readonly wave: number;
  readonly autonomous: boolean;
  readonly objective: string | null;
  readonly files_modified: readonly string[];
  readonly task_count: number;
  readonly has_summary: boolean;
}

/**
 * Phase plan index with wave groupings
 * Matches: node gsd-tools.js phase-plan-index <phase>
 */
export interface GsdPhasePlanIndex {
  readonly phase: string;
  readonly plans: readonly GsdPlan[];
  readonly waves: Record<string, readonly string[]>;
  readonly incomplete: readonly string[];
  readonly has_checkpoints: boolean;
}
