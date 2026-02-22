import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseRequirements } from '../requirements-parser.js';

describe('parseRequirements', () => {
  it('counts total requirements', () => {
    const content = `
## v1 Requirements

### File Parsing

- [ ] **PARSE-01**: Dashboard can read STATE.md
- [ ] **PARSE-02**: Dashboard can read ROADMAP.md
- [ ] **PARSE-03**: Dashboard can read REQUIREMENTS.md
- [ ] **PARSE-04**: Dashboard can parse phase directories

## v2 Requirements
`;
    const result = parseRequirements(content);
    assert.equal(result.total, 4);
    assert.equal(result.completed, 0);
    assert.equal(result.pending, 4);
  });

  it('counts completed requirements', () => {
    const content = `
## v1 Requirements

### File Parsing

- [x] **PARSE-01**: Dashboard can read STATE.md
- [ ] **PARSE-02**: Dashboard can read ROADMAP.md
- [x] **PARSE-03**: Dashboard can read REQUIREMENTS.md
- [ ] **PARSE-04**: Dashboard can parse phase directories
`;
    const result = parseRequirements(content);
    assert.equal(result.total, 4);
    assert.equal(result.completed, 2);
    assert.equal(result.pending, 2);
  });

  it('parses categories', () => {
    const content = `
## v1 Requirements

### File Parsing

- [ ] **PARSE-01**: Dashboard can read STATE.md
- [ ] **PARSE-02**: Dashboard can read ROADMAP.md

### Status Display

- [ ] **STAT-01**: Dashboard displays current phase
- [ ] **STAT-02**: Dashboard shows next action

## v2 Requirements
`;
    const result = parseRequirements(content);
    assert.equal(result.categories.length, 2);
    assert.equal(result.categories[0].name, 'File Parsing');
    assert.equal(result.categories[0].total, 2);
    assert.equal(result.categories[1].name, 'Status Display');
    assert.equal(result.categories[1].total, 2);
  });

  it('parses requirement items', () => {
    const content = `
## v1 Requirements

### File Parsing

- [ ] **PARSE-01**: Dashboard can read STATE.md
- [ ] **PARSE-02**: Dashboard can read ROADMAP.md
`;
    const result = parseRequirements(content);
    assert.equal(result.categories[0].items.length, 2);
    assert.equal(result.categories[0].items[0].id, 'PARSE-01');
    assert.equal(result.categories[0].items[0].description, 'Dashboard can read STATE.md');
    assert.equal(result.categories[0].items[0].completed, false);
  });

  it('parses completed items', () => {
    const content = `
## v1 Requirements

### CLI Interface

- [x] **CLI-02**: Dashboard can be started with simple command
- [ ] **CLI-03**: Dashboard has help text
`;
    const result = parseRequirements(content);
    assert.equal(result.categories[0].items[0].id, 'CLI-02');
    assert.equal(result.categories[0].items[0].completed, true);
    assert.equal(result.categories[0].items[1].id, 'CLI-03');
    assert.equal(result.categories[0].items[1].completed, false);
  });

  it('handles empty/missing content', () => {
    const result = parseRequirements('');
    assert.equal(result.total, 0);
    assert.equal(result.completed, 0);
    assert.equal(result.pending, 0);
    assert.equal(result.categories.length, 0);
  });

  it('parses full REQUIREMENTS.md content correctly', () => {
    const content = `# Requirements: GSD Dashboard

**Defined:** 2026-02-22

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### File Parsing

- [ ] **PARSE-01**: Dashboard can read STATE.md and extract current phase/plan
- [ ] **PARSE-02**: Dashboard can read ROADMAP.md and extract phase structure
- [ ] **PARSE-03**: Dashboard can read REQUIREMENTS.md and extract completion status
- [ ] **PARSE-04**: Dashboard can parse phase directories and count plans/summaries

### Status Display

- [ ] **STAT-01**: Dashboard displays current phase name and goal prominently
- [ ] **STAT-02**: Dashboard shows next action/command to run
- [ ] **STAT-03**: Dashboard displays progress statistics (phases complete, requirements done, plans complete)

### Progress Visualization

- [ ] **VIS-01**: Dashboard renders visual progress bar showing position in overall roadmap
- [ ] **VIS-02**: Dashboard shows list of remaining phases with their goals
- [ ] **VIS-03**: Dashboard shows remaining waves within current phase

### Auto-Refresh

- [ ] **REF-01**: Dashboard watches .planning directory for file changes
- [ ] **REF-02**: Dashboard automatically updates display when files change

### CLI Interface

- [ ] **CLI-01**: Dashboard uses formatted terminal output with markdown rendering
- [ ] **CLI-02**: Dashboard can be started with simple command

## v2 Requirements

Future stuff here

## Out of Scope

Excluded stuff here
`;
    const result = parseRequirements(content);
    assert.equal(result.total, 14);
    assert.equal(result.completed, 0);
    assert.equal(result.pending, 14);
    assert.equal(result.categories.length, 5);
    assert.equal(result.categories[0].name, 'File Parsing');
    assert.equal(result.categories[0].total, 4);
    assert.equal(result.categories[1].name, 'Status Display');
    assert.equal(result.categories[1].total, 3);
    assert.equal(result.categories[2].name, 'Progress Visualization');
    assert.equal(result.categories[2].total, 3);
    assert.equal(result.categories[3].name, 'Auto-Refresh');
    assert.equal(result.categories[3].total, 2);
    assert.equal(result.categories[4].name, 'CLI Interface');
    assert.equal(result.categories[4].total, 2);
  });
});
