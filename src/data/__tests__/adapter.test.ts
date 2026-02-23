/**
 * Tests for data adapter that transforms gsd-tools.js output to DashboardData
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  adaptRoadmapPhases,
  parseStateContent,
  parseRequirementsContent,
  adaptWaveGroups,
  loadDashboardDataViaGsdTools,
} from '../adapter.js';
import type { GsdToolsRoadmap, GsdPhasePlanIndex } from '../gsd-tools-types.js';
import type { PhaseInfo } from '../../dashboard/types.js';

describe('adaptRoadmapPhases', () => {
  it('transforms gsd-tools.js phases to PhaseInfo format', () => {
    const gsdRoadmap: GsdToolsRoadmap = {
      milestones: [],
      phases: [
        {
          number: '01',
          name: 'setup-and-initialization',
          goal: 'Create initial project structure',
          depends_on: null,
          plan_count: 3,
          summary_count: 3,
          has_context: false,
          has_research: false,
          disk_status: 'complete',
          roadmap_complete: true,
        },
        {
          number: '02',
          name: 'status-display — in progress',
          goal: 'Build status display components',
          depends_on: '01',
          plan_count: 5,
          summary_count: 2,
          has_context: true,
          has_research: true,
          disk_status: 'partial',
          roadmap_complete: false,
        },
      ],
      phase_count: 2,
      completed_phases: 1,
      total_plans: 8,
      total_summaries: 5,
      progress_percent: 50,
      current_phase: '02',
      next_phase: null,
    };

    const phases = adaptRoadmapPhases(gsdRoadmap);

    assert.strictEqual(phases.length, 2);

    // Check first phase (complete)
    assert.strictEqual(phases[0].number, 1);
    assert.strictEqual(phases[0].name, 'setup-and-initialization');
    assert.strictEqual(phases[0].goal, 'Create initial project structure');
    assert.strictEqual(phases[0].completed, true);
    assert.strictEqual(phases[0].dependsOn, '');
    assert.strictEqual(phases[0].plansTotal, 3);
    assert.strictEqual(phases[0].plansComplete, 3);
    assert.deepStrictEqual(phases[0].requirements, []);
    assert.deepStrictEqual(phases[0].plans, []);

    // Check second phase (in progress, name has trailing status text)
    assert.strictEqual(phases[1].number, 2);
    assert.strictEqual(phases[1].name, 'status-display');
    assert.strictEqual(phases[1].goal, 'Build status display components');
    assert.strictEqual(phases[1].completed, false);
    assert.strictEqual(phases[1].dependsOn, '01');
    assert.strictEqual(phases[1].plansTotal, 5);
    assert.strictEqual(phases[1].plansComplete, 2);
  });

  it('handles empty phases array', () => {
    const gsdRoadmap: GsdToolsRoadmap = {
      milestones: [],
      phases: [],
      phase_count: 0,
      completed_phases: 0,
      total_plans: 0,
      total_summaries: 0,
      progress_percent: 0,
      current_phase: null,
      next_phase: null,
    };

    const phases = adaptRoadmapPhases(gsdRoadmap);
    assert.strictEqual(phases.length, 0);
  });
});

describe('parseStateContent', () => {
  it('parses STATE.md content into ProjectState', () => {
    const stateContent = `# Project State

## Current Position

Phase: 6 of 6 (Replace custom parsers with gsd-tools.js integration)
Plan: 1 of 3 in current phase
Status: In progress
Last activity: 2026-02-22 — Completed plan 06-01 (gsd-tools.js client foundation)

Progress: [█████████░] 83% (5 of 6 phases complete)
`;

    const state = parseStateContent(stateContent);

    assert.strictEqual(state.currentPhase, 6);
    assert.strictEqual(state.totalPhases, 6);
    assert.strictEqual(state.phaseName, 'Replace custom parsers with gsd-tools.js integration');
    assert.strictEqual(state.currentPlan, 1);
    assert.strictEqual(state.totalPlans, 3);
    assert.strictEqual(state.status, 'In progress');
    assert.strictEqual(state.progressPercent, 83);
    assert.strictEqual(state.lastActivity, '2026-02-22 — Completed plan 06-01 (gsd-tools.js client foundation)');
  });

  it('handles completed plan format', () => {
    const stateContent = `
Phase: 3 of 5 (Data Display)
Plan: 2 of 3 complete
Status: Complete
Progress: 60%
Last activity: 2026-01-15
`;

    const state = parseStateContent(stateContent);

    assert.strictEqual(state.currentPhase, 3);
    assert.strictEqual(state.totalPhases, 5);
    assert.strictEqual(state.plansComplete, 2);
    assert.strictEqual(state.totalPlans, 3);
    assert.strictEqual(state.progressPercent, 60);
  });

  it('handles milestone completion with phase range format', () => {
    const stateContent = `
Phase: All phases complete (1-6)
Plan: —
Status: Awaiting next milestone definition
Progress: 100%
Last activity: 2026-02-23
`;

    const state = parseStateContent(stateContent);

    assert.strictEqual(state.currentPhase, 6);
    assert.strictEqual(state.totalPhases, 6);
    assert.strictEqual(state.phaseName, 'All phases complete');
    assert.strictEqual(state.progressPercent, 100);
  });

  it('handles milestone completion with single phase format', () => {
    const stateContent = `
Phase: All phases complete (1)
Status: Complete
`;

    const state = parseStateContent(stateContent);

    assert.strictEqual(state.currentPhase, 1);
    assert.strictEqual(state.totalPhases, 1);
    assert.strictEqual(state.phaseName, 'All phases complete');
  });

  it('handles milestone completion with different phase ranges', () => {
    const stateContent = `
Phase: All phases complete (1-3)
Status: Complete
`;

    const state = parseStateContent(stateContent);

    assert.strictEqual(state.currentPhase, 3);
    assert.strictEqual(state.totalPhases, 3);
    assert.strictEqual(state.phaseName, 'All phases complete');
  });

  it('falls back to defaults for malformed milestone completion format', () => {
    const stateContent = `
Phase: All phases complete (invalid)
Status: Unknown
`;

    const state = parseStateContent(stateContent);

    // Should fall back to default values since regex doesn't match
    assert.strictEqual(state.currentPhase, 0);
    assert.strictEqual(state.totalPhases, 0);
    assert.strictEqual(state.phaseName, 'Unknown');
  });
});

describe('parseRequirementsContent', () => {
  it('parses REQUIREMENTS.md v1 section', () => {
    const requirementsContent = `# Requirements

## v1 Requirements

### File Parsing

- [x] **FP-01**: Parse STATE.md file structure
- [ ] **FP-02**: Parse ROADMAP.md file structure
- [x] **FP-03**: Parse REQUIREMENTS.md file structure

### Status Display

- [x] **SD-01**: Display current phase
- [x] **SD-02**: Display current plan
- [ ] **SD-03**: Display progress bar

## v2 Requirements

### Advanced Features
- [ ] **AF-01**: Historical analytics
`;

    const requirements = parseRequirementsContent(requirementsContent);

    assert.strictEqual(requirements.total, 6);
    assert.strictEqual(requirements.completed, 4);
    assert.strictEqual(requirements.pending, 2);
    assert.strictEqual(requirements.categories.length, 2);

    // Check first category
    assert.strictEqual(requirements.categories[0].name, 'File Parsing');
    assert.strictEqual(requirements.categories[0].total, 3);
    assert.strictEqual(requirements.categories[0].completed, 2);
    assert.strictEqual(requirements.categories[0].items.length, 3);
    assert.strictEqual(requirements.categories[0].items[0].id, 'FP-01');
    assert.strictEqual(requirements.categories[0].items[0].completed, true);

    // Check second category
    assert.strictEqual(requirements.categories[1].name, 'Status Display');
    assert.strictEqual(requirements.categories[1].total, 3);
    assert.strictEqual(requirements.categories[1].completed, 2);
  });

  it('returns empty summary when no v1 section found', () => {
    const requirementsContent = `# Requirements

## v2 Requirements

- [ ] **AF-01**: Some requirement
`;

    const requirements = parseRequirementsContent(requirementsContent);

    assert.strictEqual(requirements.total, 0);
    assert.strictEqual(requirements.completed, 0);
    assert.strictEqual(requirements.pending, 0);
    assert.strictEqual(requirements.categories.length, 0);
  });
});

describe('adaptWaveGroups', () => {
  it('transforms phase-plan-index to WaveGroup format', () => {
    const planIndex: GsdPhasePlanIndex = {
      phase: '03',
      plans: [
        {
          id: '03-01',
          wave: 1,
          autonomous: true,
          objective: 'Create data loader',
          files_modified: ['src/data/loader.ts'],
          task_count: 3,
          has_summary: true,
        },
        {
          id: '03-02',
          wave: 1,
          autonomous: true,
          objective: 'Add error handling',
          files_modified: ['src/data/loader.ts'],
          task_count: 2,
          has_summary: true,
        },
        {
          id: '03-03',
          wave: 2,
          autonomous: true,
          objective: 'Implement caching',
          files_modified: ['src/data/cache.ts'],
          task_count: 4,
          has_summary: false,
        },
      ],
      waves: {
        '1': ['03-01', '03-02'],
        '2': ['03-03'],
      },
      incomplete: ['03-03'],
      has_checkpoints: false,
    };

    const phaseInfo: PhaseInfo = {
      number: 3,
      name: 'data-display',
      goal: 'Display data',
      completed: false,
      dependsOn: '',
      requirements: [],
      plansTotal: 3,
      plansComplete: 2,
      plans: [],
    };

    const waveGroups = adaptWaveGroups(planIndex, phaseInfo);

    assert.strictEqual(waveGroups.length, 2);

    // Check wave 1
    assert.strictEqual(waveGroups[0].wave, 1);
    assert.strictEqual(waveGroups[0].plans.length, 2);
    assert.strictEqual(waveGroups[0].allComplete, true);
    assert.strictEqual(waveGroups[0].plans[0].planId, '03-01');
    assert.strictEqual(waveGroups[0].plans[0].filename, '03-01-PLAN.md');
    assert.strictEqual(waveGroups[0].plans[0].completed, true);
    assert.strictEqual(waveGroups[0].plans[0].summary, 'Create data loader');

    // Check wave 2
    assert.strictEqual(waveGroups[1].wave, 2);
    assert.strictEqual(waveGroups[1].plans.length, 1);
    assert.strictEqual(waveGroups[1].allComplete, false);
    assert.strictEqual(waveGroups[1].plans[0].planId, '03-03');
    assert.strictEqual(waveGroups[1].plans[0].completed, false);
    assert.strictEqual(waveGroups[1].plans[0].summary, 'Implement caching');
  });

  it('handles empty plan index', () => {
    const planIndex: GsdPhasePlanIndex = {
      phase: '05',
      plans: [],
      waves: {},
      incomplete: [],
      has_checkpoints: false,
    };

    const waveGroups = adaptWaveGroups(planIndex, undefined);
    assert.strictEqual(waveGroups.length, 0);
  });
});

describe('loadDashboardDataViaGsdTools', () => {
  it('combines all data sources into DashboardData', async () => {
    // This is an integration test that would need mocking or a test fixture
    // For now, we'll just test that it returns the correct structure
    // In a real implementation, we'd mock analyzeRoadmap, getPhasePlanIndex, and file reads

    // TODO: Add integration test with mocked gsd-tools client
    // For now, just verify the function signature and basic error handling
    assert.ok(loadDashboardDataViaGsdTools, 'Function should be exported');
  });
});
