# Roadmap: GSD Dashboard

## Milestones

- ✅ **v1.0 MVP** — Phases 1-4 (shipped 2026-02-22)
- ✅ **v1.1 Enhanced Detail Views** — Phase 5 (shipped 2026-02-22)
- ✅ **v1.2 Architecture Refactoring** — Phase 6 (shipped 2026-02-22)
- 🚧 **v1.3 Automatic NPM Package** — Phases 7-10 (in progress)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-4) — SHIPPED 2026-02-22</summary>

- [x] **Phase 1: Project Setup** (1/1 plans) — completed 2026-02-22
  - Initialize Node.js project with CLI command

- [x] **Phase 2: File Parsing Engine** (3/3 plans) — completed 2026-02-22
  - Read and parse .planning directory files

- [x] **Phase 3: Dashboard Display** (3/3 plans) — completed 2026-02-22
  - Render status and progress visualization

- [x] **Phase 4: Live Updates** (2/2 plans) — completed 2026-02-22
  - Auto-refresh when files change

**Delivered:** A terminal-based dashboard that continuously monitors GSD projects and auto-refreshes to show current position, progress, and next actions in real time.

See: `.planning/milestones/v1.0-ROADMAP.md` for full details

</details>

---

<details>
<summary>✅ v1.1 Enhanced Detail Views (Phase 5) — SHIPPED 2026-02-23</summary>

- [x] **Phase 5: Interactive TUI Infrastructure** (4/4 plans) — completed 2026-02-22
  - Build keyboard-driven navigation foundation enabling interactive drill-down and view management

**Delivered:** Interactive keyboard-driven TUI with view stack navigation, phase/wave drill-down, real-time auto-refresh, and complete terminal lifecycle management. Users navigate with arrow keys or vim-style hjkl, drill down with enter, and navigate back with esc/q.

See: `.planning/milestones/v1.1-ROADMAP.md` for full details

</details>

---

<details>
<summary>✅ v1.2 Architecture Refactoring (Phase 6) — SHIPPED 2026-02-22</summary>

- [x] **Phase 6: Replace custom parsers with gsd-tools.js integration** (3/3 plans) — completed 2026-02-22
  - Refactor dashboard to use gsd-tools.js as data layer instead of custom parsers

**Delivered:** Clean architecture with gsd-tools.js as canonical data source. Removed 1,621 lines (87.6% reduction in data layer). All 129 tests passing, zero regressions.

See: `.planning/milestones/v1.2-ROADMAP.md` for full details

</details>

---

## 🚧 v1.3 Automatic NPM Package (In Progress)

**Milestone Goal:** Make gsd-dash publishable to npm with automated CI/CD for distribution.

- [ ] **Phase 7: Code Quality Infrastructure** - ESLint setup and linting standards
- [ ] **Phase 8: Package Configuration** - npm package setup for distribution
- [ ] **Phase 9: CI/CD Automation** - GitHub Actions for PR checks and publishing
- [ ] **Phase 10: Documentation Updates** - npm installation instructions and badges

## Phase Details

### Phase 7: Code Quality Infrastructure
**Goal**: Establish linting infrastructure to ensure code quality before CI/CD integration
**Depends on**: Nothing (first phase of v1.3)
**Requirements**: QUAL-01, QUAL-02, QUAL-03, QUAL-04
**Success Criteria** (what must be TRUE):
  1. Developer can run `npm run lint` to check code quality
  2. All existing TypeScript code passes linting without errors
  3. ESLint configuration exists with reasonable TypeScript ruleset
  4. Linting is ready to be integrated into CI pipeline
**Plans**: TBD

Plans:
- [ ] 07-01: TBD

### Phase 8: Package Configuration
**Goal**: Configure package.json and structure for npm distribution
**Depends on**: Phase 7
**Requirements**: PKG-01, PKG-02, PKG-03, PKG-04, PKG-05, PKG-06, PKG-07
**Success Criteria** (what must be TRUE):
  1. Developer can run `npm pack` and tarball contains only dist/, README.md, and LICENSE
  2. Package version is set to 1.3.0 in package.json
  3. Global installation works: `npm install -g` followed by `gsd-dash` command
  4. Local installation works: `npm install` followed by `npx gsd-dash` command
  5. Package.json metadata (repository, homepage, bugs) correctly points to GitHub project
**Plans**: TBD

Plans:
- [ ] 08-01: TBD

### Phase 9: CI/CD Automation
**Goal**: Automated PR checks and npm publishing via GitHub Actions
**Depends on**: Phase 8 (needs package config and linting to be ready)
**Requirements**: CICD-01, CICD-02, CICD-03, CICD-04, CICD-05, CICD-06, CICD-07, CICD-08, CICD-09, CICD-10, CICD-11
**Success Criteria** (what must be TRUE):
  1. Pull requests to master trigger automated checks (tests, build, lint)
  2. PR workflow fails if any check fails (tests, build, or lint)
  3. Git tags matching v*.*.* pattern trigger publish workflow
  4. GitHub releases trigger publish workflow
  5. Publish workflow runs all pre-publish checks before publishing to npm
  6. Publish workflow successfully publishes package to npm registry using NPM_TOKEN
  7. Publish workflow fails if any pre-publish check fails
**Plans**: TBD

Plans:
- [ ] 09-01: TBD

### Phase 10: Documentation Updates
**Goal**: Update README with npm installation instructions and status badges
**Depends on**: Phase 9 (needs CI/CD setup for badge URLs)
**Requirements**: DOCS-01, DOCS-02, DOCS-03, DOCS-04, DOCS-05
**Success Criteria** (what must be TRUE):
  1. README includes global installation instructions (`npm install -g gsd-dash`)
  2. README includes local installation instructions (`npm install gsd-dash`)
  3. README explains usage after installation (`gsd-dash` or `npx gsd-dash`)
  4. README displays npm version badge
  5. README displays CI status badge showing build status
**Plans**: TBD

Plans:
- [ ] 10-01: TBD

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Project Setup | v1.0 | 1/1 | ✓ Complete | 2026-02-22 |
| 2. File Parsing Engine | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 3. Dashboard Display | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 4. Live Updates | v1.0 | 2/2 | ✓ Complete | 2026-02-22 |
| 5. Interactive TUI Infrastructure | v1.1 | 4/4 | ✓ Complete | 2026-02-22 |
| 6. Replace custom parsers with gsd-tools.js | v1.2 | 3/3 | ✓ Complete | 2026-02-22 |
| 7. Code Quality Infrastructure | v1.3 | 0/1 | Not started | - |
| 8. Package Configuration | v1.3 | 0/1 | Not started | - |
| 9. CI/CD Automation | v1.3 | 0/1 | Not started | - |
| 10. Documentation Updates | v1.3 | 0/1 | Not started | - |

---
*Roadmap created: 2026-02-22*
*Last updated: 2026-02-23 (v1.3 milestone phases defined)*
