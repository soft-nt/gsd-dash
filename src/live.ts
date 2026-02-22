import { watchPlanning } from './watcher.js';
import { loadDashboardData, renderDashboard } from './dashboard/index.js';
import { dim } from './dashboard/formatter.js';
import process from 'node:process';

export interface LiveDashboardOptions {
  planningDir: string;
  debounceMs?: number; // default 300ms
}

/**
 * Starts a live dashboard that watches the .planning directory
 * and automatically refreshes the display when files change.
 * @param options - Configuration options for the live dashboard
 */
export async function startLiveDashboard(
  options: LiveDashboardOptions
): Promise<void> {
  const { planningDir, debounceMs = 300 } = options;

  // Initial render
  await renderDashboardScreen(planningDir);

  // Setup watch loop with onChange callback
  const watcher = await watchPlanning(
    planningDir,
    async () => {
      try {
        await renderDashboardScreen(planningDir);
      } catch (error) {
        console.error('Error updating dashboard:', (error as Error).message);
        // Don't crash - wait for next change event
      }
    },
    { debounceMs }
  );

  // Graceful shutdown handlers
  const cleanup = () => {
    watcher.close();
    console.log(dim('\nDashboard stopped.'));
    process.exit(0);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  // Keep process alive until signal received
  await new Promise(() => {});
}

/**
 * Clears the terminal, renders the dashboard, and displays watching message.
 */
async function renderDashboardScreen(planningDir: string): Promise<void> {
  // Clear terminal (ANSI clear screen + cursor home)
  process.stdout.write('\x1Bc');

  // Load and render dashboard
  const data = await loadDashboardData(planningDir);
  const output = renderDashboard(data);

  // Print dashboard
  console.log(output);

  // Add footer with watching message and timestamp
  const timestamp = new Date().toLocaleTimeString();
  console.log(dim(`\nWatching .planning/ for changes... (Ctrl+C to exit)`));
  console.log(dim(`Last refresh: ${timestamp}`));
}
