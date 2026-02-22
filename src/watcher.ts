import { watch, type FSWatcher } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

export interface PlanningWatcher {
  close(): void;
}

export async function watchPlanning(
  planningDir: string,
  onChange: () => void,
  options?: { debounceMs?: number }
): Promise<PlanningWatcher> {
  const debounceMs = options?.debounceMs ?? 300;

  // Verify directory exists
  await validateDirectory(planningDir);

  // Collect all watchers
  const watchers: FSWatcher[] = [];
  let debounceTimer: NodeJS.Timeout | null = null;

  // Debounced callback handler
  const handleChange = () => {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      onChange();
    }, debounceMs);
  };

  // Watch the main planning directory
  watchers.push(watch(planningDir, handleChange));

  // Enumerate and watch subdirectories
  await setupSubdirectoryWatchers(planningDir, handleChange, watchers);

  // Return watcher interface
  return {
    close() {
      // Clear any pending debounce timer
      if (debounceTimer !== null) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }

      // Close all watchers
      for (const watcher of watchers) {
        watcher.close();
      }
    },
  };
}

/**
 * Validates that the planning directory exists and is a directory.
 */
async function validateDirectory(planningDir: string): Promise<void> {
  try {
    const stats = await stat(planningDir);
    if (!stats.isDirectory()) {
      throw new Error(`Path ${planningDir} exists but is not a directory`);
    }
  } catch (err) {
    throw new Error(`Planning directory ${planningDir} does not exist`);
  }
}

/**
 * Sets up watchers for subdirectories.
 * Since recursive: true is not reliably supported on Linux with Node 18,
 * we manually enumerate directories under planningDir and planningDir/phases/*.
 */
async function setupSubdirectoryWatchers(
  planningDir: string,
  handleChange: () => void,
  watchers: FSWatcher[]
): Promise<void> {
  try {
    const entries = await readdir(planningDir, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const subdirPath = join(planningDir, entry.name);
        watchers.push(watch(subdirPath, handleChange));

        // If this is a 'phases' directory, enumerate its subdirectories too
        if (entry.name === 'phases') {
          await watchPhaseSubdirectories(subdirPath, handleChange, watchers);
        }
      }
    }
  } catch (err) {
    // If we can't enumerate subdirectories, still watch the main directory
  }
}

/**
 * Sets up watchers for phase subdirectories.
 */
async function watchPhaseSubdirectories(
  phasesDir: string,
  handleChange: () => void,
  watchers: FSWatcher[]
): Promise<void> {
  try {
    const phaseEntries = await readdir(phasesDir, { withFileTypes: true });
    for (const phaseEntry of phaseEntries) {
      if (phaseEntry.isDirectory()) {
        const phasePath = join(phasesDir, phaseEntry.name);
        watchers.push(watch(phasePath, handleChange));
      }
    }
  } catch (err) {
    // Ignore errors reading phase subdirectories
  }
}
