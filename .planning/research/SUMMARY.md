# Project Research Summary

**Project:** gsd-dash v1.1 Analytics & Detail Views
**Domain:** Terminal-based project tracking dashboard (analytics enhancement)
**Researched:** 2026-02-22
**Confidence:** HIGH

## Executive Summary

Building historical analytics and detail views for CLI project tracking tools follows well-established patterns from git tooling, system monitors, and terminal UIs. The recommended approach preserves v1.0's zero-dependency philosophy while adding a single optional dependency (asciichart) for trend visualization. Core analytics require only Node.js built-ins with file-based storage, making the implementation straightforward with minimal architectural disruption.

The key insight from research is that this is fundamentally a **passive observation problem**, not an active tracking system. Leverage v1.0's existing file watchers to capture state changes without adding complexity. Store historical snapshots in a separate directory to avoid triggering watch loops, use command-based drill-down views instead of interactive TUI navigation, and implement retention policies from day one to prevent unbounded data growth. SQLite provides better query performance than flat files for historical data, but adds a native dependency—acceptable given the performance benefits (11.7x faster queries).

The primary risks are unbounded data growth, file watch race conditions, and parsing performance degradation. All are preventable through retention policies, write debouncing, and incremental caching implemented in Phase 1 rather than deferred as optimizations. The architecture is additive—v1.0 dashboard remains unchanged, new features live in parallel data and view modules.

## Key Findings

### Recommended Stack

**Minimal approach with optional enhancement:** Core historical analytics and detail views require zero new runtime dependencies—only Node.js fs/promises for file-based storage and built-in JavaScript for trend calculations. The existing v1.0 parsers and formatters extend naturally to support detail views. Optional enhancement: add asciichart (40KB, zero transitive dependencies) for professional line charts if trend visualization proves valuable.

**Core technologies:**
- **Node.js fs/promises (built-in):** Historical data storage via JSON/JSONL files — maintains zero-dependency philosophy, sufficient for single-user CLI
- **Built-in JavaScript math:** Calculate velocity, phase duration, completion rates — no statistical library needed for simple aggregations
- **Existing formatter.ts & parsers:** Extended for detail views — all necessary data already parsed, just different rendering
- **asciichart 1.5.25 (optional):** ASCII line charts for velocity trends — only if basic text metrics prove insufficient

**Alternative (pragmatic):** SQLite via better-sqlite3 for historical storage if query performance becomes critical (11.7x faster than manual parsing). Trade-off: adds native compilation requirement but enables efficient time-series queries. Defer until data volume justifies complexity.

### Expected Features

**Must have (table stakes):**
- **Completion rate over time** — users expect % complete trends (validated by git log, CI/CD dashboards)
- **Phase duration tracking** — users expect "how long did phase take" (validated by GitLab pipelines, atop)
- **Plan execution velocity** — users expect "plans per day" metric (validated by agile tools)
- **Plan drill-down** — users expect "enter to view details" (validated by lazygit, k9s)
- **Wave status summary** — v1.0 already groups by wave; users expect completion indicators
- **Dependency visualization** — ROADMAP.md has depends_on field; users expect to see relationships
- **Filtering plans** — users expect completed/incomplete, by phase filters (validated by CLI tool patterns)

