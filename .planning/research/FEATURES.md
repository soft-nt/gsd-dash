# Feature Landscape: npm Publishing Automation & CI/CD

**Domain:** npm package publishing with GitHub Actions CI/CD
**Researched:** 2026-02-23
**Confidence:** HIGH (official GitHub Actions docs, Playwright workflow examples, npm ecosystem knowledge)

## Executive Summary

npm publishing automation consists of three core areas: **package configuration** (making the code distributable), **CI validation** (automated quality checks on PRs), and **release automation** (publishing to npm on version releases). For a TypeScript CLI tool like gsd-dash, the ecosystem has well-established patterns that balance security, automation, and developer experience.

## Table Stakes

Features users expect. Missing = unprofessional or incomplete package.

| Feature | Why Expected | Complexity | Dependencies | Notes |
|---------|--------------|------------|--------------|-------|
| **package.json bin field** | CLI tools require executable entry point | Low | None | Already configured: `"gsd-dash": "dist/index.js"` |
| **Shebang in entry file** | Node.js needs `#!/usr/bin/env node` to execute CLI | Low | None | Must add to `src/index.ts` |
| **files field in package.json** | Control what gets published (dist/, README, LICENSE) | Low | None | Prevent publishing src/, tests, .planning/ |
| **Semantic versioning** | npm ecosystem standard (MAJOR.MINOR.PATCH) | Low | None | Currently 0.1.0, should become 1.3.0 |
| **prepublishOnly script** | Run build+tests before publishing to catch errors | Low | Existing test script | Validates package before publish |
| **PR CI checks** | Run tests + build on every PR | Low | GitHub Actions | Standard quality gate |
| **npm authentication** | NPM_TOKEN secret for publishing | Low | npm account + token | Store as repository secret |
| **GitHub Actions setup-node** | Node.js environment in CI | Low | None | Standard action for Node projects |
| **Dependency caching** | Speed up CI by caching node_modules | Low | setup-node v6 | Automatic with package-lock.json |
| **License file** | Legal requirement for open source | Low | None | MIT already in package.json |
| **README with install instructions** | Users need to know `npm install -g gsd-dash` | Low | None | Update existing README |

## Differentiators

Features that enhance quality but aren't expected by users.

| Feature | Value Proposition | Complexity | Dependencies | Notes |
|---------|-------------------|------------|--------------|-------|
| **npm provenance** | Supply chain security: verifiable package origin | Low | GitHub Actions + `--provenance` flag | MEDIUM confidence - GitHub docs recommend, shows blue checkmark on npm |
| **Multi-version Node.js testing** | Ensure compatibility across Node 20, 22, 24 | Low | Matrix strategy in workflow | Prevents runtime issues for users |
| **ESLint integration** | Code quality enforcement in CI | Moderate | ESLint + TypeScript plugins | Catches bugs before release |
| **Release-triggered publishing** | Publish on GitHub release (not manual) | Low | release event trigger | Safer than push-to-main |
| **Tag-based versioning** | Git tags (v1.3.0) trigger releases | Low | Push with tags trigger | Alternative to release event |
| **Build artifact validation** | Verify dist/ contains expected files before publish | Low | Simple script check | Catch build failures |
| **Dry-run publish** | Test publishing without actually publishing | Low | `npm publish --dry-run` in PR checks | See what would be published |
| **Package size reporting** | Track package size in CI | Low | npm commands | Alert if package grows unexpectedly |
| **Automated changelog** | Generate from commits or PRs | Moderate | GitHub API or conventional commits | Users see what changed |

## Anti-Features

Features to explicitly NOT build.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **Manual version bumping in workflow** | Error-prone, creates merge conflicts | Use GitHub releases or git tags as source of truth |
| **Publishing on every main branch push** | Floods npm with versions, no control | Require explicit release event or tag |
| **Multiple publish workflows** | Maintenance burden, confusing | Single release workflow with proper triggers |
| **Committing dist/ to git** | Causes merge conflicts, bloats repo | Build in CI, publish built artifact |
| **2FA prompt in automation** | Blocks automated publishing | Use automation token (bypasses 2FA) |
| **Separate test/lint/build workflows for PRs** | Slow, wastes CI minutes | Single PR workflow with all checks |
| **Scoped package (@username/gsd-dash)** | User didn't request, adds complexity | Use unscoped "gsd-dash" |
| **Pre-release versions (alpha/beta channels)** | Adds complexity, not needed for v1.3 | Ship stable 1.3.0 |
| **npm version command in workflow** | Modifies package.json, requires commit back | Version already set by release/tag |

