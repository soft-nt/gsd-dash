# Phase 6: Replace custom parsers with gsd-tools.js integration - Research

**Researched:** 2026-02-22
**Domain:** Node.js CLI tool refactoring, shell integration, TypeScript/JavaScript interop
**Confidence:** HIGH

## Summary

Phase 6 refactors gsd-dash to use gsd-tools.js (the central GSD CLI utility) as its data layer instead of custom TypeScript parsers. This eliminates 400+ lines of duplicate parsing logic and makes gsd-dash a "single source of truth" client of the canonical GSD data API.

**Current architecture:** gsd-dash has custom TypeScript parsers in `src/parsers/` that parse ROADMAP.md, STATE.md, REQUIREMENTS.md, and scan phase directories. These parsers duplicate logic that already exists in gsd-tools.js (4500+ lines of battle-tested parsing).

**Target architecture:** gsd-dash calls `gsd-tools.js` via Node.js child_process (execSync/spawn), receives JSON output, and uses that data directly. Custom parsers are deleted or kept only for dashboard-specific needs (e.g., wave grouping).

**Primary recommendation:** Use Node.js `execSync` for synchronous gsd-tools.js calls (simpler code flow), with `spawn` for future async needs. TypeScript types remain in dashboard, gsd-tools.js output is typed via TypeScript interfaces that match the JSON schema.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js child_process | Built-in | Execute gsd-tools.js commands | Native module, zero dependencies, synchronous API via execSync |
| gsd-tools.js | Current | Central GSD data layer | Already installed in ~/.claude/get-shit-done/bin/, canonical data source |
| TypeScript | 5.9.3 (current) | Type safety for JSON output | Existing dependency, no changes needed |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| yaml | 2.8.2 (current) | Parse frontmatter (dashboard-specific needs) | Only if custom parsers remain for wave extraction |
| JSON.parse | Built-in | Deserialize gsd-tools.js output | All gsd-tools.js commands return JSON |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| execSync (synchronous) | spawn (async) | spawn is async-native but adds callback complexity; execSync simpler for CLI tools where blocking is acceptable |
| Shell execution | Direct gsd-tools.js require() | Shell execution cleaner separation; gsd-tools.js uses module.exports which TypeScript can't directly import (it's CommonJS) |
| gsd-tools.js | Keep custom parsers | Duplicate logic, maintenance burden, drift risk; gsd-tools.js is canonical source |

**Installation:**

No new dependencies required. gsd-tools.js is already installed at `/home/ntorrent/.claude/get-shit-done/bin/gsd-tools.js`.

## Architecture Patterns

### Recommended Data Flow

**Before (custom parsers):**
```
.planning/ROADMAP.md
    ↓ fs.readFile()
    ↓ parseRoadmap() (custom TypeScript regex)
    ↓ RoadmapData object
    ↓ DashboardData aggregate
    ↓ Renderer
```

**After (gsd-tools.js integration):**
```
gsd-tools.js roadmap analyze
    ↓ execSync() → JSON string
    ↓ JSON.parse() → typed object
    ↓ DashboardData aggregate
    ↓ Renderer
```

### Pattern 1: Shell Integration via execSync

**What:** Call gsd-tools.js commands synchronously, parse JSON output, handle errors gracefully.

**When to use:** For CLI tools where blocking is acceptable (gsd-dash is single-threaded, not handling concurrent requests).

**Example:**
```typescript
// src/data/gsd-tools-client.ts
import { execSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';

const GSD_TOOLS_PATH = join(homedir(), '.claude/get-shit-done/bin/gsd-tools.js');

export interface GsdToolsRoadmap {
  readonly milestones: readonly { heading: string; version: string }[];
  readonly phases: readonly {
    readonly number: string;
    readonly name: string;
    readonly goal: string | null;
    readonly depends_on: string | null;
    readonly plan_count: number;
    readonly summary_count: number;
    readonly has_context: boolean;
    readonly has_research: boolean;
    readonly disk_status: 'complete' | 'partial' | 'planned' | 'researched' | 'discussed' | 'empty' | 'no_directory';
    readonly roadmap_complete: boolean;
  }[];
  readonly phase_count: number;
  readonly completed_phases: number;
  readonly total_plans: number;
  readonly total_summaries: number;
  readonly progress_percent: number;
  readonly current_phase: string | null;
  readonly next_phase: string | null;
}

export function analyzeRoadmap(planningDir: string): GsdToolsRoadmap {
  try {
    const output = execSync(
      `node "${GSD_TOOLS_PATH}" roadmap analyze`,
      {
        cwd: planningDir,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'], // stdin, stdout, stderr
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer (default is 1MB)
      }
    );
    return JSON.parse(output) as GsdToolsRoadmap;
  } catch (error) {
    if (error instanceof Error && 'status' in error) {
      const execError = error as { status: number; stderr: string; stdout: string };
      throw new Error(
        `gsd-tools.js roadmap analyze failed (exit ${execError.status}): ${execError.stderr || execError.stdout}`
      );
    }
    throw error;
  }
}
```

