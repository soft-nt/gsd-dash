import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert/strict';
import { parseRoadmap } from '../roadmap-parser.js';

describe('parseRoadmap', () => {
  test('extracts overview text', () => {
    const content = `## Overview

Some overview text.

## Phases`;

    const result = parseRoadmap(content);
    assert.equal(result.overview, 'Some overview text.');
  });

  test('extracts phase count', () => {
    const content = `## Phases

- [ ] **Phase 1: Project Setup** - Description
- [ ] **Phase 2: File Parsing** - Description
- [ ] **Phase 3: Dashboard Display** - Description
- [ ] **Phase 4: Live Updates** - Description

## Phase Details`;

    const result = parseRoadmap(content);
    assert.equal(result.phases.length, 4);
  });

  test('parses phase completion from checklist', () => {
    const content = `## Phases

- [x] **Phase 1: Project Setup** - Description
- [ ] **Phase 2: File Parsing** - Description

## Phase Details

### Phase 1: Project Setup
**Goal**: Some goal

### Phase 2: File Parsing
**Goal**: Another goal`;

    const result = parseRoadmap(content);
    assert.equal(result.phases.length, 2);
    assert.equal(result.phases[0].completed, true);
    assert.equal(result.phases[1].completed, false);
  });

  test('parses phase details', () => {
    const content = `## Phases

- [ ] **Phase 2: File Parsing Engine** - Description

## Phase Details

### Phase 2: File Parsing Engine
**Goal**: Dashboard can read and extract data from all .planning files
**Depends on**: Phase 1
**Requirements**: PARSE-01, PARSE-02, PARSE-03, PARSE-04
**Success Criteria** (what must be TRUE):
  1. Dashboard reads STATE.md
**Plans:** 3 plans

Plans:
- [ ] 02-01-PLAN.md — Description one`;

    const result = parseRoadmap(content);
    assert.equal(result.phases.length, 1);
    assert.equal(result.phases[0].number, 2);
    assert.equal(result.phases[0].name, 'File Parsing Engine');
    assert.equal(result.phases[0].goal, 'Dashboard can read and extract data from all .planning files');
    assert.equal(result.phases[0].dependsOn, 'Phase 1');
    assert.deepEqual(result.phases[0].requirements, ['PARSE-01', 'PARSE-02', 'PARSE-03', 'PARSE-04']);
  });

  test('parses plan entries', () => {
    const content = `## Phases

- [ ] **Phase 2: File Parsing Engine** - Description

## Phase Details

### Phase 2: File Parsing Engine
**Goal**: Some goal
**Plans:** 2 plans

Plans:
- [ ] 02-01-PLAN.md — Description one
- [x] 02-02-PLAN.md — Description two`;

    const result = parseRoadmap(content);
    assert.equal(result.phases[0].plans.length, 2);
    assert.equal(result.phases[0].plans[0].id, '02-01');
    assert.equal(result.phases[0].plans[0].filename, '02-01-PLAN.md');
    assert.equal(result.phases[0].plans[0].description, 'Description one');
    assert.equal(result.phases[0].plans[0].completed, false);
    assert.equal(result.phases[0].plans[1].id, '02-02');
    assert.equal(result.phases[0].plans[1].filename, '02-02-PLAN.md');
    assert.equal(result.phases[0].plans[1].description, 'Description two');
    assert.equal(result.phases[0].plans[1].completed, true);
  });

  test('parses plan count', () => {
    const content1 = `## Phases

- [ ] **Phase 3: Dashboard Display** - Description

## Phase Details

### Phase 3: Dashboard Display
**Goal**: Some goal
**Plans**: 3 plans`;

    const result1 = parseRoadmap(content1);
    assert.equal(result1.phases[0].plansTotal, 3);

    const content2 = `## Phases

- [ ] **Phase 3: Dashboard Display** - Description

## Phase Details

### Phase 3: Dashboard Display
**Goal**: Some goal
**Plans**: TBD`;

    const result2 = parseRoadmap(content2);
    assert.equal(result2.phases[0].plansTotal, 0);
  });

  test('handles missing content', () => {
    const result = parseRoadmap('');
    assert.equal(result.overview, '');
    assert.equal(result.phases.length, 0);
  });

  test('parses full ROADMAP.md correctly', () => {
    const content = `# Roadmap: GSD Dashboard

## Overview

This roadmap delivers a terminal-based dashboard for GSD projects in 4 phases. Starting with basic project scaffolding, we build a parsing engine to read .planning files, create a formatted display layer for status and progress, and finally add live auto-refresh capabilities. The result is a continuously-updating terminal view that answers "Where am I? What's next? How much remains?" without manual file inspection.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Project Setup** - Initialize Node.js project with CLI command
- [ ] **Phase 2: File Parsing Engine** - Read and parse .planning directory files
- [ ] **Phase 3: Dashboard Display** - Render status and progress visualization
- [ ] **Phase 4: Live Updates** - Auto-refresh when files change

## Phase Details

### Phase 1: Project Setup
**Goal**: Developer can run \`gsd-dash\` command from terminal
**Depends on**: Nothing (first phase)
**Requirements**: CLI-02
**Success Criteria** (what must be TRUE):
  1. User can install gsd-dash globally or locally
  2. User can run \`gsd-dash\` command from any terminal
  3. Command outputs basic "dashboard starting" message
**Plans:** 1 plan

Plans:
- [ ] 01-01-PLAN.md — Scaffold Node.js project and create working CLI command

### Phase 2: File Parsing Engine
**Goal**: Dashboard can read and extract data from all .planning files
**Depends on**: Phase 1
**Requirements**: PARSE-01, PARSE-02, PARSE-03, PARSE-04
**Success Criteria** (what must be TRUE):
  1. Dashboard reads STATE.md and extracts current phase/plan/progress
  2. Dashboard reads ROADMAP.md and extracts phase structure and completion status
  3. Dashboard reads REQUIREMENTS.md and counts total vs complete requirements
  4. Dashboard scans phase directories and counts plans/summaries
**Plans:** 3 plans

Plans:
- [ ] 02-01-PLAN.md — Shared types, STATE.md parser, and REQUIREMENTS.md parser (TDD)
- [ ] 02-02-PLAN.md — ROADMAP.md parser (TDD)
- [ ] 02-03-PLAN.md — Phase directory scanner and barrel export (TDD)

### Phase 3: Dashboard Display
**Goal**: Dashboard renders formatted view of project status and progress
**Depends on**: Phase 2
**Requirements**: STAT-01, STAT-02, STAT-03, VIS-01, VIS-02, VIS-03, CLI-01
**Success Criteria** (what must be TRUE):
  1. Dashboard displays current phase name and goal at top of output
  2. Dashboard shows next action/command to run
  3. Dashboard displays progress statistics (phases complete, requirements done, plans complete)
  4. Dashboard renders visual progress bar showing position in roadmap
  5. Dashboard shows list of remaining phases with their goals
  6. Dashboard shows remaining waves within current phase
  7. Terminal output uses markdown rendering (colors, formatting like Claude Code CLI)
**Plans**: TBD

Plans:
- [ ] 03-01: TBD during planning

### Phase 4: Live Updates
**Goal**: Dashboard continuously monitors .planning directory and auto-refreshes display
**Depends on**: Phase 3
**Requirements**: REF-01, REF-02
**Success Criteria** (what must be TRUE):
  1. Dashboard watches .planning directory for file changes
  2. Dashboard automatically updates display within 1 second of file modification
  3. Dashboard continues running until user exits (Ctrl+C)
**Plans**: TBD

Plans:
- [ ] 04-01: TBD during planning

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Project Setup | 0/1 | Not started | - |
| 2. File Parsing Engine | 0/3 | Not started | - |
| 3. Dashboard Display | 0/0 | Not started | - |
| 4. Live Updates | 0/0 | Not started | - |`;

    const result = parseRoadmap(content);

    // Check phases count
    assert.equal(result.phases.length, 4);

    // Check Phase 1
    assert.equal(result.phases[0].number, 1);
    assert.equal(result.phases[0].name, 'Project Setup');
    assert.ok(result.phases[0].goal.startsWith('Developer can run'));
    assert.equal(result.phases[0].completed, false);

    // Check Phase 2
    assert.equal(result.phases[1].number, 2);
    assert.equal(result.phases[1].name, 'File Parsing Engine');
    assert.ok(result.phases[1].requirements.includes('PARSE-01'));
    assert.equal(result.phases[1].completed, false);

    // All phases should be unchecked
    assert.ok(result.phases.every((p) => p.completed === false));
  });
});
