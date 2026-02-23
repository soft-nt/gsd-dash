# Requirements: GSD Dashboard

**Defined:** 2026-02-23
**Core Value:** Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

## v1.3 Requirements

Requirements for npm package publication and CI/CD automation.

### Package Configuration

- [ ] **PKG-01**: package.json version is set to 1.3.0
- [ ] **PKG-02**: package.json includes "files" field that specifies dist/, README.md, and LICENSE
- [ ] **PKG-03**: package.json "bin" field correctly points to executable in dist/
- [ ] **PKG-04**: npm pack produces a tarball containing only dist/, README.md, and LICENSE (no src/, tests/, etc.)
- [ ] **PKG-05**: Global installation works (`npm install -g` then `gsd-dash` command available)
- [ ] **PKG-06**: Local installation works (`npm install` in project, then `npx gsd-dash` works)
- [ ] **PKG-07**: package.json includes repository, homepage, and bugs fields for npm registry display

### CI/CD Pipeline

- [ ] **CICD-01**: GitHub Actions workflow exists for PR checks (.github/workflows/pr-checks.yml)
- [ ] **CICD-02**: PR checks workflow runs on pull requests to main/master branch
- [ ] **CICD-03**: PR checks workflow runs tests (npm test) and fails workflow if tests fail
- [ ] **CICD-04**: PR checks workflow runs build (npm run build) and fails workflow if build fails
- [ ] **CICD-05**: PR checks workflow runs linting (npm run lint) and fails workflow if linting fails
- [ ] **CICD-06**: GitHub Actions workflow exists for npm publish (.github/workflows/publish.yml)
- [ ] **CICD-07**: Publish workflow triggers on git tags matching v*.*.* pattern (e.g., v1.3.0)
- [ ] **CICD-08**: Publish workflow triggers on GitHub release creation
- [ ] **CICD-09**: Publish workflow runs tests, build, and lint before publishing
- [ ] **CICD-10**: Publish workflow publishes to npm registry using NPM_TOKEN secret
- [ ] **CICD-11**: Publish workflow fails if any pre-publish check fails (tests, build, lint)

### Code Quality

- [ ] **QUAL-01**: ESLint is configured with reasonable ruleset for TypeScript
- [ ] **QUAL-02**: npm run lint command exists and runs ESLint on src/ directory
- [ ] **QUAL-03**: All existing code passes linting without errors
- [ ] **QUAL-04**: package.json includes eslint and necessary plugins as dev dependencies

### Documentation

- [ ] **DOCS-01**: README.md includes npm installation instructions (global: `npm install -g gsd-dash`)
- [ ] **DOCS-02**: README.md includes local installation instructions (local: `npm install gsd-dash`)
- [ ] **DOCS-03**: README.md explains usage after installation (`gsd-dash` or `npx gsd-dash`)
- [ ] **DOCS-04**: README.md includes badge showing npm version
- [ ] **DOCS-05**: README.md includes badge showing CI status

## v2 Requirements

Deferred to future milestones.

### Advanced CI/CD

- **CICD-12**: Automated changelog generation from commit messages
- **CICD-13**: Automated GitHub release notes generation
- **CICD-14**: Pre-release publishing (beta/alpha tags)
- **CICD-15**: Automated dependency updates (Dependabot/Renovate)

### Package Features

- **PKG-08**: TypeScript type definitions included in package
- **PKG-09**: Source maps included for debugging
- **PKG-10**: Multiple distribution formats (ESM, CommonJS)

## Out of Scope

| Feature | Reason |
|---------|--------|
| TypeScript source in package | Users don't need src/ files, only compiled dist/ |
| Type definitions (.d.ts) | Can be added in v2 if TypeScript users request it |
| Automated version bumping | Manual version updates are fine for now, automation is v2 |
| npm provenance | Requires external setup, defer to v2 |
| Code coverage badges | Not essential for v1.3, can add later |
| Multiple Node.js version testing | Test on current LTS, expand in v2 if needed |

## Traceability

Mapping requirements to phases. To be populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| PKG-01 | TBD | Pending |
| PKG-02 | TBD | Pending |
| PKG-03 | TBD | Pending |
| PKG-04 | TBD | Pending |
| PKG-05 | TBD | Pending |
| PKG-06 | TBD | Pending |
| PKG-07 | TBD | Pending |
| CICD-01 | TBD | Pending |
| CICD-02 | TBD | Pending |
| CICD-03 | TBD | Pending |
| CICD-04 | TBD | Pending |
| CICD-05 | TBD | Pending |
| CICD-06 | TBD | Pending |
| CICD-07 | TBD | Pending |
| CICD-08 | TBD | Pending |
| CICD-09 | TBD | Pending |
| CICD-10 | TBD | Pending |
| CICD-11 | TBD | Pending |
| QUAL-01 | TBD | Pending |
| QUAL-02 | TBD | Pending |
| QUAL-03 | TBD | Pending |
| QUAL-04 | TBD | Pending |
| DOCS-01 | TBD | Pending |
| DOCS-02 | TBD | Pending |
| DOCS-03 | TBD | Pending |
| DOCS-04 | TBD | Pending |
| DOCS-05 | TBD | Pending |

**Coverage:**
- v1.3 requirements: 25 total
- Mapped to phases: 0 (roadmap not yet created)
- Unmapped: 25 ⚠️

---
*Requirements defined: 2026-02-23*
*Last updated: 2026-02-23 after initial definition*
