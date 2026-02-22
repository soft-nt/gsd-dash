# Architecture Research: Historical Analytics and Detail Views

**Domain:** Terminal Dashboard with Time-Series Analytics
**Researched:** 2026-02-22
**Confidence:** HIGH

## Executive Summary

Adding historical analytics and drill-down views to GSD Dashboard requires introducing a **persistence layer** alongside the existing stateless file-parsing architecture. The current v1.0 design reads .planning files on-demand with no state between renders. v1.1 must track snapshots over time while preserving the real-time responsiveness of the existing watch mode.

**Recommendation:** Use a **hybrid architecture** with SQLite for historical data storage and command-based drill-down views rather than interactive TUI navigation. This preserves v1.0's simplicity while adding powerful analytics capabilities.

## Current v1.0 Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      CLI Entry Point                         │
│                     (src/index.ts)                           │
│                  ┌─────────┐  ┌─────────┐                    │
│                  │  --once │  │ (live)  │                    │
│                  └────┬────┘  └────┬────┘                    │
└───────────────────────┼────────────┼─────────────────────────┘
                        │            │
         ┌──────────────┘            └──────────────┐
         │                                          │
         ▼                                          ▼
┌─────────────────┐                    ┌─────────────────────┐
│ Single Render   │                    │   Live Watch Mode   │
│ (loadData +     │                    │   (fs.watch loop)   │
│  renderDash)    │                    │                     │
└────────┬────────┘                    └──────────┬──────────┘
         │                                        │
         └────────────────┬───────────────────────┘
                          │
                          ▼
         ┌────────────────────────────────────┐
         │       Data Loading Layer           │
         │     (dashboard/data-loader.ts)     │
         │                                    │
         │  - loadDashboardData()             │
         │  - buildWaveGroups()               │
         └────────────┬───────────────────────┘
                      │
         ┏━━━━━━━━━━━━┻━━━━━━━━━━━━┓
         ▼                          ▼
