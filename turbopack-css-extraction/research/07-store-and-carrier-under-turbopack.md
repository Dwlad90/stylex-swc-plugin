# Rule store and carrier sheet under Turbopack: can they be complete

Research for ticket `../issues/07-store-and-carrier-under-turbopack.md`.
Date of research: 2026-12-22.

## How to read this file

- **VERIFIED** = I read the source that owns the fact (key and lines given).
- **UNVERIFIED** = inferred from that source, or it needs a run. Nothing here
  was run: no build, no test, no dev server.
- Source keys such as `[N3]` are in the table at the end. Next.js line numbers
  are for tag `v16.5.3` (commit `975316f40fa3`) unless the text gives a tag.
- "Store" = one file per module with that module's rules, written by the JS
  loader. "Carrier" = the placeholder CSS file whose loader reads the store
  and returns one sorted sheet. "Stamp" = a small file that changes on each
  store write, used only to start an invalidation.
- This file does not select a mechanism. It gives what the source permits.

## 1. Summary

| Risk                              | Status                                                                    | Technique or gap                                                                                                                                           |
| --------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Completion signal in `next build` | Closed by a known technique, with a cost; needs one experiment to confirm | `experimental.deferredEntries` + `onBeforeDeferredEntries` (16.2.0+, undocumented). Second option: `compiler.runAfterProductionCompile`, with open hazards |
| Disk cache skips loaders          | Closed by a known technique for "store lost"; open for dead entries       | Store on disk beside the cache, plus a store id in the loader options. No signal says which entries are dead                                               |
| Worker races                      | Closed by a known technique                                               | One file per module, atomic rename, a tracked read of a stamp before the store read                                                                        |
| HMR lag in dev                    | Open; needs an experiment for its size                                    | The carrier update is a second invalidation pass by design. Prior art closes it only with per-module CSS or runtime injection                              |

The largest new fact: Next.js has a two-phase build with a callback between
the phases. The pull request that added it gives this purpose: "allowing
external discovery of assets from compilation that can be used in building
these deferred entries" [P1]. No tool in ticket 02 uses it. devup-ui does not
contain the string `deferredEntries` or `runAfterProductionCompile` (grep on
the clone at `be88bff`). VERIFIED.

## 2. Answers to the ticket questions

### 2.1 Does a loader result run again when its dependency changes in a build

**No.** VERIFIED.

- `next build` creates the Turbopack project with `watch: { enable: false }`
  [N1] lines 78-80.
- Without a watcher, Turbopack invalidates all tracked paths one time, when
  the project starts, and never again [N2] lines 652-664.
- The Next.js source says it directly: "Build mode does not run a filesystem
  watcher, so force invalidation for the deferred source subtrees before
  compiling deferred entrypoints" [N3] lines 1613-1615.
- So `addDependency` and `addContextDependency` do nothing during one build.
  A carrier loader that read the store early keeps that result. A store file
  written 10 ms later does not start the carrier loader again.
- Dependency tracking itself is on in a build only when the file system cache
  is on or `deferredEntries` is set: `dependencyTracking: persistentCaching ||
  hasDeferredEntries` [N1] line 119. The cache is on by default [N4] lines
  2654-2655.
- Between two builds the dependency does work: the start-up invalidation makes
  Turbopack read each tracked file again, and a changed file starts the
  dependent loader. UNVERIFIED by a run; it follows from [N2].

This makes the warm build the bad case, not only the cold build. Example: one
module changed since the last build. The carrier's stamp is read again at
start, before the JS loader of the changed module runs. The stamp is
unchanged, so the cached carrier result is kept. Then the JS loader writes the
new rules. No watcher sees it. The build ships the old sheet with no error.
UNVERIFIED by a run; it follows from the three verified points above.

### 2.2 Is there an order or a barrier between module tasks

**No order. One barrier exists: deferred entries.** VERIFIED.

There is no order between loader tasks, and the carrier loader is one more
task. devup-ui states the same from experience: "Turbopack can request a CSS
module before it has scheduled every source loader" (ticket 02, section 3.8).

The barrier, `experimental.deferredEntries` and
`experimental.onBeforeDeferredEntries`:

