/**
 * Tests for interactive dashboard view rendering with selection highlighting.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { renderInteractiveDashboard, extractNavigableItems } from '../views/dashboard-view.js';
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
          { planId: '05-01', filename: '05-01-PLAN.md', wave: 1, completed: true },
          { planId: '05-02', filename: '05-02-PLAN.md', wave: 1, completed: true },
        ],
        allComplete: true,
      },
      {
        wave: 2,
        plans: [
          { planId: '05-03', filename: '05-03-PLAN.md', wave: 2, completed: false },
        ],
        allComplete: false,
      },
    ],
  };
}

describe('renderInteractiveDashboard', () => {
  it('renders dashboard with selection highlight', () => {
    const data = createMockDashboardData();
    const selection = createSelection(3); // 3 items, selected index 0

    const output = renderInteractiveDashboard(data, selection);

    // Should contain header
    assert.ok(output.includes('GSD Dashboard (Interactive)'));

    // Should contain phase info
    assert.ok(output.includes('Phase 5 of 7'));

    // Should contain wave groups
    assert.ok(output.includes('Wave 1'));
    assert.ok(output.includes('Wave 2'));

    // Should contain selection indicator
    assert.ok(output.includes('►')); // Selection arrow

    // Should contain key hints
    assert.ok(output.includes('navigate'));
    assert.ok(output.includes('details'));
    assert.ok(output.includes('quit'));
  });

  it('highlights the correct item based on selection index', () => {
    const data = createMockDashboardData();
    const selection = { itemCount: 3, selectedIndex: 2 }; // Select third item (05-03)

    const output = renderInteractiveDashboard(data, selection);

    // Should contain selection arrow
    assert.ok(output.includes('►'));

    // The selected item (05-03) should appear after the arrow
    const lines = output.split('\n');
    const selectedLine = lines.find((line) => line.includes('►') && line.includes('05-03'));
    assert.ok(selectedLine, 'Expected selected item 05-03 to have selection arrow');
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
    };

    const selection = createSelection(0); // No items

    const output = renderInteractiveDashboard(emptyData, selection);

    // Should still render header and footer
    assert.ok(output.includes('GSD Dashboard (Interactive)'));
    assert.ok(output.includes('navigate'));

    // Should indicate no plans
    assert.ok(output.includes('No plan files found'));
  });

  it('shows unselected items without highlight', () => {
    const data = createMockDashboardData();
    const selection = createSelection(3); // Selected index 0

    const output = renderInteractiveDashboard(data, selection);

    const lines = output.split('\n');

    // Count lines with selection arrow (should be exactly 1)
    const selectedLines = lines.filter((line) => line.includes('►'));
    assert.strictEqual(selectedLines.length, 1, 'Expected exactly one selected item');

    // Unselected items should appear without arrow (just with spaces)
    const unselectedLines = lines.filter(
      (line) => (line.includes('05-02') || line.includes('05-03')) && !line.includes('►')
    );
    assert.ok(unselectedLines.length > 0, 'Expected unselected items without arrow');
  });

  it('includes footer with key hints', () => {
    const data = createMockDashboardData();
    const selection = createSelection(3);

    const output = renderInteractiveDashboard(data, selection);

    // Footer should contain navigation hints
    assert.ok(output.includes('[j/k ↑↓]') || output.includes('navigate'));
    assert.ok(output.includes('[enter →]') || output.includes('details'));
    assert.ok(output.includes('[esc ←]') || output.includes('back'));
    assert.ok(output.includes('[q]') || output.includes('quit'));
  });
});

describe('extractNavigableItems', () => {
  it('extracts all plans from wave groups', () => {
    const data = createMockDashboardData();
    const items = extractNavigableItems(data);

    assert.strictEqual(items.length, 3, 'Expected 3 navigable items');

    // Should be ordered by wave
    assert.strictEqual(items[0].id, '05-01');
    assert.strictEqual(items[1].id, '05-02');
    assert.strictEqual(items[2].id, '05-03');

    // All should be plan type
    assert.ok(items.every((item) => item.type === 'plan'));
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
    };

    const items = extractNavigableItems(emptyData);
    assert.strictEqual(items.length, 0, 'Expected no items for empty data');
  });

  it('includes plan descriptions in labels', () => {
    const data = createMockDashboardData();
    const items = extractNavigableItems(data);

    // Labels should contain both ID and description
    assert.ok(items[0].label.includes('05-01'));
    assert.ok(items[0].label.includes('TUI State Management'));
  });
});
