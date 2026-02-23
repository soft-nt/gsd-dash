import { describe, test } from 'node:test';
import assert from 'node:assert';
import { renderDashboard } from '../renderer.js';
import type { DashboardData, WaveGroup } from '../types.js';

describe('renderDashboard', () => {
  test('renders header with current phase and goal', () => {
    const data: DashboardData = createMockData({
      state: {
        currentPhase: 2,
        totalPhases: 4,
        status: 'In Progress',
        plansComplete: 1,
        totalPlans: 3,
      },
      roadmap: {
        phases: [
          {
            number: 2,
            name: 'File Parsing Engine',
            goal: 'Dashboard can read and extract data from all .planning files',
            completed: false,
            dependsOn: '',
            requirements: [],
            plansTotal: 3,
            plansComplete: 1,
            plans: [],
          },
        ],
      },
    });

    const output = renderDashboard(data);

    assert.ok(output.includes('GSD Dashboard'), 'Should contain dashboard title');
    assert.ok(output.includes('Phase 2 of 4'), 'Should show phase number');
    assert.ok(output.includes('File Parsing Engine'), 'Should show phase name');
    assert.ok(
      output.includes('Dashboard can read and extract data from all .planning files'),
      'Should show phase goal'
    );
  });

  test('renders progress bar', () => {
    const data: DashboardData = createMockData({
      roadmap: {
        phases: [
          { number: 1, name: 'Phase 1', goal: '', completed: true, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
          { number: 2, name: 'Phase 2', goal: '', completed: true, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
          { number: 3, name: 'Phase 3', goal: '', completed: false, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
          { number: 4, name: 'Phase 4', goal: '', completed: false, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
        ],
      },
    });

    const output = renderDashboard(data);

    // Check for progress bar characters
    assert.ok(output.includes('█') || output.includes('░'), 'Should contain progress bar characters');
    assert.ok(output.includes('%'), 'Should show percentage');
  });

  test('renders progress statistics', () => {
    const data: DashboardData = createMockData({
      state: {
        plansComplete: 2,
        totalPlans: 4,
        currentPhase: 2,
        totalPhases: 4,
      },
      roadmap: {
        phases: [
          { number: 1, name: 'Phase 1', goal: '', completed: true, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
          { number: 2, name: 'Phase 2', goal: '', completed: false, dependsOn: '', requirements: [], plansTotal: 4, plansComplete: 2, plans: [] },
          { number: 3, name: 'Phase 3', goal: '', completed: false, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
          { number: 4, name: 'Phase 4', goal: '', completed: false, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
        ],
      },
      requirements: {
        completed: 3,
        total: 10,
      },
    });

    const output = renderDashboard(data);

    // Strip ANSI codes for easier text matching
    const plainOutput = output.replace(/\x1b\[[0-9;]*m/g, '');

    assert.ok(plainOutput.includes('Progress'), 'Should have Progress header');
    assert.ok(plainOutput.includes('Phases:'), 'Should show phases count');
    assert.ok(plainOutput.includes('Plans:'), 'Should show plans count');
    assert.ok(plainOutput.includes('Requirements:'), 'Should show requirements count');
    assert.ok(plainOutput.includes('1/4 complete'), 'Should show correct phase count');
    assert.ok(plainOutput.includes('2/4 complete (current phase)'), 'Should show correct plan count');
    assert.ok(plainOutput.includes('3/10 done'), 'Should show correct requirements count');
  });

  test('renders next action suggestion', () => {
    const data: DashboardData = createMockData({
      state: {
        currentPhase: 2,
        status: 'In Progress',
        plansComplete: 1,
        totalPlans: 3,
      },
      roadmap: {
        phases: [
          {
            number: 2,
            name: 'File Parsing Engine',
            goal: '',
            completed: false,
            dependsOn: '',
            requirements: [],
            plansTotal: 3,
            plansComplete: 1,
            plans: [],
          },
        ],
      },
    });

    const output = renderDashboard(data);

    assert.ok(output.includes('Next Action'), 'Should have Next Action header');
    assert.ok(output.includes('Run:'), 'Should show run command');
    assert.ok(output.includes('/gsd:'), 'Should suggest a GSD command');
  });

  test('renders remaining phases', () => {
    const data: DashboardData = createMockData({
      state: {
        currentPhase: 2,  // Set to phase 2 so Phase 1 isn't in header
        totalPhases: 3,
      },
      roadmap: {
        phases: [
          { number: 1, name: 'Phase 1', goal: '', completed: true, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
          {
            number: 2,
            name: 'Dashboard Display',
            goal: 'Dashboard renders formatted view',
            completed: false,
            dependsOn: '',
            requirements: [],
            plansTotal: 1,
            plansComplete: 0,
            plans: [{ id: '02-01', filename: '02-01-PLAN.md', description: 'Plan 1', completed: false }],
          },
          {
            number: 3,
            name: 'Live Updates',
            goal: 'Dashboard auto-refreshes',
            completed: false,
            dependsOn: '',
            requirements: [],
            plansTotal: 0,
            plansComplete: 0,
            plans: [],
          },
        ],
      },
    });

    const output = renderDashboard(data);

    assert.ok(output.includes('Remaining Phases'), 'Should have Remaining Phases header');
    assert.ok(output.includes('Dashboard Display'), 'Should show incomplete phase');
    assert.ok(output.includes('Live Updates'), 'Should show another incomplete phase');
    assert.ok(
      output.includes('Dashboard renders formatted view'),
      'Should show phase goal'
    );

    // Check that Phase 1 doesn't appear in Remaining Phases section
    const remainingSection = output.split('Remaining Phases')[1];
    assert.ok(!remainingSection.includes('Phase 1'), 'Should not show completed phases in Remaining Phases section');
  });

  test('handles all-complete state', () => {
    const data: DashboardData = createMockData({
      roadmap: {
        phases: [
          { number: 1, name: 'Phase 1', goal: '', completed: true, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
          { number: 2, name: 'Phase 2', goal: '', completed: true, dependsOn: '', requirements: [], plansTotal: 0, plansComplete: 0, plans: [] },
        ],
      },
    });

    const output = renderDashboard(data);

    assert.ok(
      output.includes('All phases complete!'),
      'Should show completion message'
    );
  });

  test('returns a string (not undefined)', () => {
    const data: DashboardData = createMockData({});
    const output = renderDashboard(data);

    assert.strictEqual(typeof output, 'string', 'Should return a string');
    assert.ok(output.length > 0, 'Should return non-empty string');
  });

  test('renders wave groupings for current phase', () => {
    const waveGroups: WaveGroup[] = [
      {
        wave: 1,
        plans: [
          { planId: '03-01', filename: '03-01-PLAN.md', wave: 1, completed: true, summary: 'Test plan 1' },
          { planId: '03-02', filename: '03-02-PLAN.md', wave: 1, completed: true, summary: 'Test plan 2' },
        ],
        allComplete: true,
      },
      {
        wave: 2,
        plans: [
          { planId: '03-03', filename: '03-03-PLAN.md', wave: 2, completed: false, summary: 'Test plan 3' },
        ],
        allComplete: false,
      },
    ];

    const data: DashboardData = createMockData({
      state: {
        currentPhase: 3,
      },
      roadmap: {
        phases: [
          {
            number: 3,
            name: 'Dashboard Display',
            goal: '',
            completed: false,
            dependsOn: '',
            requirements: [],
            plansTotal: 3,
            plansComplete: 2,
            plans: [
              { id: '03-01', filename: '03-01-PLAN.md', description: 'Data loader', completed: true },
              { id: '03-02', filename: '03-02-PLAN.md', description: 'Formatter', completed: true },
              { id: '03-03', filename: '03-03-PLAN.md', description: 'Renderer', completed: false },
            ],
          },
        ],
      },
      currentPhaseWaves: waveGroups,
    });

    const output = renderDashboard(data);

    assert.ok(output.includes('Current Phase'), 'Should have Current Phase header');
    assert.ok(output.includes('Wave 1:'), 'Should show wave 1');
    assert.ok(output.includes('Wave 2:'), 'Should show wave 2');
    assert.ok(output.includes('03-01'), 'Should show plan ID 03-01');
    assert.ok(output.includes('03-02'), 'Should show plan ID 03-02');
    assert.ok(output.includes('03-03'), 'Should show plan ID 03-03');
    assert.ok(output.includes('[DONE]'), 'Should show DONE badge for completed wave');
    assert.ok(
      output.includes('[NOT STARTED]') || output.includes('[IN PROGRESS]'),
      'Should show status badge for incomplete wave'
    );
  });

  test('renders empty wave state gracefully', () => {
    const data: DashboardData = createMockData({
      currentPhaseWaves: [],
    });

    const output = renderDashboard(data);

    assert.ok(output.includes('Current Phase'), 'Should have Current Phase header');
    assert.ok(
      output.includes('No plan files found'),
      'Should show no plans message'
    );
  });
});

/**
 * Helper to create mock DashboardData with defaults.
 */
function createMockData(overrides: Partial<DashboardDataRaw> = {}): DashboardData {
  const defaultState = {
    currentPhase: 1,
    totalPhases: 1,
    phaseName: 'Test Phase',
    currentPlan: 1,
    totalPlans: 0,
    plansComplete: 0,
    status: 'In Progress',
    progressPercent: 0,
    lastActivity: '2026-02-22',
  };

  const defaultRoadmap = {
    overview: 'Test roadmap',
    phases: [
      {
        number: 1,
        name: 'Test Phase',
        goal: '',
        completed: false,
        dependsOn: '',
        requirements: [],
        plansTotal: 0,
        plansComplete: 0,
        plans: [],
      },
    ],
  };

  const defaultRequirements = {
    completed: 0,
    total: 0,
    pending: 0,
    categories: [],
  };

  // Merge state
  const state = {
    ...defaultState,
    ...overrides.state,
  };

  // Merge roadmap - ensure all required fields are present
  const phases = (overrides.roadmap?.phases ?? defaultRoadmap.phases).map((phase) => ({
    number: phase.number,
    name: phase.name,
    goal: phase.goal ?? '',
    completed: phase.completed,
    dependsOn: phase.dependsOn ?? '',
    requirements: phase.requirements ?? [],
    plansTotal: phase.plansTotal ?? phase.plans.length,
    plansComplete: phase.plansComplete ?? phase.plans.filter((p) => p.completed).length,
    plans: phase.plans.map((plan) => ({
      id: plan.id,
      filename: plan.filename ?? `${plan.id}-PLAN.md`,
      description: plan.description,
      completed: plan.completed,
    })),
  }));

  const roadmap = {
    overview: overrides.roadmap?.overview ?? defaultRoadmap.overview,
    phases,
  };

  // Merge requirements
  const requirements = {
    ...defaultRequirements,
    ...overrides.requirements,
  };

  return {
    state,
    roadmap,
    requirements,
    phaseScans: overrides.phaseScans ?? [],
    currentPhaseWaves: overrides.currentPhaseWaves ?? [],
    phaseWaves: overrides.phaseWaves ?? new Map(),
    archivedMilestones: overrides.archivedMilestones ?? new Set(),
  };
}

/**
 * Raw data type for easier test data construction.
 */
interface DashboardDataRaw {
  state?: Partial<{
    currentPhase: number;
    totalPhases: number;
    phaseName: string;
    currentPlan: number;
    totalPlans: number;
    plansComplete: number;
    status: string;
    progressPercent: number;
    lastActivity: string;
  }>;
  roadmap?: {
    overview?: string;
    phases?: Array<{
      number: number;
      name: string;
      goal?: string;
      completed: boolean;
      dependsOn?: string;
      requirements?: string[];
      plansTotal?: number;
      plansComplete?: number;
      plans: Array<{ id: string; filename?: string; description: string; completed: boolean }>;
    }>;
  };
  requirements?: {
    completed?: number;
    total?: number;
    pending?: number;
  };
  phaseScans?: readonly any[];
  currentPhaseWaves?: WaveGroup[];
  phaseWaves?: ReadonlyMap<number, readonly WaveGroup[]>;
  archivedMilestones?: ReadonlySet<string>;
}
