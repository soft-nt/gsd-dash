---
phase: 06-replace-custom-parsers-with-gsd-tools-js-integration
plan: 02
subsystem: data
tags: [adapter, gsd-tools.js, tdd, data-transformation, parser-integration]

# Dependency graph
requires:
  - phase: 06-01
    provides: gsd-tools-client.ts with typed shell integration (analyzeRoadmap, getStateSnapshot, getPhasePlanIndex)
provides:
  - adapter.ts transforms gsd-tools.js output to DashboardData
  - parseStateContent for direct STATE.md parsing (supplements gsd-tools.js nulls)
  - parseRequirementsContent for direct REQUIREMENTS.md parsing (no gsd-tools.js equivalent)
  - scanPhasesOnDisk discovers phases in collapsed <details> tags
  - mergePhases combines gsd-tools.js and disk-scanned phases
  - loadDashboardDataViaGsdTools main integration function
affects: [06-03, data-loading, dashboard-integration]

# Tech tracking
tech-stack:
  added: []
  patterns: [adapter-pattern, data-transformation, supplementary-parsing, phase-merging]

key-files:
  created:
    - src/data/adapter.ts
    - src/data/__tests__/adapter.test.ts
    - src/data/index.ts
  modified: []

key-decisions:
  - "Copy state-parser.ts and requirements-parser.ts regex logic into adapter since gsd-tools.js doesn't parse these formats correctly"
  - "Scan phases directory directly to discover phases in collapsed <details> tags that gsd-tools.js misses"
  - "Merge gsd-tools.js phases with disk-scanned phases, prioritizing gsd-tools.js metadata"
  - "Return safe defaults on error instead of throwing to keep dashboard operational"

patterns-established:
  - "Adapter pattern: Transform external tool output to internal interfaces"
  - "Supplementary parsing: Combine tool output with direct file reads to handle gaps"
  - "Phase merging: Combine multiple sources to build complete picture"

# Metrics
duration: 3min
completed: 2026-02-22
---

# Phase 6 Plan 2: Data Adapter with gsd-tools.js Integration Summary

**Adapter transforms gsd-tools.js output to DashboardData, supplementing with STATE.md/REQUIREMENTS.md parsing and disk-scanned phases for complete coverage**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-22T20:39:59Z
- **Completed:** 2026-02-22T20:43:26Z
- **Tasks:** 2
- **Files created:** 3
- **Commits:** 3

## Accomplishments
- TDD adapter module with RED-GREEN-REFACTOR workflow (separate commits)
- adaptRoadmapPhases transforms GsdPhase to PhaseInfo with trailing status text stripping
- parseStateContent and parseRequirementsContent reuse existing regex logic
- adaptWaveGroups transforms phase-plan-index waves to WaveGroup format
- scanPhasesOnDisk discovers phases in collapsed <details> tags
- mergePhases combines gsd-tools.js and disk-scanned phases for complete picture
- loadDashboardDataViaGsdTools integration function with comprehensive error handling
- Barrel export (index.ts) provides clean public API

## Task Commits

Each task was committed atomically:

1. **Task 1: TDD - Adapter transforms and supplementary parsing**
   - `fb3dba8` (test) - RED phase: Create failing tests
   - `e15072c` (feat) - GREEN phase: Implement adapter with all transformations

2. **Task 2: Create barrel export and wire adapter into data module**
   - `836529c` (feat) - Add index.ts with clean public API

## Files Created/Modified

### Created
- `src/data/adapter.ts` - Data adapter transforming gsd-tools.js output to DashboardData with supplementary parsing
- `src/data/__tests__/adapter.test.ts` - Comprehensive tests for all adapter functions (9 tests, all passing)
- `src/data/index.ts` - Barrel export providing clean public API

### Modified
None

## Decisions Made

### Copy existing parser logic instead of refactoring
**Rationale:** STATE.md and REQUIREMENTS.md parsers are only 92 and 105 lines respectively, work perfectly, and gsd-tools.js doesn't parse these formats correctly. Copying the regex logic into the adapter is more pragmatic than creating shared parser modules or waiting for gsd-tools.js improvements.

### Supplement gsd-tools.js with disk scanning
**Rationale:** gsd-tools.js roadmap analyze misses phases inside HTML <details> tags (phases 1-4 in this project). Scanning the phases directory directly discovers all phases, then merging with gsd-tools.js output provides complete coverage while preserving authoritative metadata from ROADMAP.md.

### Merge strategy: gsd-tools.js takes priority
**Rationale:** gsd-tools.js phases have richer metadata (goal, depends_on, roadmap_complete status) from ROADMAP.md parsing. Disk-scanned phases only provide basic file counts. Use gsd-tools.js as authoritative source, supplement with disk scan only for missing phases.

### Return safe defaults on error
**Rationale:** Dashboard should stay operational even with missing or malformed .planning/ directory. All functions return empty/default structures on error instead of throwing, consistent with existing dashboard error handling philosophy.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - all adapter functions implemented as specified, tests passed on first GREEN phase run.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Adapter module complete and tested
- Ready for plan 06-03: Replace old parsers in dashboard/data-loader.ts with new loadDashboardDataViaGsdTools
- All transformation functions have passing tests
- Public API exposed via barrel export

**Blockers:** None

## Self-Check: PASSED

All files verified to exist:
- FOUND: src/data/adapter.ts
- FOUND: src/data/__tests__/adapter.test.ts
- FOUND: src/data/index.ts

All commits verified to exist:
- FOUND: fb3dba8
- FOUND: e15072c
- FOUND: 836529c

---
*Phase: 06-replace-custom-parsers-with-gsd-tools-js-integration*
*Plan: 06-02*
*Completed: 2026-02-22*