## Feature Categories

### 1. Package Configuration
**Purpose:** Make the package installable via npm

- `files` field: Include only `dist/`, `README.md`, `LICENSE`, `package.json`
- `bin` field: Already configured ✓
- Shebang: Add `#!/usr/bin/env node` to entry file
- Keywords: Already configured ✓
- Repository field: Add GitHub URL
- Homepage/bugs: Link to GitHub repo

**Complexity:** Low
**Dependencies:** None

### 2. CI Validation (Pull Request Checks)
**Purpose:** Prevent broken code from merging

Workflow trigger: `on: [pull_request]`

Steps:
1. Checkout code
2. Setup Node.js (20, 22, 24 matrix)
3. Install dependencies (`npm ci`)
4. Run lint (`npm run lint` - requires ESLint)
5. Run build (`npm run build`)
6. Run tests (`npm test`)
7. Dry-run publish (`npm publish --dry-run`)

**Complexity:** Low
**Dependencies:** ESLint setup

### 3. Release Automation (Publishing)
**Purpose:** Publish to npm when version is released

Workflow trigger: `on: release: types: [published]`

Steps:
1. Checkout code
2. Setup Node.js with npm registry
3. Install dependencies (`npm ci`)
4. Run tests + lint + build (validate again)
5. Publish with provenance (`npm publish --provenance --access public`)

**Complexity:** Low
**Dependencies:** NPM_TOKEN secret

### 4. Linting Infrastructure
**Purpose:** Code quality enforcement

- ESLint with TypeScript support
- Flat config format (eslint.config.js)
- Integration into `npm run lint` script
- CI enforcement

**Complexity:** Moderate
**Dependencies:** ESLint packages (@typescript-eslint/eslint-plugin, @typescript-eslint/parser)

### 5. Versioning Strategy
**Purpose:** Track releases with semantic versions

Current approach:
- Manual version update in package.json before release
- Create GitHub release with tag (e.g., v1.3.0)
- Workflow triggered by release event

Alternative approach:
- Create git tag (e.g., v1.3.0)
- Push tag triggers workflow
- Workflow extracts version from tag

**Complexity:** Low (either approach)
**Dependencies:** Git tags or GitHub releases

## Feature Dependencies

```
Package Config (files, shebang, etc.)
  ↓
Build Process (TypeScript → dist/)
  ↓
PR CI Checks (tests, build, lint, dry-run)
  ↓
Release Workflow (publish to npm)
  ↓
NPM_TOKEN Secret (authentication)
```

ESLint is independent but feeds into CI Checks:
```
ESLint Setup → lint script → PR CI Checks
```

## Complexity Assessment

| Category | Complexity | Reason |
|----------|------------|--------|
| Package config | **Simple** | Edit package.json fields, add shebang |
| PR CI workflow | **Simple** | Standard GitHub Actions pattern |
| Release workflow | **Simple** | Slightly modified PR workflow + publish step |
| ESLint setup | **Moderate** | Requires TypeScript-specific configuration |
| Provenance | **Simple** | Single flag: `--provenance` |

## MVP Recommendation

**Phase 1: Package Configuration**
1. Add `files` field to package.json
2. Add shebang to src/index.ts
3. Add repository/homepage/bugs fields
4. Add `prepublishOnly` script
5. Update version to 1.3.0
6. Update README with install instructions

**Phase 2: ESLint Setup**
1. Install ESLint + TypeScript plugins
2. Create eslint.config.js
3. Add `lint` script to package.json
4. Fix any linting errors

**Phase 3: PR CI Workflow**
1. Create `.github/workflows/pr-checks.yml`
2. Matrix test on Node 20, 22, 24
3. Run lint, build, test
4. Dry-run publish
5. Enable required checks in GitHub repo settings

**Phase 4: Release Workflow**
1. Create `.github/workflows/release.yml`
2. Trigger on release published event
3. Run validation (lint, build, test)
4. Publish with `--provenance --access public`
5. Generate NPM_TOKEN and add as secret

