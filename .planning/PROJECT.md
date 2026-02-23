# GSD Dashboard

## Current State

**Version:** v1.2 Architecture Refactoring (shipped 2026-02-22)

**What's Shipped:**
- Clean architecture with gsd-tools.js as canonical data source (v1.2)
- 87.6% code reduction in data layer via parser removal (v1.2)
- Interactive keyboard-driven TUI with navigation and drill-down (v1.1)
- View stack navigation with push/pop history (v1.1)
- Selection state management with arrow keys and vim-style hjkl (v1.1)
- Phase drill-down with wave summaries (v1.1)
- Auto-refresh in interactive mode preserving navigation state (v1.1)
- Complete terminal dashboard with live auto-refresh (v1.0)
- ANSI-formatted terminal output with progress bars and section-based layout (v1.0)
- 5,374 LOC TypeScript, 129 tests passing

**Tech Stack:**
- Node.js with TypeScript compilation
- Native `fs.watch()` for file monitoring
- Built-in `node:test` test runner
- ANSI escape codes for terminal formatting

## Current Milestone: v1.3 CI/CD Pipeline for NPM Distribution

**Goal:** Make gsd-dash installable from npm with automated publishing

**Target features:**
- Package configuration for npm publishing (version 1.3.0, files whitelist, bin entry, repository metadata)
- Global installation support (`npm install -g gsd-dash`)
- Local installation support (`npx gsd-dash`)
- GitHub Actions PR checks workflow (tests + build on every pull request)
- GitHub Actions publish workflow (triggered by git tags, publishes to npm)
- Updated documentation with installation instructions

## What This Is

An interactive terminal-based dashboard for GSD (get-shit-done) projects with keyboard-driven navigation and drill-down capabilities. It displays current status, roadmap progress, and remaining work with real-time auto-refresh. Users navigate with arrow keys or vim-style hjkl, drill down into phases to see wave details, and explore plans—all without leaving the terminal or parsing multiple markdown files.

## Core Value

Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

## Requirements

### Validated

**v1.0 MVP:**
- ✓ Read and parse .planning folder files (STATE.md, ROADMAP.md, etc.) — v1.0
- ✓ Display current phase name and goal prominently — v1.0
- ✓ Show next action/command to run — v1.0
- ✓ Display progress statistics (phases complete, requirements done, etc.) — v1.0
- ✓ Render visual progress bar showing position in overall roadmap — v1.0
- ✓ List remaining phases with their goals — v1.0
- ✓ Show remaining waves within current phase — v1.0
- ✓ Auto-refresh display when .planning files change — v1.0
- ✓ Use formatted terminal output with markdown rendering — v1.0 (ANSI codes)
- ✓ Simple command to start dashboard (`gsd-dash`) — v1.0

**v1.1 Enhanced Detail Views:**
- ✓ User can navigate between items using keyboard (arrow keys/hjkl) — v1.1
- ✓ User can drill down into detail views by pressing enter — v1.1
- ✓ User can navigate back up hierarchy by pressing escape or q — v1.1
- ✓ Dashboard supports interactive TUI mode (keyboard-driven) — v1.1

### Active

**v1.3 npm Package Distribution:**
- [ ] Publish gsd-dash to npm registry at version 1.3.0
- [ ] Support global installation (npm install -g gsd-dash)
- [ ] Support local installation (project dependency)
- [ ] GitHub Actions PR workflow (tests + build)
- [ ] GitHub Actions release workflow (tests + build + lint + publish)
- [ ] Linting infrastructure (ESLint)
- [ ] Package file configuration (dist/, README, LICENSE)
- [ ] Updated README with npm installation instructions

### Out of Scope

- 3D visualizations or complex graphics — Keep it terminal-simple
- GUI desktop application — Terminal-only
- Editing capabilities — Read-only view of GSD state
- Multi-project management — Focus on single project directory

## Context

This project was inspired by gsdview (a 3D Electron dashboard for GSD) but intentionally takes a simpler approach. GSD stores all project state in markdown files within the `.planning/` directory. The dashboard reads these files and presents a consolidated, continuously-updating view.

The GSD workflow uses phases, waves (execution units within phases), plans, and requirements. Users typically work through phases sequentially, and want to quickly understand:
- Where am I? (current phase/wave)
- What's next? (next command or action)
- How much remains? (phases and waves ahead)

**v1.0 Shipped:** Complete terminal dashboard with live auto-refresh capabilities. Built in 1 day with 4 phases, 9 plans, 79 tests. Zero external runtime dependencies (Node.js built-ins only). Successfully tested on the gsd-dash project itself during development.

**v1.1 Shipped:** Interactive keyboard-driven TUI with navigation and drill-down. Built in 1 day with 1 phase, 4 plans, adding ~90 tests (184 total). Transformed passive dashboard into interactive experience like lazygit/k9s. Users can now navigate with arrow keys or vim-style hjkl, drill down into phase details, and explore wave summaries.

**v1.2 Shipped:** Architectural refactoring replacing custom parsers with gsd-tools.js integration. Removed 1,621 lines (87.6% reduction in data layer) while maintaining 100% feature parity. Built in 13 minutes with 1 phase, 3 plans. Dashboard now uses gsd-tools.js as single source of truth for all .planning data.

## Constraints

- **Interface**: Terminal output only — no GUI, no web server
- **Rendering**: Must match Claude Code CLI's markdown rendering style (CommonMark with terminal colors)
- **Complexity**: Keep it simple — avoid feature creep from gsdview
- **File access**: Read-only access to .planning folder

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Terminal-only interface | Keep it lightweight and accessible, no Electron/browser overhead | ✓ Good — 4.5K LOC, simple CLI |
| Auto-refresh with file watching | Users want persistent view that updates as work progresses | ✓ Good — fs.watch() with 300ms debounce |
| Phase and wave focus | Users want enough detail to stay aware without task-level noise | ✓ Good — Section-based rendering scales well |
| Use Node.js built-in test runner | Avoid external dependencies, leverage platform | ✓ Good — 184 tests, zero test deps |
| TDD with RED-GREEN-REFACTOR | Ensure quality and prevent regressions | ✓ Good — All features test-first |
| ANSI escape codes for formatting | Match Claude Code CLI rendering style | ✓ Good — Colors, bold, dim working well |
| Immutable view stack & selection (v1.1) | Predictable state updates, easy testing | ✓ Good — 100% test coverage, zero state bugs |
| node:readline for keyboard input (v1.1) | Cross-platform keypress events | ✓ Good — Works consistently across terminals |
| --interactive flag (v1.1) | Users can choose between live watch and interactive | ✓ Good → Removed in v1.3 (interactive is only mode) |
| gsd-tools.js integration (v1.2) | Single source of truth with GSD, reduced maintenance | ✓ Good — 87.6% code reduction in data layer |

---
*Last updated: 2026-02-23 after v1.3 milestone started*
