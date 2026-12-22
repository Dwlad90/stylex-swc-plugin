# Collect rules through the module graph with `this.importModule`

Research for ticket `../issues/09-collect-rules-through-the-module-graph.md`.
Date of research: 2026-12-22.

## How to read this file

- **VERIFIED** = I read the source that owns the fact (key and lines given).
- **UNVERIFIED** = inferred from that source, or it needs a run. Nothing here
  was run: no build, no test, no dev server.
- Source keys such as `[R1]` are in the table at the end. Next.js line numbers
  are for tag `v16.5.3` (commit `975316f40fa3`) unless the text gives a tag.
- Terms. "Carrier" = the placeholder CSS file whose loader returns the sorted
  sheet. "Variant" = a source module requested with a query such as
  `?stylex-rules`; its loader returns a small data module. "Rules graph" = the
  graph of variants that the carrier loader imports. "Roots module" = the one
  module that imports the variant of each route file.
- This file does not select a mechanism. It gives what the source permits and
  what it costs.

## 1. Summary

| Question                                                             | Verdict                                                                                                                                                                      | Mark                                                                  |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1a. Which context and rules apply to the imported graph              | The asset context of the module that the loader runs on. `turbopack.rules`, `resolveAlias` and the query apply                                                               | VERIFIED (source and a Next.js e2e test)                              |
| 1b. Is the result a tracked dependency                               | Yes. The import runs inside the loader's own task                                                                                                                            | VERIFIED by structure; UNVERIFIED by a run                            |
| 1c. Does a leaf change run the carrier again in the same pass in dev | Yes for "same file event, no stamp, no second batch". Not atomic with the JS update, and the carrier can run two times                                                       | Needs an experiment                                                   |
| 1d. How does the disk cache treat it                                 | Rules are loader output, so the cache restores them. No side effect is needed                                                                                                | VERIFIED by structure; one maintainer statement; no run               |
| 1e. Can a loader on a CSS rule call it                               | Yes by source reading. In App Router it then runs in the client context                                                                                                      | VERIFIED for the API; the client-context case needs an experiment     |
| 2. Roots without a walk                                              | `import.meta.glob` with `query` and `eager` lists route files graph-side. It is a directory listing by Turbopack, not a compile of each file. `require.context` has no query | VERIFIED that the feature exists; the combination needs an experiment |
| 3. Cost of a second visit for a module with no StyleX                | One more loader run per reachable module, with no bail-out in Rust possible. Size not measured                                                                               | Needs an experiment                                                   |
| 4. Does a tool use this pattern under Turbopack                      | None found                                                                                                                                                                   | VERIFIED for eleven cloned tools; search of GitHub gave no result     |

The build barrier problem goes away by structure: the carrier loader waits for
its imports, so there is nothing to signal. The HMR update starts from the
same file event as the JS update. The price is a second graph of small
modules over the whole app, one extra loader run per module, and the full set
of rules sent to the loader process on each carrier run.

Largest risks, in order:

1. Dev start-up is eager. The first request for the carrier compiles the
   variant of every module that any route reaches (section 3.3).
2. A module that the variant rule does not match is bundled as real code and
   run in the loader process (section 4.1).
3. Two compiles per changed module, unless a memo removes one, and the memo
   has a race (section 4.2).
4. The client-context case has no test upstream (section 2.5).

## 2. Question 1: what `this.importModule` does

### 2.1 The mechanism (VERIFIED)

- JS side: `importModule(request, options?, callback?)`. The `options`
  argument is not read. An absolute path becomes a path relative to the
  directory of the resource. The call sends `{type: 'importModule',
  lookupPath, request}` to Rust and gives the answer to `evaluateBundle`
  [L1] lines 410-456.
- Rust side [R1] lines 960-1088:
  1. Resolve the request with `esm_resolve`, from an origin made of
     `self.asset_context` and the resource directory (lines 966-975).
  2. Build a module graph from that one module and all its dependencies
     (lines 992-1005).
  3. Make "a full Node.js bundle using the real runtime" with the loader's
     own chunking context (lines 1007-1025).
  4. Read the content of each output asset and send it back: `.js` as text,
     other files as base64, source maps skipped (lines 1027-1087).
