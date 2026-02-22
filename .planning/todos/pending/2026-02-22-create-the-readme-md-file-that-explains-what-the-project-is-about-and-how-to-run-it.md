---
created: 2026-02-22T20:26:34.548Z
title: Create README.md with project overview and usage instructions
area: docs
files:
  - README.md
---

## Problem

The gsd-dash project currently lacks a README.md file at the root. Users need documentation that explains:
- What gsd-dash is (a terminal-based dashboard for GSD projects)
- Core value proposition (instant visibility into project status without parsing markdown files)
- How to install dependencies
- How to run the dashboard in different modes (--once, watch mode, --interactive TUI)
- Key features (auto-refresh, interactive navigation, wave/phase drill-down)
- Development setup (running tests, TypeScript compilation)

Without this documentation, new users or contributors won't know how to get started with the project.

## Solution

Create a comprehensive README.md at the project root that includes:
1. Project title and brief description (1-2 sentences)
2. Features section highlighting key capabilities
3. Installation instructions (npm install or equivalent)
4. Usage section with examples:
   - `npx tsx src/index.ts --once` for single-shot view
   - `npx tsx src/index.ts` for watch mode with auto-refresh
   - `npx tsx src/index.ts --interactive` for TUI with keyboard navigation
5. Development section:
   - Running tests: `npx tsx --test src/**/__tests__/**/*.test.ts`
   - TypeScript check: `npx tsc --noEmit`
6. Architecture overview (brief mention of data layer, renderers, TUI)
7. License and contributing info (if applicable)

Reference the completed phases (1-5) and current architecture decisions from STATE.md and PROJECT.md to provide accurate context.
