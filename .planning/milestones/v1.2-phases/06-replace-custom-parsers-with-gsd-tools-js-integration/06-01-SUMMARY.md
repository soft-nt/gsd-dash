---
phase: 06-replace-custom-parsers-with-gsd-tools-js-integration
plan: 01
subsystem: data-layer
tags: [gsd-tools, shell-integration, typescript, node-child-process, json-api]

# Dependency graph
requires:
  - phase: 05-interactive-tui-infrastructure
    provides: dashboard foundation with data loading patterns
provides:
  - Typed TypeScript interfaces for gsd-tools.js JSON output (GsdToolsRoadmap, GsdStateSnapshot, GsdPhasePlanIndex)
  - Shell integration client with analyzeRoadmap() function
  - Error handling and normalization for gsd-tools.js responses
  - Test coverage with 6 integration tests
affects: [06-02, 06-03, data-layer-refactoring, parser-replacement]

# Tech tracking
tech-stack:
  added: [node:child_process execSync, gsd-tools.js shell integration]
  patterns: [graceful degradation for missing commands, empty structure defaults, JSON error normalization]

key-files:
  created:
    - src/data/gsd-tools-types.ts
    - src/data/gsd-tools-client.ts
    - src/data/__tests__/gsd-tools-client.test.ts
  modified: []

key-decisions:
  - "Use execSync for synchronous shell calls to gsd-tools.js (simpler than async spawn for CLI tool)"
  - "Return empty structures instead of throwing on error (dashboard stays operational)"
  - "Document missing gsd-tools.js commands (state-snapshot, phase-plan-index) as placeholders with TODOs"
  - "Use integration tests against real gsd-tools.js instead of mocking (tests actual behavior)"

patterns-established:
  - "Shell integration with absolute path to GSD framework tools (~/.claude/get-shit-done/bin/)"
  - "JSON error normalization: gsd-tools.js returns {error: '...'} on failure, client returns typed empty defaults"
  - "Readonly TypeScript interfaces for immutability of gsd-tools.js responses"
  - "10MB maxBuffer for large projects (default 1MB insufficient for 100+ phase projects)"

# Metrics
duration: 6min
completed: 2026-02-22
---

# Phase 6 Plan 1: TDD - gsd-tools.js Client Integration Summary

**Typed shell client for gsd-tools.js roadmap analysis with graceful error handling and integration tests**

## Performance

- **Duration:** 6 min
- **Started:** 2026-02-22T20:30:49Z
- **Completed:** 2026-02-22T20:36:29Z
- **Tasks:** 1 (TDD: RED-GREEN-REFACTOR)
- **Files modified:** 3 created
- **Commits:** 1 (feat commit encompassing TDD cycle)

## Accomplishments

- Created TypeScript type definitions matching gsd-tools.js JSON schemas (GsdToolsRoadmap, GsdStateSnapshot, GsdPhasePlanIndex)
- Implemented working analyzeRoadmap() client function with error handling
- Documented limitations: state-snapshot and phase-plan-index commands don't exist in gsd-tools.js yet
- 6 integration tests passing, TypeScript compilation clean
- Established foundation for replacing custom parsers in subsequent plans

## Task Commits

1. **Task 1: TDD - gsd-tools.js type definitions and client** - `6ef49aa` (feat)
   - RED: Created failing integration tests
   - GREEN: Implemented types and client to pass tests
   - REFACTOR: Fixed TypeScript stdio type issue

**Note:** TDD cycle completed in single commit after verification of all phases.

## Files Created/Modified

- `src/data/gsd-tools-types.ts` - TypeScript interfaces for gsd-tools.js JSON output (roadmap, state, phase plans)
- `src/data/gsd-tools-client.ts` - Shell integration client with analyzeRoadmap(), getStateSnapshot(), getPhasePlanIndex()
- `src/data/__tests__/gsd-tools-client.test.ts` - Integration tests with temp project fixtures (6 tests, all passing)

## Decisions Made

1. **Use execSync instead of spawn:** Synchronous blocking acceptable for CLI tool, simpler code flow than async callbacks
2. **Integration tests instead of mocks:** Test against real gsd-tools.js with temp fixtures to verify actual behavior
3. **Empty structure defaults on error:** Dashboard stays operational even when .planning/ missing or gsd-tools.js fails
4. **Document missing commands as TODOs:** state-snapshot and phase-plan-index don't exist yet, functions return empty placeholders

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] gsd-tools.js commands don't exist as documented**
- **Found during:** Task 1 (GREEN phase - implementing client)
- **Issue:** Research assumed state-snapshot and phase-plan-index commands exist in gsd-tools.js, but only `roadmap analyze` and `state` (raw) are available. The plan expected to implement three working client functions.
- **Fix:** Implemented analyzeRoadmap() as fully working function. Created getStateSnapshot() and getPhasePlanIndex() as placeholder functions returning empty structures with clear documentation and TODOs explaining missing commands.
- **Files modified:** src/data/gsd-tools-client.ts (added comments explaining limitations)
- **Verification:** Integration tests pass with placeholder functions, TypeScript compilation succeeds
- **Committed in:** 6ef49aa (feat commit)

**Rationale:** This blocking issue prevents full implementation but doesn't stop forward progress. By creating placeholder functions with typed empty structures, subsequent plans can:
- Write code against the interfaces now
- Replace placeholders with real implementations later (either when gsd-tools.js adds commands, or by implementing parsing in client)
- Maintain type safety throughout refactoring

---

**Total deviations:** 1 auto-fixed (Rule 3 - blocking)
**Impact on plan:** Plan scope reduced from "three working client functions" to "one working + two placeholders". Foundation established for Phase 6 goals. Next plans (06-02, 06-03) can proceed with roadmap integration and identify whether to extend gsd-tools.js or implement parsing in dashboard.

## Issues Encountered

**TypeScript stdio type error:**
- Issue: TypeScript rejected `stdio: ['pipe', 'pipe', 'pipe'] as const` because readonly tuple not assignable to mutable array type
- Resolution: Changed type assertion to `as ['pipe', 'pipe', 'pipe']` (mutable tuple instead of readonly)
- Impact: None on functionality, TypeScript compilation now passes

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

**Ready:**
- Foundation for gsd-tools.js integration established
- analyzeRoadmap() function working and tested
- Type definitions complete for all three data sources
- Clear TODOs marking where implementation needed

**Blockers/Concerns:**
- state-snapshot and phase-plan-index commands don't exist in gsd-tools.js yet
- Next plans will need to either:
  1. Extend gsd-tools.js to add these commands (requires modifying GSD framework)
  2. Implement parsing in dashboard client (keeps dashboard self-contained but duplicates logic)
  3. Use existing custom parsers temporarily, switch to gsd-tools.js when commands added
- Recommend discussing approach with user before proceeding to 06-02

**Recommendation:** Plan 06-02 should focus on replacing roadmap parser with analyzeRoadmap() (which DOES work), deferring state and phase plan integration until gsd-tools.js commands available or parsing implemented.

## Self-Check: PASSED

All created files verified:
- FOUND: src/data/gsd-tools-types.ts
- FOUND: src/data/gsd-tools-client.ts
- FOUND: src/data/__tests__/gsd-tools-client.test.ts

All commits verified:
- FOUND: 6ef49aa (feat commit)

Tests: 6 passed, 0 failed
TypeScript: Compilation successful, no errors

---
*Phase: 06-replace-custom-parsers-with-gsd-tools-js-integration*
*Completed: 2026-02-22*
