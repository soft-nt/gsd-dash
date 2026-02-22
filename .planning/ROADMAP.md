# Roadmap: GSD Dashboard

## Milestones

- ✅ **v1.0 MVP** — Phases 1-4 (shipped 2026-02-22)
- 🚧 **v1.1 Enhanced Detail Views** — Phases 5-7 (in progress)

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

### 🚧 v1.1 Enhanced Detail Views (In Progress)

**Milestone Goal:** Add interactive TUI navigation with drill-down views for plans, dependencies, and enhanced wave displays—keyboard-driven like lazygit/k9s.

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

#### Phase 6: Plan Detail Views

**Goal:** Enable interactive drill-down into plans with summary content, dependencies, and filtering

**Depends on:** Phase 5 (TUI infrastructure)

**Requirements:** DETAIL-01, DETAIL-02, DETAIL-03, DETAIL-04, DETAIL-05, DETAIL-06, NAV-04, NAV-05

**Success Criteria** (what must be TRUE):
  1. User can drill down into individual plans to view summary content inline
  2. User can view plan summary content showing accomplishments, decisions, and issues
  3. User can view plan dependency relationships (requires/provides) as tree structure
  4. User can progressively expand/collapse detail levels
  5. User can filter plans by completion status (completed/incomplete) interactively
  6. User can filter plans by phase interactively
  7. All detail views use ANSI formatting consistent with main dashboard

**Plans:** TBD

Plans:
- [ ] 06-01: TBD during planning

#### Phase 7: Wave Enhancements

**Goal:** Display enhanced wave information with goals, dependencies, and status indicators

**Depends on:** Phase 5 (TUI infrastructure), Phase 6 (detail view patterns)

**Requirements:** WAVE-01, WAVE-02, WAVE-03, WAVE-04

**Success Criteria** (what must be TRUE):
  1. User can view wave status summary with completion indicators
  2. User can view wave goals and objectives inline with wave listings
  3. User can view wave dependencies and blocking relationships
  4. User can see which plans belong to each wave
  5. Wave displays integrate with interactive navigation (navigable items)

**Plans:** TBD

Plans:
- [ ] 07-01: TBD during planning

---

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Project Setup | v1.0 | 1/1 | ✓ Complete | 2026-02-22 |
| 2. File Parsing Engine | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 3. Dashboard Display | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 4. Live Updates | v1.0 | 2/2 | ✓ Complete | 2026-02-22 |
| 5. Interactive TUI Infrastructure | v1.1 | 3/4 | In progress | - |
| 6. Plan Detail Views | v1.1 | 0/? | Not started | - |
| 7. Wave Enhancements | v1.1 | 0/? | Not started | - |

---
*Roadmap created: 2026-02-22*
*Last updated: 2026-02-22 (Phase 5 planned: 3 plans in 2 waves)*
