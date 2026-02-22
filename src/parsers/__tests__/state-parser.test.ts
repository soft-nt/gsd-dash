import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseState } from '../state-parser.js';

describe('parseState', () => {
  it('parses current position (phase info)', () => {
    const content = `
## Current Position

Phase: 1 of 4 (Project Setup)
Plan: 1 of 2
Status: In progress
Last activity: 2026-02-22 — Completed plan 01-01
Progress: [██████████] 50%
`;
    const result = parseState(content);
    assert.equal(result.currentPhase, 1);
    assert.equal(result.totalPhases, 4);
    assert.equal(result.phaseName, 'Project Setup');
  });

  it('parses plan progress (complete vs in-progress)', () => {
    const content1 = `
Plan: 1 of 1 complete
`;
    const result1 = parseState(content1);
    assert.equal(result1.plansComplete, 1);
    assert.equal(result1.totalPlans, 1);

    const content2 = `
Plan: 2 of 5
`;
    const result2 = parseState(content2);
    assert.equal(result2.currentPlan, 2);
    assert.equal(result2.totalPlans, 5);
  });

  it('parses status', () => {
    const content = `
Status: In progress
`;
    const result = parseState(content);
    assert.equal(result.status, 'In progress');
  });

  it('parses progress percentage', () => {
    const content = `
Progress: [██████████] 100% (Phase 1)
`;
    const result = parseState(content);
    assert.equal(result.progressPercent, 100);
  });

  it('parses last activity', () => {
    const content = `
Last activity: 2026-02-22 — Completed plan 01-01
`;
    const result = parseState(content);
    assert.equal(result.lastActivity, '2026-02-22 — Completed plan 01-01');
  });

  it('handles missing content gracefully', () => {
    const result = parseState('');
    assert.equal(result.currentPhase, 0);
    assert.equal(result.totalPhases, 0);
    assert.equal(result.phaseName, 'Unknown');
    assert.equal(result.currentPlan, 0);
    assert.equal(result.totalPlans, 0);
    assert.equal(result.plansComplete, 0);
    assert.equal(result.status, 'Unknown');
    assert.equal(result.progressPercent, 0);
    assert.equal(result.lastActivity, 'Unknown');
  });

  it('parses full STATE.md content correctly', () => {
    const content = `# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-22)

**Core value:** Developers can instantly see where they are in their GSD project
**Current focus:** Phase 1 - Project Setup

## Current Position

Phase: 1 of 4 (Project Setup)
Plan: 1 of 1 complete
Status: In progress
Last activity: 2026-02-22 — Completed plan 01-01 (Project Scaffolding)

Progress: [██████████] 100% (Phase 1)

## Performance Metrics

**Velocity:**
- Total plans completed: 1
`;
    const result = parseState(content);
    assert.equal(result.currentPhase, 1);
    assert.equal(result.totalPhases, 4);
    assert.equal(result.phaseName, 'Project Setup');
    assert.equal(result.plansComplete, 1);
    assert.equal(result.totalPlans, 1);
    assert.equal(result.status, 'In progress');
    assert.equal(result.progressPercent, 100);
    assert.equal(result.lastActivity, '2026-02-22 — Completed plan 01-01 (Project Scaffolding)');
  });
});
