import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { scanPhases } from '../phase-scanner.js';

describe('scanPhases', () => {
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
    const dir = mkdtempSync(join(tmpdir(), 'gsd-test-'));
    tempDirs.push(dir);
    return dir;
  }

  it('should scan phase directories', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    mkdirSync(phasesDir);

    // Create phase directories
    const phase01 = join(phasesDir, '01-setup');
    const phase02 = join(phasesDir, '02-parsing');
    mkdirSync(phase01);
    mkdirSync(phase02);

    // Add files
    writeFileSync(join(phase01, '01-01-PLAN.md'), 'plan content');
    writeFileSync(join(phase01, '01-01-SUMMARY.md'), 'summary content');
    writeFileSync(join(phase02, '02-01-PLAN.md'), 'plan content');

    const result = await scanPhases(tempDir);

    assert.equal(result.length, 2);
    assert.equal(result[0].phaseNumber, '01');
    assert.equal(result[0].phaseName, 'setup');
    assert.equal(result[1].phaseNumber, '02');
    assert.equal(result[1].phaseName, 'parsing');
  });

  it('should count plan files', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    mkdirSync(phasesDir);

    const phase01 = join(phasesDir, '01-test');
    mkdirSync(phase01);

    writeFileSync(join(phase01, '01-01-PLAN.md'), 'plan 1');
    writeFileSync(join(phase01, '01-02-PLAN.md'), 'plan 2');

    const result = await scanPhases(tempDir);

    assert.equal(result.length, 1);
    assert.equal(result[0].planFiles.length, 2);
    assert.deepEqual(result[0].planFiles, ['01-01-PLAN.md', '01-02-PLAN.md']);
  });

  it('should count summary files', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    mkdirSync(phasesDir);

    const phase01 = join(phasesDir, '01-test');
    mkdirSync(phase01);

    writeFileSync(join(phase01, '01-01-SUMMARY.md'), 'summary 1');

    const result = await scanPhases(tempDir);

    assert.equal(result.length, 1);
    assert.equal(result[0].summaryFiles.length, 1);
    assert.deepEqual(result[0].summaryFiles, ['01-01-SUMMARY.md']);
  });

  it('should detect verification file', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    mkdirSync(phasesDir);

    const phase01 = join(phasesDir, '01-test');
    mkdirSync(phase01);

    writeFileSync(join(phase01, '01-VERIFICATION.md'), 'verification');

    const result = await scanPhases(tempDir);

    assert.equal(result.length, 1);
    assert.equal(result[0].hasVerification, true);
  });

  it('should detect UAT file', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    mkdirSync(phasesDir);

    const phase01 = join(phasesDir, '01-test');
    mkdirSync(phase01);

    writeFileSync(join(phase01, '01-UAT.md'), 'uat content');

    const result = await scanPhases(tempDir);

    assert.equal(result.length, 1);
    assert.equal(result[0].hasUat, true);
  });

  it('should extract phase number and name', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    mkdirSync(phasesDir);

    const phase = join(phasesDir, '02-file-parsing-engine');
    mkdirSync(phase);

    const result = await scanPhases(tempDir);

    assert.equal(result.length, 1);
    assert.equal(result[0].phaseNumber, '02');
    assert.equal(result[0].phaseName, 'file-parsing-engine');
  });

  it('should return empty array for missing directory', async () => {
    const tempDir = createTempDir();
    // Don't create phases directory

    const result = await scanPhases(tempDir);

    assert.deepEqual(result, []);
  });

  it('should ignore non-phase directories', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    mkdirSync(phasesDir);

    // Create non-matching directories
    mkdirSync(join(phasesDir, '.git'));
    mkdirSync(join(phasesDir, 'notes'));
    mkdirSync(join(phasesDir, '1-wrong')); // Not 2 digits

    // Create valid phase
    mkdirSync(join(phasesDir, '01-valid'));

    const result = await scanPhases(tempDir);

    assert.equal(result.length, 1);
    assert.equal(result[0].phaseNumber, '01');
    assert.equal(result[0].phaseName, 'valid');
  });

  it('should sort results by phase number', async () => {
    const tempDir = createTempDir();
    const phasesDir = join(tempDir, 'phases');
    mkdirSync(phasesDir);

    // Create in non-sorted order
    mkdirSync(join(phasesDir, '03-third'));
    mkdirSync(join(phasesDir, '01-first'));
    mkdirSync(join(phasesDir, '02-second'));

    const result = await scanPhases(tempDir);

    assert.equal(result.length, 3);
    assert.equal(result[0].phaseNumber, '01');
    assert.equal(result[1].phaseNumber, '02');
    assert.equal(result[2].phaseNumber, '03');
  });
});
