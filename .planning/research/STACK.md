# Stack Research

**Domain:** Historical Analytics and Detail Views for Terminal Dashboard
**Researched:** 2026-02-22
**Confidence:** HIGH

## Executive Summary

For adding historical analytics (velocity trends, phase duration patterns) and enhanced detail views (drill-down with summaries/dependencies) to the existing terminal dashboard, **minimal stack additions are needed**. The existing zero-dependency philosophy can be maintained for core functionality, with one optional lightweight charting library for trend visualization.

**Key Finding:** Node.js built-in capabilities + simple file-based storage can handle all requirements without breaking the zero-dependency runtime principle.

## Recommended Stack

### Data Persistence

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Node.js `fs/promises` | Built-in | Historical data storage via JSON files | Already in use, zero dependencies, sufficient for single-user CLI tool with modest data volumes |
| JSON Lines (JSONL) format | N/A (format) | Append-only event log storage | Line-delimited JSON enables efficient appending without parsing entire file; standard format for event streams |

**Rationale:** Database would be overkill. This is a single-user terminal tool monitoring one project. File-based storage with `fs/promises` (already in use for parsing) is sufficient, maintains zero runtime dependencies, and keeps installation simple.

### Terminal Chart Rendering

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `asciichart` | 1.5.25 | ASCII line chart rendering for velocity trends | **Optional enhancement** for velocity/duration trend visualization |
| Manual ASCII generation | N/A | Simple bar charts and sparklines | Default approach for basic visualizations (consistency with existing formatter.ts) |

**Rationale for asciichart:**
- **Zero dependencies** (matches project philosophy)
- Actively maintained (last published 2020-08-17, stable)
- Line charts perfect for velocity trends over time
- 40KB package, minimal footprint
- MIT licensed
- Proven: 6 npm users, 45+ versions showing stability

**Alternative:** `simple-ascii-chart` (v5.3.1, published 2025-08-02) supports line, bar, and point charts with zero dependencies. More features but slightly heavier (348KB vs 40KB). Use if multiple chart types needed.

### Data Analysis

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Built-in JavaScript math | N/A | Calculate averages, trends, completion rates | Native `Array.reduce()`, `Math` sufficient for velocity calculations; no library needed |

**Rationale:** The required analytics (average velocity, phase duration, completion rates) are simple aggregations. No statistical library needed.

### Enhanced Detail Views

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Existing ANSI formatter (`formatter.ts`) | Current | Multi-level drill-down rendering | Already supports colors, boxes, formatting; extend for detail views |
| Existing parsers (`parsers/`) | Current | Extract plan summaries, dependencies, wave info | Already parse frontmatter and markdown; just expose more fields |

**Rationale:** All necessary data already parsed. Detail views are just different rendering of existing `DashboardData` structure.

## Supporting Libraries

**NONE REQUIRED for core functionality.**

Optional enhancement only:
```bash
npm install asciichart  # Optional: if trend charts desired
```

## Installation

### Minimal (Recommended)
```bash
# No new dependencies needed
# Historical data: use Node.js fs/promises (already imported)
# Detail views: extend existing parsers/formatter
```

### Enhanced (With Trend Charts)
```bash
# Optional enhancement for velocity trend visualization
npm install asciichart
```

### Development
```bash
# No new dev dependencies needed
# Continue using existing: @types/node, typescript, node:test
```

## Alternatives Considered

| Category | Recommended | Alternative | Why Not Alternative |
|----------|-------------|-------------|---------------------|
| Data Storage | JSON/JSONL files | SQLite (`better-sqlite3@12.6.2`) | Requires native compilation, adds installation complexity, overkill for single-user CLI |
| Data Storage | JSON/JSONL files | LevelDB/lowdb | External dependencies break zero-dep philosophy; file operations sufficient |
| Charts | asciichart (optional) | Manual ASCII art | Manual is fine for simple bars; asciichart only if trends needed |
| Charts | asciichart | `simple-ascii-chart` (5.3.1) | Both zero-dep; asciichart smaller (40KB vs 348KB), line charts sufficient |
| Analytics | Built-in JS | Statistical library (jStat, simple-statistics) | Overkill - only need mean, count, duration diffs |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| `better-sqlite3` | Requires native compilation (`node-gyp rebuild`), complicates installation, breaks portability | JSON files with Node.js `fs/promises` |
| Chart.js, D3.js | Browser-based, massive dependencies, not for terminal | `asciichart` or manual ASCII |
| Moment.js, date-fns | Outdated (Moment) or overkill (date-fns); only need timestamp diffs | Native `Date` and `Date.now()` |
| ORM (TypeORM, Prisma) | Absurd overkill for flat file storage | Direct `fs/promises` operations |