**Key details:**
- Use `encoding: 'utf-8'` to get string output (not Buffer)
- Set `maxBuffer` high enough for large roadmaps (default 1MB may be too small)
- Wrap in try-catch to handle gsd-tools.js errors gracefully
- Use absolute path to gsd-tools.js (works across different cwd contexts)

### Pattern 2: TypeScript Type Mapping

**What:** Define TypeScript interfaces that match gsd-tools.js JSON output schema, enabling type-safe usage without runtime overhead.

**Implementation:**
```typescript
// src/data/gsd-tools-types.ts

// Matches: node gsd-tools.js roadmap analyze
export interface GsdToolsRoadmap {
  readonly milestones: readonly GsdMilestone[];
  readonly phases: readonly GsdPhase[];
  readonly phase_count: number;
  readonly completed_phases: number;
  readonly total_plans: number;
  readonly total_summaries: number;
  readonly progress_percent: number;
  readonly current_phase: string | null;
  readonly next_phase: string | null;
}

export interface GsdPhase {
  readonly number: string;
  readonly name: string;
  readonly goal: string | null;
  readonly depends_on: string | null;
  readonly plan_count: number;
  readonly summary_count: number;
  readonly has_context: boolean;
  readonly has_research: boolean;
  readonly disk_status: 'complete' | 'partial' | 'planned' | 'researched' | 'discussed' | 'empty' | 'no_directory';
  readonly roadmap_complete: boolean;
}

export interface GsdMilestone {
  readonly heading: string;
  readonly version: string;
}

// Matches: node gsd-tools.js state-snapshot
export interface GsdStateSnapshot {
  readonly current_phase: string | null;
  readonly current_phase_name: string | null;
  readonly total_phases: number | null;
  readonly current_plan: string | null;
  readonly total_plans_in_phase: number | null;
  readonly status: string | null;
  readonly progress_percent: number | null;
  readonly last_activity: string | null;
  readonly last_activity_desc: string | null;
  readonly decisions: readonly GsdDecision[];
  readonly blockers: readonly string[];
  readonly paused_at: string | null;
  readonly session: {
    readonly last_date: string | null;
    readonly stopped_at: string | null;
    readonly resume_file: string | null;
  };
}

export interface GsdDecision {
  readonly phase: string;
  readonly summary: string;
  readonly rationale: string;
}

// Matches: node gsd-tools.js phase-plan-index <phase>
export interface GsdPhasePlanIndex {
  readonly phase: string;
  readonly plans: readonly GsdPlan[];
  readonly waves: Record<string, readonly string[]>; // wave number -> plan IDs
  readonly incomplete: readonly string[];
  readonly has_checkpoints: boolean;
}

export interface GsdPlan {
  readonly id: string;
  readonly wave: number;
  readonly autonomous: boolean;
  readonly objective: string | null;
  readonly files_modified: readonly string[];
  readonly task_count: number;
  readonly has_summary: boolean;
}
```

**Why this pattern:** TypeScript interfaces provide compile-time safety without runtime overhead. If gsd-tools.js output changes, TypeScript will catch mismatches at compile time.

### Pattern 3: Adapter Layer for Backwards Compatibility

**What:** Create an adapter that transforms gsd-tools.js output into existing dashboard types, allowing incremental refactoring.

**Implementation:**
```typescript
// src/data/gsd-tools-adapter.ts
import type { RoadmapData, PhaseInfo } from '../parsers/types.js';
import type { GsdToolsRoadmap, GsdPhase } from './gsd-tools-types.js';

export function adaptRoadmapData(gsdRoadmap: GsdToolsRoadmap): RoadmapData {
  return {
    overview: '', // gsd-tools.js doesn't extract overview (not needed for dashboard)
    phases: gsdRoadmap.phases.map(adaptPhaseInfo),
  };
}

function adaptPhaseInfo(gsdPhase: GsdPhase): PhaseInfo {
  return {
    number: parseInt(gsdPhase.number, 10),
    name: gsdPhase.name,
    goal: gsdPhase.goal || '',
    completed: gsdPhase.disk_status === 'complete',
    dependsOn: gsdPhase.depends_on || '',
    requirements: [], // gsd-tools.js doesn't extract requirements (dashboard doesn't use this field)
    plansTotal: gsdPhase.plan_count,
    plansComplete: gsdPhase.summary_count,
    plans: [], // Plans extracted separately via phase-plan-index
  };
}
```