- Types and text: "An array of paths in app or pages directories that should
  wait to be processed until all other entries have been processed" and "An
  async function that is called and awaited before processing deferred
  entries. This callback runs after all non-deferred entries have been
  compiled." [N4] lines 1796-1807.
- Added by PR 88347 "Experimental deferred entries handling", merged
  2026-02-03 [P1]. The merge commit is an ancestor of `v16.2.0` and not of
  `v16.1.0` (GitHub compare API). The same functions are in `v16.2.0`,
  `v16.3.0`, `v16.4.6`, `v16.5.3` and in `canary` at `e212a110cc96`.
  VERIFIED. The installed 16.4.6 package has it in `dist/build/
  turbopack-build/impl.js` and in the config schema. VERIFIED.
- It is not in the docs. A search of `docs/` at `v16.5.3` and of the
  installed `dist/docs` finds no match. The PR text calls it "just an
  exploration". VERIFIED. There is no promise that it stays.
- It has an e2e test that runs with Turbopack loaders: `test/e2e/
  deferred-entries` [T1]. The test config has a Turbopack loader that appends
  to a log file, and a callback that rewrites the deferred page source.

What the build does, in order [N3] lines 1486-1705:

1. It finds if a configured entry matches an App Router route. Only App
   Router route keys are checked (lines 1494-1516). If there is no `app`
   directory, or no match, there is no second phase and the callback never
   runs. A Pages Router page cannot be the deferred entry.
2. Phase 1: it computes the outputs of all non-deferred endpoints with a
   strongly consistent read (lines 1577-1608). Pages Router pages, middleware
   and instrumentation are in this phase (lines 1307-1310, 1424-1448). "Compute
   all outputs for this phase but do not emit to disk yet" (line 1738).
3. It calls and awaits the callback (line 1611, and [N5] lines 142-148).
4. It invalidates the tracked files below the source directory of each
   deferred route, and the tracked directory reads of all parent directories
   (lines 1616-1629, 1360-1422, and [N6] lines 449-518). It does not
   invalidate other paths.
5. Phase 2: it computes the deferred endpoints (lines 1646-1675).
6. It emits all outputs one time, from the non-deferred and the deferred set
   together (lines 1681-1695, 1754-1801). The non-deferred outputs are read
   again here, so a module that became dirty in step 4 is computed again
   before anything is written.

What this gives a store and a carrier:

- At step 3 each JS loader of each non-deferred route has completed (or its
  cached result was used). The store is complete for those routes. VERIFIED
  from the structure; UNVERIFIED by a run.
- The carrier loader ran in phase 1 with a store that was possibly not
  complete. It runs again only if a file it depends on is below a deferred
  route's source directory and has new content after the callback. An
  invalidated read that gives the same content does not start the dependent
  task. So the callback must write something there.
- Three shapes are possible. All are UNVERIFIED as a whole:
  1. A stamp file in the deferred route's directory. The callback writes a
     hash of the store to it. The carrier loader depends on it.
  2. The carrier file itself is in the deferred route's directory. The
     callback writes the sorted sheet into it. The build needs no carrier
     loader then.
  3. The store is in the deferred route's directory and the carrier uses
     `addContextDependency` on it. The callback only has to exist.
- The deferred route's own modules are compiled in phase 2, at the same time
  as the second carrier run. So the deferred route must have no StyleX of its
  own, or only modules that a non-deferred route also uses. A route handler
  (`route.ts`) has no layout, so it brings no shared modules. `Route::
  AppRoute` is accepted as a deferred entry (lines 1323-1333). VERIFIED.

Cost of this technique:

- An experimental, undocumented option, written by a Vercel engineer for an
  internal need (the PR links a private Slack thread).
- One real App Router route must exist only for this purpose, with a public
  URL, and a generated file in the source tree.
- A Pages Router project with no `app` directory gets no barrier. Whether an
  added `app` directory with one route handler is acceptable there is
  UNVERIFIED.
- The callback comes from a config that the build loads again with
  `loadConfig` [N1] lines 133-146. It must read its input from disk and not
  from memory of the first config evaluation. UNVERIFIED if that load is a
  cache hit.
- The carrier is processed two times in a cold build.

### 2.3 `compiler.runAfterProductionCompile`

