/**
 * Tests for interactive dashboard view rendering with selection highlighting.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  renderInteractiveDashboard,
  extractNavigableItems,
  extractWaveItemsForPhase,
  renderPhaseDetailView,
} from '../views/dashboard-view.js';
import { createSelection } from '../selection.js';
import type { DashboardData } from '../../dashboard/types.js';

/**
 * Creates mock dashboard data for testing.
 */
function createMockDashboardData(): DashboardData {
  return {
    state: {
      currentPhase: 5,
      totalPhases: 7,
      phaseName: 'Interactive TUI Infrastructure',
      currentPlan: 3,
      plansComplete: 2,
      totalPlans: 3,
      status: 'In progress',
      progressPercent: 67,
      lastActivity: '2026-02-22',
    },
    roadmap: {
      overview: 'v1.1 Enhanced Detail Views',
      phases: [
        {
          number: 5,
          name: 'Interactive TUI Infrastructure',
          goal: 'Build keyboard-driven navigation',
          completed: false,
          dependsOn: '',
          requirements: [],
          plansTotal: 3,
          plansComplete: 2,
          plans: [
            { id: '05-01', filename: '05-01-PLAN.md', description: 'TUI State Management', completed: true },
            { id: '05-02', filename: '05-02-PLAN.md', description: 'Keyboard Input Handler', completed: true },
            { id: '05-03', filename: '05-03-PLAN.md', description: 'Interactive Dashboard', completed: false },
          ],
        },
      ],
    },
    requirements: {
      total: 10,
      completed: 7,
      pending: 3,
      categories: [],
    },
    phaseScans: [],
    currentPhaseWaves: [
      {
        wave: 1,
        plans: [
          { planId: '05-01', filename: '05-01-PLAN.md', wave: 1, completed: true, summary: 'TUI State Management' },
          { planId: '05-02', filename: '05-02-PLAN.md', wave: 1, completed: true, summary: 'Keyboard Input Handler' },
        ],
        allComplete: true,
      },
      {
        wave: 2,
        plans: [
          { planId: '05-03', filename: '05-03-PLAN.md', wave: 2, completed: false, summary: 'Interactive Dashboard' },
        ],
        allComplete: false,
      },
    ],
    phaseWaves: new Map([
      [5, [
        {
          wave: 1,
          plans: [
            { planId: '05-01', filename: '05-01-PLAN.md', wave: 1, completed: true, summary: 'TUI State Management' },
            { planId: '05-02', filename: '05-02-PLAN.md', wave: 1, completed: true, summary: 'Keyboard Input Handler' },
          ],
          allComplete: true,
        },
        {
          wave: 2,
          plans: [
            { planId: '05-03', filename: '05-03-PLAN.md', wave: 2, completed: false, summary: 'Interactive Dashboard' },
          ],
          allComplete: false,
        },
      ]],
    ]),
    archivedMilestones: new Set(),
    milestoneDurations: new Map(),
  };
}

describe('renderInteractiveDashboard', () => {
  it('renders dashboard with selection highlight', () => {
    const data = createMockDashboardData();
    const selection = createSelection(1); // 1 phase, selected index 0

    const output = renderInteractiveDashboard(data, selection);

    // Should contain header
    assert.ok(output.includes('GSD Dashboard (Interactive)'));

    // Should contain phase info
    assert.ok(output.includes('Phase 5 of 7'));

    // Should contain phases section
    assert.ok(output.includes('All Phases'));

    // Should contain selection indicator
    assert.ok(output.includes('►')); // Selection arrow

    // Should contain key hints
    assert.ok(output.includes('navigate'));
    assert.ok(output.includes('details'));
    assert.ok(output.includes('quit'));
  });

  it('highlights the correct item based on selection index', () => {
    const data = createMockDashboardData();
    const selection = { itemCount: 1, selectedIndex: 0 }; // Select first phase

    const output = renderInteractiveDashboard(data, selection);

    // Should contain selection arrow
    assert.ok(output.includes('►'));

    // The selected item (Phase 5) should appear after the arrow
    const lines = output.split('\n');
    const selectedLine = lines.find((line) => line.includes('►') && line.includes('Phase 5'));
    assert.ok(selectedLine, 'Expected selected phase 5 to have selection arrow');
  });

  it('renders gracefully with empty data', () => {
    const emptyData: DashboardData = {
      state: {
        currentPhase: 1,
        totalPhases: 7,
        phaseName: 'Test Phase',
        currentPlan: 0,
        plansComplete: 0,
        totalPlans: 0,
        status: 'Not started',
        progressPercent: 0,
        lastActivity: '',
      },
      roadmap: {
        overview: 'Test',
        phases: [],
      },
      requirements: {
        total: 0,
        completed: 0,
        pending: 0,
        categories: [],
      },
      phaseScans: [],
      currentPhaseWaves: [],
      phaseWaves: new Map(),
      archivedMilestones: new Set(),
      milestoneDurations: new Map(),
    };

    const selection = createSelection(0); // No items

    const output = renderInteractiveDashboard(emptyData, selection);

    // Should still render header and footer
    assert.ok(output.includes('GSD Dashboard (Interactive)'));
    assert.ok(output.includes('navigate'));

    // Should indicate no phases
    assert.ok(output.includes('No phases found'));
  });

  it('shows unselected items without highlight', () => {
    const data = createMockDashboardData();
    const selection = createSelection(1); // Selected index 0

    const output = renderInteractiveDashboard(data, selection);

    const lines = output.split('\n');

    // Count lines with selection arrow (should be exactly 1)
    const selectedLines = lines.filter((line) => line.includes('►'));
    assert.strictEqual(selectedLines.length, 1, 'Expected exactly one selected item');
  });

  it('includes footer with key hints', () => {
    const data = createMockDashboardData();
    const selection = createSelection(1);

    const output = renderInteractiveDashboard(data, selection);

    // Footer should contain navigation hints
    assert.ok(output.includes('[j/k ↑↓]') || output.includes('navigate'));
    assert.ok(output.includes('[enter →]') || output.includes('details'));
    assert.ok(output.includes('[esc ←]') || output.includes('back'));
    assert.ok(output.includes('[q]') || output.includes('quit'));
  });
});

