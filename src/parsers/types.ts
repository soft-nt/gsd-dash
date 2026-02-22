/**
 * Shared TypeScript interfaces for GSD Dashboard parsers.
 * These types represent the structured data extracted from various GSD markdown files.
 */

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
