# GSD Dashboard

## Current Milestone: v1.0 Full Dashboard

**Goal:** Ship a complete terminal dashboard that provides instant GSD project awareness

**Target features:**
- Read and parse all .planning files
- Display current phase, next action, and progress statistics
- Visual progress bars and formatted terminal output
- Auto-refresh when .planning files change
- Simple command to start (`gsd-dash`)

## What This Is

A terminal-based dashboard for GSD (get-shit-done) projects that displays current status, roadmap progress, and remaining work. It runs continuously with auto-refresh, rendering formatted output using Claude Code's markdown styling. Users can keep it running in a terminal window to stay aware of project state without manually reading .planning files.

## Core Value

Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Read and parse .planning folder files (STATE.md, ROADMAP.md, etc.)
- [ ] Display current phase name and goal prominently
- [ ] Show next action/command to run
- [ ] Display progress statistics (phases complete, requirements done, etc.)
- [ ] Render visual progress bar showing position in overall roadmap
- [ ] List remaining phases with their goals
- [ ] Show remaining waves within current phase
- [ ] Auto-refresh display when .planning files change
- [ ] Use formatted terminal output with markdown rendering (like Claude Code CLI)
- [ ] Simple command to start dashboard (e.g., `gsd-dash` or similar)

### Out of Scope

- 3D visualizations or complex graphics — Keep it terminal-simple
- GUI desktop application — Terminal-only
- Editing capabilities — Read-only view of GSD state
- Multi-project management — Focus on single project directory
- Historical analytics or session recording — Just current state

## Context

This project was inspired by gsdview (a 3D Electron dashboard for GSD) but intentionally takes a simpler approach. GSD stores all project state in markdown files within the `.planning/` directory. The dashboard reads these files and presents a consolidated, continuously-updating view.

The GSD workflow uses phases, waves (execution units within phases), plans, and requirements. Users typically work through phases sequentially, and want to quickly understand:
- Where am I? (current phase/wave)
- What's next? (next command or action)
- How much remains? (phases and waves ahead)

## Constraints

- **Interface**: Terminal output only — no GUI, no web server
- **Rendering**: Must match Claude Code CLI's markdown rendering style (CommonMark with terminal colors)
- **Complexity**: Keep it simple — avoid feature creep from gsdview
- **File access**: Read-only access to .planning folder

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Terminal-only interface | Keep it lightweight and accessible, no Electron/browser overhead | — Pending |
| Auto-refresh with file watching | Users want persistent view that updates as work progresses | — Pending |
| Phase and wave focus | Users want enough detail to stay aware without task-level noise | — Pending |

---
*Last updated: 2026-02-22 after milestone v1.0 start*
