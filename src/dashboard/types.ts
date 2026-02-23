/**
 * ProjectState represents the current position within a GSD project,
 * extracted from STATE.md.
 */
export interface ProjectState {
  readonly currentPhase: number;
  readonly totalPhases: number;
  readonly phaseName: string;
  readonly currentPlan: number;
  readonly totalPlans: number;
  readonly plansComplete: number;
  readonly status: string;
  readonly progressPercent: number;
  readonly lastActivity: string;
}

/**
 * RequirementItem represents a single requirement entry
 * from REQUIREMENTS.md.
 */
export interface RequirementItem {
  readonly id: string;
  readonly description: string;
  readonly completed: boolean;
}

/**
 * RequirementCategory represents a category of requirements
 * (e.g., "File Parsing", "Status Display").
 */
export interface RequirementCategory {
  readonly name: string;
  readonly total: number;
  readonly completed: number;
  readonly items: readonly RequirementItem[];
}

/**
 * RequirementsSummary represents the overall requirements status,
 * extracted from REQUIREMENTS.md.
 */
export interface RequirementsSummary {
  readonly total: number;
  readonly completed: number;
  readonly pending: number;
  readonly categories: readonly RequirementCategory[];
}

/**
 * PlanEntry represents a single plan within a phase,
 * extracted from ROADMAP.md.
 */
export interface PlanEntry {
  readonly id: string;
  readonly filename: string;
  readonly description: string;
  readonly completed: boolean;
}

/**
 * PhaseInfo represents a phase within the roadmap,
 * extracted from ROADMAP.md.
 */
export interface PhaseInfo {
  readonly number: number;
  readonly name: string;
  readonly goal: string;
  readonly completed: boolean;
  readonly dependsOn: string;
  readonly requirements: readonly string[];
  readonly plansTotal: number;
  readonly plansComplete: number;
  readonly plans: readonly PlanEntry[];
  readonly milestone?: string; // e.g., "v1.0 MVP", "v1.1 Enhanced Detail Views"
}

/**
 * RoadmapData represents the complete roadmap structure,
 * extracted from ROADMAP.md.
 */
export interface RoadmapData {
  readonly overview: string;
  readonly phases: readonly PhaseInfo[];
}

/**
 * PhaseScanResult represents metadata discovered from
 * scanning a phase directory on disk.
 */
export interface PhaseScanResult {
  readonly phaseNumber: string;
  readonly phaseName: string;
  readonly planFiles: readonly string[];
  readonly summaryFiles: readonly string[];
  readonly hasVerification: boolean;
  readonly hasUat: boolean;
}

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
  readonly archivedMilestones: ReadonlySet<string>;  // set of archived milestone names (e.g., "v1.0 MVP")
  readonly milestoneDurations: ReadonlyMap<string, string>;  // map of milestone name → duration text from MILESTONES.md
}
