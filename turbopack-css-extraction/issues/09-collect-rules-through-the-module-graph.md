# Can the carrier loader collect rules through the module graph

Status: resolved
Type: research

## Question

Can the carrier stylesheet's loader get every module's rules through a real
dependency edge in Turbopack, in place of a side-effect store and a barrier?

The idea: the carrier loader calls `this.importModule` on a module that
gathers rules. Each source module has a second variant (a query such as
`?stylex-rules`) whose loader returns a data module: its own rules plus a
re-export of the same variant of each of its imports. The disk store is then
only a memo that prevents a second compile, and correctness comes from the
graph.

- What does `this.importModule` do under Turbopack: which asset context and
  rules apply to the imported graph, is the result a tracked dependency, does
  a change in a leaf run the carrier again in the same pass in dev, and how
  does the disk cache treat it? Can a loader on a CSS rule call it?
- How can the roots be named without a walk: App Router routes, Pages Router
  pages, dynamic imports? Is `require.context` or another graph-side listing
  available, and what does it cost?
- What does a second loader visit cost for a module with no StyleX import?
- Does any tool use this pattern under Turbopack?

Findings: `../research/09-collect-rules-through-the-module-graph.md`

## Answer

Findings: `../research/09-collect-rules-through-the-module-graph.md`. By
source reading only; nothing was run.

- `this.importModule` (16.3.0+, documented, one e2e test) resolves in the
  asset context of the calling loader's module, so `turbopack.rules`, the
  query and `resolveAlias` apply. It is awaited inside the loader task: a
  real dependency, no barrier in `next build`, and rules survive the disk
  cache as loader output. A CSS loader can call it (client context in App
  Router; no upstream test for that case).
- Dev: same file event as the JS update, no stamp; not atomic, gap unmeasured.
- Roots: `import.meta.glob` with `eager` and `query`. Not `require.context`.
- Costs: one more loader run per reachable module, eager compile of all
  routes' variants at dev start, all rules sent to the loader process per
  carrier run, a memo race for "one compile". No tool uses the pattern.
