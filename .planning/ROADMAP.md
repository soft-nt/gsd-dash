# Roadmap: GSD Dashboard

## Milestones

- ✅ **v1.0 MVP** — Phases 1-4 (shipped 2026-02-22)
- ✅ **v1.1 Enhanced Detail Views** — Phase 5 (shipped 2026-02-22)
- ✅ **v1.2 Architecture Refactoring** — Phase 6 (shipped 2026-02-22)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-4) — SHIPPED 2026-02-22</summary>

- [x] **Phase 1: Project Setup** (1/1 plans) — completed 2026-02-22
  - Initialize Node.js project with CLI command

- [x] **Phase 2: File Parsing Engine** (3/3 plans) — completed 2026-02-22
  - Read and parse .planning directory files

- [x] **Phase 3: Dashboard Display** (3/3 plans) — completed 2026-02-22
  - Render status and progress visualization

- [x] **Phase 4: Live Updates** (2/2 plans) — completed 2026-02-22
  - Auto-refresh when files change

**Delivered:** A terminal-based dashboard that continuously monitors GSD projects and auto-refreshes to show current position, progress, and next actions in real time.

See: `.planning/milestones/v1.0-ROADMAP.md` for full details

</details>

---

### ✅ v1.1 Enhanced Detail Views (Complete)

**Milestone Goal:** Add interactive TUI navigation with drill-down views—keyboard-driven like lazygit/k9s.

#### Phase 5: Interactive TUI Infrastructure — ✅ completed 2026-02-22

**Goal:** Build keyboard-driven navigation foundation enabling interactive drill-down and view management

**Depends on:** Phase 4 (v1.0 complete)

**Requirements:** NAV-01, NAV-02, NAV-03, NAV-06

**Success Criteria** (what must be TRUE):
  1. ✅ User can navigate between items using arrow keys or hjkl keys
  2. ✅ User can drill down into detail views by pressing enter
  3. ✅ User can navigate back up hierarchy by pressing escape or q
  4. ✅ Dashboard responds to keyboard input in real-time without lag
  5. ✅ View stack maintains navigation history for proper back navigation
  6. ✅ TUI mode preserves auto-refresh capability for file changes

**Plans:** 4/4 plans complete

Plans:
- [x] 05-01-PLAN.md — TDD: View stack and selection state (pure logic)
- [x] 05-02-PLAN.md — TDD: Keyboard input handler (key mapping + terminal lifecycle)
- [x] 05-03-PLAN.md — Interactive renderer, app loop, and CLI wiring
- [x] 05-04-PLAN.md — Gap closure: file watcher integration for auto-refresh in TUI mode

**Delivered:** Interactive keyboard-driven TUI with view stack navigation, phase/wave drill-down, real-time auto-refresh, and complete terminal lifecycle management.

---

### ✅ v1.2 Architecture Refactoring (Complete)

**Milestone Goal:** Replace custom parsing code with gsd-tools.js integration for consistency, reduced maintenance, and automatic feature parity with GSD.

#### Phase 6: Replace custom parsers with gsd-tools.js integration — ✅ completed 2026-02-22

**Goal:** Refactor dashboard to use gsd-tools.js as data layer instead of custom parsers

**Depends on:** Phase 5 (interactive TUI infrastructure)

**Success Criteria** (what must be TRUE):
  1. ✅ Dashboard uses gsd-tools.js for all .planning data (progress, roadmap, STATE, phases)
  2. ✅ Custom parsers in src/parsers/ replaced with gsd-tools.js shell integration
  3. ✅ All existing features continue working (no regressions)
  4. ✅ Tests updated to reflect new architecture
  5. ✅ Code reduction: fewer lines, less duplicate logic
  6. ✅ Dashboard remains single source of truth with GSD

**Plans:** 3/3 plans complete

Plans:
- [x] 06-01-PLAN.md — TDD: gsd-tools.js shell client with TypeScript types
- [x] 06-02-PLAN.md — TDD: Data adapter transforming gsd-tools.js output to DashboardData
- [x] 06-03-PLAN.md — Replace custom parsers with gsd-tools adapter and clean up

**Delivered:** Clean architecture with gsd-tools.js as canonical data source. Removed 1,621 lines (87.6% reduction in data layer). All 129 tests passing, zero regressions.

---

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Project Setup | v1.0 | 1/1 | ✓ Complete | 2026-02-22 |
| 2. File Parsing Engine | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 3. Dashboard Display | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 4. Live Updates | v1.0 | 2/2 | ✓ Complete | 2026-02-22 |
| 5. Interactive TUI Infrastructure | v1.1 | 4/4 | ✓ Complete | 2026-02-22 |
| 6. Replace custom parsers with gsd-tools.js | v1.2 | 3/3 | ✓ Complete | 2026-02-22 |

---
*Roadmap created: 2026-02-22*
*Last updated: 2026-02-22 (Phase 6 completed - v1.2 milestone shipped)*
