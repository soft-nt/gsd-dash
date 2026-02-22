# GSD Dashboard

A terminal-based dashboard for GSD (get-shit-done) projects that provides instant visibility into project status, roadmap progress, and remaining work.

## Overview

GSD Dashboard displays a continuously-updating view of your GSD project state directly in the terminal. It reads `.planning/` directory files (STATE.md, ROADMAP.md, phase plans) and renders a formatted dashboard with progress indicators, current position, and next actions—eliminating the need to manually parse multiple markdown files.

**Core Value:** Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

## Features

- **Live Auto-Refresh** — Watches `.planning/` directory and updates display when files change (300ms debounce)
- **Interactive TUI Navigation** — Keyboard-driven drill-down (like lazygit/k9s) with arrow keys/hjkl, Enter to drill-down, Esc to go back
- **Progress Visualization** — ASCII progress bars showing phase completion and milestone status
- **Phase & Wave Focus** — Displays current phase, remaining waves, and next actions without task-level noise
- **ANSI Terminal Formatting** — Color-coded output matching Claude Code CLI markdown style
- **Zero External Runtime Dependencies** — Built on Node.js with only built-in modules (except yaml for parsing)
- **Test-First Development** — 79+ tests using Node.js built-in test runner

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd gsd-dash

# Install dependencies
npm install

# Build TypeScript
npm run build
```

## Usage

### Quick Start

Navigate to any directory containing a `.planning/` folder (a GSD project), then run:

```bash
# Single-shot display (print once and exit)
npx tsx src/index.ts --once

# Watch mode (default) - auto-refreshes when files change
npx tsx src/index.ts

# Interactive TUI mode - keyboard navigation with drill-down
npx tsx src/index.ts --interactive
```

### Interactive Mode Controls

When running in `--interactive` mode:
- **Arrow keys / hjkl** — Navigate between items
- **Enter** — Drill down into selected phase/wave
- **Esc / q** — Go back up or quit
- **Auto-refresh** — Dashboard updates live when `.planning/` files change

### After Building

```bash
# Run the built version
npm start

# Or use the CLI command (if installed globally)
gsd-dash
gsd-dash --once
gsd-dash --interactive
```

## Development

### Running Tests

```bash
# Run all tests (compiles TypeScript first)
npm test

# Run tests directly with tsx (faster during development)
npx tsx --test src/**/__tests__/**/*.test.ts

# Run specific test file
npx tsx --test src/dashboard/__tests__/data-loader.test.ts
```

### Type Checking

```bash
# Check TypeScript types without emitting files
npx tsc --noEmit
```

### Watch Mode for Development

```bash
# Auto-compile TypeScript on file changes
npm run dev

# In another terminal, run with tsx for live reload
npx tsx src/index.ts
```

## Architecture

**Data Layer:**
- `src/parsers/` — File parsers for STATE.md, ROADMAP.md, REQUIREMENTS.md, phase directories
- `src/dashboard/data-loader.ts` — Aggregates parsed data into unified DashboardData structure

**Rendering:**
- `src/dashboard/renderer.ts` — Section-based rendering with ANSI formatting
- `src/dashboard/sections/` — Individual section renderers (header, progress, phases, etc.)

**Interactive TUI:**
- `src/tui/state.ts` — View stack and selection state management (pure functions)
- `src/tui/input.ts` — Keyboard input handling and terminal lifecycle
- `src/tui/app.ts` — Main TUI application loop with file watcher integration

**Testing:**
- Uses Node.js built-in `node:test` runner
- TDD approach with RED-GREEN-REFACTOR workflow
- Test fixtures in `src/__tests__/fixtures/`

## Project Status

**Current Version:** v1.1 Enhanced Detail Views

**Shipped Milestones:**
- ✅ **v1.0 MVP** (Phases 1-4) — Terminal dashboard with live auto-refresh
- ✅ **v1.1 Enhanced Detail Views** (Phase 5) — Interactive TUI navigation

**In Progress:**
- 🚧 **v1.2 Architecture Refactoring** (Phase 6) — Replace custom parsers with gsd-tools.js integration

See `.planning/ROADMAP.md` for full roadmap details.

## Tech Stack

- **Runtime:** Node.js (ES modules)
- **Language:** TypeScript 5.9.3
- **Dependencies:** yaml (frontmatter parsing only)
- **Dev Dependencies:** @types/node, TypeScript
- **Testing:** Node.js built-in test runner (`node:test`)
- **File Watching:** Native `fs.watch()` API

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Terminal-only interface | Keep it lightweight, no Electron/browser overhead |
| Auto-refresh with file watching | Persistent view that updates as work progresses |
| Phase and wave focus | Stay-aware detail level, not task-level noise |
| TDD with RED-GREEN-REFACTOR | Quality and regression prevention |
| ANSI escape codes | Match Claude Code CLI markdown style |
| Node.js built-in test runner | Zero test dependencies |

## Context

This project was inspired by gsdview (a 3D Electron dashboard for GSD) but intentionally takes a simpler, terminal-first approach. GSD stores all project state in markdown files within the `.planning/` directory. The dashboard reads these files and presents a consolidated, continuously-updating view.

## License

MIT
