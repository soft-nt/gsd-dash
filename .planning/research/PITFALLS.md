# Pitfalls Research

**Domain:** Historical Analytics & Detail Views for CLI Project Tracking Tools
**Researched:** 2026-02-22
**Confidence:** MEDIUM-HIGH

## Critical Pitfalls

### Pitfall 1: Unbounded Historical Data Growth

**What goes wrong:**
Historical tracking accumulates data without retention policies, causing the database/storage to grow indefinitely. Over months, startup times degrade from milliseconds to seconds as the tool parses or indexes increasingly large datasets. User experience suffers as a fast CLI tool becomes sluggish.

**Why it happens:**
Developers focus on collecting data but defer implementing retention/cleanup logic. "We'll add pruning later" becomes "users complain about slow startup times." The problem is invisible during development (small datasets) but emerges in production after weeks of continuous use.

**How to avoid:**
- Implement retention policy from day one (e.g., keep 90 days of detailed data, aggregate older data)
- Set hard limits on data points per metric (e.g., max 10,000 entries per trend)
- Add automatic cleanup during idle time or startup
- Document storage expectations (e.g., "stores ~500KB per month of usage")
- Monitor data size in tests with long-running fixtures

**Warning signs:**
- Test suite runs fast but real usage feels slow
- File size grows linearly with runtime (no plateauing)
- Startup time increases over days/weeks
- Database queries slow down without obvious complexity changes

**Phase to address:**
Phase 1 (Data Collection Setup) — Build retention logic alongside collection, not as afterthought. Add tests that verify old data gets pruned.

---

### Pitfall 2: Breaking Existing File Watching with Storage I/O

**What goes wrong:**
Adding historical data storage introduces frequent disk writes. If using same directory (.planning/), fs.watch() triggers on every data write, causing infinite loops or excessive re-renders. Dashboard becomes unusable with constant flickering or CPU spikes from watch->write->watch cycles.

**Why it happens:**
v1.0 watches .planning/ for markdown changes. Historical data storage adds .planning/.data/ or similar, triggering the existing watcher. Each metric update causes full dashboard re-render, which writes more data, triggering more renders. File watcher patterns that worked without persistence break with it.

**How to avoid:**
- Store data outside watched directory (e.g., ~/.local/share/gsd-dash/ following XDG Base Directory)
- If storing in .planning/, explicitly exclude data directory from watcher globs
- Use write debouncing with longer timeouts (300ms minimum) to batch updates
- Implement "write coalescing" — collect multiple metrics, write once per interval
- Add integration test that verifies watcher doesn't trigger on data writes

**Warning signs:**
- Dashboard refreshes constantly without file changes
- High CPU usage when idle
- Log shows rapid fire watch events
- Data file timestamps update every render cycle

**Phase to address:**
Phase 1 (Data Collection Setup) — Critical architecture decision. Wrong directory structure here causes painful refactor later. Must decide storage location before writing collection code.

---

### Pitfall 3: Parsing Performance Degradation with Detail Views

**What goes wrong:**
Detail views require parsing more file content (plan summaries, wave dependencies, requirement details). What was "parse roadmap summary" becomes "parse every plan file in phase." Performance collapses from sub-100ms to multi-second renders when phases have many plans. Terminal feels laggy, auto-refresh becomes annoying instead of helpful.

**Why it happens:**
v1.0 parses minimally (state + roadmap structure). Detail views need full content extraction from 10+ plan files per phase. Synchronous parsing blocks rendering. Each file watch triggers full re-parse. No incremental parsing or caching strategy. File I/O is fast in tests (small fixtures) but slow with real projects (larger files, network drives).

**How to avoid:**
- Implement incremental parsing: only re-parse changed files
- Cache parsed results keyed by file path + mtime (modification time)
- Parse detail view data lazily: only when user drills down, not on every render
- Use streaming parsers for large markdown files (avoid loading entire file into memory)
- Set size limits: warn if plan files exceed 100KB, recommend restructuring
- Profile with realistic project sizes (20+ phases, 100+ plans)

**Warning signs:**
- Tests pass quickly but real usage is slow
- CPU spikes during file watch events
- Noticeable delay between file save and dashboard update
- Memory usage grows with project size

**Phase to address:**
Phase 2 (Detail View Parsing) — Must implement caching from start. Retrofitting cache invalidation is error-prone. Phase 3 (Performance Optimization) validates under realistic load.

---

### Pitfall 4: Trend Calculation Without Stable Baselines