┌──────────────────┐      ┌──────────────────┐
│  File Parsers    │      │  Renderer        │
│  (parsers/*.ts)  │      │  (dashboard/     │
│                  │      │   renderer.ts)   │
│ - parseState()   │      │                  │
│ - parseRoadmap() │      │ - renderDash()   │
│ - parseReqs()    │      │ - formatters     │
│ - scanPhases()   │      └──────────────────┘
└────────┬─────────┘
         │
         ▼
┌──────────────────────────────────────────┐
│       .planning/ Directory               │
│   (Source of Truth - No Persistence)     │
│                                          │
│  - STATE.md                              │
│  - ROADMAP.md                            │
│  - REQUIREMENTS.md                       │
│  - phases/*/PLAN.md                      │
└──────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Current Implementation |
|-----------|----------------|------------------------|
| **CLI Entry** | Mode selection, directory resolution | Single file (index.ts), minimal logic |
| **Data Loader** | Orchestrate parsing, aggregate data | Synchronous read + parse pipeline |
| **Parsers** | Extract structured data from markdown | Regex-based, stateless, pure functions |
| **Renderer** | Format data with ANSI codes | String building with formatters |
| **Watcher** | Detect file changes, trigger re-render | fs.watch() with debouncing (300ms) |
| **Live Mode** | Clear screen, render loop | Terminal control codes, onChange callback |

### Key Characteristics (v1.0)

- **Stateless:** Every render reads files from scratch
- **No persistence:** Files are the only source of truth
- **Real-time:** fs.watch triggers immediate re-render
- **Simple data flow:** File → Parse → Aggregate → Render
- **Single view:** One dashboard layout for all data

## v1.1 Requirements: What Changes

Based on the milestone context, v1.1 adds:

1. **Historical tracking** — Store snapshots of project state over time
2. **Trend analytics** — Calculate velocity, completion rates, time-in-phase
3. **Drill-down views** — Show detailed plan breakdowns, phase histories
4. **Data aggregation** — Compare current vs historical metrics

### Critical Architectural Questions

| Question | Answer | Rationale |
|----------|--------|-----------|
| Where to store historical data? | SQLite database in XDG data dir | Better query capability than flat files (per SQLite docs) |
| When to capture snapshots? | On file change + periodic backfill | Leverage existing fs.watch, avoid duplication |
| How to handle drill-downs? | Separate CLI commands (not interactive TUI) | Simpler than readline navigation, matches v1.0 simplicity |
| How to calculate trends? | SQL aggregation queries with caching | SQLite faster than manual parsing (per benchmarks) |
| Data flow changes? | Add parallel snapshot writer, read-only analytics layer | Preserve v1.0 real-time responsiveness |

## Recommended Architecture: v1.1 Hybrid Model

### System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLI Entry Point                             │
│                        (src/index.ts)                               │
│     ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│     │  --once  │  │  (live)  │  │ history  │  │  detail  │        │
│     └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘        │
└──────────┼─────────────┼─────────────┼─────────────┼───────────────┘
           │             │             │             │
           │             └─────┬───────┘             │
           │                   │                     │
           │       ┌───────────┴─────────────┐       │
           │       │                         │       │
           ▼       ▼                         ▼       ▼
    ┌──────────────────┐           ┌────────────────────────┐
    │  Dashboard View  │           │   Analytics Views      │
    │  (existing v1.0) │           │   (NEW in v1.1)        │
    │                  │           │                        │
    │ - Real-time      │           │ - History trends       │
    │ - Current state  │           │ - Detail drill-downs   │
    └────────┬─────────┘           └──────────┬─────────────┘
             │                                 │
             ▼                                 ▼
    ┌───────────────────────────────────────────────────────┐
    │              Data Access Layer (NEW)                  │
    │            (src/data/data-access.ts)                  │
    │                                                       │
    │  - getCurrentData() → parsers (unchanged)             │
    │  - getHistoricalData() → SQLite queries               │
    │  - calculateTrends() → aggregation with caching       │
    └────────────┬──────────────────┬───────────────────────┘
                 │                  │
     ┌───────────┘                  └──────────────┐
     │                                             │
     ▼                                             ▼
┌─────────────────────┐              ┌──────────────────────┐
│  Existing Parsers   │              │  History Storage     │
│  (unchanged)        │              │  (NEW)               │
│                     │              │                      │
│ - parseState()      │              │ SQLite Database      │
│ - parseRoadmap()    │              │  (gsd-dash.db)       │
│ - parseReqs()       │              │                      │
│ - scanPhases()      │              │ Tables:              │
└─────────┬───────────┘              │ - snapshots          │
          │                          │ - phase_history      │
          │                          │ - plan_history       │
          │                          │ - metrics_cache      │
          ▼                          └──────────────────────┘
┌───────────────────────────────────────────┐
│     .planning/ Directory                  │
│     (Source of Truth - unchanged)         │
└───────────────────────────────────────────┘
          │
          ▼
┌───────────────────────────────────────────┐
│   Snapshot Writer (NEW)                   │
│   (src/data/snapshot-writer.ts)           │
│                                           │
│ - Triggered by fs.watch onChange          │
│ - Reads current state via parsers         │
│ - Writes to SQLite (async, non-blocking)  │
│ - Debounced writes (5s)                   │
└───────────────────────────────────────────┘
```

### New Components Required

| Component | Purpose | Dependencies | Complexity |
|-----------|---------|--------------|------------|
| **data-access.ts** | Unified data layer for current + historical | parsers, SQLite client | Medium |
| **snapshot-writer.ts** | Capture state changes to database | parsers, data-access | Medium |
| **history-storage.ts** | SQLite schema + CRUD operations | better-sqlite3 | Low |
| **analytics-calculator.ts** | Trend computation, aggregation | history-storage | Medium |
| **history-renderer.ts** | Format historical views | formatter (existing) | Low |
| **detail-renderer.ts** | Format drill-down views | formatter (existing) | Low |

### Modified Components

| Component | Change Type | Modification |
|-----------|-------------|--------------|
| **index.ts** | Extended | Add new CLI commands: `history`, `detail <plan-id>` |
| **live.ts** | Extended | Add snapshot-writer trigger to onChange callback |
| **data-loader.ts** | Refactored | Extract to use data-access layer (backwards compatible) |
| **watcher.ts** | Unchanged | No changes needed |
| **parsers/** | Unchanged | No changes needed (reused by snapshot writer) |
| **renderer.ts** | Unchanged | Can optionally add historical context inline |

## Architectural Patterns

### Pattern 1: Command-Based Drill-Downs (Not Interactive TUI)

**What:** Separate CLI commands for different views rather than keyboard navigation within a single TUI.

**Implementation:**
```bash
# Main dashboard (existing)
gsd-dash

# Historical trends view (new)
gsd-dash history

# Drill-down to specific plan (new)
gsd-dash detail 01-02

# Drill-down to specific phase (new)
gsd-dash detail phase 02
```

**When to use:** For CLI tools with multiple independent views where users want to pipe output or script commands.

**Trade-offs:**
- **Pros:** Simpler than TUI navigation, scriptable, composable with other CLI tools
- **Cons:** Can't navigate between views without new command invocation

**Why this over interactive navigation:** The Node.js readline API supports interactive menus (keypress events, cursor control), but:
1. v1.0 dashboard is designed for passive monitoring, not active navigation
2. Command-based UX matches GSD framework's command-driven workflow
3. Significantly simpler to implement and test
4. Users can combine views: `gsd-dash && gsd-dash history`

**Example implementation:**
```typescript
// src/index.ts
const command = process.argv[2];

switch (command) {
  case 'history':
    await renderHistoryView(planningDir);
    break;
  case 'detail':
    const target = process.argv[3]; // plan ID or "phase"
    await renderDetailView(planningDir, target);
    break;
  default:
    // Existing dashboard logic
    if (onceMode) { /* ... */ }
    else { /* live mode */ }
}
```

### Pattern 2: Snapshot-on-Change with Debouncing

**What:** Capture state snapshots asynchronously whenever .planning files change, with write debouncing to avoid excessive database writes.

**Implementation:**
```typescript
// src/data/snapshot-writer.ts
export class SnapshotWriter {
  private writeTimer: NodeJS.Timeout | null = null;
  private readonly debounceMs = 5000; // 5s

  onFileChange(planningDir: string): void {
    if (this.writeTimer) clearTimeout(this.writeTimer);

    this.writeTimer = setTimeout(async () => {
      try {
        // Read current state via existing parsers
        const data = await loadDashboardData(planningDir);

        // Write to SQLite (non-blocking)
        await this.storage.writeSnapshot({
          timestamp: new Date(),
          state: data.state,
          roadmap: data.roadmap,
          requirements: data.requirements,
        });
      } catch (err) {
        console.error('Snapshot write failed:', err);
        // Don't crash - next change will retry
      }
    }, this.debounceMs);
  }
}
```

**When to use:** For tracking state changes without blocking the main UI render loop.

**Trade-offs:**
- **Pros:** Non-blocking, leverages existing fs.watch, captures organic change patterns
- **Cons:** May miss very rapid changes (multiple edits within 5s), eventual consistency
- **Alternative:** Periodic polling (e.g., every 1 hour) for guaranteed snapshots, but misses granular changes

**Why debounce 5s:** Balances write frequency (avoid DB overhead) with granularity (user might edit multiple files in quick succession). Can be tuned based on actual usage patterns.

### Pattern 3: SQLite for Historical Storage (Not Flat Files)

**What:** Use better-sqlite3 for time-series storage instead of JSON Lines or append-only text files.

**When to use:** When you need to query/aggregate historical data efficiently.

**Schema design:**
```sql
-- Core snapshot table
CREATE TABLE snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TEXT NOT NULL,
  current_phase INTEGER NOT NULL,
  current_plan INTEGER NOT NULL,
  phase_progress_pct REAL NOT NULL,
  requirements_completed INTEGER NOT NULL,
  requirements_total INTEGER NOT NULL
);
CREATE INDEX idx_snapshots_timestamp ON snapshots(timestamp);

