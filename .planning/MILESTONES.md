# Milestones

## v1.0 MVP (Shipped: 2026-02-22)

**Phases completed:** 4 phases, 9 plans, 3 tasks

**Key accomplishments:**
- Node.js CLI project with TypeScript build pipeline and `gsd-dash` command
- File parsing engine for STATE.md, REQUIREMENTS.md, ROADMAP.md, and phase scanning
- Terminal dashboard with ANSI formatting, progress bars, and structured sections
- Live auto-refresh dashboard watching `.planning/` directory changes
- Complete TDD coverage with 79 tests across 13 test suites

**Delivered:** A terminal-based dashboard that continuously monitors GSD projects and auto-refreshes to show current position, progress, and next actions in real time

---

## v1.1 Enhanced Detail Views (Shipped: 2026-02-23)

**Phases completed:** 1 phase (Phase 5), 4 plans

**Key accomplishments:**
- View stack navigation with immutable push/pop history for drill-down and back navigation
- Selection state management with clamped cursor movement (arrow keys and vim-style hjkl)
- Keyboard input handler with raw terminal mode supporting arrows, hjkl, enter, esc, q, Ctrl+C
- Interactive renderer with selection highlighting and phase-based dashboard
- Phase drill-down showing wave summaries with what each wave accomplishes
- Auto-refresh in TUI mode preserving navigation state during file changes

**Delivered:** Interactive keyboard-driven TUI with view stack navigation, phase/wave drill-down, real-time auto-refresh, and complete terminal lifecycle management. Transformed passive dashboard into interactive experience like lazygit/k9s.

**Metrics:**
- Duration: ~8.5 hours (1 day)
- Code changes: +1,864 insertions, -37 deletions (17 files)
- Tests: Added ~90 new tests (184 total passing)
- Codebase: 4,535 LOC TypeScript

---

## v1.2 Architecture Refactoring (Shipped: 2026-02-22)

**Phases completed:** 1 phase (Phase 6), 3 plans

**Key accomplishments:**
- Typed shell client for gsd-tools.js with graceful error handling and integration tests
- Data adapter pattern transforming gsd-tools.js output to DashboardData
- Complete parser removal (src/parsers/ directory deleted - 10 files, 1,621 lines)
- Clean architecture with gsd-tools.js as canonical data source
- Zero regressions (all 129 tests passing, 100% feature parity)

**Delivered:** Clean architecture with gsd-tools.js as single source of truth for all .planning data. Achieved 87.6% code reduction in data layer while maintaining 100% feature compatibility. Dashboard now uses same parsing logic as GSD framework.

**Metrics:**
- Duration: 13 minutes (2026-02-22 20:36:59 → 20:50:51)
- Code changes: +1,847 insertions, -1,837 deletions (23 files)
- Net reduction: -1,621 lines (87.6% of data layer removed)
- Codebase: 5,374 LOC TypeScript

---

