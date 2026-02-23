---
phase: quick-1
plan: 1
type: execute
wave: 1
depends_on: []
files_modified:
  - src/data/adapter.ts
  - src/data/__tests__/adapter.test.ts
autonomous: true
requirements: []

must_haves:
  truths:
    - "Dashboard shows 6/6 phases complete (not 6/0)"
    - "Dashboard shows current phase as 6 or milestone complete (not 0)"
    - "Progress section displays accurate counts from STATE.md"
  artifacts:
    - path: "src/data/adapter.ts"
      provides: "Enhanced STATE.md parser handling milestone completion"
      contains: "All phases complete"
    - path: "src/data/__tests__/adapter.test.ts"
      provides: "Test coverage for milestone completion parsing"
      contains: "All phases complete"
  key_links:
    - from: "parseStateContent"
      to: "ProjectState"
      via: "milestone completion detection"
      pattern: "All phases complete"
---

<objective>
Fix STATE.md parser to handle milestone completion status correctly.

Purpose: The dashboard currently shows "Phases: 6/0 complete" because the parser doesn't recognize STATE.md's "Phase: All phases complete (1-6)" format. This results in misleading progress display.

Output: Parser that extracts phase counts from milestone completion messages and displays accurate progress metrics.
</objective>

<execution_context>
@/home/ntorrent/.claude/get-shit-done/workflows/execute-plan.md
@/home/ntorrent/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@src/data/adapter.ts
@src/data/__tests__/adapter.test.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Enhance STATE.md parser for milestone completion</name>
  <files>src/data/adapter.ts</files>
  <action>
Update `parseStateContent` function to handle milestone completion format:

1. Add new regex pattern to match "Phase: All phases complete (X-Y)" format
   - Pattern should extract start and end phase numbers from range
   - Example: "Phase: All phases complete (1-6)" → currentPhase=6, totalPhases=6

2. Add fallback detection for milestone completion case:
   - If PHASE_PATTERN doesn't match, try milestone completion pattern
   - Extract phase range (e.g., "1-6" → phases 1 through 6)
   - Set currentPhase to the last phase number
   - Set totalPhases to the last phase number (all complete)
   - Set phaseName from parenthetical or use "Milestone complete"

3. Handle edge cases:
   - Single phase completion: "(1)" or "(6)" → currentPhase=N, totalPhases=N
   - Invalid ranges → fall back to existing 0/0 behavior
   - Preserve existing behavior for active phases

Why: The current regex only handles "Phase: X of Y (name)" format, which doesn't match the milestone completion message in STATE.md. This causes the parser to return 0/0 defaults.
  </action>
  <verify>
    <automated>npm test -- adapter.test.ts</automated>
    <manual>Parser extracts totalPhases=6, currentPhase=6 from STATE.md</manual>
    <sampling_rate>run after this task commits</sampling_rate>
  </verify>
  <done>parseStateContent correctly extracts phase counts from "All phases complete (1-6)" format, existing tests pass</done>
</task>

<task type="auto">
  <name>Task 2: Add test coverage for milestone completion parsing</name>
  <files>src/data/__tests__/adapter.test.ts</files>
  <action>
Add test cases for milestone completion STATE.md parsing:

1. Test case: "All phases complete (1-6)" format
   - Input: STATE.md with "Phase: All phases complete (1-6)"
   - Expected: currentPhase=6, totalPhases=6, phaseName contains completion indicator

2. Test case: Single phase completion
   - Input: "Phase: All phases complete (1)"
   - Expected: currentPhase=1, totalPhases=1

3. Test case: Different ranges
   - Input: "Phase: All phases complete (1-3)"
   - Expected: currentPhase=3, totalPhases=3

4. Test case: Edge case - malformed range
   - Input: "Phase: All phases complete (invalid)"
   - Expected: Falls back to default behavior (0/0)

Ensure existing test cases still pass (active phase formats).
  </action>
  <verify>
    <automated>npm test -- adapter.test.ts</automated>
    <manual>All new tests pass, existing tests unaffected</manual>
    <sampling_rate>run after this task commits</sampling_rate>
  </verify>
  <done>Test suite has 4 new test cases covering milestone completion scenarios, all tests green</done>
</task>

</tasks>

<verification>
Overall checks:
1. Run full test suite: `npm test`
2. Check STATE.md parsing manually:
   ```bash
   node -e "const {parseStateContent} = require('./dist/data/adapter.js'); \
           const fs = require('fs'); \
           const content = fs.readFileSync('.planning/STATE.md', 'utf8'); \
           console.log(JSON.stringify(parseStateContent(content), null, 2));"
   ```
3. Build and verify dashboard shows correct counts (requires TTY, manual check)
</verification>

<success_criteria>
- parseStateContent extracts totalPhases=6 and currentPhase=6 from current STATE.md
- Dashboard Progress section displays "Phases: 6/6 complete" (not 6/0)
- Test suite passes with new milestone completion test cases
- Parser maintains backward compatibility with active phase formats
</success_criteria>

<output>
After completion, create `.planning/quick/1-the-progress-is-not-showing-relevant-inf/1-SUMMARY.md`
</output>