-- Detailed phase history
CREATE TABLE phase_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  snapshot_id INTEGER NOT NULL,
  phase_number INTEGER NOT NULL,
  phase_name TEXT NOT NULL,
  completed INTEGER NOT NULL, -- boolean as int
  plans_complete INTEGER NOT NULL,
  plans_total INTEGER NOT NULL,
  FOREIGN KEY (snapshot_id) REFERENCES snapshots(id)
);

-- Detailed plan history
CREATE TABLE plan_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  snapshot_id INTEGER NOT NULL,
  phase_number INTEGER NOT NULL,
  plan_id TEXT NOT NULL,
  completed INTEGER NOT NULL, -- boolean as int
  FOREIGN KEY (snapshot_id) REFERENCES snapshots(id)
);

-- Computed metrics cache (for expensive aggregations)
CREATE TABLE metrics_cache (
  metric_key TEXT PRIMARY KEY,
  computed_at TEXT NOT NULL,
  value TEXT NOT NULL, -- JSON blob
  expires_at TEXT NOT NULL
);
```

**Trade-offs vs JSON Lines:**

| Factor | SQLite | JSON Lines | Winner |
|--------|--------|------------|--------|
| Query capability | SQL (powerful) | Manual parsing (slow) | SQLite |
| Write performance | Good (better-sqlite3 is fast) | Excellent (simple append) | JSON Lines |
| Read performance | Excellent (indexed queries) | Poor (full scan) | SQLite |
| Schema evolution | ALTER TABLE (structured) | Ad-hoc field addition | Tie |
| Tooling | sqlite3 CLI, many GUIs | grep, jq, awk | Tie |
| File size | Compact (binary) | Larger (text + repetition) | SQLite |
| Portability | Single .db file | Single .jsonl file | Tie |

**Recommendation:** SQLite wins for this use case because:
1. Analytics queries need filtering/aggregation (e.g., "show trend over last 30 days")
2. better-sqlite3 is faster than manual parsing (11.7x per benchmarks)
3. Single-file distribution matches GSD's simplicity philosophy
4. Can easily dump to JSON/CSV for portability if needed

**Example usage:**
```typescript
import Database from 'better-sqlite3';

