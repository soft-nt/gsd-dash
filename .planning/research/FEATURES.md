# Feature Research: Historical Analytics & Detail Views

**Domain:** Terminal-based project tracking dashboard (analytics enhancement)
**Researched:** 2026-02-22
**Confidence:** HIGH

## Executive Summary

Historical analytics and detail views in CLI tools follow established patterns from git tooling (git log --stat, git-extras), system monitoring (atop, docker stats), and terminal UIs (lazygit, k9s). Users expect **retrospective metrics** (velocity, duration patterns), **drill-down navigation** (summary → detail), and **comparative trends** (current vs historical). The pattern is clear: table-stakes features provide basic historical data access, while differentiators add visual trends and smart insights.

This research focuses on v1.1 features ONLY—historical analytics and enhanced detail views for an existing terminal dashboard. v1.0 already provides real-time state display.

## Feature Categories

Features organized by: Analytics (time-based metrics), Detail Views (drill-down navigation), Visualization (rendering patterns).

---

## Table Stakes: Analytics

Features users assume exist in any analytics-enhanced dashboard. Missing these = incomplete feature.

| Feature | Why Expected | Complexity | Dependencies | Notes |
|---------|--------------|------------|--------------|-------|
| **Completion rate over time** | Git log, CI/CD dashboards all show % complete trends | LOW | v1.0 plan completion tracking | Calculate from roadmap history: completed/total plans per phase |
| **Phase duration tracking** | GitLab pipelines, atop show stage/process durations | LOW | STATE.md lastActivity timestamps | Track time from phase start → completion (requires STATE.md history or git log parsing) |
| **Plan execution velocity** | Agile tools (Jira velocity) always include "plans per day" | LOW | v1.0 plan completion data | Count completed plans / time period (day, week) |
| **Historical timeline view** | All project trackers show "what happened when" | MEDIUM | STATE.md or git log for timestamps | Chronological list: phase started/completed, plans finished |
| **Current vs historical comparison** | docker stats, atop show "current vs baseline" | LOW | Current metrics (v1.0) + historical aggregates | Show "Current: 3 plans/day" vs "Average: 2 plans/day" |

**Rationale:** These are the minimal analytics users expect when a dashboard adds "historical analytics" as a feature. Without completion rates and velocity, it's not really analytics—it's just historical logs. Pattern validated by: git log --stat (completion tracking), GitLab CI/CD analytics (duration/velocity), atop (historical baselines).

---

## Table Stakes: Detail Views

Features users assume exist when detail views are mentioned. Missing these = confusing UX.

| Feature | Why Expected | Complexity | Dependencies | Notes |
|---------|--------------|------------|--------------|-------|
| **Plan drill-down** | lazygit, k9s always allow "enter to view details" | LOW | v1.0 plan file parsing | Show plan summary content when user selects a plan |
| **Dependency visualization** | ROADMAP.md already has "depends_on"—users expect to see it | LOW | v1.0 roadmap parsing, plan frontmatter | Display plan → plan dependencies (from frontmatter) |
| **Wave status summary** | v1.0 already groups by wave; users expect status indicators | LOW | v1.0 wave grouping | Show wave completion: "Wave 1: ✓ Complete (3/3 plans)" |
| **Summary content display** | jira-cli shows issue summary; users expect plan summary | MEDIUM | Read SUMMARY.md files, extract summary section | Parse plan SUMMARY.md, display summary content (not full file) |
| **Filtering/sorting plans** | Every CLI tool (jq, todo.txt) offers filtering | LOW | v1.0 plan list rendering | Filter plans by: completed/incomplete, wave, phase |

**Rationale:** Detail views without drill-down are just "more data on screen"—not actionable. Pattern validated by: lazygit (enter = detail), k9s (resource graph traversal), jira-cli (issue view command), lazydocker (panel navigation).

---

## Differentiators: Analytics

Features that make this dashboard stand out. Not required, but valuable.