**Should have (competitive):**
- **Velocity trend sparklines** — instant visual pattern recognition (validated by ticker's prominence)
- **Phase duration patterns** — identify bottlenecks: "Phase 2 always takes 3x longer"
- **Historical timeline view** — chronological "what happened when" (validated by git log, atop)
- **Current vs historical comparison** — "Current: 3 plans/day vs Average: 2 plans/day"

**Defer (v2+):**
- **Dependency graph traversal** — interactive navigation adds complexity; static display sufficient for v1.1
- **Milestone timeline graph** — requires multiple completed milestones to be meaningful
- **Hot phases identification** — pattern detection requires broader dataset across multiple projects
- **Contextual next action suggestions** — smart insights require stable analytics foundation first

### Architecture Approach

**Hybrid architecture:** Preserve v1.0's stateless file-parsing model while adding a parallel persistence layer. Use SQLite in XDG data directory for historical snapshots (avoids triggering file watchers). Snapshot writer runs asynchronously on file changes (debounced 5s) without blocking dashboard renders. New analytics views accessed via separate CLI commands (gsd-dash history, gsd-dash detail <plan-id>) rather than interactive navigation—simpler than TUI, matches GSD's command-driven workflow.

**Major components:**
1. **data-access.ts** — Unified data layer serving both current state (parsers) and historical data (SQLite)
2. **snapshot-writer.ts** — Captures state changes to database on fs.watch events, debounced and non-blocking
3. **history-storage.ts** — SQLite schema and CRUD operations with WAL mode for concurrent access
4. **analytics-calculator.ts** — Trend computation with caching (velocity, duration, completion rates)
5. **history-renderer.ts / detail-renderer.ts** — Format analytical views using existing formatter.ts patterns

**Key architectural decisions:**
- Store data outside .planning/ directory to avoid watch loops (use ~/.local/share/gsd-dash/)
- Command-based views (not interactive TUI) for simplicity and scriptability
- Reuse existing parsers for snapshot capture (DRY principle)
- Cache trend calculations (1-hour TTL) to avoid recalculating on every view
- Incremental parsing with mtime-based cache for detail views to handle large projects

### Critical Pitfalls

1. **Unbounded historical data growth** — Database grows indefinitely without retention policy, causing slow startup times after weeks. Prevention: implement 90-day retention policy from day one with automatic cleanup during startup. Test with long-running fixtures to verify pruning works.

2. **Breaking file watching with storage I/O** — Storing data in .planning/ triggers fs.watch() on own writes, causing infinite render loops. Prevention: store in separate directory (XDG data dir), use 5s write debouncing to batch updates, add integration test verifying watcher doesn't trigger on data writes.

3. **Parsing performance degradation** — Detail views parse 10+ plan files per phase; synchronous parsing blocks rendering, terminal feels laggy. Prevention: implement mtime-based parse caching from start, lazy-load detail data only on drill-down, profile with 100+ plan projects.

4. **Trend calculation without stable baselines** — Real development is spiky (bulk completions, weekend gaps), raw metrics oscillate wildly. Prevention: use rolling 7-day/30-day windows, implement outlier detection, require minimum 14 days data before showing trends, test with realistic usage patterns.

5. **File watch race conditions on rapid edits** — Multiple saves trigger concurrent parses; partial data shown or crashes from reading mid-write files. Prevention: serialize parse operations with queue, use read-retry pattern for mid-write handling, extend debounce to 300-500ms.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Historical Data Collection
**Rationale:** Foundation for all analytics—must establish storage infrastructure before implementing views. Critical decisions (storage location, schema versioning, retention policy) made here affect all subsequent phases.

**Delivers:**
- SQLite database in XDG data directory with versioned schema
- Snapshot writer capturing state changes (debounced, non-blocking)
- 90-day retention policy with automatic pruning
- Integration with v1.0 file watcher without triggering loops

**Addresses:**
- Data persistence infrastructure (from STACK.md: SQLite vs JSON files decision)
- Historical tracking foundation (from FEATURES.md: table stakes for all analytics)

**Avoids:**
- Unbounded data growth pitfall (retention policy from day one)
- Breaking file watcher pitfall (storage location decision)
- Data migration pitfall (schema versioning from start)

### Phase 2: Basic Analytics Calculation
**Rationale:** Prove analytics value with simple text-based metrics before investing in visualization. Establish calculation patterns and caching strategy that Phase 3 visualization will reuse.

**Delivers:**
- Velocity calculation (plans per day) with rolling windows
- Phase duration tracking from snapshot timeline
- Completion rate over time (plans, requirements)
- Metrics caching layer (1-hour TTL)
- Text-based history command showing metrics

**Uses:**
- Built-in JavaScript math (from STACK.md: no statistical library needed)
- SQLite queries for time-series data aggregation

**Implements:**
- analytics-calculator.ts component (from ARCHITECTURE.md)
- data-access.ts unified data layer

**Avoids:**
- Trend calculation pitfall (rolling windows, outlier detection)
- Performance pitfall (caching prevents recalculation on every view)

### Phase 3: Detail View Rendering
**Rationale:** Independent from analytics—uses existing parsers and current state only. Can be developed in parallel with Phase 2 analytics work. Delivers immediate value for understanding plan relationships.

**Delivers:**
- Plan drill-down command (gsd-dash detail <plan-id>)
- Summary content display from SUMMARY.md files
- Dependency visualization (tree structure)
- Wave status summary indicators
- Plan filtering by completion status, phase, wave

**Uses:**
- Existing formatter.ts patterns (from STACK.md)
- Extended parsers for SUMMARY.md content
- Incremental caching for large plan sets

**Addresses:**
- All table-stakes detail view features (from FEATURES.md)

**Avoids:**
- Parsing performance pitfall (mtime-based cache, lazy loading)
- State pollution pitfall (command-based views, no navigation state)

### Phase 4: Trend Visualization (Optional)
**Rationale:** Enhancement phase—only valuable if Phase 2 metrics prove useful. Adds asciichart dependency (acceptable if delivers clear value). Can be deferred to v1.1.x based on user feedback.

**Delivers:**
- Velocity trend sparklines (7-day window)
- Phase duration comparison charts
- Enhanced history command with visual trends
- Optional inline trends in main dashboard (cached)

**Uses:**
- asciichart@1.5.25 (from STACK.md: 40KB, zero transitive deps)
- Cached trend data from Phase 2

**Addresses:**
- Differentiator features (from FEATURES.md: sparklines, duration patterns)

**Avoids:**
- Performance pitfall (use cached data, don't recalculate)
- Complexity creep (optional dependency, can skip if not needed)

### Phase Ordering Rationale

- **Phase 1 first:** Storage infrastructure is prerequisite for all other features. Critical decisions (location, schema, retention) can't be changed easily after users have data. Prevents technical debt accumulation.

- **Phases 2 & 3 parallel:** Analytics calculation (Phase 2) and detail views (Phase 3) are independent—different data sources, different components, different user commands. Parallelization reduces overall timeline.

- **Phase 4 last:** Visualization is enhancement, not requirement. User feedback from Phases 2-3 informs whether sparklines deliver value. If basic text metrics suffice, skip Phase 4 and maintain zero-dependency status.

- **Dependency flow:** Phase 1 → (Phase 2, Phase 3) → Phase 4. Each phase delivers standalone value; project is shippable after each phase completion.

### Research Flags

**Phases needing deeper research during planning:**
- **Phase 1:** SQLite vs JSON file storage trade-off needs validation with real usage patterns—research during planning if retention strategy seems insufficient.
- **Phase 2:** Trend calculation algorithms need testing with realistic spiky data—consider research-phase if statistical rigor required beyond simple rolling averages.

**Phases with standard patterns (skip research-phase):**
- **Phase 3:** Detail view rendering uses established terminal UI patterns (validated by lazygit, k9s). Existing formatter.ts provides template. No additional research needed.
- **Phase 4:** ASCII chart rendering is well-documented in asciichart library. Standard integration pattern. No additional research needed.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Node.js built-ins verified, asciichart vetted (zero deps confirmed), SQLite use cases documented. All sources official documentation. |
| Features | HIGH | Validated across multiple authoritative tools (git, GitLab, lazygit, k9s, ticker). Table-stakes vs differentiators backed by consistent patterns. |
| Architecture | HIGH | Hybrid model derived from v1.0 codebase analysis + SQLite documentation. Command-based UX validated by CLI tool design patterns. No novel patterns. |
| Pitfalls | MEDIUM-HIGH | Core pitfalls (file watching, data growth, parsing) verified through Node.js docs and project analysis. Navigation/UX patterns from framework precedents. Would be HIGH with hands-on testing of similar tools. |

**Overall confidence:** HIGH

Research synthesized from official documentation (Node.js, SQLite, asciichart) and established CLI tool patterns (git-extras, lazygit, k9s). Stack recommendations conservative—favor built-ins over libraries. Architecture extends v1.0 patterns rather than introducing novel approaches. Pitfalls derived from documented Node.js fs.watch() caveats and general CLI tool design principles.

### Gaps to Address

**Timestamp data source validation:** Research assumes STATE.md or git log can provide historical timestamps for phase/plan completion. Verify during Phase 1 planning that sufficient timestamp data exists or can be reconstructed. Fallback: start tracking from v1.1 launch (acceptable loss of historical data).

**Wave goals field existence:** Feature research mentions wave goal display, but unclear if plan frontmatter includes wave-level objective field. Check during Phase 3 planning; if missing, add field to .planning structure or defer feature.

**Performance thresholds:** Research provides order-of-magnitude estimates (100+ plans, 1000+ events) but no hard benchmarks. Validate performance targets during Phase 2-3 implementation with profiling. Adjust caching strategy if assumptions wrong.

**SQLite vs JSON file trade-off:** Stack research recommends SQLite for query performance, but acknowledges native compilation complexity. Consider starting with JSON files (simpler) and migrating to SQLite only if query performance insufficient. Needs decision during Phase 1 planning based on performance requirements vs installation simplicity.

## Sources

### Primary (HIGH confidence)
- Node.js fs/promises API (v25.6.1 docs, 2026-02-22) — File operations, watch patterns, append capabilities
- asciichart npm package (1.5.25) — Zero dependencies verified, line chart capabilities confirmed
- asciichart GitHub repository — MIT license, 40KB size, stable maintenance confirmed
- SQLite documentation (sqlite.org/whentouse.html) — Use cases for read-heavy analytics workloads
- better-sqlite3 npm package (11.0.0+) — Performance benchmarks (11.7x faster), synchronous API
- Git documentation (git-scm.com) — Log analytics patterns, time filtering, stat display
- GitLab CI/CD documentation — Pipeline duration tracking, stage analytics patterns
- Docker CLI documentation — Real-time metrics patterns, streaming vs snapshot
- Lazygit repository — Terminal UI drill-down patterns, progressive disclosure
- K9s documentation — Resource graph traversal, hierarchical navigation
- Node.js readline API (v25.6.1) — Keypress events, cursor control (TUI evaluation)

### Secondary (MEDIUM confidence)
- Git-extras repository — Effort analysis, contribution analytics patterns
- Jira CLI repository — Issue detail views, filtering patterns
- Ticker repository — Sparkline trends, visual indicators in terminal
- Atop repository — Historical data logging, trend analysis patterns
- Bubble Tea framework — Terminal UI state management patterns (evaluated for navigation)
- CLI Guidelines (clig.dev) — State management, configuration best practices
- Todo.txt CLI — Task filtering, plaintext patterns

### Project-specific (HIGH confidence)
- gsd-dash v1.0 codebase — Plan parsing, wave grouping, file watching validated
- GSD .planning structure — Phases, waves, plans, frontmatter format confirmed
- PROJECT.md constraints — Terminal-only, read-only, phase/wave focus verified

---
*Research completed: 2026-02-22*
*Ready for roadmap: yes*