**What goes wrong:**
Trend calculations (velocity, duration patterns) produce nonsensical or misleading results because baselines shift. "Plans per day" shows 0.5 on Monday, 15 on Tuesday (bulk completion), back to 1 on Wednesday — chart oscillates wildly. Users lose trust in analytics. Moving averages smooth data but hide actual progress patterns.

**Why it happens:**
Real development doesn't happen at steady rates. Bulk completions (finishing wave, migrating old state) skew raw metrics. Weekend gaps create discontinuities. Early data points are sparse, making percentages meaningless (100% increase from 1 to 2 plans). Developers test with synthetic data that doesn't show real-world spikiness.

**How to avoid:**
- Use rolling windows (7-day, 30-day) not raw point-to-point calculations
- Implement outlier detection: flag/exclude anomalous bulk events
- Show confidence intervals: "3-5 plans/day" not "4.2 plans/day"
- Require minimum data points before showing trends (e.g., 14 days of history)
- Add "data quality" indicators (e.g., "Limited data — trends may be unreliable")
- Test with realistic data: manual usage logs, not synthetic sequences

**Warning signs:**
- Trend charts show erratic spikes and drops
- Moving average perfectly flat (over-smoothed)
- Single event dramatically shifts all metrics
- Early project trends conflict with later patterns

**Phase to address:**
Phase 2 (Trend Calculation) — Algorithm design phase. Poor baselines multiply errors in Phase 3 (Visualization). Build statistical rigor from the start, not as polish.

---

### Pitfall 5: Terminal UI State Pollution Between Views

**What goes wrong:**
Adding drill-down views introduces navigation state (current view, selected item, scroll position). State leaks between renders causing: wrong item highlighted, scroll position jumps, previous view's data shown in new view, navigation back button breaks. User can't trust the display, making detail views more confusing than helpful.

**Why it happens:**
v1.0 is stateless: render current project state, no user navigation. Detail views need state: which plan is selected, are we in list or detail mode. Global state variables cause entanglement. ANSI terminal rendering doesn't have DOM-like state management — everything is re-rendered from scratch. Copy-paste anti-patterns from web development (mutable state) don't translate to terminal rendering model.

**How to avoid:**
- Use immutable state models: new state object per render, not mutations
- Clear/reset terminal completely before each render (avoid leftover artifacts)
- Implement explicit state machine for navigation (states: list, detail, loading)
- Pass all state explicitly through render functions (no hidden globals)
- Add integration tests that simulate navigation sequences (list -> detail -> back)
- Consider terminal UI framework (blessed, ink, charm) if navigation complexity grows

**Warning signs:**
- Intermittent display glitches that resolve on next render
- "Ghost" text from previous view appearing
- Navigation shortcuts work sometimes, fail other times
- Hard to reproduce bugs related to specific navigation sequences

**Phase to address:**
Phase 3 (Interactive Navigation) — Architecture phase. Switching from stateless to stateful rendering is fundamental. Get state management right before adding more interactive features.

---

### Pitfall 6: Data Migration Without Version Tracking

**What goes wrong:**
Historical data format changes (add field, change schema, fix calculation bug) but no version tracking on stored data. Tool crashes on startup with old data, or worse, silently produces incorrect analytics by misinterpreting old format. Users lose trust and historical data becomes unusable. No safe upgrade path.

**Why it happens:**
First version stores data in obvious format (JSON, SQLite). Schema works. Later, need to add fields or restructure. No version metadata was saved with data. Can't distinguish v1 data from v2 data. Migration logic gets complex trying to detect format through heuristics. Edge cases multiply.

