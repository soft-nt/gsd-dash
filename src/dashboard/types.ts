import type { ProjectState, RoadmapData, RequirementsSummary, PhaseScanResult } from '../parsers/index.js';

/** Metrics extracted from plan SUMMARY files */
export interface PlanMetrics {
  readonly duration?: number;           // minutes
  readonly tasks_completed?: number;
  readonly tasks_planned?: number;
  readonly commits?: number;
  readonly files_created?: number;
  readonly files_modified?: number;
  readonly tests_added?: number;
  readonly lines_added?: number;
  readonly completed_date?: string;
}

/** A single plan with its wave assignment and completion status */
export interface WavePlan {
  readonly planId: string;       // e.g. "03-01"
  readonly filename: string;     // e.g. "03-01-PLAN.md"
  readonly wave: number;         // wave number from frontmatter (default 1 if not found)
  readonly completed: boolean;   // from roadmap plan entry or summary file existence
  readonly summary: string;      // one-liner from SUMMARY.md or description from PLAN.md
  readonly metrics?: PlanMetrics; // metrics from SUMMARY.md frontmatter (only for completed plans)
}

/** A group of plans sharing the same wave number */
export interface WaveGroup {
  readonly wave: number;
  readonly plans: readonly WavePlan[];
  readonly allComplete: boolean;  // true if every plan in wave is completed
}

export interface DashboardData {
  readonly state: ProjectState;
  readonly roadmap: RoadmapData;
  readonly requirements: RequirementsSummary;
  readonly phaseScans: readonly PhaseScanResult[];
  readonly currentPhaseWaves: readonly WaveGroup[];  // wave groupings for the current phase (legacy - use phaseWaves instead)
  readonly phaseWaves: ReadonlyMap<number, readonly WaveGroup[]>;  // wave groupings for all phases, keyed by phase number
}
