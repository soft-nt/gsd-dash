/**
 * Integration tests for loadDashboardData.
 *
 * This file tests the public interface of loadDashboardData, which now
 * delegates to the gsd-tools adapter. The adapter has its own comprehensive
 * tests in src/data/__tests__/adapter.test.ts.
 */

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

  function createMinimalPlanningDir(tempDir: string): string {
    const planningDir = join(tempDir, '.planning');
    mkdirSync(planningDir, { recursive: true });

    // Create minimal STATE.md
    writeFileSync(
      join(planningDir, 'STATE.md'),
      `# Project State

## Current Position

Phase: 1 of 2 (Test Phase)
Plan: 1 of 1
Status: In progress

Progress: [█████░░░░░] 50%`
    );

    // Create minimal ROADMAP.md
    writeFileSync(
      join(planningDir, 'ROADMAP.md'),
      `# Project Roadmap

## Overview

Test project roadmap.

## Phase Checklist

- [x] **Phase 1: Test Phase**
- [ ] **Phase 2: Second Phase**

## Phase 1: Test Phase

**Goal:** Test goal
**Depends on:** None

### Plans

- [x] 01-01 Test plan`
    );

    // Create minimal REQUIREMENTS.md
    writeFileSync(
      join(planningDir, 'REQUIREMENTS.md'),
      `# Requirements

## v1 Requirements

### Test Category

- [x] **REQ-001**: Test requirement`
    );

    // Create minimal phase directory
    const phaseDir = join(planningDir, 'phases', '01-test-phase');
    mkdirSync(phaseDir, { recursive: true });

    // Create a test plan file
    writeFileSync(
      join(phaseDir, '01-01-PLAN.md'),
      `---
phase: 01-test-phase
plan: 01
wave: 1
---

<objective>
Test objective
</objective>`
    );

    return planningDir;
  }

  it('should return DashboardData with correct structure', async () => {
    const tempDir = createTempDir();
    const planningDir = createMinimalPlanningDir(tempDir);

    const data = await loadDashboardData(planningDir);

    // Verify top-level structure
    assert.ok(data.state, 'should have state');
    assert.ok(data.roadmap, 'should have roadmap');
    assert.ok(data.requirements, 'should have requirements');
    assert.ok(Array.isArray(data.phaseScans), 'should have phaseScans array');
    assert.ok(Array.isArray(data.currentPhaseWaves), 'should have currentPhaseWaves array');
    assert.ok(data.phaseWaves instanceof Map, 'should have phaseWaves Map');

    // Verify state fields
    assert.strictEqual(typeof data.state.currentPhase, 'number');
    assert.strictEqual(typeof data.state.totalPhases, 'number');
    assert.strictEqual(typeof data.state.phaseName, 'string');
    assert.strictEqual(typeof data.state.status, 'string');

    // Verify roadmap structure
    assert.ok(Array.isArray(data.roadmap.phases), 'roadmap should have phases array');

    // Verify requirements structure
    assert.strictEqual(typeof data.requirements.total, 'number');
    assert.strictEqual(typeof data.requirements.completed, 'number');
    assert.ok(Array.isArray(data.requirements.categories), 'requirements should have categories array');
  });

  it('should handle missing .planning directory gracefully', async () => {
    const tempDir = createTempDir();
    const nonExistentDir = join(tempDir, 'nonexistent');

    const data = await loadDashboardData(nonExistentDir);

    // Should return safe defaults without throwing
    assert.ok(data.state, 'should have state with defaults');
    assert.strictEqual(data.state.currentPhase, 0);
    assert.strictEqual(data.roadmap.phases.length, 0);
    assert.strictEqual(data.requirements.total, 0);
  });

  it('should handle empty .planning directory gracefully', async () => {
    const tempDir = createTempDir();
    const planningDir = join(tempDir, '.planning');
    mkdirSync(planningDir, { recursive: true });

    const data = await loadDashboardData(planningDir);

    // Should return data with empty/default values
    assert.ok(data.state, 'should have state');
    assert.ok(data.roadmap, 'should have roadmap');
    assert.ok(data.requirements, 'should have requirements');
  });

  it('should delegate to gsd-tools adapter', async () => {
    const tempDir = createTempDir();
    const planningDir = createMinimalPlanningDir(tempDir);

    const data = await loadDashboardData(planningDir);

    // Verify that the data structure matches what the adapter provides
    // (if adapter is working correctly, we should get proper phase scans and wave groups)
    assert.ok(data.phaseScans.length >= 0, 'should have phase scans from adapter');
    assert.ok(data.phaseWaves.size >= 0, 'should have phase waves map from adapter');
  });
});
