# Draft ADR: under Turbopack the rules reach one sheet by two transports

Status: draft. Not in `docs/adr/` until it is approved and the gates in
[design.md](./design.md) section 9 pass.

## Context

Turbopack gives a loader one way to add CSS: an import in the loader's
output. It has no plugin lifecycle, no view of the finished stylesheet, no
shared memory between loaders, and no signal that all modules are compiled.
A warm disk cache does not run a loader again.

A StyleX sheet is correct only as one sorted, deduplicated sheet. Rules of
equal specificity (for example `:hover` and `:active`) are ordered by their
position, and a `defineConsts` value in an at-rule is not CSS before a
global substitution.

## Decision

Keep one `processStylexRules` call on a carrier stylesheet, so the sheet
text is the same as upstream. Bring the rules to it by:

- the **graph transport** in a build: the carrier loader imports a rules
  variant of every reachable module through `this.importModule`;
- the **ledger transport** in dev: the JavaScript loader writes rules to
  disk and the carrier loader reads them.

## Alternatives that were rejected

- **A `data:` URL import per module** (yak; the path Next.js tests). It has
  no side effect and no second pass. It cannot keep sheet parity: ties do
  not match upstream, a `defineConsts` at-rule cannot be emitted per module,
  and a first-loaded header is not guaranteed in production.
- **A specifier per rule** (vanilla-extract). The same order problem, and
  one module per rule per file.
- **A self-import with a query** (wyw-in-js). It compiles each module twice.
- **The ledger in a build.** A dependency never runs a loader again inside
  one build. The only barrier is `experimental.deferredEntries`, which is
  undocumented and needs a generated App Router route. It stays the
  fallback if the probe gate fails.
- **The graph transport in dev.** The first carrier request compiles every
  module that any route reaches, and each edit sends the full rules bundle
  again. Dev would lose the lazy compile per route.
- **A sheet written after compilation.** The emitted chunk keeps a name
  hashed from the placeholder, under an immutable cache header.
- **PostCSS with globs** (upstream's own Turbopack path). This is the double
  compile that the work exists to remove.

## Consequences

- Dev and build use different transports, so there are two paths to test.
  They share the compile memo, the sheet builder and the carrier loader.
- The build needs Next.js 16.4 and depends on `importModule` and
  `import.meta.glob` with a query. Both are documented, and neither carries
  a promise for Next.js 17.
- No tool uses the graph transport. Its first use from a CSS loader in the
  client context is unproven.
- Every reachable module gets a second loader visit in a build.
- In dev the CSS update follows the JavaScript update in a second pass.
- The sheet is a superset of the rules in use, as with the webpack plugin.