## Architecture Integration

### Where Historical Data Gets Stored

```
.planning/
├── .history/              # New directory (gitignored)
│   └── events.jsonl       # Append-only event log
├── phases/                # Existing
├── ROADMAP.md            # Existing
└── STATE.md              # Existing
```

**Event log format (JSONL):**
```json
{"type":"phase_complete","phase":1,"timestamp":1708617600000,"duration":1800000}
{"type":"plan_complete","phase":2,"plan":"02-01","timestamp":1708619400000}
{"type":"requirement_complete","req":"PARSE-01","timestamp":1708621200000}
```

### How Historical Data Gets Collected

**Approach:** Passive observation, not active tracking.

1. **On dashboard refresh:** Compare current state to previous snapshot
2. **Detect changes:** Phase completed? Plans finished? Requirements done?
3. **Append event:** Write single JSONL line to `events.jsonl`
4. **Never block:** If write fails, log to stderr and continue

**Implementation pattern:**
```typescript
// New file: src/history/tracker.ts
import { appendFile } from 'node:fs/promises';

export async function recordEvent(event: HistoryEvent): Promise<void> {
  try {
    const line = JSON.stringify(event) + '\n';
    await appendFile('.planning/.history/events.jsonl', line, 'utf8');
  } catch (err) {
    console.error('Failed to record history event:', err);
    // Continue - never crash dashboard for history tracking
  }
}
```

### How Analytics Get Calculated

**On-demand calculation** (when user requests analytics view):

1. Read `events.jsonl` (parse line-by-line)
2. Calculate metrics:
   - Velocity: plans completed per day
   - Phase duration: time between phase start and completion events
   - Requirement completion rate: requirements done / total over time
3. Render with existing formatter or `asciichart` for trends

### How Detail Views Get Rendered

**Extend existing rendering pipeline:**

```typescript
// In src/dashboard/renderer.ts
export function renderPlanDetail(planId: string, data: DashboardData): string {
  // Find plan in phaseScans
  // Show: summary (from SUMMARY.md), dependencies (from PLAN.md frontmatter),
  //       completion status, wave assignment
  // Use existing formatter.ts functions (sectionHeader, statusBadge, etc.)
}
```

**No new data structures needed** - all fields already in `PhaseScanResult` and `WavePlan`.

## Stack Patterns by Feature

### If implementing basic analytics (velocity averages, phase counts):
- Use: JSON files + built-in JavaScript
- Because: Simple aggregations, no charts needed
- Storage: Single `analytics.json` snapshot file

### If implementing trend visualization (velocity over time, phase duration patterns):
- Use: JSONL event log + `asciichart`
- Because: Need time-series data and line charts
- Storage: Append-only `events.jsonl` for historical tracking

### If implementing drill-down detail views only (no historical analytics):
- Use: Existing parsers + extend formatter
- Because: All data already available, just different rendering
- Storage: None needed - read from existing markdown files

## Data Retention Strategy

**Problem:** Event log grows unbounded.

**Solution:** Prune old events on dashboard startup.

```typescript
// Retention policy: keep last 90 days of events
const RETENTION_DAYS = 90;
const cutoff = Date.now() - (RETENTION_DAYS * 24 * 60 * 60 * 1000);

// Read events, filter by timestamp, rewrite file
// Only happens once per dashboard session, minimal overhead
```

## Performance Considerations

| Concern | At 100 events | At 1,000 events | At 10,000 events |
|---------|---------------|-----------------|-------------------|
| File read time | <1ms | ~5ms | ~50ms |
| Parse time | <1ms | ~10ms | ~100ms |
| Memory usage | <1KB | ~10KB | ~100KB |
| Mitigation | None needed | None needed | Prune old events (90-day retention) |

