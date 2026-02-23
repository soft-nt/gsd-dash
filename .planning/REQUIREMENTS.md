# Requirements: GSD Dashboard

**Defined:** 2026-02-23
**Core Value:** Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

## v1.3 Requirements

Requirements for npm package distribution and CI/CD automation.

### Package Configuration

- [ ] **PKG-01**: package.json version is set to 1.3.0
- [ ] **PKG-02**: package.json "files" field specifies dist/, README.md, LICENSE
- [ ] **PKG-03**: package.json "bin" field correctly points to dist/index.js
- [ ] **PKG-04**: npm pack produces tarball containing only dist/, README, LICENSE (no src/, tests/)
- [ ] **PKG-05**: package.json includes repository, homepage, and bugs fields for npm registry display

### Installation

- [ ] **INST-01**: Global installation works (`npm install -g gsd-dash` completes successfully)
- [ ] **INST-02**: After global install, `gsd-dash` command is available system-wide in PATH
- [ ] **INST-03**: Local installation works (`npm install gsd-dash` in a project completes successfully)
- [ ] **INST-04**: After local install, `npx gsd-dash` command works from project directory

### CI/CD - PR Checks

- [ ] **CICD-01**: GitHub Actions workflow file exists at `.github/workflows/pr-checks.yml`
- [ ] **CICD-02**: PR checks workflow runs on pull requests to master branch
- [ ] **CICD-03**: PR workflow runs tests (`npm test`) and fails workflow if tests fail
- [ ] **CICD-04**: PR workflow runs build (`npm run build`) and fails workflow if build fails

### CI/CD - Publishing

- [ ] **CICD-05**: GitHub Actions publish workflow file exists at `.github/workflows/publish.yml`
- [ ] **CICD-06**: Publish workflow triggers on git tags matching v*.*.* pattern (e.g., v1.3.0)
- [ ] **CICD-07**: Publish workflow runs tests and build before attempting to publish
- [ ] **CICD-08**: Publish workflow publishes package to npm registry using NPM_TOKEN secret
- [ ] **CICD-09**: Publish workflow fails if tests or build fail (prevents publishing broken code)

### Documentation

- [ ] **DOCS-01**: README includes global installation instructions (`npm install -g gsd-dash`)
- [ ] **DOCS-02**: README includes local installation instructions (`npm install gsd-dash`)
- [ ] **DOCS-03**: README explains how to use gsd-dash after installation (run `gsd-dash` or `npx gsd-dash`)
- [ ] **DOCS-04**: README displays npm version badge showing current published version
- [ ] **DOCS-05**: README displays CI status badge showing build/test status

## Future Requirements

Deferred to v1.4 or later.

### Advanced CI/CD

- **CICD-10**: Automated changelog generation from commit messages
- **CICD-11**: Pre-release publishing (alpha/beta tags)
- **CICD-12**: Automated dependency updates (Dependabot/Renovate)

### Package Features

- **PKG-06**: TypeScript type definitions included in package
- **PKG-07**: Source maps included for debugging

## Out of Scope

| Feature | Reason |
|---------|--------|
| ESLint/linting infrastructure | Not included in v1.3 scope, can add in future milestone |
| GitHub releases (vs tags) | Using git tags only for v1.3, releases can be added later |
| npm provenance | Requires additional setup, defer to future milestone |
| Multiple Node.js version testing | Test on current LTS, expand matrix in v1.4 if needed |

## Traceability

Mapping requirements to phases for v1.3 milestone.

| Requirement | Phase | Status |
|-------------|-------|--------|
| PKG-01 | Phase 7 | Pending |
| PKG-02 | Phase 7 | Pending |
| PKG-03 | Phase 7 | Pending |
| PKG-04 | Phase 7 | Pending |
| PKG-05 | Phase 7 | Pending |
| CICD-01 | Phase 8 | Pending |
| CICD-02 | Phase 8 | Pending |
| CICD-03 | Phase 8 | Pending |
| CICD-04 | Phase 8 | Pending |
| CICD-05 | Phase 9 | Pending |
| CICD-06 | Phase 9 | Pending |
| CICD-07 | Phase 9 | Pending |
| CICD-08 | Phase 9 | Pending |
| CICD-09 | Phase 9 | Pending |
| INST-01 | Phase 9 | Pending |
| INST-02 | Phase 9 | Pending |
| INST-03 | Phase 9 | Pending |
| INST-04 | Phase 9 | Pending |
| DOCS-01 | Phase 10 | Pending |
| DOCS-02 | Phase 10 | Pending |
| DOCS-03 | Phase 10 | Pending |
| DOCS-04 | Phase 10 | Pending |
| DOCS-05 | Phase 10 | Pending |

**Coverage:**
- v1.3 requirements: 23 total
- Mapped to phases: 23/23 (100% ✓)
- Unmapped: 0

**Phase breakdown:**
- Phase 7 (Package Configuration): 5 requirements
- Phase 8 (CI/CD PR Checks): 4 requirements
- Phase 9 (CI/CD Publishing & Installation): 9 requirements
- Phase 10 (Documentation): 5 requirements

---
*Requirements defined: 2026-02-23*
*Last updated: 2026-02-23 (v1.3 phase mappings added, 100% coverage achieved)*
