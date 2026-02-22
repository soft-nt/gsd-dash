/**
 * Phase directory scanner for GSD projects.
 * Scans .planning/phases/ directory structure to extract phase metadata.
 */

import { readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { PhaseScanResult } from './types.js';

/**
 * Scans the phases directory and returns metadata for each phase.
 *
 * @param planningDir - Path to the .planning directory
 * @returns Array of phase scan results, sorted by phase number
 */
export async function scanPhases(planningDir: string): Promise<PhaseScanResult[]> {
  const phasesDir = join(planningDir, 'phases');

  // Guard: return empty array if phases directory doesn't exist
  if (!existsSync(phasesDir)) {
    return [];
  }

  try {
    // Read all entries in phases directory
    const entries = await readdir(phasesDir, { withFileTypes: true });

    // Filter to directories matching pattern: two digits, dash, name
    const phasePattern = /^\d{2}-.+/;
    const phaseDirectories = entries
      .filter((entry) => entry.isDirectory() && phasePattern.test(entry.name))
      .map((entry) => entry.name);

    // Scan each phase directory
    const results: PhaseScanResult[] = [];

    for (const phaseDirName of phaseDirectories) {
      const phasePath = join(phasesDir, phaseDirName);
      const files = await readdir(phasePath);

      // Extract phase number and name
      const phaseNumber = phaseDirName.substring(0, 2);
      const phaseName = phaseDirName.substring(3); // Everything after "XX-"

      // Filter files by type
      const planFiles = files.filter((f) => f.endsWith('-PLAN.md'));
      const summaryFiles = files.filter((f) => f.endsWith('-SUMMARY.md'));
      const hasVerification = files.some((f) => f.endsWith('-VERIFICATION.md'));
      const hasUat = files.some((f) => f.endsWith('-UAT.md'));

      results.push({
        phaseNumber,
        phaseName,
        planFiles,
        summaryFiles,
        hasVerification,
        hasUat,
      });
    }

    // Sort by phase number ascending
    results.sort((a, b) => a.phaseNumber.localeCompare(b.phaseNumber));

    return results;
  } catch (error) {
    // If any error occurs during scanning, return empty array
    return [];
  }
}
