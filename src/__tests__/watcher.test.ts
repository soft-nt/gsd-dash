import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { watchPlanning } from '../watcher.js';

describe('watchPlanning', () => {
  const tempDirs: string[] = [];

  after(() => {
    // Clean up all temp directories
    tempDirs.forEach((dir) => {
      try {
        rmSync(dir, { recursive: true, force: true });
      } catch (err) {
        // Ignore cleanup errors
      }
    });
  });

  function createTempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), 'gsd-watcher-test-'));
    tempDirs.push(dir);
    return dir;
  }

  it('should call onChange when a file is created in planning directory', async () => {
    const tempDir = createTempDir();
    let callCount = 0;

    const watcher = await watchPlanning(tempDir, () => {
      callCount++;
    });

    // Write a file to trigger the watcher
    writeFileSync(join(tempDir, 'test.md'), 'content');

    // Wait for debounce period + buffer
    await new Promise((resolve) => setTimeout(resolve, 400));

    watcher.close();

    assert.equal(callCount, 1, 'onChange should be called once');
  });

  it('should call onChange when a file is created in subdirectory', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    const phase01Dir = join(phasesDir, '01-test');
    mkdirSync(phasesDir);
    mkdirSync(phase01Dir);

    let callCount = 0;

    const watcher = await watchPlanning(tempDir, () => {
      callCount++;
    });

    // Write a file to subdirectory
    writeFileSync(join(phase01Dir, 'plan.md'), 'content');

    // Wait for debounce period + buffer
    await new Promise((resolve) => setTimeout(resolve, 400));

    watcher.close();

    assert.equal(callCount, 1, 'onChange should be called once for subdirectory change');
  });

  it('should debounce multiple rapid changes into single callback', async () => {
    const tempDir = createTempDir();
    let callCount = 0;

    const watcher = await watchPlanning(tempDir, () => {
      callCount++;
    }, { debounceMs: 300 });

    // Trigger 5 rapid file writes within 100ms
    for (let i = 0; i < 5; i++) {
      writeFileSync(join(tempDir, `test-${i}.md`), `content ${i}`);
      await new Promise((resolve) => setTimeout(resolve, 20));
    }

    // Wait for debounce period + buffer
    await new Promise((resolve) => setTimeout(resolve, 400));

    watcher.close();

    assert.equal(callCount, 1, 'onChange should be called exactly once despite multiple rapid changes');
  });

  it('should stop watching after close is called', async () => {
    const tempDir = createTempDir();
    let callCount = 0;

    const watcher = await watchPlanning(tempDir, () => {
      callCount++;
    });

    // Close the watcher immediately
    watcher.close();

    // Write a file after closing
    writeFileSync(join(tempDir, 'test.md'), 'content');

    // Wait to ensure no callback happens
    await new Promise((resolve) => setTimeout(resolve, 400));

    assert.equal(callCount, 0, 'onChange should not be called after close');
  });

  it('should throw error for non-existent directory', async () => {
    const nonExistentDir = join(tmpdir(), 'gsd-does-not-exist-' + Date.now());

    await assert.rejects(
      async () => {
        await watchPlanning(nonExistentDir, () => {});
      },
      {
        message: /does not exist/i,
      }
    );
  });

  it('should handle custom debounce period', async () => {
    const tempDir = createTempDir();
    let callCount = 0;
    const startTime = Date.now();
    let callTime = 0;

    const watcher = await watchPlanning(tempDir, () => {
      callCount++;
      callTime = Date.now();
    }, { debounceMs: 100 });

    writeFileSync(join(tempDir, 'test.md'), 'content');

    // Wait for custom debounce period + buffer
    await new Promise((resolve) => setTimeout(resolve, 200));

    watcher.close();

    assert.equal(callCount, 1, 'onChange should be called once');
    const elapsed = callTime - startTime;
    assert.ok(elapsed >= 100, `Callback should fire after debounce period (elapsed: ${elapsed}ms)`);
  });

  it('should watch multiple subdirectories under phases', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    const phase01Dir = join(phasesDir, '01-first');
    const phase02Dir = join(phasesDir, '02-second');
    mkdirSync(phasesDir);
    mkdirSync(phase01Dir);
    mkdirSync(phase02Dir);

    let callCount = 0;

    const watcher = await watchPlanning(tempDir, () => {
      callCount++;
    });

    // Write to first subdirectory
    writeFileSync(join(phase01Dir, 'test1.md'), 'content 1');

    // Wait for debounce
    await new Promise((resolve) => setTimeout(resolve, 400));

    // Write to second subdirectory
    writeFileSync(join(phase02Dir, 'test2.md'), 'content 2');

    // Wait for debounce
    await new Promise((resolve) => setTimeout(resolve, 400));

    watcher.close();

    assert.equal(callCount, 2, 'onChange should be called for each subdirectory change');
  });
});