- **It runs under Turbopack.** The call is after the `if (bundler ===
  Bundler.Turbopack) { ... } else { ... }` block, for both bundlers [N7] lines
  1971-2127. VERIFIED. The installed 16.4.6 package has it. VERIFIED.
- **When.** After `turbopackBuild()` returns, which is after
  `writeAllEntrypointsToDisk` and after the manifests are written [N1] lines
  183-292. Before type checking (line 2133) and before static generation
  (lines 3333-3354). The cache flush (`shutdownPromise`) still runs in the
  background at that time and is awaited at line 4984. The hook does not run
  in `--experimental-build-mode generate` (line 1971). VERIFIED.
- **Docs.** "executes after production build compilation finishes, but before
  running post-compilation tasks such as type checking and static page
  generation" and it receives `distDir` and `projectDir` [D1]. The migration
  guide names it for "work that only needs compiled artifacts" [D2] line 369.
  VERIFIED.
- **What it can read and write.** It is a plain async function in the build
  process [N8]. It has full Node.js access. An error from it stops the build.
  All loaders have completed, so the store is complete. VERIFIED.
- **Do files under `.next/static` reach the output.**
  - `next start` lists `.next/static` at start and serves each file found
    [N9] lines 343-352, with `Cache-Control: public, max-age=31536000,
    immutable` [N10] lines 725-743. VERIFIED.
  - `output: 'export'` copies the `.next/static` directory [N11] lines
    382-392. VERIFIED.
  - Vercel: the builder takes the files of `<outputDirectory>/static` [V1]
    line 246, and gives the immutable header only to known subdirectories
    (`chunks`, `css`, `media`, ...) [V1] lines 1216-1228. VERIFIED on `main`
    at `1171826449`; not traced to the upload step.
  - `output: 'standalone'` was not read.
- **But nothing refers to a new file.** A file that the hook adds is in no
  manifest, so no page loads it. The hook is useful only if it changes a CSS
  chunk that Turbopack already emitted for the carrier. Hazards of that,
  all UNVERIFIED and none tested by prior art:
  1. The chunk file name holds a content hash of the placeholder (ticket 01,
     section 5.4). The name does not change when the patched content changes.
     With the immutable header, a browser or CDN can keep an old sheet under
     the same URL after a new deployment.
  2. Production chunking can merge the carrier with other CSS, and Lightning
     CSS can drop or rewrite a marker. The hook must find the correct chunk
     and the correct range.
  3. `experimental.sri` hashes are made at compile time and would not match.
  4. The patched text skips Lightning CSS and the user's PostCSS config.
  5. The next build writes the placeholder chunk again, because the output
     file system is invalidated at start [N2] lines 667-672. The hook then
     patches again. This is correct but not incremental.

### 2.4 Dev: how soon does the carrier update, and does it need a reload

- **No full reload.** A changed CSS chunk is loaded as a new `<link>`, put
  after the old one, and the old one is removed on `load` [N12] lines 42-113.
  VERIFIED.
- **The path.** The watcher collects events in a batch that closes 10 ms
  after the last event [N13] lines 91-126. Then the read of the changed file
  is invalidated, the carrier loader runs, Turbopack parses the sheet, and
  the chunk update goes to the browser. VERIFIED for the steps; the total
  time is UNVERIFIED.
- **A store or stamp below `node_modules` is slower.** Next.js sets a matcher
  for "anything inside of a `node_modules` directory" that holds the batch
  open for 200 ms in place of 10 ms [N2] lines 696-697, [N14], [N13] lines
  682-691. Kuma UI's store is in `node_modules/.cache/kuma-ui` [K1] line 23.
  VERIFIED. This is also in `v16.4.6`.
- **A store or stamp below `.next` is never seen.** The dist directory root
  is a denied path of the project file system [N2] lines 542-568. A read of a
  denied path returns `NotFound` before an invalidator is registered [N6]
  lines 1009-1017. So `addDependency` on a file in `.next` gives no update in
  dev and no re-run between builds. VERIFIED.
- **A path outside the Turbopack root is an error**: "webpack loader path ...
  is outside configured roots" [N15] lines 247-254. VERIFIED.
- So the file that starts the carrier must be inside the root, outside
  `.next` and outside `node_modules`: a generated directory in the user's
  tree.
