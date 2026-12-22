# Map: StyleX CSS extraction under Turbopack

Label: wayfinder:map

## Destination

A locked decision and a draft `design.md` for one mechanism that extracts StyleX
CSS under Next.js with Turbopack. The spec is ready to hand to implementation.
This map makes markdown drafts only: no code and no proof. The issue spec and
the ticket drafts came later, on request, and are listed below. The proof is the first step of implementation, and the spec stays a
draft until that step passes.

The mechanism must meet all of these:

- One compile per module. The loader pass that transforms the code is also the
  pass that supplies the CSS. No glob walk over the code base.
- PostCSS as a tool is permitted only as a thin reader of rules already
  recorded. It must not compile and must not glob.
- The same sheet text as upstream `processStylexRules`. (The first form of
  this condition permitted an equivalent cascade in many chunks. Research
  showed that per-module CSS is not correct, and a later decision made
  sheet parity the condition.)
- The user selects layers or no layers. Priority order must hold in both
  modes, so the mechanism cannot depend on `@layer`.
- Runtime injection in dev is not permitted as the answer. (The first form
  of this condition was "the same mechanism in dev and in build". A later
  decision replaced it with two rule transports; see Decisions so far.)
- Dev server: a style edit reaches the browser through HMR without a restart.
- Production `next build`.
- App Router: rules from server-only modules reach the client stylesheet.
- `useCSSLayers` and the other `processStylexRules` options.
- Pages Router.
- It works on a released Next.js with no change from Vercel: 16.x (16.5.3 in
  production) and the version that deprecates webpack.

## Notes

- Domain: `packages/turbopack-plugin` (the Loader), `packages/nextjs-plugin`
  (the Turbopack entry), `packages/plugin-shared` (carrier stylesheet,
  cross-compiler registry), `packages/postcss-plugin` (the path to replace).
  Read each `CONTEXT.md` first and use its terms.
- Problem statement: the comment by Dwlad90 in
  https://github.com/vercel/next.js/discussions/103420#discussioncomment-20568391
  and https://github.com/facebook/stylex/issues/1140.
- Deprecation source:
  https://nextjs.org/blog/deprecating-webpack-support-as-nextjs-moves-to-turbopack
- Skills: `/grilling` and `/domain-modeling` for grilling tickets, `/research`
  for research tickets, `/prototype` for the proof.
- Research findings are files in `research/` beside this map. They are not on a
  `research/<name>` branch, because the tracker is a shared worktree.
- Read the installed Turbo and Next.js docs before a claim about their
  behaviour. Do not rely on memory.

## Decisions so far

Charting decisions (from the grilling rounds, not from a ticket):

- Rollout: opt-in through one option of `@stylexswc/nextjs-plugin/turbopack`.
  The PostCSS setup stays documented. Default in the next major release.
- The spec can change the Rust addon, for example a per-module CSS result
  from `transform()`.
- Ownership: `@stylexswc/turbopack-plugin` owns the loader and the CSS
  emission. `@stylexswc/nextjs-plugin` only registers the Turbopack rules.
  Shared rule handling stays in `plugin-shared`.
- Performance bar: a test asserts one compiler run per module and no glob. A
  measurement on a large fixture shows dev start, HMR latency and build time
  better than the PostCSS path. No fixed ratio.
- Output files: `design.md` only, with each claim it depends on marked verified
  or unverified. An ADR for the mechanism choice is a draft beside it.
- Sheet parity: the Turbopack path emits the same sheet text as upstream
  `processStylexRules`. So the primary candidate is a rule store plus one
  carrier sheet. A `data:` URL per module with a new order encoding is the
  fallback, only if the store cannot be complete without a walk.
- HMR: the CSS update can arrive after the JavaScript update, if there is no
  full reload and no manual refresh. The spec requires a measurement of the
  gap. A versioned specifier is the remedy.
- A sheet written after compilation and linked from a component is a
  fallback only. The spec must state what it loses (the PostCSS config,
  Lightning CSS, CSS chunking).
- The sheet builder can drop store entries whose source file no longer
  exists, by a `stat` on each recorded path.
- `text/css+isolated` can be used where available, for the fallback
  candidate only. Plain `text/css` is the base for 16.5.3.
- Build barrier, if graph collection fails: the spec can depend on
  `experimental.deferredEntries` with `onBeforeDeferredEntries`, with a
  guard. `compiler.runAfterProductionCompile` checks that the emitted sheet
  has a stamp that matches the full store and fails the build if not. Check
  again on each Next.js minor and on 17.
- Pages Router is a must-have for a project with both directories. For a
  Pages-only project the stub route is unverified until the first
  implementation step tests it; PostCSS stays the documented path if it
  fails.
- The plugin creates the stub route and the stamp file automatically. The
  user does not add them by hand.
- Store entries of modules no longer imported stay by default. One option
  clears the store before a build.
- The first implementation step is three gates: barrier (cold build, and
  warm build with one edited module), cache (delete the store, every loader
  runs), HMR (gap with 5,000 store entries). If the barrier gate fails, the
  feature stops and the PostCSS path stays.
- Speed bar, replaces the earlier one: build time and HMR time are measured
  and must be faster than the webpack plugin path, not only faster than the
  PostCSS path.
