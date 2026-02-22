---
phase: 04-live-updates
plan: 01
subsystem: infrastructure
tags: [file-watching, fs.watch, debouncing, node:fs]

# Dependency graph
requires:
  - phase: 02-file-parsing-engine
    provides: Data loading infrastructure and async filesystem operations
provides:
  - File watcher module with debouncing for .planning directory monitoring
  - Foundation for live dashboard auto-refresh
affects: [05-dashboard-cli, live-updates]

# Tech tracking
tech-stack:
  added: []
  patterns: [debounce-pattern, watcher-cleanup-pattern, TDD-with-RED-GREEN-REFACTOR]

key-files:
  created:
    - src/watcher.ts
    - src/__tests__/watcher.test.ts
  modified:
    - package.json

key-decisions:
  - "Use fs.watch() instead of fs.watchFile() for better performance (event-based vs polling)"
  - "Manually enumerate subdirectories instead of recursive:true due to Linux Node 18 limitations"
  - "Default debounce period of 300ms balances responsiveness with coalescing rapid edits"
  - "Extract helper functions (validateDirectory, setupSubdirectoryWatchers, watchPhaseSubdirectories) for maintainability"

patterns-established:
  - "TDD pattern: RED (failing tests) → GREEN (minimal implementation) → REFACTOR (clean up)"
  - "Debounce pattern: setTimeout/clearTimeout with null check for multiple rapid events"
  - "Watcher cleanup: Track all FSWatcher instances in array, close all on cleanup with timer clearance"

# Metrics
duration: 3 min
completed: 2026-02-22
---

# Phase 04 Plan 01: File Watcher with Debouncing Summary

**File watcher monitors .planning directory tree with 300ms debouncing using fs.watch(), supporting main directory and phases/* subdirectories**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-22T11:37:12Z
- **Completed:** 2026-02-22T11:41:04Z
- **Tasks:** 1
- **Files modified:** 3

## Accomplishments
- Implemented watchPlanning() function with PlanningWatcher interface
- File changes in .planning/ and subdirectories trigger onChange callback
- Debouncing coalesces multiple rapid changes (within 300ms) into single callback
- Clean watcher shutdown with close() method (no leaked handles or timers)
- Comprehensive test coverage (7 new tests, 77 total passing)

## Task Commits

Each task was committed atomically following TDD cycle:

1. **Task 1: Implement file watcher with debouncing (TDD)**
   - RED: `9bcfc64` (test: add failing tests)
   - GREEN: `0b7aef1` (feat: implement watcher)
   - REFACTOR: `ad60bff` (refactor: extract helper functions)

**Plan metadata:** (will be added in final commit)

_Note: TDD tasks have multiple commits (test → feat → refactor)_

## Files Created/Modified
- `src/watcher.ts` - File watcher module with watchPlanning() and PlanningWatcher interface
- `src/__tests__/watcher.test.ts` - Comprehensive test suite (7 tests covering all behaviors)
- `package.json` - Fixed test script to include all test directories (src/__tests__, parsers/__tests__, dashboard/__tests__)

## Decisions Made

**1. Use fs.watch() over fs.watchFile()**
- Rationale: Event-based (immediate notifications) vs polling-based (slower, resource-intensive)
- Impact: Better performance and responsiveness for live dashboard updates

**2. Manual subdirectory enumeration vs recursive:true**
- Rationale: recursive:true not reliably supported on Linux with Node 18
- Implementation: Enumerate planningDir subdirectories and phases/* at startup
- Limitation: New phase directories created after watcher starts won't be monitored (acceptable for v1)

**3. Default 300ms debounce period**
- Rationale: Balances responsiveness (not too laggy) with coalescing (not too chatty)
- Configurable via options.debounceMs for future flexibility

**4. Extract helper functions in REFACTOR phase**
- validateDirectory() - Directory validation logic
- setupSubdirectoryWatchers() - Subdirectory enumeration and watching
- watchPhaseSubdirectories() - Phase-specific directory watching
- Rationale: Improved readability, testability, and maintainability

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed test script to include all test directories**
- **Found during:** Task 1 (running tests after GREEN phase)
- **Issue:** Test script used `dist/**/__tests__/` glob which didn't match src/__tests__/ at top level
- **Fix:** Updated package.json test script to explicitly list all test directories: `dist/__tests__/ dist/parsers/__tests__/ dist/dashboard/__tests__/`
- **Files modified:** package.json
- **Verification:** All 77 tests now run (70 existing + 7 new watcher tests)
- **Committed in:** 0b7aef1 (GREEN phase commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Test infrastructure fix was necessary to verify watcher tests pass. No scope creep.

## Issues Encountered

None - plan executed smoothly following TDD methodology.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Watcher module ready for integration with dashboard CLI
- Clean interface (watchPlanning() function, PlanningWatcher type) exported from src/watcher.ts
- Next plan (04-02) can import and use watcher to implement live refresh in CLI
- All tests passing (77 tests, 12 suites)

## Self-Check

Verifying created files and commits exist:

### Files
- FOUND: src/watcher.ts
- FOUND: src/__tests__/watcher.test.ts

### Commits
- FOUND: 9bcfc64 (RED phase - failing tests)
- FOUND: 0b7aef1 (GREEN phase - implementation)
- FOUND: ad60bff (REFACTOR phase - helper functions)

**Self-Check: PASSED**
