# Pitfalls Research

**Domain:** npm Publishing Automation for TypeScript CLI Tools
**Researched:** 2026-02-23
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Missing Shebang in CLI Entry Point

**What goes wrong:**
After `npm install -g`, the CLI command fails with "command not found" or "cannot execute binary file" errors. Users can run `node path/to/cli.js` directly, but the bin command doesn't work.

**Why it happens:**
TypeScript doesn't add shebangs to compiled output. The bin entry point needs `#!/usr/bin/env node` at the top of the compiled JavaScript file to be executable on Unix-like systems.

**How to avoid:**
Add shebang to the TypeScript source file. TypeScript preserves comments at the top of files during compilation:

```typescript
#!/usr/bin/env node
// src/index.ts
```

After compilation, `dist/index.js` will have the shebang intact.

**Warning signs:**
- `npm link` testing works on Windows but fails on Linux/macOS
- Users report "permission denied" or "command not found" despite successful installation
- Running `node dist/index.js` works but running the bin command fails

**Phase to address:**
Phase 1: Package Configuration Setup — Add shebang to source, verify in compiled output before any publishing

**Recovery cost:** LOW — Add shebang, bump patch version, republish

---

### Pitfall 2: Publishing Source Files Instead of Compiled Output

**What goes wrong:**
Package contains `src/` TypeScript files but not `dist/` compiled JavaScript. Users get "Cannot find module" errors or TypeScript compilation errors when trying to use the package.

**Why it happens:**
- Missing or incorrect `files` field in package.json
- `.npmignore` accidentally excludes `dist/`
- Forgot to run `npm run build` before `npm publish`
- Using `.gitignore` patterns which exclude `dist/` (npm uses `.gitignore` if `.npmignore` is absent)

**How to avoid:**
1. Explicitly define `files` array in package.json:
   ```json
   "files": ["dist/", "README.md", "LICENSE"]
   ```
2. Run `npm pack --dry-run` to see what would be included
3. Add `prepublishOnly` script to ensure build runs:
   ```json
   "prepublishOnly": "npm run build"
   ```
4. Add `.npmignore` if you need different rules than `.gitignore`

**Warning signs:**
- `npm pack` produces a tiny tarball (< 50KB for a non-trivial project)
- Inspecting tarball with `tar -tzf package.tgz` shows `src/` but not `dist/`
- Local `npm link` testing fails with module resolution errors

**Phase to address:**
Phase 1: Package Configuration Setup — Configure `files` field, add prepublishOnly script, test with `npm pack`