- Shape: graph transport in a build, ledger transport in dev. This reverses
  the earlier "same mechanism in dev and build". The store-plus-barrier
  build is the fallback if the probe gate fails.
- Graph collection is inside "no glob walk": it lists route file names and
  visits each reachable module a second time with no compile.
- Version floor 16.4, with a named error below it.
- Options: `cssExtraction: 'postcss' | 'carrier'`, default `'postcss'`;
  `carrierCss`; the sheet options move to the plugin options.
- Packages followed: `transpilePackages` plus an explicit list. The answer
  was "all needed packages"; automatic detection is an open point in the
  spec.
- Extra roots: one option, passed to the same `import.meta.glob`.
- Issue draft: [spec.md](spec.md) is the feature spec in the form of a
  GitHub issue. It is not published and has no tickets.
  [design.md](design.md) keeps the paths and the section numbers.
- Ticket drafts: [tickets/README.md](tickets/README.md) lists 15 drafts for
  the implementation. None is published. They are not in `issues/`, which
  holds this map's decision tickets.

From tickets:

- [The StyleX upstream position and what correct rule order needs](issues/03-stylex-upstream-and-rule-order.md)
  -- upstream has no one-pass Turbopack path (loader plus PostCSS, merged
  2026-12-16). Order inside a priority level depends on position in one
  sorted, deduplicated sheet, and `@layer` per level does not restore it. One
  CSS module per JS module is not correct without an order encoding that
  upstream does not have. Constants also need a global pass.
- [Turbopack loader surface and the webpack deprecation schedule](issues/01-turbopack-loader-surface.md)
  -- Next.js 17 removes webpack in early 2027. A loader can return an ESM
  `import "data:text/css,..."`, and Next.js tests that path in both routers.
  There is no `emitFile`, loaders run in separate processes with no shared
  state, and a warm disk cache skips the loader, so a side-effect store is
  not rebuilt. CSS order follows import order and deduplication is per
  module. Canary adds `text/css+isolated` for compile-time CSS-in-JS.
- [How other zero-runtime CSS tools emit CSS under Turbopack](issues/02-prior-art-css-in-js-on-turbopack.md)
  -- every tool makes the JS loader add an import that resolves to CSS. Four
  families: a specifier per rule (vanilla-extract), a `data:` URL per module
  (yak), a self-import with a second compile (wyw-in-js), and recorded rules
  plus a placeholder sheet (devup-ui, Kuma UI). Only the last gives one sorted
  sheet, and its shipped forms need a production walk because Turbopack gives
  no "all modules compiled" signal. No tool meets all our conditions.
- [Can a rule store and a carrier sheet be complete without a walk](issues/07-store-and-carrier-under-turbopack.md)
  -- by source reading only, not by a run. Build: a dependency never runs a
  loader again inside one build; the one barrier is the experimental
  `deferredEntries` plus `onBeforeDeferredEntries` (16.2 and later, App
  Router route needed). `runAfterProductionCompile` can only patch an emitted
  chunk. Cache: `.next` cannot be a tracked dependency; a store id in the
  loader options forces a full run when the store is lost. Races: one file
  per module, written by rename. HMR lag is open and grows with app size.
  Dead store entries cannot be found without a read per entry.
- [Can StyleX rules keep their order without a position in one sheet](issues/08-position-independent-rule-order.md)
  -- not with parity. At-rules repeat the class, so only rules of equal
  specificity depend on position (for example `:hover` against `:active`).
  An encoding exists for most classes, by design reasoning only, but a
  `defineConsts` value in an at-rule cannot be emitted per module, ties
  cannot match upstream, and a first-loaded header is not guaranteed in
  production. This corrects one example in the rule-order research.
- [Can the carrier loader collect rules through the module graph](issues/09-collect-rules-through-the-module-graph.md)
  -- by source reading only. `this.importModule` (16.3 and later) uses the
  context and rules of the calling module and its result is awaited inside
  the loader task, so in a build the carrier cannot return before its
  imports, and the disk cache restores rules as loader output. No barrier,
  stamp or stub route is needed. Roots can come from `import.meta.glob` with
  a query, which lists route file names. Costs: every reachable module gets
  a second loader visit, the first carrier request in dev compiles the whole
  reachable app, and each edit sends the full rules bundle again. A call from
  a CSS loader in the client context is not tested by anyone. No tool uses
  this pattern.
- [Choose the mechanisms to prove](issues/04-choose-the-mechanisms-to-prove.md)
  -- one carrier sheet with two rule transports. See [design.md](design.md) and
  [adr-draft.md](adr-draft.md).
- [Keep deduplication and priority order under the chosen mechanism](issues/05-rule-order-and-dedup-under-the-mechanism.md)
  -- one `processStylexRules` call on the carrier in both modes, so the
  order and the deduplication are upstream's own.

## Not yet specified

Nothing is left to decide before the spec. The open points are in
[design.md](design.md) section 11, and the gates in section 9 can send the work
back to a decision.

## Out of scope

- Shipping the feature, and implementation tickets. The map ends at the spec.
- [Prove the mechanism in the Turbopack example](issues/06-prove-the-mechanism-in-the-example.md)
  -- closed. The map makes drafts only; the proof is the first step of
  implementation.
- Turbopack outside Next.js.
- A mechanism that needs a new hook from Vercel. A proposal can be a side
  output, but the destination does not wait for it.