| Feature | Value Proposition | Complexity | Dependencies | Notes |
|---------|-------------------|------------|--------------|-------|
| **Velocity trend sparklines** | ticker, graphite use visual trends; instant pattern recognition | MEDIUM | Historical velocity data + ASCII rendering | Show "█▆▄▃▂" trend inline (last 7 days velocity) |
| **Phase duration patterns** | Identify bottlenecks: "Phase 2 always takes 3x longer" | MEDIUM | Phase duration data + aggregation | Calculate avg/min/max/current per phase type |
| **Requirement completion rate** | Unique to GSD; shows feature velocity, not just plan velocity | LOW | v1.0 requirements parsing + historical data | Track requirements completed per day/week |
| **Milestone timeline graph** | GitLab CI mini-graph provides quick visual assessment | HIGH | Roadmap milestone data + graph rendering | ASCII timeline: ├──●──●──○──○ (milestones on timeline) |
| **"Hot phases" identification** | Smart insight: "Phase 3 has 80% failure/redo rate" | MEDIUM | Historical plan data + analysis | Detect phases with high rework (multiple plan attempts) |

**Rationale:** These separate a basic dashboard from an insightful one. Sparklines are powerful (validated by ticker's prominence). Pattern detection ("hot phases") is rare in CLI tools—high value differentiator. Milestone timeline provides at-a-glance project health.

---

## Differentiators: Detail Views

Features that enhance drill-down beyond basic expectations.

| Feature | Value Proposition | Complexity | Dependencies | Notes |
|---------|-------------------|------------|--------------|-------|
| **Dependency graph traversal** | k9s "resource graph traversal" pattern—explore relationships | MEDIUM | Plan dependencies + navigation UI | Navigate: plan → required plans → their requirements |
| **Wave goal display** | v1.0 shows wave numbers; showing goals adds context | LOW | Parse plan frontmatter for wave objectives | Display wave-level objective from plan metadata |
| **Plan execution history** | git log for plans—see what changed, when, why | MEDIUM | Git log parsing for plan-related commits | Show commits that modified plan files (git log -- path) |
| **Inline plan summary preview** | lazygit shows commit preview; avoid full file reads | LOW | SUMMARY.md parsing with truncation | Show first 3 lines of summary in list view (hover/preview) |
| **Contextual next action suggestions** | Smart insight: "All Wave 1 plans done → suggest Wave 2 start" | LOW | v1.0 wave completion data + logic | Display actionable recommendations based on state |

**Rationale:** These enhance usability beyond "show more data." Dependency graph traversal is k9s-level sophistication (HIGH value). Contextual suggestions turn a dashboard into an assistant. Pattern validated by: k9s (traversal), lazygit (inline preview), GitLab (contextual actions).

---

## Anti-Features

Features that seem valuable but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| **Real-time velocity updates (streaming)** | "I want to see velocity change as I work" | Velocity is meaningful over hours/days, not seconds. Adds complexity for minimal value. | Show velocity with last-calculated timestamp: "3 plans/day (as of 10:30am)" |
| **Arbitrary time window selection** | "Let me pick any date range for analytics" | Complex UI in terminal; users rarely need it. Most want "recent" or "this milestone." | Provide fixed presets: "Last 7 days", "This milestone", "All time" |
| **3D/animated charts** | "Visual appeal" | Terminal constraints make this difficult; violates "keep it simple" constraint (PROJECT.md). Accessibility nightmare. | Use ASCII sparklines and progress bars (proven patterns) |
| **Editable plans from dashboard** | "I want to update plans here" | Dashboard is read-only (PROJECT.md constraint). Editing breaks file-first workflow. | Show plan file path; users edit in their editor |
| **Multi-project dashboard** | "Track all my projects at once" | PROJECT.md explicitly scopes to single project. Adds major complexity. | Keep single-project focus; users run multiple instances |
| **Per-task granularity** | "Show every task from every plan" | Information overload; v1.0 explicitly focuses on phase/wave/plan level (PROJECT.md: "avoid task-level noise"). | Keep plan-level; users drill into plans for task details |

**Rationale:** These violate constraints (read-only, terminal-only, simple) or add complexity without proportional value. Pattern validated by: PROJECT.md Key Decisions (terminal-only, read-only, phase/wave focus), CLI tool simplicity (git log doesn't try to be a GUI).

---

## Feature Dependencies

```
Historical Analytics (Category)
    └──requires──> v1.0 Plan Completion Tracking
                       └──requires──> ROADMAP.md parsing

    └──requires──> Timestamp Data
                       ├──option 1──> Parse STATE.md history (if available)
                       └──option 2──> Git log parsing (fallback)

Velocity Trend Sparklines
    └──requires──> Historical velocity data (time-series)
    └──enhances──> Plan execution velocity (makes it visual)

Plan Drill-Down (Category)
    └──requires──> v1.0 Plan file parsing
    └──enhances──> Current plan display (v1.0)

Dependency Graph Traversal
    └──requires──> Plan dependencies (already in frontmatter)
    └──requires──> Dependency visualization (table stakes)
    └──conflicts──> Keep it simple (PROJECT.md) — needs careful UX

Milestone Timeline Graph
    └──requires──> Historical timeline view (table stakes)
    └──requires──> ASCII graph rendering

Wave Goal Display
    └──requires──> v1.0 Wave grouping (already exists)
    └──requires──> Plan frontmatter parsing (already exists)

Phase Duration Patterns
    └──requires──> Phase duration tracking (table stakes)
    └──requires──> Multi-phase historical data
```

### Dependency Notes

- **Historical analytics all require timestamp data:** Either from STATE.md history or git log parsing. This is a foundational dependency for v1.1.
- **Drill-down features build on v1.0 parsing:** Low risk since parsers already exist and handle plan files.
- **Sparklines enhance existing metrics:** They don't add new data, just new rendering. Can be added incrementally.
- **Dependency graph traversal conflicts with simplicity:** High value but needs careful UX design to avoid complexity creep. Consider MVP version (static display) before interactive traversal.
- **Wave goal display is lowest-hanging fruit:** Wave grouping already exists (v1.0); just need to parse one more frontmatter field.

---

## MVP Definition for v1.1

### Launch With (v1.1)

Table-stakes features only—prove the analytics/detail view value without over-engineering.

- [x] **Completion rate over time** — Essential: show "requirements done", "plans done" per phase
- [x] **Phase duration tracking** — Essential: show how long each phase took
- [x] **Plan execution velocity** — Essential: "plans per day" is the core velocity metric
- [x] **Plan drill-down** — Essential: users must be able to see plan summary content
- [x] **Wave status summary** — Essential: wave completion indicators (already grouping waves)
- [x] **Dependency visualization** — Essential: show plan dependencies (already in frontmatter)
- [x] **Filtering plans** — Essential: completed/incomplete, by phase (usability baseline)

**Rationale:** These seven features deliver on "historical analytics" and "enhanced detail views" promise. All are LOW-MEDIUM complexity with clear dependencies on v1.0 features. This set validates the v1.1 value proposition without risk.

### Add After Validation (v1.1.x)

Add after core analytics prove useful—incremental enhancements.

- [ ] **Historical timeline view** — Once we validate velocity is useful, add chronological view (trigger: positive user feedback)
- [ ] **Current vs historical comparison** — After 1+ week of data exists, show baselines (trigger: sufficient historical data)
- [ ] **Summary content display** — After drill-down proves valuable, enhance with full summary parsing (trigger: users request more detail)
- [ ] **Velocity trend sparklines** — After velocity tracking validates, add visual trends (trigger: velocity metric is frequently viewed)
- [ ] **Wave goal display** — After wave status is used, add goal context (trigger: wave grouping is actively used)

**Rationale:** These are table-stakes or differentiators that require either (a) sufficient data to be meaningful (timeline, comparisons) or (b) validation that users engage with the simpler versions first (sparklines, wave goals).

### Future Consideration (v2+)

Defer until v1.1 analytics are proven and widely used.

- [ ] **Phase duration patterns** — Requires multi-project data or long project history to identify patterns (why defer: need statistical sample)
- [ ] **Requirement completion rate** — Requires requirements to be granular enough to track separately from plans (why defer: validate plan velocity first)
- [ ] **Milestone timeline graph** — Complex ASCII rendering, needs multiple completed milestones to be meaningful (why defer: v1.1 likely doesn't have enough milestone history)
- [ ] **"Hot phases" identification** — Requires pattern detection across multiple projects/runs (why defer: need broader dataset)
- [ ] **Dependency graph traversal** — Interactive navigation adds UI complexity (why defer: validate static dependency display first)
- [ ] **Plan execution history** — Git log parsing adds external dependency (why defer: may not be needed if other detail views suffice)
- [ ] **Inline plan summary preview** — Nice UX enhancement, but requires hover/selection UI (why defer: validate drill-down pattern first)
- [ ] **Contextual next action suggestions** — Smart insights require stable analytics foundation (why defer: build analytics first, add intelligence later)

**Rationale:** These are either (a) complex differentiators that need proven demand, (b) require statistical data we don't have yet, or (c) interactive features that conflict with "keep it simple." v2+ is the right time after v1.1 validates the analytics value.

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority | Category |
|---------|------------|---------------------|----------|----------|
| Completion rate over time | HIGH | LOW | P1 | Analytics |
| Phase duration tracking | HIGH | LOW | P1 | Analytics |
| Plan execution velocity | HIGH | LOW | P1 | Analytics |
| Plan drill-down | HIGH | LOW | P1 | Detail Views |
| Wave status summary | HIGH | LOW | P1 | Detail Views |
| Dependency visualization | HIGH | LOW | P1 | Detail Views |
| Filtering plans | MEDIUM | LOW | P1 | Detail Views |
| Historical timeline view | MEDIUM | MEDIUM | P2 | Analytics |
| Current vs historical comparison | MEDIUM | LOW | P2 | Analytics |
| Summary content display | MEDIUM | MEDIUM | P2 | Detail Views |
| Velocity trend sparklines | HIGH | MEDIUM | P2 | Visualization |
| Wave goal display | MEDIUM | LOW | P2 | Detail Views |
| Phase duration patterns | MEDIUM | MEDIUM | P3 | Analytics |
| Requirement completion rate | LOW | LOW | P3 | Analytics |
| Milestone timeline graph | MEDIUM | HIGH | P3 | Visualization |
| Hot phases identification | MEDIUM | MEDIUM | P3 | Analytics |
| Dependency graph traversal | HIGH | MEDIUM | P3 | Detail Views |
| Plan execution history | LOW | MEDIUM | P3 | Detail Views |
| Inline plan summary preview | LOW | LOW | P3 | Detail Views |
| Contextual next action suggestions | HIGH | LOW | P3 | Detail Views |

**Priority key:**
- **P1 (v1.1 Launch):** Must have for v1.1—table stakes features, HIGH value, LOW cost
- **P2 (v1.1.x):** Should have after validation—add when core features prove useful
- **P3 (v2+):** Nice to have for future—defer until established demand or better data

**Value/Cost Analysis:**
- **HIGH value + LOW cost = P1:** Completion rate, velocity, phase duration, drill-down, dependencies, wave status
- **HIGH value + MEDIUM cost = P2:** Sparklines (visual trend is powerful but requires rendering work)
- **MEDIUM value + LOW cost = P2:** Historical comparison, wave goals (easy wins after core is stable)
- **HIGH value + MEDIUM/HIGH cost = P3:** Dependency traversal, contextual suggestions (wait for demand signal)

---

## Competitor Feature Analysis

| Feature | Git Tooling | System Monitors | Terminal UIs | Our Approach (v1.1) |
|---------|-------------|----------------|--------------|---------------------|
| **Completion tracking** | git log --oneline (commit count) | N/A | N/A | Plans + requirements completed per phase (more granular) |
| **Duration metrics** | git log --since/--until (time windows) | atop (process lifetime) | GitLab pipelines (stage duration) | Phase duration from STATE.md timestamps or git log |
| **Velocity trends** | git-extras effort analysis | N/A | N/A | Plans per day (agile velocity analog) |
| **Detail drill-down** | git show (commit details) | htop (process details) | lazygit panels, k9s resource view | Plan summary + dependencies (GSD-specific) |
| **Dependency views** | git log --graph (commit graph) | N/A | k9s resource graph traversal | Plan → required plans (from frontmatter) |
| **Filtering/sorting** | git log --author, --since | htop F6 (sort), F4 (filter) | jira-cli flags, todo.txt @context | By completion status, phase, wave |
| **Visual trends** | N/A (git log is text-only) | atop deviation display | ticker sparklines | ASCII sparklines for velocity (v1.1.x) |
| **Historical timeline** | git log --graph --all | atop -r (replay mode) | N/A | Chronological event list (v1.1.x) |

**Competitive positioning:**
- **Git tooling:** Inspiration for duration tracking (--since/--until), filtering patterns, commit-based history
- **System monitors:** Inspiration for real-time vs historical split (atop logs + replay), duration tracking
- **Terminal UIs:** Inspiration for drill-down UX (lazygit enter-to-view), multi-panel layouts, resource graphs
- **Our advantage:** GSD-specific context (phases, waves, plans, requirements) + all-in-one dashboard (no multi-command workflow)

**What we're NOT competing with:**
- Web-based dashboards (Jira, GitLab UI): We're terminal-only by design
- 3D visualizations (gsdview): We're intentionally simpler
- Real-time streaming analytics: We're file-based, not event-streaming

---

## Data Requirements for v1.1 Features

| Feature | Data Source | Data Type | Availability |
|---------|-------------|-----------|--------------|
| Completion rate | ROADMAP.md (plan completion) | Current | v1.0 ✓ |
| Phase duration | STATE.md timestamps OR git log | Historical | Needs new parsing |
| Plan velocity | ROADMAP.md + timestamps | Historical | Needs timestamp data |
| Plan drill-down | PLAN.md files | Current | v1.0 ✓ |
| Wave status | v1.0 wave grouping | Current | v1.0 ✓ |
| Dependencies | Plan frontmatter (depends_on) | Current | v1.0 ✓ (already parsed) |
| Filtering | v1.0 plan lists | Current | v1.0 ✓ |
| Timeline view | STATE.md history OR git log | Historical | Needs new parsing |
| Historical comparison | Aggregated historical metrics | Historical | Needs aggregation |
| Summary content | SUMMARY.md files | Current | v1.0 ✓ (files exist, not parsed) |
| Wave goals | Plan frontmatter (wave_goal field?) | Current | May not exist yet |
| Sparklines | Time-series velocity data | Historical | Needs aggregation + rendering |

**Key insight:** Most P1 features use v1.0 data (already parsed). The blocker is **timestamp data** for historical analytics. Two options:

1. **Parse STATE.md history:** If STATE.md changes are committed, use git log to reconstruct timeline
2. **Git log parsing:** Parse commit history for plan file changes (more reliable, works retroactively)

**Recommendation:** Use git log parsing for timestamps. It's more reliable (doesn't depend on STATE.md maintenance), works for existing projects retroactively, and follows proven patterns from git-extras.

---

## Technical Patterns from Research

### Pattern 1: Time-Window Filtering (git log)
**What:** Allow users to filter analytics by time period.
**When:** Velocity, duration, and completion metrics need time boundaries.
**Example:**
```bash
# Git log pattern
git log --since="2 weeks ago" --until="now"

# Our equivalent (v1.1)
gsd-dash --analytics-period="last-7-days"
gsd-dash --analytics-period="this-milestone"
```

### Pattern 2: Summary + Detail Split (docker stats, jira-cli)
**What:** Default view shows summaries; flags or commands show details.
**When:** Prevent information overload while maintaining detail access.
**Example:**
```bash
# Docker stats: summary by default
docker stats

# Jira CLI: list (summary) vs view (detail)
jira issue list
jira issue view KEY-123

# Our approach (v1.1)
gsd-dash                    # summary (current behavior)
gsd-dash --show-analytics   # add analytics section
gsd-dash --plan 03-01       # drill into plan details
```

### Pattern 3: Progressive Disclosure (lazygit, k9s)
**What:** Show high-level info first; user navigates deeper as needed.
**When:** Complex hierarchies (phases → waves → plans → tasks).
**Example:**
- **lazygit:** Branch list → Enter → Commit list → Enter → Commit files
- **k9s:** Pods → Enter → Containers → Enter → Logs
- **Our approach:** Phase → Wave → Plan list → Enter → Plan summary + dependencies

### Pattern 4: Inline Sparklines (ticker)
**What:** Embed ASCII trend indicators within table rows.
**When:** Show trends without dedicating screen space to graphs.
**Example:**
```
Phase 2: File Parsing  [██████████] 100%  Velocity: ▅▆▇█▆ (3.2 plans/day)
Phase 3: Dashboard     [█████░░░░░]  50%  Velocity: ▂▃▄▅▆ (2.1 plans/day)
```

### Pattern 5: Timestamp Display (git log, atop)
**What:** Show recency for historical data: "5 hours ago", "2 days ago".
**When:** Users need temporal context for metrics.
**Example:**
```bash
# Git log
commit abc123 (5 hours ago) - Add feature

# Our approach
Last completed: Phase 2 (2 days ago, took 4 hours)
Current velocity: 3 plans/day (calculated 10 minutes ago)
```

### Pattern 6: Flagged Output Modes (git log --stat, jira-cli --raw)
**What:** Flags control output verbosity and format.
**When:** Different use cases need different information density.
**Example:**
```bash
# Git variations
git log                # basic
git log --stat         # with file changes
git log --graph        # with visual graph

# Our approach (potential v1.1.x)
gsd-dash               # current state (v1.0)
gsd-dash --analytics   # add analytics section
gsd-dash --verbose     # include all detail views
gsd-dash --plan-id ID  # show single plan details
```

---

## Rendering Considerations

### ASCII Sparklines
**Complexity:** MEDIUM (requires time-series data + char selection logic)
**Benefit:** Instant visual pattern recognition
**Characters:** `▁▂▃▄▅▆▇█` (8 levels)
**Example:**
```
Velocity trend (last 7 days): ▃▄▅▆█▇▆  (avg: 3.2 plans/day)
```

### Progress Bars (existing in v1.0)
**Complexity:** LOW (already implemented)
**Benefit:** Clear completion percentage
**Use:** Phase completion, wave completion, requirement completion

### Dependency Graphs (ASCII)
**Complexity:** MEDIUM-HIGH (layout algorithm)
**Benefit:** Understand plan relationships
**Example:**
```
03-01: Data Loader
  ├─ requires: 02-03 (Phase Scanner)
  └─ requires: 02-02 (Roadmap Parser)
      └─ requires: 02-01 (State Parser)
```

### Timeline Display
**Complexity:** MEDIUM (chronological sorting + formatting)
**Benefit:** "What happened when" at a glance
**Example:**
```
Project Timeline (last 7 days):
  2026-02-22 14:30  Phase 4 completed (Live Updates) - 2h duration
  2026-02-22 12:15  Phase 3 completed (Dashboard Display) - 3h duration
  2026-02-22 09:00  Phase 3 started
  2026-02-21 16:45  Phase 2 completed (File Parsing) - 4h duration
```

---

## Sources

**PRIMARY (HIGH confidence):**
- Git documentation: git log analytics patterns (https://git-scm.com/docs/git-log) — time filtering, stat display, graph visualization
- GitLab CI/CD docs: pipeline duration tracking, stage analytics (https://docs.gitlab.com/ee/ci/pipelines/) — duration calculation, detail views
- Docker CLI docs: docker stats real-time metrics (https://docs.docker.com/reference/cli/docker/container/stats/) — streaming vs snapshot patterns
- Atop repository: historical data logging and replay (https://github.com/Atoptool/atop) — log-based analytics, trend analysis
- Lazygit repository: terminal UI drill-down patterns (https://github.com/jesseduffield/lazygit) — panel navigation, progressive disclosure
- Lazydocker repository: multi-panel layouts, resource metrics (https://github.com/jesseduffield/lazydocker) — detail view organization
- K9s documentation: resource graph traversal (https://k9scli.io/) — hierarchical navigation, dependency exploration

**SECONDARY (MEDIUM confidence):**
- Git-extras repository: effort analysis, author stats (https://github.com/tj/git-extras) — contribution analytics patterns
- Jira CLI repository: issue detail views, filtering (https://github.com/ankitpokhrel/jira-cli) — summary vs detail, filter flags
- WakaTime homepage: productivity tracking, time analytics (https://wakatime.com/) — velocity metrics, project breakdown
- Ticker repository: sparkline trends, detail modes (https://github.com/achannarasappa/ticker) — visual indicators, summary totals
- Todo.txt CLI: task filtering, context switching (https://github.com/todotxt/todo.txt-cli) — plaintext pattern, extensibility
- GitHub CLI manual: operational commands, detail views (https://cli.github.com/manual/) — view vs list commands
- mkcert repository: CLI status display patterns (https://github.com/FiloSottile/mkcert) — success messaging, file location display

**PROJECT-SPECIFIC (existing codebase — HIGH confidence):**
- gsd-dash v1.0 codebase: plan parsing, wave grouping, file watching — validated existing capabilities
- GSD .planning structure: phases, waves, plans, frontmatter — data model constraints

**WebSearch findings:** None—all research used official documentation and repository sources.

---

## Research Confidence Assessment

| Area | Confidence | Rationale |
|------|------------|-----------|
| **Table-stakes analytics** | HIGH | Validated across git tooling, CI/CD platforms, system monitors—consistent patterns |
| **Table-stakes detail views** | HIGH | Validated across terminal UIs (lazygit, k9s), CLI tools (jira-cli)—drill-down is universal |
| **Differentiators** | MEDIUM-HIGH | Sparklines validated (ticker), graph traversal validated (k9s), but "hot phases" is novel (no direct precedent) |
| **Anti-features** | HIGH | Derived from PROJECT.md constraints + CLI tool simplicity patterns—clear boundaries |
| **Complexity estimates** | MEDIUM-HIGH | Based on v1.0 codebase familiarity + comparison to similar features in researched tools |
| **Dependencies** | HIGH | v1.0 codebase read directly—existing parsers and data structures confirmed |
| **Data requirements** | HIGH | .planning structure examined, v1.0 parsing capabilities confirmed, git log availability assumed (standard) |

**Overall confidence: HIGH** — Research validated by multiple authoritative sources (official docs, established tools). Complexity estimates informed by existing codebase. Only uncertainty is timestamp data availability (needs verification in v1.1 planning).

---

## Open Questions for Phase Planning

1. **Timestamp data source:** Does STATE.md preserve historical timestamps, or do we need git log parsing? (Affects complexity of historical analytics)

2. **Wave goals field:** Do plan frontmatters include a wave-level goal/objective field, or do we need to add one? (Affects "wave goal display" feasibility)

3. **SUMMARY.md parsing depth:** Should we display full summary content or just the summary section? (Affects rendering complexity)

4. **Interactive vs static dependency display:** v1.1 static display (render dependencies) or interactive traversal (navigate between plans)? (Affects UX complexity—recommend static for v1.1, interactive for v2)

5. **Analytics display location:** Separate `--analytics` flag/command or integrate into default view? (Affects dashboard layout—recommend flag to maintain v1.0 simplicity)

6. **Historical data storage:** Do we calculate analytics on-demand (slower, no storage) or cache/persist (faster, adds complexity)? (Affects performance—recommend on-demand for v1.1, cache later if slow)

---

*Feature research for: Terminal-based project tracking dashboard (v1.1 analytics enhancement)*
*Researched: 2026-02-22*
*Confidence: HIGH*
