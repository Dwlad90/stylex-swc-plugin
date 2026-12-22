# Can a rule store and a carrier sheet be complete without a walk

Status: resolved
Type: research

## Question

For the "recorded rules plus placeholder sheet" family: is there a way, on a
released Next.js 16.x with Turbopack, to build the sheet only after every
module's loader has run, without a walk over the sources?

- In `next build`, does a loader result that read a file or a directory
  (`addDependency`, `addContextDependency`) run again when that file changes
  during the same build? Is there any order or barrier between module tasks?
- Does `compiler.runAfterProductionCompile` run under Turbopack? When does it
  run relative to static generation, what can it read and write, and do files
  it writes under `.next/static` reach the deployed output?
- In dev, when a store file changes, how soon does the dependent CSS module
  update in the browser, and does it need a full reload?
- Where is the Turbopack disk cache, and can a store live and die with it?
- How do devup-ui and Kuma UI do each of these, and why did devup-ui need a
  prewarm?

Findings: `../research/07-store-and-carrier-under-turbopack.md`

## Answer

Findings: `../research/07-store-and-carrier-under-turbopack.md`. In short:

- Build: a dependency never starts a loader again in one build (no watcher).
  A warm build ships an old sheet with no error unless there is a barrier.
- A barrier exists: `experimental.deferredEntries` with
  `onBeforeDeferredEntries` (16.2.0+, undocumented, App Router routes only).
  It needs one run to confirm, and it has a cost.
- `runAfterProductionCompile` runs under Turbopack, after emit and before
  static generation. It can only patch an emitted chunk; the stale content
  hash is the main hazard.
- Dev: no full reload, but the carrier is a second pass, so HMR lag is open.
  `.next` cannot be watched and `node_modules` adds a 200 ms delay.
- Disk cache: a store id in the loader options closes "store lost"; dead
  entries stay open. Worker races are closed.
