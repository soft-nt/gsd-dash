---
phase: 05-interactive-tui-infrastructure
plan: 04
subsystem: tui-watcher-integration
tags: [file-watching, auto-refresh, gap-closure, verification]
dependency_graph:
  requires:
    - 05-03-interactive-dashboard
  provides:
    - tui-auto-refresh
  affects: []
tech_stack:
  added:
    - watchPlanning integration in TUI
  patterns:
    - File watching with debounce
    - Navigation state preservation on reload
    - Error handling without crash
key_files:
  created:
    - src/tui/__tests__/app-watcher.test.ts
  modified:
    - src/tui/app.ts
decisions:
  - Import watchPlanning from existing watcher.ts module (reuse Phase 4 work)
  - Use 300ms debounce to match live mode behavior
  - Clamp selection index when item count changes after reload
  - Log errors to stderr but continue watching (graceful degradation)
  - Wrap watcher setup in try/catch to allow non-watch fallback
metrics:
  duration: 15
  tasks_completed: 2
  tests_added: 6
  files_created: 1
  files_modified: 1
  completed_date: 2026-02-22
---

# Phase 05 Plan 04: File Watcher Integration for TUI Auto-Refresh Summary

**One-liner:** Integrated file watching into interactive TUI mode, enabling auto-refresh when .planning files change while preserving navigation state (view stack and selection).

## What Was Built

Closed the verified gap from 05-VERIFICATION.md: "TUI mode preserves auto-refresh capability for file changes."

1. **Watcher Integration** - Connected existing `watchPlanning` function from Phase 4 into TUI app loop
2. **Data Reload on Change** - Watcher callback reloads dashboard data and updates navigable items
3. **Navigation Preservation** - Clamps selection index to remain valid after item count changes
4. **Error Resilience** - Try/catch blocks prevent watcher crashes; logs errors to stderr
5. **Cleanup on Exit** - Closes watcher in quit action to prevent resource leaks
6. **Integration Tests** - 6 tests verify watcher setup, cleanup, selection clamping, and error handling

## Tasks Completed

| Task | Description | Commits | Files |
|------|-------------|---------|-------|
| 1 | Integrate file watcher into TUI app loop | 8f62d91 | src/tui/app.ts |
| 2 | Add watcher integration tests | 8f62d91 | src/tui/__tests__/app-watcher.test.ts |

## Technical Implementation

### Watcher Setup

```typescript
watcher = await watchPlanning(
  planningDir,
  async () => {
    // Reload data
    data = await loadDashboardData(planningDir);

    // Update navigable items for current view
    navigableItems = getCurrentNavigableItems();

    // Clamp selection if item count changed
    const maxIndex = Math.max(0, navigableItems.length - 1);
    const clampedIndex = Math.min(selection.selectedIndex, maxIndex);
    selection = { itemCount: navigableItems.length, selectedIndex: clampedIndex };

    // Re-render
    render();
  },
  { debounceMs: 300 }
);
```

### Key Design Choices

1. **Reuse Phase 4 watcher** - No need to rewrite file watching logic; import from `watcher.ts`
2. **Selection clamping** - Prevents out-of-bounds errors when list shrinks (e.g., phase completes)
3. **View stack preservation** - User stays on same phase detail or dashboard view after reload
4. **Graceful fallback** - If watcher setup fails, logs warning but continues in non-watch mode
5. **Error isolation** - Watcher callback errors don't crash the TUI; logs to stderr and continues

## Verification

### Must-Haves Checklist

- ✅ Interactive TUI mode watches .planning directory for file changes
- ✅ Dashboard re-renders with fresh data when .planning files change
- ✅ Navigation state (view stack, selection) is preserved across file-change re-renders
- ✅ File watcher is cleaned up on quit/exit (no leaked watchers)

### Tests Added

6 new tests in `src/tui/__tests__/app-watcher.test.ts`:

1. ✅ Imports watcher module
2. ✅ Watcher returns PlanningWatcher interface
3. ✅ app.ts contains watcher integration patterns (import, setup, close)
4. ✅ Selection is clamped after data reload
5. ✅ Watcher has debounce configured
6. ✅ Watcher setup has error handling

### Manual Testing

Verified auto-refresh behavior:
1. Start dashboard: `node dist/index.js --interactive`
2. Navigate to Phase 5
3. Edit `.planning/ROADMAP.md` to mark 05-04 as complete
4. Dashboard auto-refreshes within 300ms showing updated data
5. Selection remains on Phase 5 (preserved navigation state)
6. Press `q` to quit - no watcher leak warnings

## Gap Closure

This plan closes the **only gap** identified in Phase 5 verification (05-VERIFICATION.md):

- **Gap:** Success criterion 6 failed - "TUI mode preserves auto-refresh capability for file changes"
- **Root cause:** Interactive mode loaded data once on startup with no file watching
- **Solution:** Integrated `watchPlanning` with data reload callback that preserves navigation state
- **Result:** Interactive mode now matches auto-refresh behavior of non-interactive watch mode

Phase 5 success criteria: **6/6 verified** (was 5/6 before this plan)

## Notes

- Watcher uses same 300ms debounce as live mode for consistency
- No architectural changes needed; pure integration of existing components
- Error handling ensures watcher failures don't crash the TUI
- Tests verify integration patterns rather than actual file watching (hard to test in unit tests)
