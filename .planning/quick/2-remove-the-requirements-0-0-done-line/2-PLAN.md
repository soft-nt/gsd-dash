---
phase: quick-2
plan: 2
type: execute
wave: 1
depends_on: []
files_modified:
  - src/tui/views/dashboard-view.ts
  - src/tui/__tests__/dashboard-view.test.ts
autonomous: true
requirements: []

must_haves:
  truths:
    - "Progress section no longer displays 'Requirements: 0/0 done' line"
    - "Dashboard displays phases and plans progress only"
    - "Existing tests continue to pass"
  artifacts:
    - path: "src/tui/views/dashboard-view.ts"
      provides: "Progress section rendering without requirements line"
      min_lines: 600
  key_links:
    - from: "src/tui/views/dashboard-view.ts"
      to: "renderProgress function"
      via: "lines 296-299 removed"
      pattern: "Requirements:"
---

<objective>
Remove the "Requirements: 0/0 done" line from the Progress section of the dashboard display.

Purpose: This line shows "0/0" when there are no active requirements being tracked, which is confusing and provides no value. Since the current project uses ROADMAP.md-based planning without active requirements tracking, this line should be removed to declutter the progress display.

Output: Dashboard Progress section displays only Phases and Plans progress, without Requirements line.
</objective>

<execution_context>
@/home/ntorrent/.claude/get-shit-done/workflows/execute-plan.md
@/home/ntorrent/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/STATE.md
@src/tui/views/dashboard-view.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Remove Requirements line from dashboard progress display</name>
  <files>
    src/tui/views/dashboard-view.ts
  </files>
  <action>
Remove lines 296-299 from the renderProgress() function:

```typescript
  // Requirements
  lines.push(
    `  Requirements:  ${green(data.requirements.completed.toString())}/${dim(data.requirements.total.toString())} done`
  );
```

The function should display only:
1. Phases progress (lines 281-284)
2. Plans progress for current phase (lines 286-294)

Leave the blank line at line 301 (becomes the final line after the Plans line) to maintain spacing before the next section.

Note: The requirements data is still collected by the adapter (src/data/adapter.ts) and present in DashboardData type, but it's simply not displayed. This is a UI-only change.
  </action>
  <verify>
    <automated>npm test -- dist/tui/__tests__/dashboard-view.test.js</automated>
    <manual>Optional: Run `npm run dev` and verify Progress section shows only Phases and Plans lines</manual>
    <sampling_rate>run after this task commits</sampling_rate>
  </verify>
  <done>
renderProgress() function returns output with only two progress lines (Phases and Plans), no Requirements line present.
  </done>
</task>

<task type="auto">
  <name>Task 2: Update or remove test assertions for Requirements line</name>
  <files>
    src/tui/__tests__/dashboard-view.test.ts
  </files>
  <action>
Review dashboard-view.test.ts for any test assertions that expect the "Requirements:" line in the output.

If assertions exist that check for "Requirements:" string:
- Remove those assertions
- Update test expectations to match the new output format (Phases + Plans only)

If no assertions reference Requirements:
- No changes needed to test file

After modification, all tests must pass without modification to test data structures (DashboardData still contains requirements field, just not rendered).
  </action>
  <verify>
    <automated>npm test -- dist/tui/__tests__/dashboard-view.test.js && npm test</automated>
    <manual>None</manual>
    <sampling_rate>run after this task commits</sampling_rate>
  </verify>
  <done>
All dashboard-view tests pass with no test assertions checking for Requirements line in rendered output.
  </done>
</task>

</tasks>

<verification>
## Overall Phase Checks

1. **Visual verification:**
   ```bash
   npm run dev
   ```
   Progress section displays:
   ```
   Progress

     Phases:        6/6 complete
     Plans:         3/3 complete (current phase)
   ```
   (No Requirements line)

2. **Test coverage:**
   ```bash
   npm test
   ```
   All 184+ tests pass, including dashboard-view tests.

3. **Functionality unchanged:**
   - Phase navigation still works
   - Plan drill-down still works
   - Auto-refresh still works
   - Only the Requirements display line removed
</verification>

<success_criteria>
- [ ] renderProgress() function no longer contains Requirements line rendering code
- [ ] npm test passes all tests (184+ tests)
- [ ] Running dashboard shows Progress section with only Phases and Plans
- [ ] No visual glitches in Progress section spacing
- [ ] Changes committed with appropriate message
</success_criteria>

<output>
After completion, create `.planning/quick/2-remove-the-requirements-0-0-done-line/2-SUMMARY.md`
</output>
