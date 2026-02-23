# Roadmap: GSD Dashboard

## Milestones

- ✅ **v1.0 MVP** — Phases 1-4 (shipped 2026-02-22)
- ✅ **v1.1 Enhanced Detail Views** — Phase 5 (shipped 2026-02-23)
- ✅ **v1.2 Architecture Refactoring** — Phase 6 (shipped 2026-02-22)
- 🚧 **v1.3 CI/CD Pipeline for NPM Distribution** — Phases 7-10 (in progress)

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

<details open>
<summary>🚧 v1.3 CI/CD Pipeline for NPM Distribution (Phases 7-10) — IN PROGRESS</summary>

- [ ] **Phase 7: Package Configuration** - Setup npm package metadata and distribution files
- [ ] **Phase 8: CI/CD PR Checks** - Automated testing workflow for pull requests
- [ ] **Phase 9: CI/CD Publishing & Installation** - Automated npm publishing and installation verification
- [ ] **Phase 10: Documentation** - Installation instructions and npm badges

**Goal:** Make gsd-dash installable from npm with automated publishing via GitHub Actions

</details>

---

## Phase Details

### Phase 7: Package Configuration
**Goal:** npm package is properly configured for distribution with correct metadata, files, and binary entry point

**Depends on:** Nothing (first phase of v1.3)

**Requirements:** PKG-01, PKG-02, PKG-03, PKG-04, PKG-05

**Success Criteria** (what must be TRUE):
1. package.json version is 1.3.0 with complete npm registry metadata (repository, homepage, bugs)
2. package.json "files" field specifies dist/, README.md, LICENSE (excludes src/, tests/)
3. package.json "bin" field correctly points to dist/index.js for CLI execution
4. Running `npm pack` produces tarball containing only dist/, README.md, LICENSE
5. Package structure ready for npm publishing (no sensitive files, correct entry point)

**Plans:** TBD

---

### Phase 8: CI/CD PR Checks
**Goal:** Every pull request automatically runs tests and build to prevent broken code from merging

**Depends on:** Phase 7 (needs package.json build scripts configured)

**Requirements:** CICD-01, CICD-02, CICD-03, CICD-04

**Success Criteria** (what must be TRUE):
1. GitHub Actions workflow file exists at `.github/workflows/pr-checks.yml`
2. Opening a PR to master branch triggers automated workflow execution
3. Workflow runs `npm test` and fails PR check if tests fail
4. Workflow runs `npm run build` and fails PR check if build fails
5. PR cannot be merged if checks fail (workflow provides clear pass/fail status)

**Plans:** TBD

---

### Phase 9: CI/CD Publishing & Installation
**Goal:** Package publishes to npm automatically on git tags and installs correctly both globally and locally

**Depends on:** Phase 7 (needs package config), Phase 8 (uses PR workflow patterns)

**Requirements:** CICD-05, CICD-06, CICD-07, CICD-08, CICD-09, INST-01, INST-02, INST-03, INST-04

**Success Criteria** (what must be TRUE):
1. GitHub Actions publish workflow file exists at `.github/workflows/publish.yml`
2. Creating git tag matching v*.*.* pattern (e.g., v1.3.0) triggers publish workflow
3. Publish workflow runs tests and build before publishing (fails workflow if either fails)
4. Publish workflow successfully publishes package to npm registry using NPM_TOKEN secret
5. Global installation via `npm install -g gsd-dash` completes successfully
6. After global install, `gsd-dash` command is available system-wide in PATH
7. Local installation via `npm install gsd-dash` completes successfully in project directory
8. After local install, `npx gsd-dash` command works from project directory

**Plans:** TBD

---

### Phase 10: Documentation
**Goal:** README provides clear installation instructions with npm badges showing package version and build status

**Depends on:** Phase 7 (needs final package name), Phase 9 (needs installation instructions validated)

**Requirements:** DOCS-01, DOCS-02, DOCS-03, DOCS-04, DOCS-05

**Success Criteria** (what must be TRUE):
1. README includes global installation instructions with `npm install -g gsd-dash` command
2. README includes local installation instructions with `npm install gsd-dash` command
3. README explains how to use gsd-dash after installation (run `gsd-dash` or `npx gsd-dash`)
4. README displays npm version badge showing current published version from npmjs.com
5. README displays CI status badge showing build/test status from GitHub Actions

**Plans:** TBD

---

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Project Setup | v1.0 | 1/1 | ✓ Complete | 2026-02-22 |
| 2. File Parsing Engine | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 3. Dashboard Display | v1.0 | 3/3 | ✓ Complete | 2026-02-22 |
| 4. Live Updates | v1.0 | 2/2 | ✓ Complete | 2026-02-22 |
| 5. Interactive TUI Infrastructure | v1.1 | 4/4 | ✓ Complete | 2026-02-23 |
| 6. Replace custom parsers with gsd-tools.js | v1.2 | 3/3 | ✓ Complete | 2026-02-22 |
| 7. Package Configuration | v1.3 | 0/? | Not started | - |
| 8. CI/CD PR Checks | v1.3 | 0/? | Not started | - |
| 9. CI/CD Publishing & Installation | v1.3 | 0/? | Not started | - |
| 10. Documentation | v1.3 | 0/? | Not started | - |

---
*Roadmap created: 2026-02-22*
*Last updated: 2026-02-23 (v1.3 milestone phases 7-10 defined)*