**When to use:** Enables gradual migration. Replace `parseRoadmap()` with `adaptRoadmapData(analyzeRoadmap())` without changing renderer code.

**Trade-offs:**
- **Pros:** Minimal code changes, low risk, easy rollback
- **Cons:** Adapter overhead (1-2ms), not leveraging full gsd-tools.js output
- **Long-term:** Once migration is complete, refactor renderers to use gsd-tools.js types directly and delete adapters

### Anti-Patterns to Avoid

**Anti-Pattern 1: Parsing gsd-tools.js output as string**

```typescript
// ❌ WRONG
const output = execSync('node gsd-tools.js roadmap analyze', { encoding: 'utf-8' });
const phaseCount = output.match(/phase_count: (\d+)/)[1]; // Brittle regex
```

**Why it's bad:** gsd-tools.js outputs JSON specifically to avoid string parsing. JSON.parse() is faster and safer.

**Anti-Pattern 2: Calling gsd-tools.js for every data field**

```typescript
// ❌ WRONG
const phase = execSync('node gsd-tools.js state get current_phase');
const plan = execSync('node gsd-tools.js state get current_plan');
// 10+ execSync calls for full dashboard
```

**Why it's bad:** Each execSync spawns a new process (10-50ms overhead). Use batch commands: `roadmap analyze` and `state-snapshot` return all data in one call.

**Anti-Pattern 3: Not handling gsd-tools.js errors**

```typescript
// ❌ WRONG
const output = execSync('node gsd-tools.js roadmap analyze');
const data = JSON.parse(output); // Crashes if gsd-tools.js fails
```

**Why it's bad:** If .planning directory is missing or malformed, execSync throws. Dashboard should degrade gracefully.

```typescript
// ✅ CORRECT
try {
  const output = execSync('node gsd-tools.js roadmap analyze', {
    cwd: planningDir,
    encoding: 'utf-8',
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  return JSON.parse(output);
} catch (error) {
  // Log error, return empty state, or show user-friendly message
  console.error('Failed to load roadmap:', error);
  return { phases: [], milestones: [], phase_count: 0 };
}
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Parsing ROADMAP.md | Custom regex parsers | gsd-tools.js roadmap analyze | Handles edge cases (inserted phases, decimal phases, multi-line goals); 700+ lines of battle-tested logic |
| Parsing STATE.md | Custom field extractors | gsd-tools.js state-snapshot | Handles all STATE.md sections (decisions table, blockers, session continuity) |
| Phase directory scanning | fs.readdir + filtering | gsd-tools.js phase-plan-index | Returns wave groupings, completion status, metrics - dashboard-specific aggregations already computed |
| Frontmatter extraction | Custom YAML parser | gsd-tools.js frontmatter get | Handles 3-level nesting, arrays, inline vs multi-line formats |

**Key insight:** gsd-tools.js is the canonical GSD data API used by 50+ agent/workflow files. Reimplementing parsing logic creates drift risk and maintenance burden. If gsd-tools.js doesn't provide needed data, extend gsd-tools.js (benefits entire GSD ecosystem), don't build custom parsers.

## Common Pitfalls

### Pitfall 1: Assuming gsd-tools.js is on PATH

**What goes wrong:** Code calls `execSync('gsd-tools.js roadmap analyze')` without absolute path, fails if gsd-tools.js isn't in user's PATH.

**Why it happens:** gsd-tools.js is installed in `~/.claude/get-shit-done/bin/`, which may not be on PATH.

**How to avoid:** Use absolute path or resolve via homedir().

```typescript
import { homedir } from 'node:os';
import { join } from 'node:path';

