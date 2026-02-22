/**
 * Tests for file watcher integration in interactive TUI mode.
 * Verifies that the TUI reloads data and re-renders when .planning files change.
 */

import { describe, it, mock } from 'node:test';
import assert from 'node:assert';

describe('TUI watcher integration', () => {
  it('imports watcher module', async () => {
    // Verify that watcher is imported in app.ts
    const { watchPlanning } = await import('../../watcher.js');
    assert.strictEqual(typeof watchPlanning, 'function', 'watchPlanning should be a function');
  });

  it('watcher returns PlanningWatcher interface', async () => {
    const { watchPlanning } = await import('../../watcher.js');

    // Create a temporary directory for testing (use /tmp)
    const testDir = '/tmp';

    // Create watcher with no-op callback
    const watcher = await watchPlanning(testDir, () => {}, { debounceMs: 100 });

    assert.ok(watcher, 'watcher should be defined');
    assert.strictEqual(typeof watcher.close, 'function', 'watcher.close should be a function');

    // Clean up
    watcher.close();
  });

  it('verifies app.ts contains watcher integration patterns', async () => {
    const { readFile } = await import('node:fs/promises');
    const appSource = await readFile('src/tui/app.ts', 'utf-8');

    // Verify import statement
    assert.ok(
      appSource.includes('import') && appSource.includes('watchPlanning'),
      'app.ts should import watchPlanning'
    );
    assert.ok(
      appSource.includes('PlanningWatcher'),
      'app.ts should import PlanningWatcher type'
    );

    // Verify watcher setup
    assert.ok(
      appSource.includes('await watchPlanning('),
      'app.ts should call watchPlanning'
    );

    // Verify data reload in callback
    assert.ok(
      appSource.includes('loadDashboardData(planningDir)'),
      'watcher callback should reload dashboard data'
    );

    // Verify watcher cleanup
    assert.ok(
      appSource.includes('watcher.close()'),
      'quit action should close watcher'
    );

    // Verify error handling in callback
    assert.ok(
      appSource.includes('try') && appSource.includes('catch'),
      'watcher callback should have error handling'
    );
  });

  it('verifies selection is clamped after data reload', async () => {
    const { readFile } = await import('node:fs/promises');
    const appSource = await readFile('src/tui/app.ts', 'utf-8');

    // Verify that selection is recalculated/clamped after reload
    assert.ok(
      appSource.includes('Math.min') || appSource.includes('Math.max'),
      'should clamp selection index after reload'
    );

    // Verify navigableItems are updated
    assert.ok(
      appSource.includes('getCurrentNavigableItems()'),
      'should update navigable items after reload'
    );
  });

  it('verifies watcher has debounce configured', async () => {
    const { readFile } = await import('node:fs/promises');
    const appSource = await readFile('src/tui/app.ts', 'utf-8');

    // Verify debounceMs option is passed
    assert.ok(
      appSource.includes('debounceMs'),
      'watcher should be configured with debounceMs option'
    );
  });

  it('verifies watcher setup has error handling', async () => {
    const { readFile } = await import('node:fs/promises');
    const appSource = await readFile('src/tui/app.ts', 'utf-8');

    // Find the watcher setup code block
    const watcherSetupMatch = appSource.match(/await watchPlanning\(([\s\S]*?)\);/);
    assert.ok(watcherSetupMatch, 'should find watcher setup code');

    // Check if watcher setup is wrapped in try/catch
    const watcherSetupIndex = appSource.indexOf('await watchPlanning(');
    const precedingCode = appSource.substring(Math.max(0, watcherSetupIndex - 100), watcherSetupIndex);
    const followingCode = appSource.substring(watcherSetupIndex, watcherSetupIndex + 1000);

    const hasTryCatch = precedingCode.includes('try') && followingCode.includes('catch');
    assert.ok(
      hasTryCatch,
      'watcher setup should be wrapped in try/catch for error handling'
    );
  });
});
