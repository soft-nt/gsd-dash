# Requirements: GSD Dashboard

**Defined:** 2026-02-23
**Core Value:** Developers can instantly see where they are in their GSD project, what to do next, and what remains - without leaving the terminal or parsing multiple markdown files.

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

---
*Requirements defined: 2026-02-23*
*Last updated: 2026-02-23 (v1.3 milestone removed)*