- **It is a second pass.** The JS module update and the carrier update start
  from two different file events. See section 3.4.

### 2.5 Where is the Turbopack disk cache, and can a store live and die with it

- Location: dev `.next/dev/cache/turbopack`, build `.next/cache/turbopack`
  [D3]. In source: `<output path>/cache/turbopack` [N5] lines 340-345.
  VERIFIED.
- Below it there is one directory per cache version (the Next.js version).
  At start, other directories in that folder are renamed with `__stale_` and
  removed: all of them on CI, all but the most recent one in other cases
  [N16] lines 34-130. A store directory put directly in `cache/turbopack`
  would be removed as an old version. VERIFIED.
- An invalidated cache is removed file by file inside its version directory
  [N17] lines 150-182. A store inside the version directory would die with
  the cache, but the directory name is internal and the database owns the
  directory. UNVERIFIED that foreign files are tolerated there.
- A store in `.next/cache/<name>` (build) shares the fate of the cache in the
  cases that matter: `rm -rf .next` removes both, and CI restores `.next/
  cache` as one unit [D3]. It does not share these cases: a Next.js upgrade
  (new cache version, store stays) and a cache invalidation marker.
  In both, all loaders run again and write the store again, so the store is
  complete, but entries of deleted modules stay.
- Dev and build use different caches. A store per mode is needed, or the
  build can use rules that only the dev session compiled.
- The store cannot be watched there (section 2.4). A stamp in a watched
  place is needed in addition.

### 2.6 How devup-ui and Kuma UI do each of these

| Point               | devup-ui `be88bff`                                                                                 | Kuma UI `6f07db1`                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Store               | Memory of one coordinator process; three JSON files in its dist dir for restart [U1] lines 590-604 | `node_modules/.cache/kuma-ui/<md5 of path>/`, files tagged with source mtime [K1] lines 11-25                    |
| Sheet scope         | One sheet, or one per file                                                                         | One per source file (`?file=`) [K2] lines 16-22                                                                  |
| Completion in build | Prewarm: extract each candidate source before Turbopack starts [U2] lines 59-70                    | Not needed: the CSS loader knows its one file and compiles it again if the store has no entry [K1] lines 104-125 |
| Warm cache          | Restores saved state; a hash of settings in loader options forces a re-run [U1] lines 1052-1061    | Same fallback compile                                                                                            |
| Races               | One process owns the state                                                                         | Atomic rename, three versions kept, retry on Windows [K1] lines 27-49                                            |
| HMR                 | Version in the import specifier, per-file mode only [U3] lines 590-612                             | Runtime `<style>` until the sheet arrives [K3] lines 1-8                                                         |

**Why devup-ui needed a prewarm.** VERIFIED from its comments:

- "In production builds the response of that call is what Turbopack bundles
  for the `devup-ui.css` module — there is no second chance" [U3] lines
  397-400. This is section 2.1 seen from a tool.
- The first answer was an idle timer. "the gap between Turbopack extraction
  'waves' in a 64-route landing build can exceed the previous 500ms, which
  caused the snapshot to capture only the early routes' styles" [U3] lines
  407-412.
- The second answer waits for a file set from a static import graph, and
  fails the build if a file never arrives: "it is NOT a Turbopack
  compilation-complete signal, so it ends the wait with an error, never with
  partial CSS" [U3] lines 474-478.
- The third answer, the prewarm, "makes the first snapshot independent of
  Turbopack scheduling" [U2] lines 59-70. It is a walk over the sources and
  a second place where each file is compiled.

Kuma UI has no completion problem because it has no global sheet. It is not
evidence for a single sorted sheet.

## 3. The four risks

### 3.1 Completion signal in build

**Closed by a known technique, with a cost. One experiment must confirm it.**

- Technique A: deferred entries (section 2.2). No walk over sources. Cost:
  experimental and undocumented; one App Router route and one generated file
  in the source tree; no path for a project with no `app` directory.
- Technique B: patch the emitted chunk in `runAfterProductionCompile`
  (section 2.3). No walk over sources, a documented hook, both routers. Cost:
  the five hazards of section 2.3; the stale content hash is the serious one.
- Without A or B the risk is open, and the warm build is wrong with no error
  (section 2.1).