- JS side again: the chunks are compiled with `vm.compileFunction` and run in
  memory in the loader process. A relative `require` reads the chunk map. A
  bare `require` goes to the real Node.js `require`. The module cache is new
  for each call [L2] lines 32-101.
- Docs: "`importModule` - Partial support: the `options` argument is
  ignored" [D1] line 74. So it is a documented loader API, not an
  experimental flag.
- Versions: added by PR 89630, merged 2026-03-19 [P1]. The merge commit is
  not in `v16.2.0` and is in `v16.3.0` (GitHub compare API). The handler in
  `v16.4.6` uses the same `self.asset_context` (that tag, lines 937-979).
  VERIFIED.

### 2.2 Which asset context and which rules apply (VERIFIED)

- `self.asset_context` is the context that processes the module the loader
  runs on. `WebpackLoadersProcessedAsset::process` passes it on [R1] line
  514, and it comes from the `module_asset_context` argument of the source
  transform call [R4] lines 724-727 and 817-820.
- It is not the loader evaluation context (`evaluate_context`, layer
  `webpack_loaders`, [R4] lines 691-699). So the imported graph gets the
  rules of the app, not the rules of the loader runtime.
- The PR text says the same: "Rust resolves the module using Turbopack's full
  resolver (with aliases, loader rules, etc.)" [P1].
- The e2e test `test/e2e/app-dir/webpack-loader-import-module` proves it for
  the RSC context [T1]:
  - "loader rules: importModule on file requiring custom loader" and "loader
    rules: dependency of importModule target needs custom loader" (test lines
    25-28). The rules are plain `turbopack.rules` entries with `as: '*.js'`
    (config lines 17-29).
  - "resolveAlias: importModule with alias as request" (lines 21-24).
  - "importModule shares modules with the app: the module that the loader
    also imports is processed as often as one only the app imports, not once
    more for the loader" (lines 51-58).
- The query survives. `Request::parse` splits the query from a relative and
  from a bare specifier and keeps it [N1] lines 192-198 and 239-245. The
  `query` rule condition then matches it (ticket 01, section 4.2). So
  `import './b?stylex-rules'` inside a variant gets the variant rule again.
  VERIFIED for each part; UNVERIFIED as a chain.
- A rule with `type: 'ecmascript'` stops rule matching: "Once a ModuleType is
  determined, we stop processing further rules" [R4] lines 849-864, and the
  docs: "`type: 'ecmascript'` selects the JavaScript module type directly.
  Turbopack does not evaluate any further rules for that module" [D1]
  "Module types". Loaders in the same rule run first. So a variant rule with
  `type: 'ecmascript'` keeps later user rules (for example a Babel loader on
  `*.tsx`) off the data module. A user rule placed before it still runs.
- The reference type of the entry is the new
  `EcmaScriptModulesReferenceSubType::ImportModule` [R3] lines 54-56. Imports
  inside the graph are normal ESM imports.

### 2.3 Is the result a tracked dependency (VERIFIED by structure)

- The loader run is the task `evaluate_webpack_loader` [R1] lines 586-591.
  It calls `custom_evaluate`, which calls `pull_operation`, which awaits
  `evaluate_context.request(...)` for each request from Node.js [R2] lines
  591 and 796-799. The `ImportModule` arm awaits the resolve result, the
  graph, the chunk group and each asset content in that same task [R1] lines
  968-1053. A task depends on what it awaits. So the carrier loader task
  depends on each chunk of the bundle, and through them on each variant
  loader result.
- No `addDependency` call is involved. That matters: `addDependency` paths
  are reported after the run, with a known race [R1] lines 831-833. The
  import has no such window.
- A maintainer checked this by hand for PR 101937: "editing a lazy target
  re-runs only the importModule loader" [P2]. This is a statement in a PR,
  not a test.
- Limit: the reads in the handler are plain awaits, so they are eventually
  consistent. Only the loader arguments are read strongly consistent, and
  the source says why: "an eventually consistent read of the arguments could
  still return the previous values" [R2] lines 144-151 and 532-534. In dev a
  carrier run can thus see an old bundle and then run again. The final state
  is correct. UNVERIFIED how often this occurs.