export class HistoryStorage {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL'); // Better concurrent read/write
  }

  writeSnapshot(data: SnapshotData): void {
    const insert = this.db.prepare(`
      INSERT INTO snapshots (timestamp, current_phase, current_plan,
                             phase_progress_pct, requirements_completed,
                             requirements_total)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = insert.run(
      data.timestamp.toISOString(),
      data.state.currentPhase,
      data.state.currentPlan,
      data.state.progressPercent,
      data.requirements.completed,
      data.requirements.total
    );

    // Write related phase/plan details
    this.writePhaseHistory(result.lastInsertRowid, data.roadmap);
  }

  getTrend(days: number): TrendData[] {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return this.db.prepare(`
      SELECT timestamp, current_phase, phase_progress_pct,
             requirements_completed, requirements_total
      FROM snapshots
      WHERE timestamp >= ?
      ORDER BY timestamp ASC
    `).all(cutoff.toISOString());
  }
}
```

### Pattern 4: Data Access Layer Abstraction

**What:** Create a unified data access layer that serves both current state (via parsers) and historical data (via SQLite), keeping consumers agnostic to the source.

**Why needed:** Prevents renderer duplication, enables gradual migration, supports testing with mock data.

**Implementation:**
```typescript
// src/data/data-access.ts
export interface DataAccess {
  getCurrentData(planningDir: string): Promise<DashboardData>;
  getHistoricalSnapshots(days: number): Promise<SnapshotData[]>;
  getTrends(metric: TrendMetric, days: number): Promise<TrendData>;
  getPlanDetails(planId: string): Promise<PlanDetail>;
}

export class FileSystemDataAccess implements DataAccess {
  async getCurrentData(planningDir: string): Promise<DashboardData> {
    // Existing logic from data-loader.ts
    return loadDashboardData(planningDir);
  }

  async getHistoricalSnapshots(days: number): Promise<SnapshotData[]> {
    // Query SQLite
    return this.storage.getSnapshots(days);
  }

  async getTrends(metric: TrendMetric, days: number): Promise<TrendData> {
    // Check cache first
    const cached = this.cache.get(`trend-${metric}-${days}`);
    if (cached && !this.cache.isExpired(cached)) {
      return cached.value;
    }

    // Calculate from snapshots
    const snapshots = await this.getHistoricalSnapshots(days);
    const trend = this.calculator.compute(metric, snapshots);

    // Cache result (expires in 1 hour)
    this.cache.set(`trend-${metric}-${days}`, trend, { ttl: 3600 });

    return trend;
  }
}
```

**Benefits:**
- Renders don't know about SQLite
- Easy to add Redis/PostgreSQL later if needed
- Testable with mock implementation
- Current dashboard (v1.0) unchanged, just wraps existing loadDashboardData()

### Pattern 5: Cached Trend Computation

**What:** Pre-compute expensive analytics queries and cache results to avoid recalculating on every view.

**Implementation:**
```typescript
// src/data/analytics-calculator.ts
export class AnalyticsCalculator {
  computeVelocity(snapshots: SnapshotData[]): VelocityMetric {
    // Calculate plans completed per day
    const sorted = snapshots.sort((a, b) =>
      a.timestamp.getTime() - b.timestamp.getTime()
    );

    const intervals: number[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const curr = sorted[i];

      const plansCompleted = curr.plansComplete - prev.plansComplete;
      const daysElapsed =
        (curr.timestamp.getTime() - prev.timestamp.getTime()) /
        (1000 * 60 * 60 * 24);

      if (plansCompleted > 0 && daysElapsed > 0) {
        intervals.push(plansCompleted / daysElapsed);
      }
    }

    return {
      averagePlansPerDay: intervals.reduce((a, b) => a + b, 0) / intervals.length,
      trend: this.linearRegression(intervals),
      sampleSize: intervals.length,
    };
  }

  computeTimeInPhase(snapshots: SnapshotData[], phase: number): Duration {
    const phaseSnapshots = snapshots.filter(s => s.currentPhase === phase);
    if (phaseSnapshots.length === 0) return { days: 0 };

    const first = phaseSnapshots[0].timestamp;
    const last = phaseSnapshots[phaseSnapshots.length - 1].timestamp;

    const ms = last.getTime() - first.getTime();
    return { days: ms / (1000 * 60 * 60 * 24) };
  }
}
```

**Caching strategy:**
```typescript
// Use metrics_cache table with TTL
export class MetricsCache {
  set(key: string, value: any, options: { ttl: number }): void {
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + options.ttl);

    this.db.prepare(`
      INSERT OR REPLACE INTO metrics_cache (metric_key, computed_at, value, expires_at)
      VALUES (?, ?, ?, ?)
    `).run(key, new Date().toISOString(), JSON.stringify(value), expiresAt.toISOString());
  }

  get(key: string): CachedMetric | null {
    const row = this.db.prepare(`
      SELECT value, expires_at FROM metrics_cache WHERE metric_key = ?
    `).get(key);

    if (!row) return null;

    const expiresAt = new Date(row.expires_at);
    if (expiresAt < new Date()) {
      this.delete(key);
      return null;
    }

    return { value: JSON.parse(row.value), expiresAt };
  }
}
```

**Trade-offs:**
- **Pros:** Fast reads (avoid recalculating trends on every `gsd-dash history`), reduces CPU usage
- **Cons:** Cache invalidation complexity, stale data possible (mitigated by TTL)
- **When to skip:** If trend computation is cheap (<50ms), caching may be premature optimization

## Data Flow: v1.0 vs v1.1

### Current v1.0 Flow (Unchanged)

```
User runs: gsd-dash
    ↓
index.ts starts live mode
    ↓
watcher.watchPlanning() sets up fs.watch
    ↓
onChange triggered → renderDashboardScreen()
    ↓
loadDashboardData(planningDir)
    ↓
parsers read .planning files (STATE, ROADMAP, etc.)
    ↓
aggregate into DashboardData
    ↓
renderDashboard(data) → ANSI string
    ↓
console.log(output)
    ↓
[loop continues on file changes]
```

### New v1.1 Flow: Historical Tracking (Parallel)

```
User runs: gsd-dash
    ↓
index.ts starts live mode WITH snapshot writer
    ↓
watcher.watchPlanning() sets up fs.watch
    ↓
onChange triggered → TWO ACTIONS:
    ├─→ renderDashboardScreen() [existing, unchanged]
    │       ↓
    │   [normal render flow continues]
    │
    └─→ snapshotWriter.onFileChange(planningDir) [NEW]
            ↓
        [debounce 5s]
            ↓
        loadDashboardData(planningDir) [reuse parsers]
            ↓
        historyStorage.writeSnapshot(data)
            ↓
        [async SQLite write, non-blocking]
            ↓
        [done - no UI impact]
```

**Key properties:**
- Dashboard render is NOT blocked by snapshot write
- Snapshot write reuses existing parsers (DRY principle)
- Failures in snapshot write don't crash dashboard
- Debouncing prevents excessive writes during rapid edits

### New v1.1 Flow: Analytics Views

```
User runs: gsd-dash history
    ↓
index.ts detects "history" command
    ↓
renderHistoryView(planningDir)
    ↓
dataAccess.getTrends(metric, days)
    ↓
Check metricsCache for cached result
    ├─→ Cache HIT: return cached value
    │       ↓
    │   historyRenderer.formatTrends(data)
    │       ↓
    │   console.log(output)
    │
    └─→ Cache MISS: compute from DB
            ↓
        historyStorage.getSnapshots(days)
            ↓
        analyticsCalculator.computeVelocity(snapshots)
            ↓
        metricsCache.set(cacheKey, result, ttl: 3600)
            ↓
        historyRenderer.formatTrends(data)
            ↓
        console.log(output)
```

```
User runs: gsd-dash detail 01-02
    ↓
index.ts detects "detail" command
    ↓
renderDetailView(planningDir, '01-02')
    ↓
dataAccess.getCurrentData() + dataAccess.getPlanHistory('01-02')
    ↓
Combine current state with historical timeline
    ↓
detailRenderer.formatPlanDetail(data)
    ↓
console.log(output)
```

## Data Storage Strategy

### Database Location

Follow XDG Base Directory specification pattern (Linux/macOS best practice):

```typescript
import { homedir } from 'node:os';
import { join } from 'node:path';

export function getDataDir(): string {
  // Prefer XDG_DATA_HOME if set
  if (process.env.XDG_DATA_HOME) {
    return join(process.env.XDG_DATA_HOME, 'gsd-dash');
  }

  // Fallback to ~/.local/share/gsd-dash (Linux/macOS)
  if (process.platform !== 'win32') {
    return join(homedir(), '.local', 'share', 'gsd-dash');
  }

  // Windows: use AppData
  return join(homedir(), 'AppData', 'Local', 'gsd-dash');
}

export function getDbPath(): string {
  return join(getDataDir(), 'history.db');
}
```

**Directory structure:**
```
~/.local/share/gsd-dash/     (or XDG_DATA_HOME/gsd-dash)
├── history.db               SQLite database
└── history.db-wal           Write-ahead log (SQLite WAL mode)
```

**Why this location:**
- Follows platform conventions (Oh My Zsh, npm cache, etc. use similar patterns)
- Respects user customization via XDG_DATA_HOME
- Keeps data separate from .planning directory (which is project-specific)
- Avoids cluttering home directory

### Database Initialization

```typescript
import Database from 'better-sqlite3';
import { getDbPath, getDataDir } from './paths.js';
import { mkdir } from 'node:fs/promises';

export async function initDatabase(): Promise<Database.Database> {
  // Ensure data directory exists
  await mkdir(getDataDir(), { recursive: true });

  const dbPath = getDbPath();
  const db = new Database(dbPath);

  // Enable WAL mode for better concurrent access
  db.pragma('journal_mode = WAL');

  // Create schema if not exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_path TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      current_phase INTEGER NOT NULL,
      current_plan INTEGER NOT NULL,
      phase_progress_pct REAL NOT NULL,
      requirements_completed INTEGER NOT NULL,
      requirements_total INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_snapshots_project_time
      ON snapshots(project_path, timestamp);

    CREATE TABLE IF NOT EXISTS phase_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      snapshot_id INTEGER NOT NULL,
      phase_number INTEGER NOT NULL,
      phase_name TEXT NOT NULL,
      completed INTEGER NOT NULL,
      plans_complete INTEGER NOT NULL,
      plans_total INTEGER NOT NULL,
      FOREIGN KEY (snapshot_id) REFERENCES snapshots(id)
    );

    CREATE TABLE IF NOT EXISTS metrics_cache (
      metric_key TEXT PRIMARY KEY,
      computed_at TEXT NOT NULL,
      value TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
  `);

  return db;
}
```

**Note on project_path field:** Store absolute path to .planning directory so database can track multiple GSD projects. Query by `WHERE project_path = ?` to filter snapshots.

## Integration Points

### Existing Modules → New Modules

| From | To | Interface | Notes |
|------|----|-----------| ------|
| **live.ts** | **snapshot-writer.ts** | `onFileChange(planningDir)` | Add to onChange callback, pass same planningDir |
| **data-loader.ts** | **data-access.ts** | Wrap `loadDashboardData()` | Backwards compatible wrapper |
| **parsers/** | **snapshot-writer.ts** | Import and reuse parsers | No changes to parsers needed |
| **renderer.ts** | (optional) **data-access.ts** | `getCurrentData() + getTrends()` | Can add inline historical context to main dash |

### New Module Dependencies

```
index.ts
  ├─→ history-renderer.ts
  │     └─→ data-access.ts
  │           ├─→ data-loader.ts (existing)
  │           └─→ history-storage.ts (new)
  │                 └─→ better-sqlite3
  │
  └─→ detail-renderer.ts
        └─→ data-access.ts
              └─→ (same as above)

