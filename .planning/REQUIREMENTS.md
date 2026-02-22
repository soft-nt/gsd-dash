# Requirements: GSD Dashboard

**Defined:** 2026-02-22
**Core Value:** Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

## v1.1 Requirements

Requirements for v1.1 Enhanced Detail Views milestone. Each maps to roadmap phases.

### Detail Views - Plan Drill-Down

- [ ] **DETAIL-01**: User can drill down into individual plans to view summary content
- [ ] **DETAIL-02**: User can view plan dependencies (requires/provides relationships)
- [ ] **DETAIL-03**: User can view accomplishments from plan SUMMARY.md inline
- [ ] **DETAIL-04**: User can view key decisions made during plan execution
- [ ] **DETAIL-05**: User can view issues encountered during plan execution
- [ ] **DETAIL-06**: User can expand/collapse detail levels progressively

### Detail Views - Wave Enhancements

- [ ] **WAVE-01**: User can view wave status summary with completion indicators
- [ ] **WAVE-02**: User can view wave goals and objectives
- [ ] **WAVE-03**: User can view wave dependencies and blocking relationships
- [ ] **WAVE-04**: User can see which plans belong to each wave

### Interactive Navigation

- [ ] **NAV-01**: User can navigate between items using keyboard (arrow keys/hjkl)
- [ ] **NAV-02**: User can drill down into plan details by pressing enter
- [ ] **NAV-03**: User can go back up hierarchy by pressing escape/q
- [ ] **NAV-04**: User can filter plans by completion status (completed/incomplete) interactively
- [ ] **NAV-05**: User can filter plans by phase interactively
- [ ] **NAV-06**: Dashboard supports interactive TUI mode (not just read-only display)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Historical Analytics (requires data storage)

- **DATA-01**: System captures historical snapshots of project state
- **DATA-02**: System stores historical data with retention policy
- **ANLYT-01**: Completion rate tracking over time
- **ANLYT-02**: Phase duration measurements
- **ANLYT-03**: Plan execution velocity (plans per day)
- **ANLYT-04**: Requirement completion rate
- **VIZ-01**: Velocity trend sparklines
- **VIZ-02**: Phase duration patterns (bottleneck identification)
- **VIZ-03**: Historical timeline view
- **VIZ-04**: Current vs historical comparison metrics

### Advanced Analytics

- **ANLYT-05**: Interactive dependency graph traversal
- **ANLYT-06**: Milestone timeline graph (requires multiple completed milestones)
- **ANLYT-07**: Hot phases identification across projects
- **ANLYT-08**: Contextual next action suggestions based on patterns

### Data Management

- **DATA-03**: Export historical data to CSV/JSON
- **DATA-04**: Import historical data from other tools
- **DATA-05**: Backfill historical data from git log

### User Experience

- **UX-01**: Custom retention policy configuration
- **UX-02**: Inline trend display in main dashboard view

## Out of Scope

| Feature | Reason |
|---------|--------|
| Real-time collaboration features | Single-user CLI tool, no multi-user support needed |
| Cloud sync | Local-only tool, user manages git sync manually |
| Predictive analytics (ETA calculations) | Too complex, real development is non-linear |
| Custom metric definitions | Keep it simple, standard metrics sufficient |
| Mobile app | Terminal-only constraint from PROJECT.md |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| NAV-01 | Phase 5 | Pending |
| NAV-02 | Phase 5 | Pending |
| NAV-03 | Phase 5 | Pending |
| NAV-06 | Phase 5 | Pending |
| DETAIL-01 | TBD | Pending |
| DETAIL-02 | TBD | Pending |
| DETAIL-03 | TBD | Pending |
| DETAIL-04 | TBD | Pending |
| DETAIL-05 | TBD | Pending |
| DETAIL-06 | TBD | Pending |
| NAV-04 | TBD | Pending |
| NAV-05 | TBD | Pending |
| WAVE-01 | Phase 7 | Pending |
| WAVE-02 | Phase 7 | Pending |
| WAVE-03 | Phase 7 | Pending |
| WAVE-04 | Phase 7 | Pending |

**Coverage:**
- v1.1 requirements: 16 total
- Mapped to phases: 8/16 (50%)
- Unmapped: 8 (DETAIL-01 through DETAIL-06, NAV-04, NAV-05)

**Note:** Phase 6 focuses on architectural refactoring (replacing custom parsers with gsd-tools.js integration) with zero user-facing changes. The 8 unmapped detail view and filter requirements will be planned in a future phase.

---
*Requirements defined: 2026-02-22*
*Last updated: 2026-02-22 (Phase 6 scope clarified - architectural refactoring only)*
