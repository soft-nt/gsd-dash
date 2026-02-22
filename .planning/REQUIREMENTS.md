# Requirements: GSD Dashboard

**Defined:** 2026-02-22
**Core Value:** Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### File Parsing

- [ ] **PARSE-01**: Dashboard can read STATE.md and extract current phase/plan
- [ ] **PARSE-02**: Dashboard can read ROADMAP.md and extract phase structure
- [ ] **PARSE-03**: Dashboard can read REQUIREMENTS.md and extract completion status
- [ ] **PARSE-04**: Dashboard can parse phase directories and count plans/summaries

### Status Display

- [ ] **STAT-01**: Dashboard displays current phase name and goal prominently
- [ ] **STAT-02**: Dashboard shows next action/command to run
- [ ] **STAT-03**: Dashboard displays progress statistics (phases complete, requirements done, plans complete)

### Progress Visualization

- [ ] **VIS-01**: Dashboard renders visual progress bar showing position in overall roadmap
- [ ] **VIS-02**: Dashboard shows list of remaining phases with their goals
- [ ] **VIS-03**: Dashboard shows remaining waves within current phase

### Auto-Refresh

- [ ] **REF-01**: Dashboard watches .planning directory for file changes
- [ ] **REF-02**: Dashboard automatically updates display when files change

### CLI Interface

- [ ] **CLI-01**: Dashboard uses formatted terminal output with markdown rendering
- [ ] **CLI-02**: Dashboard can be started with simple command (`gsd-dash`)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Future Enhancements

(To be determined after v1.0 ships and validates core value)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| 3D visualizations or complex graphics | Keep it terminal-simple - complexity doesn't add value |
| GUI desktop application | Terminal-only constraint - no Electron overhead |
| Editing capabilities | Read-only view - GSD commands handle modifications |
| Multi-project management | Focus on single project directory - simpler scope |
| Historical analytics or session recording | Just current state - analytics are complexity creep |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CLI-02 | Phase 1 | Pending |
| PARSE-01 | Phase 2 | Pending |
| PARSE-02 | Phase 2 | Pending |
| PARSE-03 | Phase 2 | Pending |
| PARSE-04 | Phase 2 | Pending |
| STAT-01 | Phase 3 | Pending |
| STAT-02 | Phase 3 | Pending |
| STAT-03 | Phase 3 | Pending |
| VIS-01 | Phase 3 | Pending |
| VIS-02 | Phase 3 | Pending |
| VIS-03 | Phase 3 | Pending |
| CLI-01 | Phase 3 | Pending |
| REF-01 | Phase 4 | Pending |
| REF-02 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0

---
*Requirements defined: 2026-02-22*
*Last updated: 2026-02-22 after roadmap creation*