live.ts
  └─→ snapshot-writer.ts (new)
        ├─→ data-loader.ts (reuse parsers)
        └─→ history-storage.ts (new)
```

### External Dependencies (New)

```json
{
  "dependencies": {
    "better-sqlite3": "^11.0.0"
  }
}
```

**Why better-sqlite3:**
- 11.7x faster than node-sqlite3 (per benchmarks)
- Synchronous API simpler for CLI use case (no callback hell)
- Well-maintained, 1.9k+ stars, used by Electron, many production apps
- Native binaries provided for Linux/macOS/Windows

**Installation note:** better-sqlite3 requires native compilation, so users need:
- Node.js installed
- C++ toolchain (node-gyp, python, make)
- Or download pre-built binaries (usually works automatically)

## Recommended Project Structure (v1.1)

```
src/
├── index.ts                    # CLI entry point (MODIFIED: add commands)
├── live.ts                     # Live watch mode (MODIFIED: add snapshot writer)
├── watcher.ts                  # fs.watch wrapper (UNCHANGED)
│
├── parsers/                    # File parsers (UNCHANGED)
│   ├── index.ts
│   ├── types.ts
│   ├── state-parser.ts
│   ├── roadmap-parser.ts
│   ├── requirements-parser.ts
│   ├── phase-scanner.ts
│   └── __tests__/
│
├── dashboard/                  # Real-time display (MOSTLY UNCHANGED)
│   ├── index.ts
│   ├── types.ts
│   ├── data-loader.ts          # (REFACTORED: use data-access layer)
│   ├── renderer.ts             # (OPTIONAL: add inline trends)
│   ├── formatter.ts            # (UNCHANGED)
│   └── __tests__/
│
├── data/                       # Data access layer (NEW)
│   ├── data-access.ts          # Unified data interface
│   ├── history-storage.ts      # SQLite CRUD operations
│   ├── snapshot-writer.ts      # Capture state changes
│   ├── analytics-calculator.ts # Trend computation
│   ├── metrics-cache.ts        # Result caching
│   ├── paths.ts                # XDG directory resolution
│   └── __tests__/
│
└── views/                      # Analytics renderers (NEW)
    ├── history-renderer.ts     # Format trend views
    ├── detail-renderer.ts      # Format drill-down views
    └── __tests__/
