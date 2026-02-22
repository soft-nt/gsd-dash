# GSD Dashboard

## Current Milestone: v1.1 Enhanced Detail Views

**Goal:** Add interactive navigation and enhanced detail views to help users drill into plan details, dependencies, and wave organization.

**Target features:**
- Interactive TUI navigation (keyboard-driven, drill-down with enter, back with esc)
- Plan drill-down with summary content (accomplishments, decisions, issues)
- Plan dependency visualization (requires/provides relationships)
- Enhanced wave display with goals, dependencies, and status
- Interactive filtering by completion status and phase

## Current State

**Version:** v1.0 MVP (shipped 2026-02-22)

**What's Shipped:**
- Complete terminal dashboard with live auto-refresh
- File parsing for STATE.md, REQUIREMENTS.md, ROADMAP.md, and phase directories
- ANSI-formatted terminal output with progress bars and section-based layout
- Watch mode as default, `--once` flag for single-shot output
- 3,165 LOC TypeScript, 79 tests passing

**Tech Stack:**
- Node.js with TypeScript compilation
- Native `fs.watch()` for file monitoring
- Built-in `node:test` test runner
- ANSI escape codes for terminal formatting

## What This Is

A terminal-based dashboard for GSD (get-shit-done) projects that displays current status, roadmap progress, and remaining work. It runs continuously with auto-refresh, rendering formatted output using Claude Code's markdown styling. Users can keep it running in a terminal window to stay aware of project state without manually reading .planning files.

## Core Value

Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

## Requirements

### Validated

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

### Active

<!-- v1.1 Analytics & Detail Views requirements will be defined during milestone setup -->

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

## Constraints

- **Interface**: Terminal output only — no GUI, no web server
- **Rendering**: Must match Claude Code CLI's markdown rendering style (CommonMark with terminal colors)
- **Complexity**: Keep it simple — avoid feature creep from gsdview
- **File access**: Read-only access to .planning folder

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Terminal-only interface | Keep it lightweight and accessible, no Electron/browser overhead | ✓ Good — 3.2K LOC, simple CLI |
| Auto-refresh with file watching | Users want persistent view that updates as work progresses | ✓ Good — fs.watch() with 300ms debounce |
| Phase and wave focus | Users want enough detail to stay aware without task-level noise | ✓ Good — Section-based rendering scales well |
| Use Node.js built-in test runner | Avoid external dependencies, leverage platform | ✓ Good — 79 tests, zero test deps |
| TDD with RED-GREEN-REFACTOR | Ensure quality and prevent regressions | ✓ Good — All features test-first |
| ANSI escape codes for formatting | Match Claude Code CLI rendering style | ✓ Good — Colors, bold, dim working well |

---
*Last updated: 2026-02-22 after v1.1 milestone start*
