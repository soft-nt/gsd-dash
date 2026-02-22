# Roadmap: GSD Dashboard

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
**Goal**: Developer can run `gsd-dash` command from terminal
**Depends on**: Nothing (first phase)
**Requirements**: CLI-02
**Success Criteria** (what must be TRUE):
  1. User can install gsd-dash globally or locally
  2. User can run `gsd-dash` command from any terminal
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
**Plans**: TBD

Plans:
- [ ] 02-01: TBD during planning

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
| 2. File Parsing Engine | 0/0 | Not started | - |
| 3. Dashboard Display | 0/0 | Not started | - |
| 4. Live Updates | 0/0 | Not started | - |

---
*Roadmap created: 2026-02-22*
*Last updated: 2026-02-22*
