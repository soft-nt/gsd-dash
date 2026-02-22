/**
 * Public API for the data module.
 *
 * This module provides a clean interface for loading dashboard data
 * using gsd-tools.js integration.
 */

export { loadDashboardDataViaGsdTools } from './adapter.js';
export { analyzeRoadmap, getStateSnapshot, getPhasePlanIndex } from './gsd-tools-client.js';
export type {
  GsdToolsRoadmap,
  GsdPhase,
  GsdMilestone,
  GsdStateSnapshot,
  GsdDecision,
  GsdPhasePlanIndex,
  GsdPlan,
} from './gsd-tools-types.js';