Smallest experiment for A: in `apps/nextjs-turbopack-example` add
`app/stylex-barrier/route.ts`, set `deferredEntries: ['/stylex-barrier']`,
and a callback that writes `Date.now()` to `app/stylex-barrier/stamp.txt`.
Add a `.css` file with a loader that calls `this.addDependency(stamp)` and
returns `.probe{--t:<stamp text>;--n:<count of files in a log directory>}`.
Add a JS loader that writes one file per module to the log directory. Run
`next build` two times (cold, then warm with one module edited). Pass: the
emitted CSS of a normal page has the callback's stamp and the full count in
both runs.

Smallest experiment for B: same probe loaders, no deferred entry. The hook
finds the chunk by a marker and logs if the marker and the file name survive.
Then check two builds with different sheets for the same chunk file name.

### 3.2 Disk cache

**Two parts. "Store lost" is closed by a known technique. "Dead entries" is
open.**

- The fact: on a warm cache the JS loader does not run for an unchanged
  module (ticket 01, section 6). So the store must be on disk, and it must be
  present whenever the cache is present.
- Technique for a lost store: put a store id in the store and pass it as a
  loader option. The options are part of the cache key of each loader run
  (ticket 01, section 6.1, VERIFIED there). If the store is gone, the config
  makes a new id, each cached loader result is a miss, and all loaders run
  again. devup-ui does this with `stateKey`: "`stateKey` re-runs the loaders
  as well when a setting or the theme they were made under changes" [U1]
  lines 1052-1061. VERIFIED for devup-ui; UNVERIFIED for our case. Cost: a
  lost store gives a cold build.
- The same option must hold the plugin version, because a change of the
  loader's own code does not invalidate cached results (ticket 01, 6.1).
- The carrier result is cached too. It runs again only if a tracked file
  changed (section 2.1), so it needs the stamp on warm starts as well.
- Open: no signal tells which store entries are dead. A deleted module, or a
  module that no route imports now, keeps its entry, and its rules stay in
  the sheet. The loader runs only for changed modules, so it cannot mark the
  live ones. A check that each entry's source file exists removes deleted
  files only, and it is a read per entry. devup-ui has the same gap and
  drops "removed sources" only on restore [U1] lines 596-620.

Smallest experiment: build, then delete only the store and build again with
the store-id option; pass if all JS loaders run. Then build, delete one
module, build again; record that its rules are still in the sheet.

### 3.3 Worker races

**Closed by a known technique.** Cost: small.

- Loaders run in a pool of processes (ticket 01, section 6.3). One file per
  module means two modules never write the same file. A module compiled in
  two contexts writes the same rules to the same file.
- A write to a temporary name and then a rename gives the reader a whole old
  file or a whole new file. Kuma UI does this, with a retry for `EPERM`,
  `EACCES` and `EBUSY` on Windows [K1] lines 27-49. VERIFIED.
- A lost update in dev: dependencies from `addDependency` are registered
  after the loader ran, and the source says "there is a race condition where
  we may miss updates that race with the loader execution" [N15] lines
  831-833. A store write between the carrier's read and that registration is
  not seen.
