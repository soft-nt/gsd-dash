#!/usr/bin/env node

import { loadDashboardData, renderDashboard } from './dashboard/index.js';
import { startLiveDashboard } from './live.js';
import { resolve } from 'node:path';

async function main(): Promise<void> {
  // Determine .planning directory location
  // Look for .planning in current working directory
  const planningDir = resolve(process.cwd(), '.planning');

  // Check for --once flag
  const onceMode = process.argv.includes('--once');

  try {
    if (onceMode) {
      // Single-shot mode: print dashboard and exit
      const data = await loadDashboardData(planningDir);
      const output = renderDashboard(data);
      console.log(output);
    } else {
      // Default: live watch mode
      await startLiveDashboard({ planningDir });
    }
  } catch (error) {
    console.error('Error:', (error as Error).message);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('Error:', (error as Error).message);
  process.exit(1);
});