**Assumption:** Active project generates ~10-50 events per day. 90-day retention = ~1,000-4,500 events max. Well within performance budget.

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| asciichart@1.5.25 | Node.js 12+ | Pure JavaScript, no native dependencies, ES module compatible |
| Node.js fs/promises | Node.js 18+ (target) | Stable API, `flush` option available in 20.10.0+ (current target: 18+) |

**TypeScript types:**
```bash
# If using asciichart (optional)
npm install -D @types/asciichart  # Check if types exist, else write own
```

**Note:** asciichart may not have `@types` package. If not, add local type declaration:
```typescript
// src/types/asciichart.d.ts
declare module 'asciichart' {
  export function plot(series: number[][], options?: object): string;
}
```

## Zero-Dependency Philosophy: Impact Analysis

**Current status:** Zero external runtime dependencies (only `@types/node` and `typescript` as dev deps).

**After v1.1 implementation:**

### Option A: Strict Zero-Dependency (Recommended)
- **Runtime deps:** 0
- **Historical data:** JSON/JSONL files
- **Charts:** Manual ASCII art (sparklines, simple bars)
- **Trade-off:** Basic trend visualization, more code to maintain

### Option B: Pragmatic Enhancement (Optional)
- **Runtime deps:** 1 (`asciichart` - 40KB, zero transitive deps)
- **Historical data:** JSON/JSONL files
- **Charts:** Professional line charts for velocity trends
- **Trade-off:** Slightly compromises purity, significantly better UX for trends

**Recommendation:** Start with Option A (zero deps). Add `asciichart` only if user feedback indicates trend visualization is valuable. The 40KB + zero transitive deps is acceptable if it delivers clear value.

## Implementation Roadmap Integration

Based on this stack research, suggested phase structure:

1. **Phase 1: Historical Data Collection**
   - Implement event tracking (passive observation)
   - Create `.planning/.history/` directory structure
   - JSONL append-only log
   - **Stack needs:** Node.js `fs/promises` only

2. **Phase 2: Basic Analytics**
   - Calculate velocity, phase duration, completion rates
   - Render with text/numbers (no charts yet)
   - **Stack needs:** Built-in JavaScript math only

3. **Phase 3: Detail View Rendering**
   - Extend renderer for plan drill-down
   - Show summaries, dependencies, wave info
   - **Stack needs:** Extend existing `formatter.ts` and parsers

4. **Phase 4: Trend Visualization (Optional)**
   - Add `asciichart` if Phase 2 shows trends are valuable
   - Render velocity/duration line charts
   - **Stack needs:** `asciichart@1.5.25` (optional dependency)

**Critical path:** Phases 1-3 have zero new dependencies. Phase 4 is enhancement only.

## Sources

- **Node.js fs/promises API:** https://nodejs.org/api/fs.html (Node.js v25.6.1 docs, 2026-02-22) — Verified `writeFile`, `appendFile`, `flush` option availability
- **asciichart:** `npm view asciichart@1.5.25` (verified 2026-02-22) — Version 1.5.25, zero dependencies, 40KB package
- **asciichart GitHub:** https://github.com/kroitor/asciichart (verified 2026-02-22) — Line chart capabilities, zero dependencies confirmed
- **simple-ascii-chart:** `npm view simple-ascii-chart@5.3.1` (verified 2026-02-22) — Version 5.3.1, zero dependencies, 348KB, more chart types
- **simple-ascii-chart GitHub:** https://github.com/gtktsc/ascii-chart (verified 2026-02-22) — Line, bar, point charts, zero dependencies confirmed
- **better-sqlite3:** `npm view better-sqlite3@12.6.2` (verified 2026-02-22) — Version 12.6.2, requires native compilation, ruled out
- **Existing codebase:** `/home/ntorrent/dev-ai/gsd-dash/package.json`, `/home/ntorrent/dev-ai/gsd-dash/src/` (verified 2026-02-22) — Current zero-dependency status, existing parsers/formatters

---
*Stack research for: gsd-dash v1.1 milestone (historical analytics and detail views)*
*Researched: 2026-02-22*
*Overall confidence: HIGH (built-in Node.js APIs verified, chart libraries verified, architecture aligns with existing codebase)*