- The fix for it: `this.fs.readFile` registers the read in Rust first, waits
  for it, and only then reads in Node.js [N18] lines 240-256, [N15] lines
  947-954 ("Still await the read though to cover at least one class of race
  conditions"). So the carrier reads the stamp through `this.fs.readFile`
  first, then reads the store. The JS loader writes its entry first, then a
  stamp with new content. Each later store write then starts the carrier
  again. VERIFIED for the API order; UNVERIFIED as a whole.
- The stamp content must differ on each write. An invalidated read with the
  same content does not start the carrier.
- This does not apply to a build. A build has no watcher (section 2.1).

Smallest experiment: the probe of 3.1 in dev, with 200 modules compiled at
one time by a cold route. Pass: the final sheet has all 200 entries with no
further edit.

### 3.4 HMR lag

**Open. Needs an experiment for its size.**

- An edit of module M gives two chains. Chain 1: M's file event, JS loader,
  JS chunk update. Chain 2: the stamp's file event (made by chain 1), 10 ms
  batch, carrier loader over the full store, Turbopack parse of the full
  sheet, the user's PostCSS config if one exists, CSS chunk update. Chain 2
  cannot start before the JS loader of chain 1 wrote the store. VERIFIED
  for the steps (section 2.4).
- Both tools saw the result. devup-ui: the rules "reached the browser in a
  second update, after the markup naming them: slower, and unstyled in
  between" [U3] lines 594-599. Kuma UI: "In client components the new class
  names can render before the updated stylesheet loads" [K3] lines 4-5, and
  the reverse order too: "Turbopack can run the CSS loader before the JS
  loader in the same update" [K1] lines 105-107.
- Their fixes do not transfer to one global sheet as they are. devup-ui puts
  a content version in the specifier so that "New content is a new module,
  which Turbopack compiles in the same pass as the markup naming it", but
  only for a stylesheet that "holds its styles alone" [U3] lines 601-604. A
  JS module does not know the hash of the global sheet. Kuma UI injects a
  `<style>` at run time, which the map does not permit as the answer.
- Only new atomic rules are late. Rules that were already in the sheet stay
  styled during the lag.
- The same lag applies to the first load of a route in dev. The route's
  modules are compiled on demand, the store grows, and the carrier is one
  pass late for the page that was just served. UNVERIFIED.
- The cost of chain 2 grows with the size of the app, not with the size of
  the edit: the full sheet is built, parsed and downloaded on each edit.
- `onBeforeDeferredEntries` is not an answer in dev. The dev server calls it
  after an update ends, behind a 500 ms debounce [N19] lines 670-684 and
  2516-2521. VERIFIED.

Smallest experiment: the probe of 3.1 in dev with a real page. Edit one
module so that it gets one new class. Record the time between the JS update
and the CSS update in the browser (two HMR messages), with the stamp in a
root directory and then below `node_modules`. Repeat with a store of 5,000
entries to see the growth.

## 4. Could not determine

1. Nothing was run. Each "UNVERIFIED as a whole" above is a chain of
   verified steps that was not executed.
2. Whether the non-deferred outputs are in fact computed again after the
   callback when only a stamp changed. The code reads them again (section
   2.2, step 6); the result was not observed.
3. The future of `deferredEntries`. It is experimental and undocumented in
   16.5.3 and on canary. Nothing says if Next.js 17 keeps it.
4. If the config that supplies the callback in a build is a second
   evaluation of `next.config` or a cache hit.
5. The size of the HMR lag, and the cost of a full-sheet rebuild per edit.
6. If a file added to a Turbopack cache version directory is tolerated.
7. A way to find dead store entries with no walk and no read per entry.
8. `output: 'standalone'` and the Vercel upload step for files that the
   post-compile hook changes.
9. If a Pages Router project accepts an added `app` directory with one route
   handler with no other effect. Ticket 01 notes that the Pages Router
   global CSS check runs only when there is no `app` folder.
10. `this.importModule` in the carrier loader was not examined as a way to
    read rules from compiled modules. It runs module code in the loader
    process and needs a list of entries.

## Sources

Base for `[N*]`: `https://github.com/vercel/next.js/blob/v16.5.3/<path>`.
Local copy read: `/private/tmp/claude-503/s/381824164924/scratchpad/t07/next`.

| Key | Path or URL                                                                                                                                                                                                                                | Lines                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| N1  | `packages/next/src/build/turbopack-build/impl.ts`                                                                                                                                                                                          | 67-147, 183-304                                                  |
| N2  | `crates/next-api/src/project.rs`                                                                                                                                                                                                           | 542-568, 652-672, 696-697                                        |
| N3  | `crates/next-napi-bindings/src/next_api/project.rs`                                                                                                                                                                                        | 1225-1250, 1298-1358, 1360-1422, 1424-1448, 1486-1705, 1708-1801 |
| N4  | `packages/next/src/server/config-shared.ts`                                                                                                                                                                                                | 1157-1164, 1796-1807, 2654-2655                                  |
| N5  | `crates/next-napi-bindings/src/next_api/turbopack_ctx.rs`                                                                                                                                                                                  | 142-148, 324-362                                                 |
| N6  | `turbopack/crates/turbo-tasks-fs/src/disk.rs`                                                                                                                                                                                              | 323-338, 408-518, 1009-1017                                      |
| N7  | `packages/next/src/build/index.ts`                                                                                                                                                                                                         | 1144-1145, 1970-2127, 2132-2139, 3333-3354, 4984                 |
| N8  | `packages/next/src/build/after-production-compile.ts`                                                                                                                                                                                      | 13-64                                                            |
| N9  | `packages/next/src/server/lib/router-utils/filesystem.ts`                                                                                                                                                                                  | 343-352                                                          |
| N10 | `packages/next/src/server/lib/router-server.ts`                                                                                                                                                                                            | 725-743                                                          |
| N11 | `packages/next/src/export/index.ts`                                                                                                                                                                                                        | 382-392                                                          |
| N12 | `turbopack/crates/turbopack-ecmascript-runtime/js/src/browser/runtime/dom/dev-backend-dom.ts`                                                                                                                                              | 42-113                                                           |
| N13 | `turbopack/crates/turbo-tasks-fs/src/watcher/mod.rs`                                                                                                                                                                                       | 91-126, 682-691                                                  |
| N14 | `turbopack/crates/turbopack-nodejs/src/fs.rs`                                                                                                                                                                                              | 8-21                                                             |
| N15 | `turbopack/crates/turbopack-node/src/transforms/webpack.rs`                                                                                                                                                                                | 247-254, 826-882, 947-954                                        |
| N16 | `turbopack/crates/turbo-tasks-backend/src/database/db_versioning.rs`                                                                                                                                                                       | 30-130                                                           |
| N17 | `turbopack/crates/turbo-tasks-backend/src/database/db_invalidation.rs`                                                                                                                                                                     | 11-16, 150-182                                                   |
| N18 | `turbopack/crates/turbopack-node/js/src/transforms/webpack-loaders.ts`                                                                                                                                                                     | 208-256, 588-597                                                 |
| N19 | `packages/next/src/server/dev/hot-reloader-turbopack.ts`                                                                                                                                                                                   | 620-684, 2427-2443, 2516-2521                                    |
| T1  | `test/e2e/deferred-entries/` (`next.config.js`, `entry-logger-loader.js`, `deferred-entries.test.ts`)                                                                                                                                      | whole files                                                      |
| P1  | https://github.com/vercel/next.js/pull/88347 (merge commit `6d05b8373b53`); follow-up https://github.com/vercel/next.js/pull/89967                                                                                                         | description                                                      |
| D1  | `docs/03-architecture/nextjs-compiler.mdx` (https://nextjs.org/docs/architecture/nextjs-compiler#runafterproductioncompile); installed copy `apps/nextjs-turbopack-example/node_modules/next/dist/docs/03-architecture/nextjs-compiler.md` | 286-305                                                          |
| D2  | `docs/01-app/02-guides/migrating/turbopack.mdx`                                                                                                                                                                                            | 331, 369                                                         |
| D3  | `docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackFileSystemCache.mdx` (https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackFileSystemCache)                                                         | whole page                                                       |
| V1  | https://github.com/vercel/vercel/blob/1171826449869b98c484b5932583f70cace3f924/packages/next/src/index.ts                                                                                                                                  | 246, 1216-1228                                                   |
| U1  | devup-ui `be88bff`, `packages/next-plugin/src/plugin.ts` (https://github.com/dev-five-git/devup-ui)                                                                                                                                        | 590-620, 847-930, 1052-1061                                      |
| U2  | devup-ui, `packages/next-plugin/src/prewarm.ts`                                                                                                                                                                                            | 59-80                                                            |
| U3  | devup-ui, `packages/next-plugin/src/coordinator.ts`                                                                                                                                                                                        | 395-425, 474-560, 590-612, 1133-1142                             |
| K1  | Kuma UI `6f07db1`, `packages/turbopack-loader/src/cssCache.ts` (https://github.com/kuma-ui/kuma-ui)                                                                                                                                        | 6-136                                                            |
| K2  | Kuma UI, `packages/turbopack-loader/src/cssLoader.ts`                                                                                                                                                                                      | 14-38                                                            |
| K3  | Kuma UI, `packages/turbopack-loader/src/devStyle.ts`                                                                                                                                                                                       | 1-76                                                             |
