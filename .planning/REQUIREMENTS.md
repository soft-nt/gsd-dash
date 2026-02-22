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

### Detail Views - Navigation & Filtering

- [ ] **NAV-01**: User can filter plans by completion status (completed/incomplete)
- [ ] **NAV-02**: User can filter plans by phase
- [ ] **NAV-03**: User can access plan details via CLI command (e.g., gsd-dash detail <plan-id>)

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

- **UX-01**: Interactive TUI navigation (instead of command-based)
- **UX-02**: Custom retention policy configuration
- **UX-03**: Inline trend display in main dashboard view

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
| TBD | TBD | Pending |

**Coverage:**
- v1.1 requirements: 13 total
- Mapped to phases: 0 (awaiting roadmap)
- Unmapped: 13 ⚠️

---
*Requirements defined: 2026-02-22*
*Last updated: 2026-02-22 after initial definition*