**Phase 5: First Release**
1. Create GitHub release v1.3.0
2. Verify workflow runs successfully
3. Confirm package appears on npm
4. Test global install: `npm install -g gsd-dash`

### Defer to Future Milestones

- **Automated changelog generation**: Nice-to-have, not critical
- **Package size tracking**: Optimization concern, not v1.3 requirement
- **Canary/beta channels**: Over-engineering for current needs
- **npm package provenance verification**: User-facing, not publisher concern

## Implementation Notes

### Authentication Flow
1. Create npm account (if needed)
2. Generate automation token: `npm token create --type automation`
3. Store in GitHub: Settings → Secrets → New repository secret
4. Name: `NPM_TOKEN`
5. Reference in workflow: `NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}`

### Workflow Best Practices
- Use `npm ci` not `npm install` (faster, deterministic)
- Enable caching with `cache: 'npm'` in setup-node
- Use `--if-present` for optional scripts (e.g., `npm run build --if-present`)
- Fail fast for PR checks, no fail-fast for release validation
- Run same validation in PR and release workflows (consistency)

### Package.json Scripts
```json
{
  "scripts": {
    "build": "tsc",
    "test": "tsc && node --test dist/__tests__/...",
    "lint": "eslint src/",
    "prepublishOnly": "npm run lint && npm run build && npm test"
  }
}
```

### Shebang Requirement
TypeScript source needs shebang, which TypeScript preserves in output:
```typescript
#!/usr/bin/env node
// src/index.ts
```

This makes the compiled `dist/index.js` executable on Unix systems.

### Files Field Strategy
```json
{
  "files": [
    "dist/",
    "README.md",
    "LICENSE"
  ]
}
```

This excludes: src/, tests/, .planning/, node_modules/, .github/

## Real-World Pattern Evidence

**Source:** Microsoft Playwright publish_release.yml workflow

Key patterns observed:
- **Node version**: Modern version (20+) required for OIDC publishing
- **npm version requirement**: 11.5.1+ for provenance support
- **Trigger**: `release: types: [published]` for stable releases
- **Authentication**: Uses NODE_AUTH_TOKEN environment variable
- **Repository check**: `if: github.repository == 'microsoft/playwright'` prevents fork publishing

**Source:** GitHub Actions documentation for Node.js projects

Key recommendations:
- **Dependency installation**: Use `npm ci` for CI environments
- **Caching**: Built-in caching in setup-node v6 (automatic with package.json)
- **Matrix testing**: Test multiple Node.js versions (18.x, 20.x, etc.)
- **Provenance**: `--provenance` flag enables supply chain verification

**Confidence Level:** HIGH - Official documentation and production workflows from major projects

## Open Questions

**RESOLVED:**
- ✓ How to handle version bumping? → Use GitHub releases or git tags as source of truth
- ✓ What Node versions to test? → 20, 22, 24 (current LTS and latest)
- ✓ How to structure workflows? → Separate PR checks from release publishing
- ✓ Global vs local install? → package.json bin field supports both automatically

**REMAINING:**
- Should we support scoped package later? (Not for v1.3)
- Need automated changelog? (Defer to future milestone)

## Sources

| Source | Type | Confidence | URL |
|--------|------|------------|-----|
| GitHub Actions: Publishing Node.js packages | Official docs | HIGH | https://docs.github.com/en/actions/publishing-packages/publishing-nodejs-packages |
| GitHub Actions: Building and testing Node.js | Official docs | HIGH | https://docs.github.com/en/actions/automating-builds-and-tests/building-and-testing-nodejs |
| GitHub Actions: Workflow triggers | Official docs | HIGH | https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows |
| GitHub Actions: Using secrets | Official docs | HIGH | https://docs.github.com/en/actions/security-guides/using-secrets-in-github-actions |
| Semantic Versioning 2.0.0 | Official spec | HIGH | https://semver.org/ |
| ESLint: Getting started | Official docs | HIGH | https://eslint.org/docs/latest/use/getting-started |
| setup-node GitHub Action | Official action | HIGH | https://github.com/actions/setup-node |
| Microsoft Playwright publish workflow | Production example | MEDIUM | https://github.com/microsoft/playwright |
| np (sindresorhus) CI workflow | Production example | MEDIUM | https://github.com/sindresorhus/np |