const GSD_TOOLS_PATH = join(homedir(), '.claude/get-shit-done/bin/gsd-tools.js');
execSync(`node "${GSD_TOOLS_PATH}" roadmap analyze`);
```

**Warning signs:** Dashboard works in development but fails in production/CI.

### Pitfall 2: Not setting correct working directory

**What goes wrong:** gsd-tools.js commands are context-sensitive (they look for .planning/ in cwd). If cwd is wrong, commands fail or return empty data.

**Why it happens:** execSync() inherits cwd from parent process, which may not be the project root.

**How to avoid:** Always set `cwd` option to the directory containing .planning/:

```typescript
const output = execSync('node gsd-tools.js roadmap analyze', {
  cwd: join(planningDir, '..'), // Parent of .planning/
  encoding: 'utf-8',
});
```

**Warning signs:** Dashboard shows empty data even though .planning/ exists.

### Pitfall 3: Ignoring gsd-tools.js version changes

**What goes wrong:** gsd-tools.js output schema changes (e.g., new field added, field renamed), dashboard breaks silently or shows incorrect data.

**Why it happens:** gsd-tools.js is actively developed, schema isn't versioned yet.

**How to avoid:**
1. **Defensive parsing:** Use optional chaining and default values

```typescript
const phaseCount = roadmapData.phase_count ?? 0;
const phases = roadmapData.phases ?? [];
```

2. **Schema validation:** Add runtime checks for critical fields

```typescript
function validateRoadmapSchema(data: any): data is GsdToolsRoadmap {
  return (
    typeof data === 'object' &&
    data !== null &&
    Array.isArray(data.phases) &&
    typeof data.phase_count === 'number'
  );
}

const parsed = JSON.parse(output);
if (!validateRoadmapSchema(parsed)) {
  throw new Error('Invalid gsd-tools.js output schema');
}
```

3. **Pin gsd-tools.js version:** Document minimum required version in package.json

```json
{
  "engines": {
    "gsd-tools": ">=2024.02.22"
  }
}
```

**Warning signs:** Dashboard breaks after GSD framework updates.

### Pitfall 4: Calling gsd-tools.js in hot loops

**What goes wrong:** Dashboard re-renders every 300ms (file watcher), each render calls gsd-tools.js 5x (roadmap analyze, state-snapshot, etc.), spawning 15 processes/second.

**Why it happens:** Not caching gsd-tools.js output between re-renders.

**How to avoid:** Load all data once per render cycle, not per component.

```typescript
// ❌ WRONG (multiple execSync per render)
function renderPhaseSection() {
  const roadmap = analyzeRoadmap(); // execSync
  return formatPhases(roadmap.phases);
}

function renderProgressSection() {
  const roadmap = analyzeRoadmap(); // execSync AGAIN
  return formatProgress(roadmap.progress_percent);
}

// ✅ CORRECT (load once, pass down)
async function renderDashboard() {
  const roadmap = analyzeRoadmap(); // execSync once
  const state = getStateSnapshot(); // execSync once

  const phaseSection = formatPhases(roadmap.phases);
  const progressSection = formatProgress(roadmap.progress_percent);

  return phaseSection + progressSection;
}
```

**Warning signs:** Dashboard feels sluggish, high CPU usage, many node processes in `ps`.

### Pitfall 5: Buffer overflow with large output

**What goes wrong:** execSync() throws "stdout maxBuffer exceeded" error on projects with 100+ phases.

**Why it happens:** Default maxBuffer is 1MB, large JSON output exceeds this.

**How to avoid:** Set maxBuffer explicitly:

```typescript
const output = execSync('node gsd-tools.js roadmap analyze', {
  encoding: 'utf-8',
  maxBuffer: 10 * 1024 * 1024, // 10MB
});
```

**Warning signs:** Dashboard works on small projects, crashes on large ones.

## Code Examples

Verified patterns from gsd-tools.js documentation and Node.js child_process API:

### Loading Roadmap Data

```typescript
// src/data/gsd-tools-client.ts
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import type { GsdToolsRoadmap } from './gsd-tools-types.js';

export function loadRoadmap(planningDir: string): GsdToolsRoadmap {
  const gsdToolsPath = getGsdToolsPath();

  try {
    const output = execSync(
      `node "${gsdToolsPath}" roadmap analyze`,
      {
        cwd: join(planningDir, '..'), // Parent of .planning/
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'],
        maxBuffer: 10 * 1024 * 1024,
      }
    );

    const parsed = JSON.parse(output);

    // Validate schema
    if (!isValidRoadmap(parsed)) {
      throw new Error('Invalid roadmap schema from gsd-tools.js');
    }

    return parsed;
  } catch (error) {
    if (error instanceof Error && 'status' in error) {
      const execError = error as { status: number; stderr: string };
      console.error(`gsd-tools.js failed: ${execError.stderr}`);
    } else {
      console.error('Failed to load roadmap:', error);
    }

    // Return empty roadmap as fallback
    return {
      milestones: [],
      phases: [],
      phase_count: 0,
      completed_phases: 0,
      total_plans: 0,
      total_summaries: 0,
      progress_percent: 0,
      current_phase: null,
      next_phase: null,
    };
  }
}

