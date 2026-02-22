import { describe, it, after } from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadDashboardData } from '../data-loader.js';

describe('loadDashboardData', () => {
  const tempDirs: string[] = [];

  after(() => {
    // Clean up all temp directories
    for (const dir of tempDirs) {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  function createTempDir(): string {
    const dir = mkdtempSync(join(tmpdir(), 'gsd-dash-test-'));
    tempDirs.push(dir);
    return dir;
  }

  it('should return DashboardData with all fields populated', async () => {
    const tempDir = createTempDir();

    // Create STATE.md
    writeFileSync(
      join(tempDir, 'STATE.md'),
      `# Project State

## Current Position

Phase: 2 of 4 (File Parsing Engine)
Plan: 3 of 3 complete
Status: Complete

Progress: [██████████] 100% (Phase 2)`
    );

    // Create ROADMAP.md
    writeFileSync(
      join(tempDir, 'ROADMAP.md'),
      `# Project Roadmap

## Overview

Test project roadmap.

## Phase Checklist

- [x] **Phase 1: Project Setup**
- [ ] **Phase 2: File Parsing Engine**

## Phase 1: Project Setup

**Goal:** Initialize project structure.
**Depends on:** None
**Requirements:** REQ-001, REQ-002

| Plan | File | Description | Status |
|------|------|-------------|--------|
| 01 | 01-01-PLAN.md | Setup workspace | ✓ |`
    );

    // Create REQUIREMENTS.md
    writeFileSync(
      join(tempDir, 'REQUIREMENTS.md'),
      `# Requirements

## v1 Requirements

### File Parsing

- [x] **REQ-001**: Parse STATE.md
- [ ] **REQ-002**: Parse ROADMAP.md`
    );

    // Create phases directory with a test phase
    const phasesDir = join(tempDir, 'phases');
    const phaseDir = join(phasesDir, '01-project-setup');
    mkdirSync(phaseDir, { recursive: true });
    writeFileSync(join(phaseDir, '01-01-PLAN.md'), 'Test plan content');

    const data = await loadDashboardData(tempDir);

    // Verify all fields are present
    assert.strictEqual(typeof data.state, 'object', 'state should be an object');
    assert.strictEqual(data.state.currentPhase, 2, 'state should parse current phase');

    assert.strictEqual(typeof data.roadmap, 'object', 'roadmap should be an object');
    assert.ok(data.roadmap.phases.length > 0, 'roadmap should have phases');

    assert.strictEqual(typeof data.requirements, 'object', 'requirements should be an object');
    assert.strictEqual(data.requirements.total, 2, 'requirements should count total');

    assert.ok(Array.isArray(data.phaseScans), 'phaseScans should be an array');
    assert.strictEqual(data.phaseScans.length, 1, 'phaseScans should include the test phase');

    assert.ok(Array.isArray(data.currentPhaseWaves), 'currentPhaseWaves should be an array');
  });

  it('should handle missing files gracefully', async () => {
    const tempDir = createTempDir();
    // Empty directory - no files

    const data = await loadDashboardData(tempDir);

    // Should return defaults without throwing
    assert.strictEqual(data.state.totalPhases, 0, 'state should default to 0 phases');
    assert.strictEqual(data.roadmap.phases.length, 0, 'roadmap should default to empty phases');
    assert.strictEqual(data.requirements.total, 0, 'requirements should default to 0 total');
    assert.strictEqual(data.phaseScans.length, 0, 'phaseScans should default to empty array');
    assert.strictEqual(data.currentPhaseWaves.length, 0, 'currentPhaseWaves should default to empty');
  });

  it('should handle partial files', async () => {
    const tempDir = createTempDir();

    // Only create STATE.md
    writeFileSync(
      join(tempDir, 'STATE.md'),
      `# Project State

## Current Position

Phase: 1 of 3 (Test Phase)
Plan: 1 of 2 complete
Status: Active

Progress: [█████░░░░░] 50% (Phase 1)`
    );

    const data = await loadDashboardData(tempDir);

    // State should be parsed
    assert.strictEqual(data.state.currentPhase, 1, 'state should parse correctly');
    assert.strictEqual(data.state.phaseName, 'Test Phase', 'state should include phase name');

    // Other fields should have defaults
    assert.strictEqual(data.roadmap.phases.length, 0, 'roadmap should default to empty');
    assert.strictEqual(data.requirements.total, 0, 'requirements should default to 0');
  });

  it('should include phase scan results', async () => {
    const tempDir = createTempDir();

    // Create basic STATE.md
    writeFileSync(
      join(tempDir, 'STATE.md'),
      `# Project State

## Current Position

Phase: 1 of 1 (Test)
Plan: 1 of 1 complete
Status: Active

Progress: [██████████] 100%`
    );

    // Create phases directory with test phase
    const phaseDir = join(tempDir, 'phases', '01-test');
    mkdirSync(phaseDir, { recursive: true });
    writeFileSync(join(phaseDir, '01-01-PLAN.md'), 'Plan content');
    writeFileSync(join(phaseDir, '01-01-SUMMARY.md'), 'Summary content');

    const data = await loadDashboardData(tempDir);

    assert.strictEqual(data.phaseScans.length, 1, 'should scan one phase');
    assert.strictEqual(data.phaseScans[0].phaseNumber, '01', 'should extract phase number');
    assert.strictEqual(data.phaseScans[0].phaseName, 'test', 'should extract phase name');
    assert.strictEqual(data.phaseScans[0].planFiles.length, 1, 'should find plan file');
    assert.strictEqual(data.phaseScans[0].summaryFiles.length, 1, 'should find summary file');
  });

  it('should build wave groupings for current phase', async () => {
    const tempDir = createTempDir();

    // Create STATE.md pointing to phase 1
    writeFileSync(
      join(tempDir, 'STATE.md'),
      `# Project State

## Current Position

Phase: 1 of 1 (Test Phase)
Plan: 2 of 2 complete
Status: Active

Progress: [██████████] 100%`
    );

    // Create ROADMAP.md with phase 1 plans
    writeFileSync(
      join(tempDir, 'ROADMAP.md'),
      `# Project Roadmap

## Overview

Test roadmap

## Phase Checklist

- [ ] **Phase 1: Test Phase**

## Phase 1: Test Phase

**Goal:** Test wave grouping
**Depends on:** None
**Requirements:** None

| Plan | File | Description | Status |
|------|------|-------------|--------|
| 01 | 01-01-PLAN.md | First plan | ✓ |
| 02 | 01-02-PLAN.md | Second plan | |`
    );

    // Create phases directory with two plans
    const phaseDir = join(tempDir, 'phases', '01-test-phase');
    mkdirSync(phaseDir, { recursive: true });

    // Plan 1 with wave 1
    writeFileSync(
      join(phaseDir, '01-01-PLAN.md'),
      `---
phase: 01-test-phase
plan: 01
type: tdd
wave: 1
---

# Plan 01-01`
    );

    // Plan 2 with wave 2
    writeFileSync(
      join(phaseDir, '01-02-PLAN.md'),
      `---
phase: 01-test-phase
plan: 02
type: tdd
wave: 2
---

# Plan 01-02`
    );

    // Create summary file for plan 01-01 to mark it complete
    writeFileSync(join(phaseDir, '01-01-SUMMARY.md'), 'Summary for plan 01-01');

    const data = await loadDashboardData(tempDir);

    // Verify wave groupings
    assert.strictEqual(data.currentPhaseWaves.length, 2, 'should have 2 wave groups');

    const wave1 = data.currentPhaseWaves[0];
    assert.strictEqual(wave1.wave, 1, 'first group should be wave 1');
    assert.strictEqual(wave1.plans.length, 1, 'wave 1 should have 1 plan');
    assert.strictEqual(wave1.plans[0].planId, '01-01', 'wave 1 plan should be 01-01');
    assert.strictEqual(wave1.plans[0].completed, true, 'plan 01-01 should be completed');
    assert.strictEqual(wave1.allComplete, true, 'wave 1 should be all complete');

    const wave2 = data.currentPhaseWaves[1];
    assert.strictEqual(wave2.wave, 2, 'second group should be wave 2');
    assert.strictEqual(wave2.plans.length, 1, 'wave 2 should have 1 plan');
    assert.strictEqual(wave2.plans[0].planId, '01-02', 'wave 2 plan should be 01-02');
    assert.strictEqual(wave2.plans[0].completed, false, 'plan 01-02 should not be completed');
    assert.strictEqual(wave2.allComplete, false, 'wave 2 should not be all complete');
  });

  it('should return empty wave groupings when no plan files', async () => {
    const tempDir = createTempDir();

    // Create STATE.md but no phases directory
    writeFileSync(
      join(tempDir, 'STATE.md'),
      `# Project State

## Current Position

Phase: 1 of 1 (Test)
Plan: 1 of 1 complete
Status: Active

Progress: [██████████] 100%`
    );

    const data = await loadDashboardData(tempDir);

    assert.strictEqual(data.currentPhaseWaves.length, 0, 'should have empty wave groupings');
  });
});
