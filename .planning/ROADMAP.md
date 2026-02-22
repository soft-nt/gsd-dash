# Roadmap: GSD Dashboard

## Milestones

- ✅ **v1.0 MVP** — Phases 1-4 (shipped 2026-02-22)
- ✅ **v1.1 Enhanced Detail Views** — Phase 5 (shipped 2026-02-22)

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

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Project Setup | v1.0 | 1/1 | ✓ Complete | 2026-02-22 |
| 2. File Parsing Engine | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 3. Dashboard Display | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 4. Live Updates | v1.0 | 2/2 | ✓ Complete | 2026-02-22 |
| 5. Interactive TUI Infrastructure | v1.1 | 4/4 | ✓ Complete | 2026-02-22 |

---
*Roadmap created: 2026-02-22*
*Last updated: 2026-02-22 (v1.1 milestone complete)*
