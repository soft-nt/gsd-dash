import type { DashboardData } from './types.js';
import { loadDashboardDataViaGsdTools } from '../data/adapter.js';

/**
 * Loads all .planning files and returns a unified DashboardData object.
 *
 * This function delegates to the gsd-tools adapter which handles all
 * data loading and parsing through gsd-tools.js integration.
 *
 * @param planningDir - Path to the .planning directory
 * @returns Promise resolving to DashboardData with all parsed content
 */
export async function loadDashboardData(planningDir: string): Promise<DashboardData> {
  return loadDashboardDataViaGsdTools(planningDir);
}