### 2.4 Build, dev, and the disk cache

**Build: the barrier is not needed.** VERIFIED by structure.

- The carrier loader cannot return before each variant loader returned,
  because it awaits their output. A task that was never computed has no old
  value to return. This is a pull, not a signal.
- The warm-build failure of ticket 07 (section 2.1 there: one module changed,
  the carrier keeps the old sheet) does not apply. The changed source file is
  invalidated at start, the variant task of that file becomes dirty, and the
  carrier task depends on it through the bundle. The endpoint outputs are
  read strongly consistent (ticket 07, section 2.2, step 2). UNVERIFIED by a
  run.
- No `deferredEntries`, no stamp file, no generated file in the source tree.

**Dev: one file event, but not one message.** Needs an experiment.

- An edit of `Button.tsx` invalidates two loader tasks from the same file
  read: the JS loader of `Button.tsx` and the variant loader of
  `Button.tsx?stylex-rules`. The second leads to the carrier. There is no
  stamp, no second watcher batch and no wait for the JS loader to write a
  store. VERIFIED by structure.
- The CSS chain is longer than the JS chain: variant loader, graph, chunk,
  carrier loader with the import and the sort of the full sheet, CSS parse,
  the user's PostCSS config, chunk update. So the CSS update can still reach
  the browser after the JS update. The two are different chunk updates.
  UNVERIFIED: the size of the gap and if Next.js sends them in one message.
- The gap no longer includes the JS compile and the 10 ms batch (ticket 07,
  section 3.4). It still grows with the size of the app, because the full
  bundle and the full sheet are made again on each edit.

**Disk cache: rules are output, not a side effect.** VERIFIED by structure.

- The variant's rules are in the code that its loader returns. That value is
  the cached value of the task (ticket 01, section 6.1). A restored cache
  gives back the rules with no loader run. The "store lost" case and the
  "dead entries" case of ticket 07 (section 3.2) do not exist: there is no
  store to lose, and a module that no route reaches is not in the graph.
- A maintainer statement for PR 101937: "a restart with the persistent dev
  cache re-runs no loaders (checked on an earlier build of this fix, before
  the final refactors)" [P2]. Not a test.
- A change of the loader's own code or options still needs the techniques of
  ticket 01, section 6.1 (`addBuildDependency`, a version in the options).

### 2.5 Can a loader on a CSS rule call it

**Yes by source reading.** The client-context case needs an experiment.

- The loader context object is the same for each resource type. There is one
  builder and `importModule` is always in it [L1] lines 408-456. VERIFIED.