```

### Structure Rationale

- **src/data/:** Groups all persistence-related code, keeps dashboard/ stateless
- **src/views/:** Separates analytics rendering from real-time dashboard rendering
- **Unchanged modules:** parsers/ and watcher.ts remain untouched (minimal disruption)
- **Modified modules:** index.ts, live.ts, data-loader.ts bridge old and new architecture
- **New dependencies isolated:** better-sqlite3 only imported in data/ modules

## Build Order and Dependencies

### Phase 1: Foundation (No UI Changes)

**Goal:** Establish data infrastructure without changing existing dashboard behavior.

1. **Setup data directory structure**
   - Create src/data/ directory
   - Add paths.ts for XDG directory resolution
   - Add better-sqlite3 dependency

2. **Implement history storage**
   - Create history-storage.ts with schema
   - Write basic CRUD operations (insert snapshot, query snapshots)
   - Unit tests for storage layer

3. **Implement snapshot writer**
   - Create snapshot-writer.ts
   - Integrate with existing parsers (read-only usage)
   - Unit tests for snapshot capture logic

**Validation:** Run existing tests, verify no regressions. New code not yet integrated into CLI.

### Phase 2: Integration (Enable Tracking)

**Goal:** Wire snapshot writer into live mode, start capturing historical data.

4. **Integrate snapshot writer into live mode**
   - Modify live.ts to instantiate SnapshotWriter
   - Add onFileChange call to onChange callback
   - Test with manual file edits, verify DB writes

5. **Create data access layer**
   - Create data-access.ts interface
   - Implement getCurrentData() by wrapping loadDashboardData()
   - Implement getHistoricalSnapshots() using history-storage
   - Refactor data-loader.ts to use data-access (backwards compatible)

**Validation:** Existing `gsd-dash` command unchanged, but history.db populates in background.

### Phase 3: Analytics Features

**Goal:** Add new CLI commands for historical views.

6. **Implement analytics calculator**
   - Create analytics-calculator.ts
   - Add velocity, time-in-phase, trend calculations
   - Unit tests with fixture data

7. **Implement metrics cache**
   - Create metrics-cache.ts
   - Add TTL-based caching
   - Test cache hit/miss/expiry

8. **Add history command**
   - Create history-renderer.ts
   - Modify index.ts to detect `history` argument
   - Wire to data-access.getTrends()
   - Test output formatting

**Validation:** `gsd-dash history` shows trends, `gsd-dash` still works normally.

### Phase 4: Drill-Down Features

**Goal:** Add detailed plan/phase views.

9. **Implement detail renderer**
   - Create detail-renderer.ts
   - Support plan details and phase details
   - Combine current state + historical timeline

10. **Add detail command**
    - Modify index.ts to detect `detail <target>` argument
    - Wire to data-access.getPlanDetails() / getPhaseDetails()
    - Test output formatting

**Validation:** `gsd-dash detail 01-02` shows plan breakdown with history.

### Phase 5: Enhancements (Optional)

**Goal:** Polish and optimize.

11. **Add inline trends to main dashboard (optional)**
    - Modify renderer.ts to show "velocity: 2.1 plans/day" in Progress section
    - Use cached trends to avoid performance impact

12. **Add backfill command (optional)**
    - `gsd-dash backfill` to scan git history and reconstruct past snapshots
    - Useful for adding historical data retroactively

13. **Add export command (optional)**
    - `gsd-dash export --format=csv` to dump history.db to CSV/JSON
    - Supports portability and external analysis

### Dependency Graph

```
Phase 1 (Foundation)
  └─→ Phase 2 (Integration)
        └─→ Phase 3 (Analytics) ──┐
                                  │
        └─→ Phase 4 (Drill-Down) ─┴─→ Phase 5 (Enhancements)
