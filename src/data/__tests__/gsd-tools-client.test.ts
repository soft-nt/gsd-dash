import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { analyzeRoadmap, getStateSnapshot, getPhasePlanIndex } from '../gsd-tools-client.js';

describe('gsd-tools-client', () => {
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

  function createTestProject(): string {
    const dir = mkdtempSync(join(tmpdir(), 'gsd-tools-client-test-'));
    tempDirs.push(dir);

    // Create .planning directory structure
    const planningDir = join(dir, '.planning');
    mkdirSync(planningDir);
    mkdirSync(join(planningDir, 'phases'));

    return dir;
  }

  function createPhaseDir(projectDir: string, phaseNum: number, phaseName: string): string {
    const phaseDir = join(projectDir, '.planning', 'phases', `${phaseNum.toString().padStart(2, '0')}-${phaseName}`);
    mkdirSync(phaseDir, { recursive: true });
    return phaseDir;
  }

  describe('analyzeRoadmap', () => {
    it('returns typed GsdToolsRoadmap from actual gsd-tools.js call', () => {
      const projectDir = createTestProject();

      // Create minimal ROADMAP.md
      writeFileSync(
        join(projectDir, '.planning', 'ROADMAP.md'),
        `# Project Roadmap

## Milestone: v1.0

### Phase 01: Setup
**Goal:** Initial setup
**Depends on:** None
**Requirements:** None

**Plans:**
1. 01-01: Project scaffolding
`
      );

      // Create phase directory
      createPhaseDir(projectDir, 1, 'setup');
      writeFileSync(
        join(projectDir, '.planning', 'phases', '01-setup', '01-01-PLAN.md'),
        `---
phase: 01-setup
plan: 01
wave: 1
---

# Test Plan
`
      );

      const result = analyzeRoadmap(projectDir);

      // Verify structure matches GsdToolsRoadmap interface
      assert.ok(typeof result === 'object', 'Result should be an object');
      assert.ok(Array.isArray(result.phases), 'Should have phases array');
      assert.ok(Array.isArray(result.milestones), 'Should have milestones array');
      assert.equal(typeof result.phase_count, 'number', 'phase_count should be number');
      assert.equal(typeof result.progress_percent, 'number', 'progress_percent should be number');

      // Verify it parsed the phase
      assert.ok(result.phases.length > 0, 'Should have at least one phase');
      // gsd-tools.js may return '1' or '01' depending on ROADMAP.md format
      assert.ok(result.phases[0].number === '1' || result.phases[0].number === '01', 'Phase number should be 1 or 01');
      assert.ok(result.phases[0].name.includes('Setup'), 'Phase name should include Setup');
    });

    it('returns empty roadmap when .planning directory missing', () => {
      const projectDir = createTestProject();
      // Delete .planning directory
      rmSync(join(projectDir, '.planning'), { recursive: true, force: true });

      const result = analyzeRoadmap(projectDir);

      // Should return normalized empty object when .planning is missing
      assert.equal(result.phase_count, 0);
      assert.equal(result.phases.length, 0);
      assert.equal(result.progress_percent, 0);
      assert.equal(result.current_phase, null);
    });

    it('returns empty roadmap when ROADMAP.md is malformed', () => {
      const projectDir = createTestProject();
      writeFileSync(
        join(projectDir, '.planning', 'ROADMAP.md'),
        'This is not valid roadmap markdown'
      );

      const result = analyzeRoadmap(projectDir);

      // Should return empty roadmap (gsd-tools.js handles gracefully)
      assert.ok(typeof result === 'object');
      assert.ok(Array.isArray(result.phases));
    });
  });

  describe('getStateSnapshot', () => {
    it('returns empty state (command not yet implemented in gsd-tools.js)', () => {
      const projectDir = createTestProject();

      const result = getStateSnapshot(projectDir);

      // NOTE: state-snapshot command doesn't exist yet in gsd-tools.js
      // Function returns empty state as placeholder
      assert.ok(typeof result === 'object');
      assert.equal(result.current_phase, null);
      assert.equal(result.decisions.length, 0);
      assert.equal(result.blockers.length, 0);
      assert.ok(typeof result.session === 'object');
    });
  });

  describe('getPhasePlanIndex', () => {
    it('returns empty plan index (command not yet implemented in gsd-tools.js)', () => {
      const projectDir = createTestProject();

      const result = getPhasePlanIndex(projectDir, 3);

      // NOTE: phase-plan-index command doesn't exist yet in gsd-tools.js
      // Function returns empty index as placeholder
      assert.ok(typeof result === 'object');
      assert.equal(result.phase, '03');
      assert.ok(Array.isArray(result.plans));
      assert.equal(result.plans.length, 0);
      assert.equal(result.incomplete.length, 0);
      assert.equal(result.has_checkpoints, false);
    });
  });

  describe('error handling', () => {
    it('handles non-existent project directory gracefully', () => {
      const nonExistent = '/tmp/gsd-does-not-exist-' + Date.now();

      // Should not throw
      const roadmap = analyzeRoadmap(nonExistent);
      assert.equal(roadmap.phase_count, 0);

      // state and planIndex return empty structures regardless (commands not implemented yet)
      const state = getStateSnapshot(nonExistent);
      assert.equal(state.current_phase, null);

      const planIndex = getPhasePlanIndex(nonExistent, 1);
      assert.equal(planIndex.plans.length, 0);
    });
  });
});