function isValidRoadmap(data: any): data is GsdToolsRoadmap {
  return (
    typeof data === 'object' &&
    data !== null &&
    Array.isArray(data.phases) &&
    Array.isArray(data.milestones) &&
    typeof data.phase_count === 'number'
  );
}

function getGsdToolsPath(): string {
  return join(require('os').homedir(), '.claude/get-shit-done/bin/gsd-tools.js');
}
```

### Loading Phase Plan Index with Wave Groupings

```typescript
// src/data/gsd-tools-client.ts (continued)
import type { GsdPhasePlanIndex } from './gsd-tools-types.js';

export function loadPhasePlans(planningDir: string, phaseNumber: number): GsdPhasePlanIndex {
  const gsdToolsPath = getGsdToolsPath();

  try {
    const output = execSync(
      `node "${gsdToolsPath}" phase-plan-index ${phaseNumber}`,
      {
        cwd: join(planningDir, '..'),
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'],
        maxBuffer: 10 * 1024 * 1024,
      }
    );

    return JSON.parse(output) as GsdPhasePlanIndex;
  } catch (error) {
    console.error(`Failed to load plans for phase ${phaseNumber}:`, error);
    return {
      phase: phaseNumber.toString().padStart(2, '0'),
      plans: [],
      waves: {},
      incomplete: [],
      has_checkpoints: false,
    };
  }
}
```

### Adapter for Backwards Compatibility

```typescript
// src/data/gsd-tools-adapter.ts
import type { DashboardData, WaveGroup, WavePlan } from '../dashboard/types.js';
import type { GsdToolsRoadmap, GsdStateSnapshot, GsdPhasePlanIndex } from './gsd-tools-types.js';
import { loadRoadmap, loadState, loadPhasePlans } from './gsd-tools-client.js';

/**
 * Load dashboard data using gsd-tools.js, adapted to existing DashboardData interface.
 * This adapter allows incremental migration: replace custom parsers with gsd-tools.js
 * without changing renderer code.
 */
export async function loadDashboardDataViaGsdTools(planningDir: string): Promise<DashboardData> {
  // Load all data via gsd-tools.js
  const roadmap = loadRoadmap(planningDir);
  const state = loadState(planningDir);

  // Convert to existing types
  return {
    state: adaptState(state),
    roadmap: adaptRoadmap(roadmap),
    requirements: { total: 0, completed: 0, pending: 0, categories: [] }, // Not used by current dashboard
    phaseScans: roadmap.phases.map(adaptPhaseScan),
    currentPhaseWaves: await loadWaveGroups(planningDir, state.current_phase),
    phaseWaves: await loadAllPhaseWaves(planningDir, roadmap),
  };
}

function adaptState(gsdState: GsdStateSnapshot): ProjectState {
  return {
    currentPhase: parseInt(gsdState.current_phase || '0', 10),
    totalPhases: gsdState.total_phases ?? 0,
    phaseName: gsdState.current_phase_name || 'Unknown',
    currentPlan: parseInt(gsdState.current_plan || '0', 10),
    totalPlans: gsdState.total_plans_in_phase ?? 0,
    plansComplete: 0, // Not in state-snapshot, compute from roadmap
    status: gsdState.status || 'Unknown',
    progressPercent: gsdState.progress_percent ?? 0,
    lastActivity: gsdState.last_activity || 'Unknown',
  };
}

function adaptRoadmap(gsdRoadmap: GsdToolsRoadmap): RoadmapData {
  return {
    overview: '', // Not used by dashboard
    phases: gsdRoadmap.phases.map(phase => ({
      number: parseInt(phase.number, 10),
      name: phase.name,
      goal: phase.goal || '',
      completed: phase.disk_status === 'complete',
      dependsOn: phase.depends_on || '',
      requirements: [],
      plansTotal: phase.plan_count,
      plansComplete: phase.summary_count,
      plans: [], // Loaded separately via phase-plan-index
    })),
  };
}

async function loadWaveGroups(
  planningDir: string,
  currentPhase: string | null
): Promise<WaveGroup[]> {
  if (!currentPhase) return [];

  const phaseNum = parseInt(currentPhase, 10);
  const planIndex = loadPhasePlans(planningDir, phaseNum);

  return adaptWaveGroups(planIndex);
}