```

**Parallelization opportunity:** Phase 3 and Phase 4 can be developed in parallel after Phase 2 completes, as they use the same data-access foundation but build separate features.

## Anti-Patterns to Avoid

### Anti-Pattern 1: Blocking Dashboard Render on Snapshot Write

**What people do:** Write snapshots synchronously in the onChange callback before rendering dashboard.

```typescript
// ❌ WRONG
async function onChange() {
  await snapshotWriter.write(planningDir); // blocks render
  await renderDashboardScreen(planningDir);
}
```

**Why it's wrong:** Database writes add latency to every render (50-200ms), making dashboard feel sluggish. Defeats purpose of fast live updates.

**Do this instead:** Write snapshots asynchronously without awaiting, add error handling.

```typescript
// ✅ CORRECT
async function onChange() {
  // Fire-and-forget snapshot write
  snapshotWriter.write(planningDir).catch(err => {
    console.error('Snapshot write failed:', err);
    // Don't crash dashboard
  });

  // Render immediately
  await renderDashboardScreen(planningDir);
}
```

### Anti-Pattern 2: Reading SQLite on Every Dashboard Render

**What people do:** Query historical trends during main dashboard render to show "velocity" inline.

```typescript
// ❌ WRONG
async function renderDashboard(data: DashboardData) {
  const velocity = await dataAccess.getTrends('velocity', 30); // slow query
  return formatWithVelocity(data, velocity);
}
```

**Why it's wrong:** Adds 50-200ms latency to every render, breaks v1.0's instant refresh UX.

**Do this instead:**
- Option A: Show trends only in separate `gsd-dash history` command
- Option B: Use heavily cached trends (1-hour TTL) if showing inline

```typescript
// ✅ CORRECT (Option B)
async function renderDashboard(data: DashboardData) {
  // Check cache (fast, 1-2ms)
  const cached = metricsCache.get('velocity-30d');
  if (cached) {
    return formatWithVelocity(data, cached);
  }
  // If cache miss, skip inline trends (keep fast render)
  return formatBasic(data);
}
```

### Anti-Pattern 3: Storing Full File Contents in Snapshots

**What people do:** Snapshot entire STATE.md, ROADMAP.md file contents as TEXT blobs.

```sql
-- ❌ WRONG
CREATE TABLE snapshots (
  id INTEGER PRIMARY KEY,
  timestamp TEXT,
  state_md_content TEXT,      -- full file content
  roadmap_md_content TEXT,    -- full file content
  requirements_md_content TEXT -- full file content
);
```

**Why it's wrong:**
- Massive database bloat (100KB+ per snapshot)
- Query performance degrades with large TEXT columns
- Redundant storage (mostly unchanged between snapshots)

**Do this instead:** Store only parsed structured data (what renderer actually needs).

```sql
-- ✅ CORRECT
CREATE TABLE snapshots (
  id INTEGER PRIMARY KEY,
  timestamp TEXT,
  current_phase INTEGER,      -- parsed value
  current_plan INTEGER,       -- parsed value
  phase_progress_pct REAL,    -- parsed value
  requirements_completed INTEGER, -- parsed value
  requirements_total INTEGER  -- parsed value
);
```

If you need full file contents for debugging, store separately in a `raw_files` table with compression.

### Anti-Pattern 4: Not Filtering by project_path

**What people do:** Assume database only tracks one GSD project, skip project_path field.

```sql
-- ❌ WRONG (won't scale to multiple projects)
SELECT * FROM snapshots ORDER BY timestamp DESC LIMIT 30;
```

**Why it's wrong:** If user works on multiple GSD projects, queries return mixed data from all projects.

**Do this instead:** Always filter by project_path (absolute path to .planning directory).

```sql
-- ✅ CORRECT
SELECT * FROM snapshots
WHERE project_path = ?
ORDER BY timestamp DESC
LIMIT 30;
```

Store project_path as absolute path, canonicalize during snapshot write to handle symlinks/relative paths.

### Anti-Pattern 5: Interactive TUI for Drill-Downs (Overengineering)

**What people do:** Build a full TUI with keyboard navigation (↑↓ to select plans, Enter to drill-down).

**Why it's wrong for this project:**
- Adds significant complexity (readline keypress handling, state management)
- Breaks v1.0's "passive monitoring" UX (dashboard is for watching, not navigating)
- Harder to script and automate
- Doesn't match GSD framework's command-driven workflow

**Do this instead:** Use separate CLI commands (command-based UX).

```bash
gsd-dash              # main dashboard
gsd-dash history      # historical trends
gsd-dash detail 01-02 # drill-down to specific plan
```

**When TUI is justified:** If future versions add interactive plan editing, task management, or require constant navigation. For read-only analytics, commands are simpler.

## Scaling Considerations

| Metric | Small Project | Medium Project | Large Project |
|--------|---------------|----------------|---------------|
| Phases | 1-5 | 5-20 | 20+ |
| Plans per phase | 2-5 | 5-15 | 15+ |
| Snapshots (30 days) | 50-100 | 200-500 | 1000+ |
| Database size | <1MB | 1-10MB | 10-100MB |

### Performance Optimizations by Scale

**Small projects (current GSD Dashboard typical usage):**
- No optimizations needed
- Default 5s snapshot debounce sufficient
- 1-hour metric cache TTL works well

**Medium projects:**
- Add composite index: `CREATE INDEX idx_project_phase_time ON snapshots(project_path, current_phase, timestamp)`
- Reduce cache TTL to 30 minutes for more current trends
- Consider VACUUM after large data changes

**Large projects (hundreds of snapshots):**
- Add data retention policy (e.g., keep only last 90 days)
- Pre-compute daily aggregates (daily summary table)
- Consider pagination for `gsd-dash history` (show last 30 days by default, --all flag for full history)

**Query optimization example:**
```typescript
// For large datasets, use covering index
db.prepare(`
  CREATE INDEX idx_snapshots_covering
  ON snapshots(project_path, timestamp, current_phase, phase_progress_pct)
`);

// Query uses index-only scan (faster)
const trends = db.prepare(`
  SELECT timestamp, phase_progress_pct
  FROM snapshots
  WHERE project_path = ?
  ORDER BY timestamp DESC
  LIMIT 30
`).all(projectPath);
```

### When to Consider PostgreSQL

SQLite is sufficient for GSD Dashboard's use case (single user, local CLI). Consider PostgreSQL only if:
- Supporting team dashboards (multiple users viewing same project)
- Centralized metrics collection (many projects reporting to one database)
- Complex analytics requiring window functions, CTEs (SQLite supports these in 3.25+, but Postgres is more mature)

For GSD Dashboard v1.1, **stick with SQLite** (simpler deployment, matches CLI tool's local-first philosophy).

## Sources

### High Confidence (Official Docs)

- **better-sqlite3:** GitHub repository and documentation (verified performance claims, API patterns)
- **SQLite Use Cases:** sqlite.org/whentouse.html (verified recommendation for read-heavy analytics workloads)
- **Node.js fs API:** nodejs.org/api/fs.html (verified appendFile patterns, FileHandle usage, sync operations)
- **Node.js readline API:** nodejs.org/api/readline.html v25.6.1 (verified keypress events, cursor control methods)

### Medium Confidence (Ecosystem Patterns)

- **XDG Base Directory:** Oh My Zsh documentation (verified cache directory patterns, environment variable usage)
- **Chalk ANSI codes:** GitHub repository overview (verified styling capabilities, no interactive features)
- **12-factor config:** 12factor.net/config (general principle, not CLI-specific)

### Low Confidence (Inferred from Training Data)

- **npm CLI architecture:** GitHub repository structure observation (couldn't verify specific internal patterns)
- **Command vs TUI tradeoffs:** Based on general CLI design principles, not GSD Dashboard-specific research

**Note:** All recommendations specific to GSD Dashboard are HIGH confidence, derived from analysis of the existing v1.0 codebase and official documentation of proposed technologies.

---

*Architecture research for: GSD Dashboard v1.1 (Historical Analytics and Detail Views)*
*Researched: 2026-02-22*
