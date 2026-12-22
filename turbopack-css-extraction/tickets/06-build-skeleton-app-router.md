# 06 — Build skeleton: a carrier sheet from `next build` in App Router

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** The first end-to-end path. In an App Router application with
`cssExtraction: 'carrier'`, `next build` emits a stylesheet that has the rules
of every module that the route files reach through relative imports. The config
wrapper registers the rules variant rule and the carrier rule, the plugin writes
the gather module, the rules variant loader compiles the module and returns its
rules and its followed imports, and the carrier loader builds the sheet. The
skeleton is allowed to compile a module two times; the compile memo comes next.

**Blocked by:**

- 01 — Probe both rule transports on bare fixtures, and keep the probes as a
  canary
- 03 — Return the import list from `transform()`
- 04 — One sheet builder for loaders, and the config surface of the feature

**Read:**

- `../spec.md` — sections "Mechanism", "Turbopack rules" and "Graph transport"
- the `## Result` of the graph probe ticket — first; a check that was red there
  changes this design

**Acceptance criteria:**

- [ ] A test application with a server component, a client component and a
      shared module builds, and the emitted CSS has the rules of all three
- [ ] The carrier's own content comes before the extracted rules
- [ ] The gather module is written into a project-root directory that ignores
      itself in git, and the application gets no new route
- [ ] A rules variant has no user code: a module with a top-level side effect
      does not run in the loader process
- [ ] Two modules that import each other build, and each rule is in the sheet
      one time
- [ ] A file that is not a transformable extension, requested with the rules
      query, gives an empty variant
- [ ] An error in one module's compile fails the build with a message that names
      that module.
      Throw it in the loader: Next.js does not name the file when a data module
      throws in its own code (decision in ticket 01)
- [ ] Loader tests cover the variant contract: own rules, followed imports, the
      seen-set
- [ ] A project root that the plugin cannot write to gives a named error
- [ ] Generated import specifiers work on the Windows CI leg
- [ ] The JavaScript loader in carrier mode uses the loader logger of Turbopack;
      the present read of the webpack compiler logger is always undefined under
      Turbopack