**Recovery cost:** MEDIUM — Republish with correct files (can't unpublish after 72 hours without support)

---

### Pitfall 3: ESM/CommonJS Module System Mismatch

**What goes wrong:**
Published package can't be imported/required by users. Errors like "Cannot use import statement outside a module" or "require() of ES Module not supported".

**Why it happens:**
Mismatch between:
- `package.json` `"type"` field (currently `"module"` for ESM)
- `tsconfig.json` `"module"` field (currently `"Node16"`)
- User's project module system expectations
- File extensions (`.js` vs `.mjs` vs `.cjs`)

Your project has `"type": "module"` but uses `.js` extensions, meaning all output is treated as ESM. This breaks for users expecting CommonJS.

**How to avoid:**
For maximum compatibility in a CLI tool:
1. Use CommonJS as the default (most compatible for global installs)
2. Update package.json:
   ```json
   "type": "commonjs"  // or remove this field (commonjs is default)
   ```
3. Update tsconfig.json:
   ```json
   "module": "commonjs"
   ```
4. Alternatively, provide dual-module support with explicit `.cjs`/`.mjs` extensions

**Warning signs:**
- Works in your environment but users report import/require errors
- Works with `npm link` locally but fails when installed from registry
- Different errors on different Node versions

**Phase to address:**
Phase 1: Package Configuration Setup — Choose module system strategy, update configs, test in isolated environment

**Recovery cost:** MEDIUM — Breaking change requiring major version bump if users already depend on current system

---

### Pitfall 4: Missing TypeScript Declaration Files

**What goes wrong:**
TypeScript users get "Could not find a declaration file" errors. IDE autocomplete doesn't work. The package is technically usable but provides terrible DX for TypeScript users.

**Why it happens:**
- `declaration: true` is set in tsconfig.json (✅ your project has this)
- But `types` or `typings` field missing from package.json
- Or declaration files not included in published files
- Or `declarationMap: true` missing (breaks IDE "go to definition")

**How to avoid:**
1. Verify tsconfig.json has:
   ```json
   "declaration": true,
   "declarationMap": true  // ❌ Currently missing in your project
   ```
2. Add to package.json:
   ```json
   "types": "dist/index.d.ts",
   "files": ["dist/"]  // Includes .d.ts and .d.ts.map files
   ```
3. Verify with `npm pack` that `.d.ts` files are included

**Warning signs:**
- TypeScript users report missing type definitions
- IDE shows "any" type for all imports from your package
- `@types/your-package` requests appear

**Phase to address:**
Phase 1: Package Configuration Setup — Add declarationMap to tsconfig, add types field to package.json

**Recovery cost:** LOW — Patch version bump to add types

---

### Pitfall 5: npm Token Leakage in CI/CD

**What goes wrong:**
NPM_TOKEN accidentally exposed in logs, git history, or published package. Attackers can publish malicious versions of your package or access private packages.

**Why it happens:**
- Token hardcoded in workflow file instead of using secrets
- Token printed in logs via `echo $NPM_TOKEN` or similar
- Token committed to git history (even if later removed)
- Token embedded in published package via .env file

**How to avoid:**
1. Store token in GitHub Secrets (Settings → Secrets → Actions)
2. Reference in workflow via `${{ secrets.NPM_TOKEN }}`
3. Never echo or print token in logs
4. Add `.env*` to `.gitignore` and ensure not in `files` array
5. Use automation token (not personal token) with minimal scopes
6. Rotate tokens periodically

**Warning signs:**
- GitHub warns about exposed secrets in commits
- npm reports unauthorized publishes
- Token visible in Actions logs
- Security scanners flag token exposure

**Phase to address:**
Phase 2: CI/CD Setup — Configure secrets before first workflow run, verify logs don't expose tokens

**Recovery cost:** HIGH — Rotate token immediately, audit all publishes, potentially revoke compromised versions

---

### Pitfall 6: Version Conflict: Manual vs Automated Bumping

**What goes wrong:**
- Workflow publishes version 1.3.0
- Developer manually edits package.json to 1.4.0 and commits
- Next workflow run tries to publish 1.4.0 again (already exists) → fails
- Or: workflow auto-increments to 1.4.1, creating version gap

Versioning becomes inconsistent between git tags, package.json, and npm registry.

**Why it happens:**
Mixing manual version management with automated publishing. No single source of truth for version numbers.

**How to avoid:**
Choose ONE strategy:

**Strategy A: Manual versioning (simpler for small projects)**
- Developer runs `npm version patch|minor|major` locally
- Creates git tag automatically
- Workflow publishes on tag push (doesn't modify version)
- Package.json version is source of truth

**Strategy B: Automated versioning (semantic-release)**
- Workflow derives version from commit messages
- Developers never touch version in package.json
- Commit messages are source of truth

For your project (first-time publishing), recommend Strategy A.

**Warning signs:**
- "version already exists" errors in workflow
- Git tags don't match npm versions
- Published versions with no corresponding git tag
- Version number gaps (1.3.0 → 1.3.2, skipping 1.3.1)

**Phase to address:**
Phase 2: CI/CD Setup — Choose versioning strategy, document in README, add pre-publish version checks

**Recovery cost:** MEDIUM — May need to publish additional versions to fix numbering, confuses users

---

### Pitfall 7: Publishing Before Tests Pass

**What goes wrong:**
Broken version published to npm. Users install it and experience crashes. Can't unpublish after 72 hours, so broken version remains available forever.

**Why it happens:**
- Workflow publishes on git tag without running tests
- Tests run in separate job that's not required
- Tests pass locally but fail in CI environment (missing dependencies, env vars, etc.)
- Workflow uses `|| true` or continues on test failure

**How to avoid:**
1. Separate workflows:
   - PR workflow: tests + build (gates merge)
   - Release workflow: tests + build + lint + publish (gates release)
2. Make tests a required check before publish:
   ```yaml
   jobs:
     test:
       runs-on: ubuntu-latest
       steps:
         - run: npm test
     publish:
       needs: test  # ← Blocks publish if tests fail
       runs-on: ubuntu-latest
       steps:
         - run: npm publish
   ```
3. Use `npm ci` not `npm install` in workflows (fails on lockfile mismatch)
4. Never use `|| true` or `continue-on-error: true` for tests

**Warning signs:**
- Published version has failing tests
- Users report bugs that tests should have caught
- CI shows green checkmark despite test failures
- Workflow logs show errors but publish succeeds anyway

**Phase to address:**
Phase 2: CI/CD Setup — Design workflow with proper job dependencies, test in staging first

**Recovery cost:** HIGH — Can't unpublish, must publish fixed version immediately, damages reputation

---

### Pitfall 8: Binary Linking Breaks Globally vs Locally

**What goes wrong:**
`npm install -g gsd-dash` works, but `npm install gsd-dash` as a local dependency doesn't create the bin link, or vice versa.

**Why it happens:**
- Incorrect `bin` path (relative to package root, not `dist/`)
- Missing executable permissions on Unix (needs shebang)
- Platform-specific path separators (`\` vs `/`)
- npm cache issues preventing symlink creation

Your current config:
```json
"bin": {
  "gsd-dash": "dist/index.js"  // ✅ Correct relative path
}
```

This is correct, but needs shebang (see Pitfall 1).

**How to avoid:**
1. Ensure `bin` path is relative to package root: `"dist/index.js"` not `"./dist/index.js"`
2. Add shebang to compiled output
3. Test both installation methods:
   ```bash
   # Global install test
   npm pack
   npm install -g ./gsd-dash-0.1.0.tgz
   gsd-dash --version
   npm uninstall -g gsd-dash

   # Local install test
   mkdir test-project && cd test-project
   npm install ../gsd-dash-0.1.0.tgz
   npx gsd-dash --version
   ```
4. Test on Linux/macOS/Windows before publishing

**Warning signs:**
- Command works after global install but `npx` fails
- Works on one OS but not another
- `npm link` works but actual install doesn't
- Symlink in `node_modules/.bin/` is broken

**Phase to address:**
Phase 3: Pre-Publish Validation — Test both install modes on multiple platforms before first publish

**Recovery cost:** LOW — Add shebang/fix path, patch version bump

---

### Pitfall 9: Forgetting to Build Before Publishing

**What goes wrong:**
Workflow publishes without compiling TypeScript. Package contains stale/old compiled code or no compiled code at all.

**Why it happens:**
- Workflow clones repo (no `dist/` folder)
- Runs `npm publish` without `npm run build`
- Or build in wrong job/step order
- Or `dist/` committed to git with stale code (anti-pattern)

**How to avoid:**
1. Add `prepublishOnly` script (runs automatically before publish):
   ```json
   "scripts": {
     "prepublishOnly": "npm run build && npm test"
   }
   ```
2. Never commit `dist/` to git (add to `.gitignore`)
3. Workflow should:
   ```yaml
   - run: npm ci
   - run: npm run build
   - run: npm test
   - run: npm publish
   ```
4. Use `npm pack --dry-run` to verify files before publish

**Warning signs:**
- Published package older than latest commit timestamp
- Users report missing features that exist in git
- Workflow logs show no TypeScript compilation
- Package size unchanged despite code changes

**Phase to address:**
Phase 1: Package Configuration Setup — Add prepublishOnly script
Phase 2: CI/CD Setup — Verify workflow build step exists and runs before publish

**Recovery cost:** LOW — Republish with correct build, patch version bump

---

### Pitfall 10: README Installation Instructions Out of Sync

**What goes wrong:**
README shows installation command `npm install gsd-dash` before package is actually published. Users try to install and get "404 Not Found".

**Why it happens:**
README updated in anticipation of publishing, but package not yet on registry. Or package name changed but README not updated.

**How to avoid:**
1. Update README as part of publishing PR/commit:
   - Before publish: Keep "Clone and build" instructions
   - After publish: Add npm install instructions
2. Use `npm install gsd-dash` (not `npm install -g` as primary example)
3. Verify package name availability before publishing:
   ```bash
   npm view gsd-dash  # Should return 404 if available
   ```
4. Consider package name conflicts: `gsd-dash` is clear but check for similar names

**Warning signs:**
- Users report 404 errors following README instructions
- Package name different between package.json and README
- README says "published" but npm search finds nothing

**Phase to address:**
Phase 4: Post-Release Validation — Update README after successful publish, verify instructions work

**Recovery cost:** LOW — Update README, users eventually figure it out

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Skip declaration maps (`declarationMap: false`) | Smaller package size | IDE "go to definition" breaks, harder to debug for TypeScript users | Never for libraries, maybe for pure CLI tools |
| Commit `dist/` to git | No build step needed for users cloning repo | Merge conflicts, bloated git history, stale builds accidentally published | Never — use `prepublishOnly` instead |
| Manual `npm publish` locally instead of CI/CD | Faster initial setup | Inconsistent builds, missing validation steps, no audit trail | Only for pre-1.0 experimental packages |
| Combine test + publish in one workflow | Simpler workflow file | Can't publish without re-running all tests, slower releases | Acceptable for small projects if tests are fast (<30s) |
| Use `.npmignore` instead of `files` | Feels more like `.gitignore` | Inclusive by default (everything published unless excluded), risky | Never — `files` is explicit and safer |
| Skip `npm pack` testing | Saves time in dev loop | Publish broken packages, discover issues post-release | Never before first publish, acceptable after proven config |

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| GitHub Actions + npm | Using `${{ github.token }}` for npm auth | Use separate `NPM_TOKEN` secret — GitHub token can't auth to npm |
| GitHub Actions + npm | Publishing on every push to main | Publish only on git tags or manual workflow dispatch |
| npm registry | Not testing with `npm pack` before first publish | Run `npm pack`, inspect tarball, test install from tarball |
| TypeScript + Node.js | Using Node16 module with ES modules in package.json | Match `tsconfig.module` with `package.json type` field |
| GitHub Actions + npm | Hardcoding version in workflow | Read version from package.json: `npm pkg get version` |
| npm scripts | Using `npm install` in CI | Use `npm ci` — fails fast on lockfile issues, more reproducible |
| npm + Unix | Forgetting shebang in bin entry | Add `#!/usr/bin/env node` to source TypeScript file |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Including source maps in production | Large package size (2-3x) | Set `sourceMap: false` or add `.js.map` to `.npmignore` | Package >5MB slows installs |
| Publishing unnecessary files (tests, fixtures, .planning) | Large package, slow installs | Explicit `files` array: `["dist/", "README.md", "LICENSE"]` | >100 test files = 10MB+ package |
| Including all of `node_modules` | Multi-hundred MB packages | npm excludes `node_modules` by default, but verify with `npm pack` | Accidentally overriding with `.npmignore` |
| Not using `npm ci` in workflows | Inconsistent dependencies, security risks | Always use `npm ci` in CI/CD, never `npm install` | Team >5 people, lockfile conflicts increase |

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Committing `.env` files with npm tokens | Token exposed in git history forever | Add `.env*` to `.gitignore`, use GitHub Secrets, scan with `git-secrets` |
| Using personal npm token in CI | Token has full account access | Create automation token with publish-only scope at npmjs.com/settings/tokens |
| Not using `--provenance` flag | No verifiable link between package and source code | Add `--provenance` to `npm publish` (requires GitHub Actions with id-token permissions) |
| Publishing scoped package as private | Package unpublishable or requires paid npm | Add `--access public` flag: `npm publish --access public` (if package name is @scope/name) |
| Token in published package | Anyone can publish as you | Ensure `.env`, `.npmrc` in `.gitignore` AND excluded from `files` |
| Weak npm token stored as plaintext secret | GitHub org/repo admins can see secrets | Use environment secrets, rotate tokens regularly, limit token scope |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No version in CLI output | Users can't report bugs effectively, can't verify they have latest | Add `--version` flag that reads from `package.json` version |
| README says "npm install -g" only | Local project usage unclear | Show both global AND local install, plus `npx` usage |
| No error message for wrong directory | Cryptic crashes when not in GSD project | Detect missing `.planning/` and show friendly error |
| Package name too generic | Users install wrong package | Use specific name: `gsd-dash` ✅ not `dashboard` or `gsd` |
| Missing LICENSE file | Users don't know if they can use it | Include LICENSE in `files` array, set `license` in package.json |
| Broken links in README after publish | Links point to local files not npm/GitHub | Use full GitHub URLs or relative URLs that work on npmjs.com |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Package.json config:** Often missing `files` array — verify with `npm pack --dry-run`, check tarball contents
- [ ] **TypeScript declarations:** Often missing `types` field — install package in test project, check TypeScript autocomplete works
- [ ] **Shebang in CLI:** Often missing in source file — test `npm install -g` on Linux, run bin command directly (not via node)
- [ ] **README install instructions:** Often show git clone instead of npm — verify `npm install package-name` actually works
- [ ] **Build before publish:** Often skipped in workflow — verify `npm run build` step exists and runs before `npm publish`
- [ ] **Test both install modes:** Often only tested globally — test both `npm install -g` AND `npm install` + `npx`
- [ ] **LICENSE file:** Often missing from published package — verify in `files` array, check tarball contents
- [ ] **Version in --version flag:** Often missing or hardcoded — verify reads from package.json dynamically
- [ ] **Token security:** Often stored insecurely — verify token in GitHub Secrets, not in workflow file
- [ ] **Prepublish validation:** Often skipped — add `prepublishOnly` script with build + test

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Published without compiled files | MEDIUM | 1. Add files to package.json, 2. Run build, 3. Publish patch version (can't fix original) |
| Missing shebang | LOW | 1. Add shebang to source, 2. Rebuild, 3. Publish patch version |
| Token exposed in git | HIGH | 1. Revoke token immediately at npmjs.com, 2. Rotate to new token, 3. Scan for unauthorized publishes, 4. Git history rewrite (if recent) |
| Version conflict | MEDIUM | 1. Manually bump version past conflict, 2. Document versioning strategy, 3. Publish with new number |
| Wrong module system | MEDIUM-HIGH | 1. If <1.0: fix and publish, 2. If >1.0: major version bump (breaking change) or provide dual entry points |
| Published broken version | MEDIUM | 1. Publish fixed patch version immediately, 2. Add `npm deprecate pkg@bad-version "message"`, 3. Cannot unpublish after 72h |
| Missing TypeScript types | LOW | 1. Add declarationMap to tsconfig, 2. Add types field to package.json, 3. Publish patch version |
| Large package size | MEDIUM | 1. Audit with `npm pack`, 2. Reduce files array or add .npmignore, 3. Consider breaking change if >10MB → <1MB |
| Package name conflict | HIGH | 1. If not published yet: choose new name, 2. If already published: can't change, consider scoped package @user/pkg |
| Tests not running in CI | LOW | 1. Fix workflow job dependencies, 2. Verify locally, 3. Add required checks in repo settings |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Missing shebang | Phase 1: Package Configuration | Test global install on Linux, run bin command directly |
| Publishing source instead of dist | Phase 1: Package Configuration | Run `npm pack`, inspect tarball with `tar -tzf`, verify dist/ present |
| ESM/CommonJS mismatch | Phase 1: Package Configuration | Install in test CommonJS and ESM projects, verify both work |
| Missing TypeScript declarations | Phase 1: Package Configuration | Install in TypeScript project, verify autocomplete and no @types needed |
| npm token leakage | Phase 2: CI/CD Setup | Review workflow file, verify token in Secrets, check logs |
| Version conflicts | Phase 2: CI/CD Setup | Document versioning strategy in README, test workflow version flow |
| Publishing before tests pass | Phase 2: CI/CD Setup | Verify `needs: test` in workflow, test by pushing bad commit |
| Binary linking issues | Phase 3: Pre-Publish Validation | Test both global and local install, test on Windows/Linux/macOS |
| Forgetting to build | Phase 2: CI/CD Setup (workflow) + Phase 1 (prepublishOnly script) | Review workflow, verify prepublishOnly exists, test manual publish fails without build |
| README out of sync | Phase 4: Post-Release Validation | Follow README instructions in clean environment, verify package exists |

## Sources

**Official Documentation (HIGH confidence):**
- npm package.json configuration: https://docs.npmjs.com/cli/v10/configuring-npm/package-json
- GitHub Actions npm publishing: https://docs.github.com/en/actions/publishing-packages/publishing-nodejs-packages
  - Verified authentication pitfalls, registry-url requirement, --access public for scoped packages
- TypeScript compiler options: https://www.typescriptlang.org/tsconfig
  - Verified declaration, declarationMap, sourceMap for npm packages
- TypeScript Node target mapping: https://github.com/microsoft/TypeScript/wiki/Node-Target-Mapping
  - Verified Node 20 recommendations, ES2023 target, V8 bugs
- setup-node action: https://github.com/actions/setup-node
  - Verified authentication config, caching issues, token requirements

**Community Issues (MEDIUM confidence):**
- npm CLI issues: https://github.com/npm/cli/issues
  - Issue #8434: CHANGELOG not included by default
  - Issue #8209: npm publish not including all files
  - Issue #8286: --dry-run still tries to publish
  - Issue #8535, #8726: Lockfile synchronization issues

**Semantic Release Documentation (MEDIUM confidence):**
- https://github.com/semantic-release/semantic-release
  - Verified version conflict prevention, automated versioning benefits

**Project Context (HIGH confidence):**
- Current package.json: Has `"type": "module"` but should consider CommonJS for CLI compatibility
- Current tsconfig.json: Missing `declarationMap: true` for better TypeScript DX
- No GitHub Actions workflows yet
- No LICENSE file yet
- No .npmignore yet (will use .gitignore by default)

**Training Data (HIGH confidence for general npm/TypeScript practices):**
- Shebang requirement for Unix bin scripts
- npm pack testing methodology
- files array vs .npmignore security implications
- prepublishOnly script best practice
- Module system compatibility challenges
- Token security best practices

---
*Pitfalls research for: npm Publishing Automation for TypeScript CLI Tools*
*Researched: 2026-02-23*
*Focus: First-time npm publishing for existing TypeScript CLI*