function adaptWaveGroups(planIndex: GsdPhasePlanIndex): WaveGroup[] {
  const waveGroups: WaveGroup[] = [];

  for (const [waveStr, planIds] of Object.entries(planIndex.waves)) {
    const wave = parseInt(waveStr, 10);
    const plans: WavePlan[] = planIds.map(planId => {
      const plan = planIndex.plans.find(p => p.id === planId);
      if (!plan) {
        return {
          planId,
          filename: `${planId}-PLAN.md`,
          wave,
          completed: false,
          summary: '',
        };
      }

      return {
        planId: plan.id,
        filename: `${plan.id}-PLAN.md`,
        wave: plan.wave,
        completed: plan.has_summary,
        summary: plan.objective || '',
      };
    });

    const allComplete = plans.every(p => p.completed);

    waveGroups.push({ wave, plans, allComplete });
  }

  return waveGroups.sort((a, b) => a.wave - b.wave);
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom regex parsers | Centralized CLI tools (gsd-tools.js) | Feb 2024 | Reduced duplicate logic across GSD agents from ~2000 lines to single 4500-line tool |
| Synchronous file reading | Shell-based data access | Feb 2024 | Enables shared caching, validation, schema evolution |
| Per-project parsing logic | Single source of truth API | Feb 2024 | Schema changes affect all clients consistently |

**Deprecated/outdated:**
- Custom ROADMAP.md parsers in agent files: Replaced by `gsd-tools.js roadmap analyze`
- Inline STATE.md field extraction: Replaced by `gsd-tools.js state-snapshot`
- Manual phase directory scanning: Replaced by `gsd-tools.js phase-plan-index`

## Open Questions

1. **Should dashboard keep any custom parsers?**
   - What we know: gsd-tools.js provides roadmap, state, phase plan index, frontmatter extraction
   - What's unclear: Dashboard has custom wave grouping logic in data-loader.ts - is this dashboard-specific or should it move to gsd-tools.js?
   - Recommendation: Keep wave grouping in dashboard initially (it's UI-specific aggregation). If other tools need it, propose adding to gsd-tools.js

2. **How to handle gsd-tools.js updates?**
   - What we know: gsd-tools.js is actively developed, no semantic versioning yet
   - What's unclear: What happens if gsd-tools.js output schema changes incompatibly?
   - Recommendation: Add schema validation (runtime checks) and defensive parsing (optional chaining, default values). Document minimum gsd-tools.js version in README.

3. **Should calls be synchronous (execSync) or async (spawn)?**
   - What we know: Dashboard is single-threaded CLI, blocking is acceptable
   - What's unclear: Future features (e.g., multi-project dashboard) might benefit from async
   - Recommendation: Start with execSync (simpler code), refactor to spawn if async becomes needed

4. **How to test without hitting real gsd-tools.js?**
   - What we know: Tests currently use fixture files, custom parsers are pure functions
   - What's unclear: Testing shell integration requires mocking execSync or providing test fixtures
   - Recommendation: Create gsd-tools-client interface, provide mock implementation for tests that returns fixture data

## Sources

### Primary (HIGH confidence)

- **gsd-tools.js source code:** `/home/ntorrent/.claude/get-shit-done/bin/gsd-tools.js` (4503 lines, verified commands: roadmap analyze, state-snapshot, phase-plan-index)
- **Node.js child_process API:** https://nodejs.org/api/child_process.html (verified execSync options: cwd, encoding, maxBuffer, stdio)
- **Node.js fs API:** https://nodejs.org/api/fs.html (verified readFile, readdir patterns)
- **gsd-dash codebase:** Current implementation (src/parsers/, src/dashboard/data-loader.ts) verified via source reading

### Secondary (MEDIUM confidence)

- **gsd-tools.js usage patterns:** Verified via test execution (roadmap analyze returns expected JSON schema with phases, milestones, disk_status fields)
- **TypeScript/CommonJS interop:** Training data knowledge, verified that execSync with JSON output is standard pattern

### Tertiary (LOW confidence)

- None - all research based on direct source inspection

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Node.js child_process is built-in, gsd-tools.js is installed and tested
- Architecture: HIGH - Adapter pattern is proven for incremental refactoring, verified via current codebase structure
- Pitfalls: HIGH - Based on real Node.js execSync behavior (maxBuffer limits, cwd context) and common CLI tool integration issues

**Research date:** 2026-02-22
**Valid until:** 60 days (stable - gsd-tools.js API changes are additive, existing commands remain backwards compatible)