- Which context the carrier loader gets:
  - App Router: the RSC context has a transition rule for plain CSS ("Mark
    as client reference all regular CSS imports") that hands the source to
    the client transition [A1] lines 372-377 and 443-447, [A2] lines 499-532,
    [A3] lines 22-50. A transition makes a new context and calls
    `process_default` there [R5] lines 29-71, and the loaders run in
    `process_default` [R4] lines 817-820. So the carrier loader runs with
    the client context, and the rules graph is resolved and compiled in the
    client context. VERIFIED by structure.
  - Server contexts other than RSC ignore plain CSS: "Ignore all non-module
    CSS references" [A4] lines 55-71. The carrier loader does not run there.
  - Pages Router: the carrier is imported from `_app` and is processed in the
    Pages client context. Not traced line by line. UNVERIFIED.
- Result: one rules graph per client context. A server component's variant
  is compiled in the client context. That is safe only because the variant
  output is a data module: it has no `'use client'`, no `server-only` import
  and no React code. Rule conditions are matched on the original source
  (ticket 01, section 4.1), but the directive checks work on the parsed
  loader output. UNVERIFIED as a whole.
- Not tested upstream: the e2e test calls `importModule` from a loader on a
  `.ts` file in the RSC context [T1]. No test calls it from a CSS loader or
  in the client context. The bundle is made by the Node.js chunking context
  of the loader runtime from modules of a browser context. For a data module
  this is expected to work. UNVERIFIED.
- An app with both routers has two client contexts. The loader result is
  keyed by the asset context (ticket 01, section 7), so each shared module's
  variant would be compiled two times. UNVERIFIED that the two contexts are
  different objects.

## 3. Question 2: how to name the roots

The carrier loader knows only its own path. The loader context has no issuer
and no route (ticket 01, section 7). So the roots need a list.

### 3.1 `import.meta.glob` (VERIFIED that it exists)

- Turbopack supports `import.meta.glob(patterns, options)` with `eager`,
  `import`, `query`, `base` and negative patterns [D2] lines 170-296, [G1]
  lines 39-54. There is no feature flag: the call is recognised during the
  normal analysis of each JS module [G2] line 2695.
- `query`: "Use the `query` option to append a query string to every import
  request" and "The query is passed through to the module rules" [D2] lines
  240-257. Source: `format!("{origin_relative}{q}")` [G1] lines 529-534.
- `eager: true` gives static imports ([G1] line 588: "eager matches are
  static imports").
- A pattern is relative to the importing file, or starts with `/` for the
  project root [D2] lines 184-197.
- The listing is `read_glob`, a tracked directory read in Rust with
  "directory-pruning file discovery" [G1] lines 462-463 and 605-612. It
  reads names. It does not read or compile the files. A new route file in
  dev changes the map and so the roots module. VERIFIED by structure.
- Versions: the file is in `v16.4.6` with the `query` option (local copy) and
  exists in `v16.3.0` (GitHub contents API, smaller file; `query` there was
  not read). It is not in `v16.2.0`.
- So a roots module can be, in outline:

  ```js
  export default import.meta.glob(
    ['/app/**/page.tsx', '/app/**/layout.tsx', '/pages/**/*.tsx'],
    { eager: true, query: '?stylex-rules', import: 'default' }
  );
  ```

  The real pattern list must follow `pageExtensions`, `src/`, and the App
  Router file conventions (page, layout, template, loading, error,
  global-error, not-found, forbidden, unauthorized, default). UNVERIFIED as a
  whole. It was not checked that the call works in code that a loader
  returned; the analysis runs on the parsed loader output, so no difference
  is expected.

- Where the roots module comes from: it must be a real file, because a
  loader rule never runs on a virtual source and no virtual module API
  exists (ticket 01, section 4.2). Options: a file shipped in the plugin
  package (then the patterns must be `/`-rooted), or the carrier file itself
  under a second query with a rule that returns JS. Both UNVERIFIED.

Is this a walk? It is a listing of file names below `app/` and `pages/`, done
by Turbopack, with one variant loader run per route file. It is not a compile
of each source file and it does not read `node_modules`. The docs warn about
the other case: "a broad pattern such as `import.meta.glob('/**/*.js')` walks
your dependencies as well and can take seconds" [D2] line 199. A human must
decide if a listing of route files meets "no glob walk over the code base".

### 3.2 `require.context`

It exists and reads a directory with a filter [C1] lines 51-164. It has no
query option (the file has no `query` handling). So it can only import the
real modules, which would bundle and run user code. Not usable for this.
VERIFIED.

### 3.3 What the roots cover, and what they cost

- Static imports and re-exports: the variant loader re-emits each import
  specifier with the query. Covered, if the compiler reports all of them.
- Dynamic imports with a literal specifier (`import('./x')`, `next/dynamic`,
  `React.lazy`): the variant can re-emit them as static imports, because
  the rules graph does not need lazy loading. Covered. A specifier with an
  expression is not covered. UNVERIFIED if a pattern request with a query
  works.
- Imports that another loader adds (MDX, a user's code generator) are not in
  the source that the variant loader reads, unless that loader also runs in
  the variant rule. Not covered by default.
- The graph is a superset of the real graph. It follows each import of each
  module with no tree shaking and no `optimizePackageImports`. A barrel file
  pulls in all its targets. The webpack plugin has the same property,
  because it records rules for each module that webpack loads.
- Resolution is done in the client context, also for server modules. A
  package with a `react-server` export condition can resolve to a different
  file than in the real server graph. Rare; UNVERIFIED effect.
- **Dev start-up is eager.** The roots module names all routes. The first
  request for the carrier CSS thus compiles the variant of each module that
  any route reaches, before the sheet can be served. Turbopack compiles the
  real modules route by route on demand; the rules graph cannot, as long as
  there is one sheet for the app. With the disk cache this cost is paid one
  time per module version. A sheet per route would make it lazy again, but
  two sheets on one page bring back the order problem of ticket 08. This is
  the largest cost of the idea. UNVERIFIED size.

## 4. Question 3: the cost of the second visit

### 4.1 Each reachable module needs the visit (VERIFIED by structure)

- A module with no StyleX can import a module with StyleX. So its variant
  must still return its import list. A `content` condition cannot skip it in
  Rust.
- Worse, a variant request that no rule matches is not skipped. It falls to
  the built-in rules and becomes the real module with the query in its
  identity. Its real imports (with no query) come with it. All of that goes
  into the bundle and is run in the loader process by `evaluateBundle`. So:
  - the variant rule must match each file that can receive the query (for
    example key `*` with the `query` condition), and return an empty module
    for a file type it does not understand; or
  - the variant loader must emit the query only on specifiers that it knows
    will hit the rule. It does not know the resolved file type of a
    specifier without `this.resolve`, which is one more IPC call per import.
- `node_modules`: following each bare specifier sends the query into every
  package. A terminal rule is possible with no loader, for example
  `{condition: {all: [{query: ...}, 'foreign']}, type: 'text'}` [D1], [M1]
  lines 213-226, but `text` puts the file content into the bundle. The other
  choice is to follow only relative specifiers, known aliases and an
  allow-list of packages. Each choice is UNVERIFIED.
- TypeScript: an import that is used only as a type and has no `type`
  keyword is removed by the real compile. If the variant re-emits it and the
  target has no JS file (a `.d.ts` only), the rules graph has a resolve
  error. The variant loader must drop the same imports as the TypeScript
  strip does. UNVERIFIED that the addon can report that list.
- Side-effect imports can be dropped. `turbopackInferModuleSideEffects` is on
  by default [D2] line 472, and an evaluation-only import of a module that is
  side-effect free resolves to `Ignore` when module fragments are on [S1]
  lines 736-745. A variant that only does `import './b?stylex-rules'` could
  lose `b`. A variant that uses a binding from each import does not have
  this risk, but must then be safe for import cycles (for example, export a
  function that is called after all modules are evaluated). UNVERIFIED if
  this removal applies inside the import bundle.

### 4.2 Cost list

Per module that any route reaches, per client context:

1. One loader run: an IPC round trip to a Node.js process from the pool. The
   docs: "Webpack loaders cost much more per file in Turbopack than in
   webpack, including loaders that inspect a file and return it unchanged"
   (ticket 01, section 3.4). The existing import bail-out in the JS loader
   does not help here.
2. One scan for imports. For a module with StyleX, one compile or one memo
   read. See the race below.
3. One more module in Turbopack: parse of the data module, one resolve per
   re-emitted import (a new request string, so not shared with the real
   graph), one chunk item.
4. Memory for the above in the task cache and in the disk cache.

Per carrier run (first load, and each edit of a reachable module in dev):

5. The graph and the Node.js bundle of all variants are made again where
   they changed. The granularity of that work was not read. UNVERIFIED.
6. All chunks are sent to the loader process as JSON over the socket, with
   no diff, then compiled with `vm.compileFunction` and run [R1] lines
   1036-1087, [L2] lines 32-101. The size is the size of all rules of the
   app as JS source. The module cache is per call, so nothing is reused.
7. The sort and print of the full sheet, then the CSS pipeline. The store
   design has this cost too.

Second compile and the memo race:

- The JS loader and the variant loader are two tasks on the same source.
  Each needs the compile result. With no memo there are two compiles per
  module version (and the JS loader already runs one time per context,
  ticket 01, section 7).
- A disk memo keyed by a hash of content and options lets the second task
  read the first one's result. Correctness does not depend on it. But both
  tasks start from the same file event with no order, so both can miss.
  "One compile per module" is then true most of the time in a cold build and
  not guaranteed. A test that asserts exactly one compiler run per module
  can fail by timing. UNVERIFIED how often.
- A shape with exactly one compile per context exists by source reading: a
  third variant holds the compile result as a module, and both the JS loader
  and the rules variant read it with `importModule`. It costs one bundle,
  one IPC answer and one `vm` run per module. UNVERIFIED and not costed.

Process effects:

- Evaluation happens in the pooled loader process. With data modules only,
  no user code runs. If section 4.1 goes wrong, user code runs there, with
  the loader's `globalThis`.
- An error in any variant (resolve error, loader error) is an error of the
  carrier. One broken import can remove the whole sheet. UNVERIFIED how the
  issue is reported.

## 5. Question 4: does any tool use this pattern

**None found.**

- The eleven clones made for ticket 02 (vanilla-extract `9ec8844`,
  wyw-in-js, next-yak, devup-ui, Kuma UI, Pigment, Griffel, Compiled,
  Plumeria, next-with-linaria, StyleX): no call of `this.importModule`. The
  three text matches are unrelated (`importModuleDynamically` of the Node.js
  `vm` API in wyw-in-js and devup-ui, a README link in next-yak). VERIFIED
  by search of the clones.
- vanilla-extract: its webpack plugin uses a child compiler
  (`packages/webpack-plugin/src/compiler.ts` line 105), not `importModule`.
  Its Turbopack plugin runs its own compiler inside the loader process and
  has no `importModule` call (ticket 02, section 3.2). VERIFIED. The text of
  PR 89630 names `@vanilla-extract/webpack-plugin` as a user of the API
  [P1]; the clone does not confirm that.
- GitHub code search for `this.importModule` with `turbopack` gave no
  result. An empty search is weak evidence.
- In the Next.js repository the only users are the e2e tests [T1] and, on
  canary, the `emitFile` tests.

So the idea has no prior art. The API itself has a test and a docs entry.

## 6. Smallest experiments

One fixture in `apps/nextjs-turbopack-example` answers most open points. No
StyleX compile is needed; a probe is enough.

1. **Chain and context.** Rule A: key `*`, condition `{query:
   '?probe-rules'}`, `type: 'ecmascript'`, a loader that scans import
   specifiers with a regular expression, appends its path to a log file, and
   returns a data module that uses a binding from each relative import. Rule
   B: `probe.css` with a loader that calls `this.importModule` on a roots
   file with `import.meta.glob(..., {eager: true, query: '?probe-rules'})`
   and returns `.probe{--n:<count>;--ids:"..."}`. Import `probe.css` from the
   root layout. Pass: `next build` gives a sheet with the count of all
   modules that the routes reach, server and client, and no user module is
   run (add a `throw` at the top level of one component file).
2. **Warm build.** Edit one leaf, build again. Pass: the sheet has the new
   value and the log shows one variant run.
3. **Dev.** Record the HMR messages for an edit of a leaf: the time between
   the JS update and the CSS update, the count of carrier runs, and if a
   reload occurs. Repeat with 5,000 generated modules for start-up time,
   edit latency and memory of the Next.js process.
4. **Pages Router.** The same carrier from `_app`, with and without an `app`
   directory.
5. **Hazards.** A package with `"sideEffects": false`; an import cycle; a
   type-only import of a `.d.ts`; a `.json` and a `.css` import in a visited
   module; a restart with the disk cache (no loader run expected).

## 7. Could not determine

1. Nothing was run. Each "by structure" verdict is a chain of verified
   steps that was not executed.
2. If `importModule` works from a loader on a CSS file in the client context
   (App Router and Pages Router). The source gives no reason against it; no
   upstream test covers it.
3. The size of the dev costs: eager start-up over all routes, the bundle
   transfer per edit, and the gap between the JS and the CSS update.
4. How often the carrier runs two times after one edit (eventual
   consistency), and if a stale first result reaches the browser.
5. If Turbopack drops a side-effect-only import inside the import bundle.
6. If the App Router and Pages Router client contexts are two contexts for
   this purpose.
7. If the Rust addon can report the import list after TypeScript elision,
   and the dynamic imports.
8. How an error inside the rules graph is shown to the user.
9. If the `query` option of `import.meta.glob` is in `v16.3.0`. It is in
   `v16.4.6`.
10. The future of the API. It is documented and tested, and PR 101937 and
    PR 102800 both extended it in late 2026, but no document promises it.

## 8. Side finding outside the ticket

`this.emitFile` now exists on canary. PR 102800 "Turbopack: support webpack
loader emitFile with sources referencing output assets" was merged on
2026-12-16 [P3]. Its merge commit is in tag `v16.6.0-canary.29` and is not in
`v16.5.3` (GitHub compare API; the `v16.5.3` runner has no `emitFile`
string). The text: "Files are written relative to the output directory of
the compiler that ran the loader" and "Files emitted by modules loaded with
`importModule()` are passed back to the importing loader". Ticket 01 says
that a loader cannot emit a file; that is true for 16.5.3 and no longer true
for canary. Not examined further here.

## Sources

Base for Next.js paths:
`https://github.com/vercel/next.js/blob/v16.5.3/<path>`.
Local copy read: `/private/tmp/claude-503/s/381824164924/scratchpad/t07/next`
(and `.../scratchpad/src/v16.4.6` for that tag).

| Key | Path or URL                                                                                                                        | Lines                                        |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| L1  | `turbopack/crates/turbopack-node/js/src/transforms/webpack-loaders.ts`                                                             | 408-456                                      |
| L2  | `turbopack/crates/turbopack-node/js/src/transforms/webpack-loaders-runtime.ts`                                                     | 1-102                                        |
| R1  | `turbopack/crates/turbopack-node/src/transforms/webpack.rs`                                                                        | 446-532, 586-591, 668-730, 826-882, 960-1088 |
| R2  | `turbopack/crates/turbopack-node/src/evaluate.rs`                                                                                  | 144-151, 528-600, 744-827                    |
| R3  | `turbopack/crates/turbopack-core/src/reference_type.rs`                                                                            | 49-70                                        |
| R4  | `turbopack/crates/turbopack/src/lib.rs`                                                                                            | 429-447, 691-728, 807-865                    |
| R5  | `turbopack/crates/turbopack/src/transition/mod.rs`                                                                                 | 29-71                                        |
| A1  | `crates/next-api/src/app.rs`                                                                                                       | 372-377, 420-448                             |
| A2  | `crates/next-core/src/util.rs`                                                                                                     | 499-542                                      |
| A3  | `crates/next-core/src/next_client_reference/css_client_reference/css_client_reference_transition.rs`                               | 22-50                                        |
| A4  | `crates/next-core/src/next_server/transforms.rs`                                                                                   | 55-71                                        |
| N1  | `turbopack/crates/turbopack-core/src/resolve/parse.rs`                                                                             | 82-90, 176-245                               |
| M1  | `turbopack/crates/turbopack/src/module_options/module_rule.rs`                                                                     | 213-226                                      |
| G1  | `turbopack/crates/turbopack-ecmascript/src/references/import_meta_glob.rs`                                                         | 39-81, 451-543, 588, 603-700                 |
| G2  | `turbopack/crates/turbopack-ecmascript/src/references/mod.rs`                                                                      | 2695                                         |
| C1  | `turbopack/crates/turbopack-ecmascript/src/references/require_context.rs`                                                          | 51-164, 214-298                              |
| S1  | `turbopack/crates/turbopack-ecmascript/src/references/esm/base.rs`                                                                 | 736-745                                      |
| D1  | `docs/01-app/03-api-reference/05-config/01-next-config-js/turbopack.mdx`                                                           | 74, section "Module types"                   |
| D2  | `docs/01-app/03-api-reference/08-turbopack.mdx` (https://nextjs.org/docs/app/api-reference/turbopack)                              | 170-300, 472                                 |
| T1  | `test/e2e/app-dir/webpack-loader-import-module/` (`next.config.js`, `test-file-loader.js`, `webpack-loader-import-module.test.ts`) | whole files                                  |
| P1  | https://github.com/vercel/next.js/pull/89630 (merge commit `bdb2f2ce4dea`)                                                         | description                                  |
| P2  | https://github.com/vercel/next.js/pull/101937 (merge commit `b5903f2cb86c`, in `v16.5.0`, not in `v16.4.6`)                        | description                                  |
| P3  | https://github.com/vercel/next.js/pull/102800 (merge commit `5180cecc7edb`)                                                        | description                                  |