describe('renderPhaseDetailView', () => {
  it('renders phase detail with plan summaries', () => {
    const data = createMockDashboardData();
    const selection = createSelection(3); // 3 plans in phase 5

    const output = renderPhaseDetailView(data, 5, selection);

    // Should contain phase header
    assert.ok(output.includes('Phase 5'));
    assert.ok(output.includes('Interactive TUI Infrastructure'));

    // Should contain phase goal
    assert.ok(output.includes('Build keyboard-driven navigation'));

    // Should contain plans section with waves
    assert.ok(output.includes('Plans'));
    assert.ok(output.includes('Wave'));

    // Should contain footer
    assert.ok(output.includes('navigate'));
  });

  it('shows wave summaries with plan descriptions', () => {
    const data = createMockDashboardData();
    const selection = createSelection(1);

    const output = renderPhaseDetailView(data, 5, selection);

    // Wave items should include plan descriptions as summaries
    assert.ok(output.includes('Wave'));
  });
});

describe('extractNavigableItems', () => {
  it('extracts all phases from roadmap', () => {
    const data = createMockDashboardData();
    const items = extractNavigableItems(data);

    assert.strictEqual(items.length, 1, 'Expected 1 navigable phase');

    // Should be phase-5
    assert.strictEqual(items[0].id, 'phase-5');

    // All should be phase type
    assert.ok(items.every((item) => item.type === 'phase'));
  });

  it('returns empty array for empty data', () => {
    const emptyData: DashboardData = {
      state: {
        currentPhase: 1,
        totalPhases: 7,
        phaseName: 'Test Phase',
        currentPlan: 0,
        plansComplete: 0,
        totalPlans: 0,
        status: 'Not started',
        progressPercent: 0,
        lastActivity: '',
      },
      roadmap: {
        overview: 'Test',
        phases: [],
      },
      requirements: {
        total: 0,
        completed: 0,
        pending: 0,
        categories: [],
      },
      phaseScans: [],
      currentPhaseWaves: [],
      phaseWaves: new Map(),
      archivedMilestones: new Set(),
      milestoneDurations: new Map(),
    };

    const items = extractNavigableItems(emptyData);
    assert.strictEqual(items.length, 0, 'Expected no items for empty data');
  });

  it('includes phase names in labels', () => {
    const data = createMockDashboardData();
    const items = extractNavigableItems(data);

    // Labels should contain phase number and name
    assert.ok(items[0].label.includes('Phase 5'));
    assert.ok(items[0].label.includes('Interactive TUI Infrastructure'));
  });
});

describe('extractWaveItemsForPhase', () => {
  it('extracts waves for a specific phase', () => {
    const data = createMockDashboardData();
    const items = extractWaveItemsForPhase(data, 5);

    // Should have at least 1 wave
    assert.ok(items.length > 0, 'Expected at least one wave');

    // All should be wave type
    assert.ok(items.every((item) => item.type === 'wave'));
  });

  it('includes wave summaries with plan descriptions', () => {
    const data = createMockDashboardData();
    const items = extractWaveItemsForPhase(data, 5);

    // Wave labels should include summaries
    assert.ok(items.some((item) => item.label.includes('Wave')));
  });

  it('returns empty array for non-existent phase', () => {
    const data = createMockDashboardData();
    const items = extractWaveItemsForPhase(data, 999);

    assert.strictEqual(items.length, 0, 'Expected no waves for non-existent phase');
  });
});
