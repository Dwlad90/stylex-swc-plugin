# 08 — Reach every module in a build: aliases, packages, both routers, extra roots

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** After the skeleton follows relative imports from App Router
route files, this ticket widens the graph transport to everything else a real
application has. Rules reach the sheet from modules imported through a path
alias and from the packages of `transpilePackages` and `extractionPackages`;
other bare imports stop at the package boundary. `next build` gives the full
sheet in a Pages Router application with the carrier imported in `_app`, and in
an application with both routers. `extractionRoots` adds modules that no route
file reaches through a static import.

**Blocked by:**

- 06 — Build skeleton: a carrier sheet from `next build` in App Router

**Read:**

- `../spec.md` — section "Graph transport", the list of followed imports
- `crates/stylex-path-resolver/CONTEXT.md` in the repository — when an alias
  does not resolve as the compiler resolves it
- `../spec.md` — sections "Routers" and "Graph transport"

**Acceptance criteria:**

Aliases and packages:

- [ ] A module imported through a `tsconfig` path alias and through the
      `aliases` option gives its rules
- [ ] A workspace package in `transpilePackages` gives its rules, and a package
      in `extractionPackages` gives its rules
- [ ] A package in neither list gets no rules query, and none of its modules is
      visited
- [ ] An import with a known asset extension gets no rules query
- [ ] A package that uses `defineVars` and `defineConsts` gives output that
      resolves in the application sheet
- [ ] Loader tests cover each kind of specifier

Pages Router, both routers and extra roots:

- [ ] A Pages-only application with no `app` directory builds, and the sheet has
      the rules of every page
- [ ] An application with both routers builds, and every page of both routers is
      styled
- [ ] A custom `pageExtensions` value is honoured by the gather module
- [ ] A module that is reached only through a computed dynamic import has no
      rules in the sheet by default, and has them when a glob in
      `extractionRoots` matches it
- [ ] A new route file added between two builds is in the second build's sheet
- [ ] A module reached through a dynamic import with a literal specifier, for
      example through `next/dynamic`, gives its rules
- [ ] A route with the edge runtime is styled