**How to avoid:**
- Store schema version in every data file/database from day one
- Version format: `{ schemaVersion: 1, data: {...} }`
- Implement forward-compatible migrations: tool v2 can read v1 data
- Fail fast on unknown schema versions (don't guess)
- Provide migration utility: `gsd-dash migrate --dry-run` shows what would change
- Keep migration code for all versions (don't delete old migration paths)
- Test migrations with real user data (request samples from beta users)

**Warning signs:**
- "It works on my machine" but users report crashes
- Manual data deletion required after updates
- Bug reports like "analytics stopped working after update"
- Adding a feature requires "reset all historical data"

**Phase to address:**
Phase 1 (Data Collection Setup) — Critical foundation. Schema versioning is much harder to retrofit than to build from the start. Must be in place before any user has stored data.

---

### Pitfall 7: File Watch Race Conditions on Rapid Edits

**What goes wrong:**
User saves file multiple times quickly (auto-save, batch edits). Watcher triggers multiple parses simultaneously. Race conditions cause: partial data shown, crashes from reading mid-write files, inconsistent state where roadmap and state are from different moments. Dashboard becomes unreliable during active development (when it's most needed).

**Why it happens:**
fs.watch() fires immediately on file change. No coordination between watch events. Multiple parse operations run concurrently. File system may report change before write completes (partial file content). Debouncing helps but doesn't eliminate races — still possible for two events to fire close enough to both pass debounce window.

**How to avoid:**
- Implement operation queue: serialize parse operations, never concurrent
- Use read-try-retry pattern: if parse fails, wait and retry (handles mid-write reads)
- Lock during rendering: don't start new parse if render in progress
- Extend debounce window to 300-500ms for file write batching
- Add "stability check": wait for file mtime to stop changing before parsing
- Comprehensive error handling: don't crash on parse failures, show last-known-good state

**Warning signs:**
- Intermittent parse errors in logs
- Dashboard occasionally shows empty/partial data
- More issues on faster machines (less time between save and parse)
- Problems with auto-saving editors (VS Code, vim with auto-write)

**Phase to address:**
Phase 1 (Data Collection Setup) and Phase 4 (Integration Testing) — Fix the v1.0 watcher implementation before adding complexity. Validate with stress tests (rapid fire file changes).

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Store data as JSON files instead of SQLite | Zero dependencies, easy debugging, familiar format | Poor query performance, no ACID guarantees, manual index management, grows to multi-MB files | Acceptable if: total data < 10MB, no complex queries, single-user tool |
| No data migration strategy | Ship feature faster, avoid schema version complexity | Every schema change breaks users, can't evolve format, tech debt multiplies | Never acceptable for user-facing storage |
| Parse all files on every change | Simple caching logic, always fresh data | Unusable with large projects, wasted CPU, poor battery life | Only acceptable in Phase 1 MVP, must fix by Phase 3 |
| Global state for navigation | Quick to implement, feels like traditional app dev | Terminal rendering bugs, hard to test, race conditions | Never acceptable — terminal rendering is different from DOM |
| No retention policy | "We'll add it when needed", storage is cheap | Unbounded growth, slow startup, user complaints, emergency fixes | Never acceptable — implement from day one |
| Synchronous file I/O in render path | Simple call stack, easy debugging, works in tests | Blocks event loop, laggy UI, poor UX on slow disks | Acceptable only for small config files, never for data parsing |

## Integration Gotchas

Common mistakes when connecting storage to existing v1.0 dashboard.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| File watcher + data storage | Store data in .planning/, triggering watcher on own writes | Store in separate directory (e.g., ~/.local/share/gsd-dash/), or exclude data directory from watch patterns |
| Adding historical tracking | Write data point on every render (high frequency) | Batch writes: collect metrics in memory, flush every 30-60 seconds |
| Detail view data loading | Parse all plan files upfront to populate cache | Lazy load: parse on demand when user drills down, cache after |
| Trend calculation + live updates | Recalculate entire trend on every data point | Incremental updates: append new point, drop oldest if > window size |
| Navigation state + auto-refresh | Auto-refresh resets navigation state (back to main view) | Preserve navigation state across refreshes, only reset on explicit user action |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Parsing all plan files on startup | Slow startup time, CPU spike | Incremental parsing: cache results, only re-parse changed files | > 50 plan files or > 5MB markdown |
| Storing every event as separate JSON file | Easy debugging, clear file per event | Use single database (SQLite) or batched files | > 1000 events or > 10MB data |
| Recalculating trends on every render | Correct but slow, CPU usage during idle | Pre-calculate trends on data update, cache results | > 5 trends or > 1000 data points |
| Full terminal clear + re-render | Simple rendering logic, always correct | Differential rendering: update only changed sections | > 100 lines of output or < 16ms frame budget |
| Linear search through historical data | Works fine with small datasets | Index by timestamp, use binary search or database queries | > 10K data points |
| Keeping all historical data in memory | Fast queries, simple data structures | Load on-demand with windowing (only recent N days) | > 100MB dataset or low-memory systems |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Showing trends without context | User sees "2.5 plans/day" but unclear if good/bad | Show comparison: "2.5 plans/day (up from 1.8 last week)" or targets |
| Auto-refresh during detail view reading | User drills into plan details, refresh kicks them back to list | Pause auto-refresh in detail views, or refresh in-place without navigation change |
| Complex drill-down navigation | User wants to see plan details, unclear how to access (hidden keybinds) | Show available actions in status line: "Press 'p' for plan details, 'r' for roadmap" |
| Too much detail in drill-down | Plan detail view shows 200 lines of markdown content | Show summary + metadata, offer "full view" as separate action |
| Unclear data freshness | Historical trends shown but user doesn't know if current | Show last update time: "Trends as of 5 minutes ago" |
| No empty state handling | User starts tool fresh, sees "No historical data" without guidance | Explain: "Historical tracking starts now. Check back tomorrow for velocity trends." |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Historical tracking:** Often missing retention policy — verify data gets pruned after X days/events, not unbounded growth
- [ ] **Trend calculation:** Often missing minimum data validation — verify trends require N days of data before displaying (avoid misleading early results)
- [ ] **File watching:** Often missing race condition handling — verify rapid consecutive saves don't crash or show partial data
- [ ] **Detail views:** Often missing loading states — verify smooth display during parse (not blank screen while loading)
- [ ] **Data storage:** Often missing migration strategy — verify schema version stored with data, forward-compatible reads work
- [ ] **Navigation state:** Often missing state cleanup — verify back navigation works after any sequence of drill-downs
- [ ] **Error handling:** Often missing corrupt data handling — verify graceful degradation if storage file is corrupted/deleted
- [ ] **Performance:** Often missing large project testing — verify performance with 100+ plans and 30+ days of history (not just test fixtures)

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Unbounded data growth | LOW | Add retention logic + run manual cleanup script on user data directory |
| Breaking file watcher | LOW | Move storage directory + update path in config + document in migration guide |
| Poor parsing performance | MEDIUM | Add caching layer + incremental parsing — requires refactor but data unchanged |
| Bad trend calculations | MEDIUM | Fix algorithm + recalculate from stored raw data (if available) — or reset and start fresh |
| State pollution bugs | HIGH | Refactor to immutable state model — requires rewrite of navigation system |
| No data migration | HIGH | Detect old format via heuristics + one-time migration + add versioning going forward |
| Race conditions | MEDIUM | Add operation queue + retry logic — requires careful testing to avoid new bugs |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Unbounded data growth | Phase 1: Data Collection Setup | Integration test: verify 1000 data points stored, old ones pruned |
| Breaking file watcher | Phase 1: Data Collection Setup | Integration test: rapid file changes don't trigger infinite render loop |
| Parsing performance | Phase 2: Detail View Parsing | Load test: 100 plan files parse under 200ms with caching |
| Trend calculation stability | Phase 2: Trend Calculation | Unit test: synthetic spiky data produces stable rolling averages |
| State pollution | Phase 3: Interactive Navigation | Navigation test: sequence of drill-downs preserves state correctly |
| No data migration | Phase 1: Data Collection Setup | Version test: schema version stored, old version detected correctly |
| File watch races | Phase 4: Integration Testing | Stress test: 50 rapid saves don't cause errors or partial renders |

## Sources

**Official Documentation:**
- Node.js fs.watch() API documentation (https://nodejs.org/api/fs.html) — watch caveats, race conditions — HIGH confidence
- Node.js Streams API documentation (https://nodejs.org/api/stream.html) — backpressure, memory management — HIGH confidence
- SQLite "When to Use" documentation (https://sqlite.org/whentouse.html) — use cases, limitations — HIGH confidence

**CLI Tool Design Patterns:**
- CLI Guidelines (https://clig.dev/) — state management, configuration best practices — MEDIUM-HIGH confidence
- The Twelve-Factor App (https://12factor.net/) — application design principles — MEDIUM confidence

**Real-World Examples:**
- Ripgrep repository (https://github.com/BurntSushi/ripgrep) — performance patterns with large file sets — MEDIUM confidence
- Bubble Tea framework (https://github.com/charmbracelet/bubbletea) — terminal UI state management patterns — MEDIUM confidence
- Zoxide repository (https://github.com/ajeetdsouza/zoxide) — CLI tool with historical tracking (frecency) — LOW-MEDIUM confidence (functionality confirmed, implementation details not fully verified)
- Remark/micromark documentation — markdown parsing performance considerations — MEDIUM confidence

**Project Context:**
- GSD Dashboard v1.0 codebase analysis — existing architecture, file watching patterns, parser implementation — HIGH confidence

**Confidence Assessment:**
- **Overall confidence: MEDIUM-HIGH** — Core pitfalls (file watching, parsing, data growth) verified through official docs and project analysis. Navigation/UX patterns based on framework patterns and general CLI design principles. Trend calculation issues derived from statistical reasoning and project context. Would increase to HIGH with hands-on testing of similar CLI analytics tools.

---
*Pitfalls research for: GSD Dashboard v1.1 — Historical Analytics & Detail Views*
*Researched: 2026-02-22*
