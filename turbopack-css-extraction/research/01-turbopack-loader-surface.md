# Turbopack loader surface and the webpack removal schedule

Research for ticket `../issues/01-turbopack-loader-surface.md`.
Date of research: 2026-12-22.

## How to read this file

- **VERIFIED** = I read the source that owns the fact (file and line given).
- **UNVERIFIED** = inferred from that source, or not found. Nothing here was
  run. No build, no test, no dev server.
- Source references use short keys such as `[S3]`. The table at the end gives
  the URL, the tag and the lines.
- Three Next.js revisions were read:
  - `v16.4.6`, commit `54b876b6b161`. This is the version installed in
    `apps/nextjs-turbopack-example/node_modules/next`.
  - `v16.5.3`, commit `975316f40fa3`. This is npm `latest` (released
    2026-12-17).
  - `canary` at tag `v16.6.0-canary.29` for one new feature (section 4.3).
- Line numbers are for `v16.5.3` unless the text says a different tag.

## 1. Summary

1. A loader cannot emit a file. `emitFile` does not exist in the loader
   context of 16.4.6 or 16.5.3. VERIFIED.
2. A loader can return JavaScript that imports CSS as a `data:` URL:
   `import "data:text/css,<css>"`. Turbopack parses the `data:` URL in an ESM
   import, gives the module the content type `text/css`, and its built-in rule
   makes a global CSS module from it. Next.js has two e2e tests for this path,
   and the Pages Router "global CSS only in `_app`" check has an explicit
   exception for `data:` CSS. All of this is in 16.4.6 and 16.5.3. VERIFIED
   (the combination "loader output contains the import" was not run).
3. This gives one compile per module, no glob walk, and no second pass: the
   CSS travels in the module that made it.
4. On `canary` (tag `v16.6.0-canary.29`, merged 2026-12-21, not in a stable
   release) there is a new content type `text/css+isolated`. It is made for
   "a compile-time CSS-in-JS tool that emits unique, hashed class names". It
   is chunked like a CSS Module and class names are not renamed. VERIFIED.
5. Loaders run in a pool of Node.js child processes (default), up to one per
   CPU. Processes are reused. A module-level variable in the loader is thus
   per process, not per build. A loader cannot collect rules from all modules
   in memory. VERIFIED.
6. The loader result is a cached Turbopack task. The file system cache is on
   by default for dev (16.1) and build (16.3). On a warm start the loader does
   not run for an unchanged module. A side effect (write a file, fill a
   registry) does not happen again. Only the returned code and source map are
   restored. VERIFIED for the task structure; the warm-start behavior itself
   was not run.
7. Webpack is removed in Next.js 17, "early 2027". Next.js 16 is LTS "through
   late 2028". VERIFIED.

## 2. Webpack removal schedule

Source: [B1], published 2026-12-16.

- "In early 2027, Next.js 17 will make Turbopack the only bundler in Next.js
  and remove support for webpack." VERIFIED.
- "Next.js 16 LTS will receive critical bug fixes and security updates for at
  least 18 months after Next.js 17 releases in early 2027, extending support
  through late 2028." VERIFIED.
- Next.js 16.5 added "using custom versions of webpack with Next.js" for
  teams that stay on 16 LTS. VERIFIED (blog text only).
- The blog says nothing about a Turbopack plugin API. The migration guide
  says: "Turbopack does not support the webpack plugin API." [G1] VERIFIED.
- Correction to the wording in the request: Next.js 17 does not deprecate
  webpack, it removes it. The deprecation is the announcement itself, in the
  16.x line.
- The guide names our case directly. For "CSS-in-JS webpack plugins like
  WyW-in-JS or Linaria" it says to "check for a maintained Next.js and
  Turbopack adapter like `@wyw-in-js/nextjs`, which uses distinct Turbopack
  options". [G1] VERIFIED. Section 8 describes what that adapter does.
- Current versions on 2026-12-22: npm `latest` = 16.5.3, npm `canary` =
  16.6.0-canary.28, git tag `v16.6.0-canary.29` exists. VERIFIED (npm
  dist-tags, GitHub releases).
- Not determined: the exact release date of 17.0.0, and whether a 17 beta
  exists. Neither is published.

## 3. Loader context API

Turbopack runs loaders with the `loader-runner` library inside a Node.js
runner script. The script builds the context object by hand. [S1]

### 3.1 What exists (VERIFIED, [S1] lines 183-582)

| API                                                             | 16.4.6 | 16.5.3 | Note                                                                      |
| --------------------------------------------------------------- | ------ | ------ | ------------------------------------------------------------------------- |
| `getOptions()`                                                  | yes    | yes    | options are JSON only [D1]                                                |
| `async()`, `callback()`                                         | yes    | yes    | from `loader-runner`                                                      |
| `resourcePath`, `resourceQuery`, `resource`                     | yes    | yes    | from `loader-runner`; the query is passed in                              |
| `addDependency`, `addContextDependency`, `addMissingDependency` | yes    | yes    | from `loader-runner`; reported to Turbopack after the run (lines 588-595) |
| `addBuildDependency`                                            | yes    | yes    | line 205; the guide says 16.4+ [G1]                                       |
| `resolve`, `getResolve`                                         | yes    | yes    | lines 257-407; a subset of options, the others throw                      |
| `importModule`                                                  | yes    | yes    | lines 410-456; the `options` argument is ignored                          |
| `emitWarning`, `emitError`                                      | yes    | yes    | lines 408-409                                                             |
| `getLogger`                                                     | yes    | yes    | line 457                                                                  |
| `sourceMap` (boolean)                                           | yes    | yes    | line 197                                                                  |
| source map in and out                                           | yes    | yes    | second callback value, lines 650-661                                      |
| `mode`                                                          | yes    | yes    | `development` or `production`                                             |
| `target`                                                        | yes    | yes    | `node` or `web` only                                                      |
| `rootContext`                                                   | yes    | yes    | `process.cwd()` of the worker                                             |
| `fs.readFile`                                                   | yes    | yes    | tracked read                                                              |
| `fs.stat`                                                       | no     | yes    | added in 16.5                                                             |
| `utils.absolutify`, `contextify`, `createHash`                  | no     | yes    | added in 16.5                                                             |
| `version`, `_module`                                            | yes    | yes    | `_module` is a stub object                                                |

Note: the docs page that ships inside the installed 16.4.6 package says
"`importModule` - No support" [D2], but the 16.4.6 source has it ([S1] at tag
`v16.4.6`, line 376). The source is the authority. The 16.5.3 docs say
"Partial support: the `options` argument is ignored" [D1].

### 3.2 What does not exist (VERIFIED by absence in [S1], and by [D1])

- `emitFile`. Docs: "`emitFile` - No support" in both versions.
- `loadModule`. Docs: "No support".
- `_compiler`, `_compilation`. Not in the context object. Our loader reads
  `this._compiler?.getInfrastructureLogger(...)`. Under Turbopack this is
  always `undefined`, so the logger is never used. `getLogger()` is the
  equivalent that exists.
- `cacheable(false)` has no effect. `loader-runner` accepts the call, but the
  runner never reads the `cacheable` field of the result ([S1] lines
  583-667). Turbopack always caches the result.
- Synchronous `fs` methods, and `fs` methods other than those listed.

### 3.3 A dead path that looks like `emitFile`

The Rust type for the loader result has a field `assets:
Option<Vec<EmittedAsset>>` ([S2] lines 87-94), and the code converts it to
virtual sources (line 564). The JS runner never sends an `assets` value ([S1]
lines 650-661), and no code reads the converted list. PostCSS uses the same
helper for real. So the structure for emitted assets is there, but a loader
cannot reach it. VERIFIED. It is a possible place for a future upstream
change; it is not usable today.

### 3.4 Limits from the docs

- "Only loaders that return JavaScript code are supported. Loaders that
  transform files like stylesheets or images are not currently supported."
  [D1] The source is less strict than this sentence: see 4.4.
- "Options passed to webpack loaders must be plain JavaScript primitives,
  objects, and arrays." [D1]
- "Webpack loaders cost much more per file in Turbopack than in webpack,
  including loaders that inspect a file and return it unchanged. A broad rule
  that bails out early is cheap in webpack but can noticeably slow down
  Turbopack builds." [G1] This applies to our loader: it bails out in
  JavaScript after the IPC round trip. A `content` condition (4.1) moves the
  bail-out into Rust.

## 4. Rules, conditions, and CSS made by a loader

### 4.1 How rules work (VERIFIED, [D1], [S3], [S4])

- The key of a rule is a glob. Without `/` it matches the file name; with `/`
  it matches the project-relative path ([S3] lines 69-81).
- `condition` supports `all`, `any`, `not`, and the operators `path` (glob or
  RegExp), `content` (RegExp on the file content), `query` (exact string or
  RegExp), `contentType` (glob or RegExp). `query` and `contentType` exist
  since 16.2.0 [D1].
- Built-in conditions: `browser`, `foreign`, `development`, `production`,
  `node`, `edge-light` ([S5] lines 52-68).
- "All matching rules are executed in order." [D1] User rules are placed
  before the built-in rules ([S3] lines 441-542).
- Each user rule gets two extra conditions that the user cannot remove ([S3]
  lines 483-484):
  - `not(ResourceIsVirtualSource)`: a loader rule never runs on a
    `VirtualSource`.
  - a CSS Module reference condition (not relevant for JS files).
- `as: '*.ext'` renames the module. After a rename, the rules are evaluated
  again from the start for the new name, and the rule that did the rename is
  skipped ([S4] lines 817-847).
- `type` sets the module type directly (`css`, `css-module`, `ecmascript`,
  ...), since 16.2.0. [D1]
- Conditions are matched against the original source, not against the output
  of an earlier loader ([S4] line 811: `rule.matches(source, ...)`).

### 4.2 Can a rule match a virtual resource, a query string, a data URL?

- **Query string: yes.** `{ query: /.../ }`. The query is part of the module
  identity, and the loader receives it as `this.resourceQuery` ([S2] line
  523, [S1] line 185). The file before the `?` must exist on disk: the query
  does not make a virtual module. VERIFIED.
- **Data URL: yes, by content type.** A `data:` request becomes a
  `DataUriSource`. Its identity is `<directory of the importer>/data:<6 hex
  digits>` plus the content type ([S6] lines 61-75). `{ contentType:
  'text/css' }` matches it. It is not a `VirtualSource`, so a loader rule can
  run on it. VERIFIED.
- **Virtual resource: no.** There is no API to register a virtual module from
  `next.config`, and loader rules skip `VirtualSource`. The guide's answer to
  `webpack-virtual-modules` is "Generate modules on disk before `next dev` or
  `next build`". [G1] VERIFIED.
- **Webpack inline syntax (`!loader!./file`): not found.** The request parser
  [S7] has no branch for `!`. UNVERIFIED (absence only). The Turbopack
  equivalent is the import attribute form, since 16.2.0:
  `import x from './f' with { turbopackLoader: '...', turbopackLoaderOptions:
  '<json>', turbopackAs: '*.css' }` [D1], [S4] lines 647-798. VERIFIED.
- **`resolveAlias`**: maps a specifier to another specifier or file. It does
  not create content. [D1] VERIFIED.

### 4.3 Can a loader return JavaScript that imports CSS it made?

Yes. There are four ways. The first is the one Next.js tests and extends.

**A. `data:` URL import (recommended by the evidence).**

```js
import 'data:text/css;base64,<base64 of the css>';
// or URL-encoded: import "data:text/css,<encodeURIComponent(css)>";
```

- ESM imports parse `data:` URLs: `options.parse_data_uris = true` in the ESM
  resolve options ([S8] line 79). The CJS options do not set it, so
  `require("data:...")` does not work. VERIFIED.
- Accepted encodings: none (URL-encoded) and `base64`. Any other encoding is
  an error ([S6] lines 83-93). VERIFIED.
- Built-in rule: path ends with `.css` or content type starts with `text/css`
  gives a global CSS module ([S3] lines 994-1006). Content type that starts
  with `text/css+module` gives a CSS Module (lines 280-285). VERIFIED.
- Pages Router: the check "Global CSS cannot be imported from files other
  than your Custom `<App>`" has an exception: "We also allow data URL CSS
  imports (e.g. `data:text/css,...`) since they are mostly tooling-generated
  and co-located with the importing components" ([S9] lines 915-924; in
  16.4.6 at lines 842-845). PR [P2], merged 2026-03-03. VERIFIED.
- App Router: no such check exists; a CSS import from a server module becomes
  a CSS client reference ([S10]). VERIFIED that the mechanism exists; not
  traced end to end.
- Tests in the Next.js repository: `test/e2e/css-data-url-global-pages`
  (Pages Router, `import 'data:text/css,#styled{font-weight:700}'`) and
  `test/e2e/app-dir/css-modules-data-urls` (App Router, server and client
  component, `data:text/css+module`). Both carry the comment "CSS data urls
  are only supported in Turbopack". [T1] VERIFIED.
- PostCSS still runs on this CSS when the project has a PostCSS config: the
  PostCSS rule also matches `ContentTypeStartsWith("text/css")` ([S3] lines
  907-936). So each data-URL module costs one PostCSS evaluation if a config
  exists. Lightning CSS then parses and prints it. VERIFIED (rule), cost
  UNVERIFIED.
- UNVERIFIED: that an import _written by a loader_ behaves the same as one
  written by hand. The loader output is parsed as a normal module, so there
  is no reason for a difference, and the WyW loader also injects an import
  (section 8). It was not run.

**A2. `data:text/css+isolated` (canary only).**

PR [P1] "Turbopack: add text/css+isolated content type for pre-scoped CSS",
by a Turbopack maintainer, merged 2026-12-21, present in tag
`v16.6.0-canary.29`, not in 16.5.3. From the PR text:

- "for CSS whose producer has already scoped it, for example a compile-time
  CSS-in-JS tool that emits unique, hashed class names"
- "`data:text/css` is classified as global CSS. Global CSS may only share a
  chunk with stylesheets loaded by exactly the same set of pages. When pages
  use overlapping but different sets of components, almost every stylesheet
  ends up in its own file, so large pages load many small CSS files."
- "`data:text/css+module` renames local class names again."
- "`text/css+isolated` lets the producer say 'chunk this like a CSS Module,
  but don't rename it'."
- "Only the exact content type opts in."
- "Existing source transforms (e.g. PostCSS) still apply as they do for
  `text/css`."
- "Pages Router already allows `data:` CSS imports outside `_app`."
- "Because chunking may load the stylesheet on pages that don't import it,
  the producer is responsible for ensuring its selectors only match elements
  it owns. Ordering between stylesheets a page needs still follows the
  existing chunking heuristics."

VERIFIED (PR text, and the rule is in `module_options/mod.rs` at the canary
tag, lines 345-346). In 16.5.3 and earlier, `text/css+isolated` still starts
with `text/css`, so it falls through to the global CSS rule and works, only
without the better chunking. This makes one specifier valid on every version.
VERIFIED by the rule text; the PR test "near-miss" variant confirms the
fall-through on canary.

Not determined: which stable version gets [P1] (16.6.0 is the expected one;
no backport to 16.5.x is announced).

**B. Query import of a real file, with a second rule.**

The loader emits `import "./Button.tsx?stylex-css"`. A second rule with
`condition: { query: ... }` and `as: '*.css'` runs a loader on the same file
and returns CSS. This is what `@wyw-in-js/nextjs` does on Next >= 16.2
(section 8). It works with documented features only, but the source file is
compiled twice (once for JS, once for CSS), unless the CSS itself is carried
in the query string. It does not meet "one compile per module" as is.
VERIFIED that the features exist; UNVERIFIED as a whole.

**C. Import attributes.** The loader emits an import with `turbopackLoader`
and `turbopackAs: '*.css'`. Same idea as B, per import. 16.2+. Not run.

**D. Sidecar file on disk.** The loader writes `X.stylex.css` next to the
source and emits `import "./X.stylex.css"`. This is the WyW mode for Next <
16.2. It is a loader side effect, so the file system cache breaks it on a
clean checkout with a restored cache (section 6). It also puts generated
files in the source tree.

### 4.4 Loader that returns CSS

The docs say only loaders that return JavaScript are supported. The source
has explicit support for a CSS result: `is_redundant_rename` exists so that
`as: '*.css'` on `foo.module.css` keeps the CSS Module behavior ([S2] lines
159-170), and `type: 'css'` is a documented module type. So a loader on a
`.css` file, or a loader with `as: '*.css'`, is processed as CSS. VERIFIED by
source; the docs sentence is older than the code.

## 5. How Turbopack chunks, orders and deduplicates CSS

### 5.1 Two style types (VERIFIED, [S11], [S12])

- `GlobalStyle`: plain `.css` and `data:text/css`.
- `IsolatedStyle`: CSS Modules (and, on canary, `text/css+isolated`).

### 5.2 Order

- "The order of style chunk items is semantic (CSS cascade), so keep it."
  ([S13] lines 342-343). Style items are not sorted into a canonical order
  the way JS items are. VERIFIED.
- The order of style modules in a chunk group is the post-order of the module
  graph traversal from the entries, which follows JS import order ([S14]
  lines 66-117). The docs state the same for CSS Modules: "Turbopack will
  follow JS import order to order CSS modules which are not otherwise
  ordered." [D3] VERIFIED.
- A consequence: a stylesheet imported by a module comes before the
  stylesheets of the modules that import it later in the file, and the final
  order across a page depends on the import graph of that page. A producer
  that needs a fixed global order (StyleX priorities) cannot get it from
  import position. It must put the order into the rules themselves (`@layer`
  or a specificity step). UNVERIFIED as a design conclusion; it follows from
  the two verified points above and from the [P1] sentence about ordering.

### 5.3 Development (VERIFIED, [S13] lines 368-378, [S15] lines 268-284)

- No chunking config is set in development. All style items of a chunk group
  go into one CSS chunk, in order.
- When that chunk has more than one item and dynamic chunk content loading is
  on (it is in dev), Turbopack also makes one `SingleItemCssChunk` per item.
  This is what lets one stylesheet be replaced without a reload of the
  others.
- Docs: Fast Refresh "Updates JavaScript, TypeScript, and CSS without a full
  refresh." [D3]
- UNVERIFIED: HMR behavior for a `data:` CSS module when the JS module that
  holds it changes. The specifier text changes, so the old CSS module leaves
  the graph and a new one enters. No test for this was found. This needs a
  run.

### 5.4 Production (VERIFIED, [S14] lines 275-380, [S16], [S17], [D4])

- CSS chunking config: `max_merge_chunk_size: 100_000` bytes ([S17] lines
  668-675).
- Default algorithm ("loose"): start from a stylesheet, then add following
  stylesheets while no order dependency is violated and the size limit holds.
- "Global CSS must not leak into unrelated chunks": a global stylesheet is
  merged only with stylesheets that are loaded by exactly the same set of
  chunk groups ([S14] lines 147-171). Isolated stylesheets can be merged
  across different sets.
- `experimental.cssChunking: 'graph'` (Turbopack only) is a cost-based
  alternative with `requestCost` and `weightDistribution`. [D4]
- Chunk file names are content hashed (`ContentHashing::Direct { length: 13
  }`, [S17] line 676).

### 5.5 Deduplication

- "Styling must not be duplicated in the application." ([S16] lines 81-84).
  Deduplication is per module: one style module is put in one chunk, and
  chunk groups share that chunk. VERIFIED.
- There is no deduplication of rules inside or across stylesheets. If two
  data-URL modules both contain `.x1abc{color:red}`, the rule is emitted
  twice. UNVERIFIED (no rule-level pass was found in the chunk code; Lightning
  CSS minification inside one chunk was not read).
- Two `data:` imports are the same module only when the data, media type,
  encoding and the directory of the importer are all the same ([S6] lines
  24-39 and 61-75). The same CSS text imported from two directories gives two
  modules. VERIFIED.
- The identity of a data-URL module uses only the first 6 hex digits (24
  bits) of the content hash, per directory ([S6] lines 63-70). Many small
  data-URL modules in one directory raise the chance of two different
  stylesheets with the same identity path. The effect of such a collision was
  not determined. UNVERIFIED risk; relevant for a "one import per rule"
  design, not for "one import per module".
- For StyleX this matters: atomic rules repeat across modules. With one
  data-URL stylesheet per source module, the production CSS contains each
  shared rule once per module that uses it. Size cost was not measured.

## 6. Persistent cache and loaders with side effects

### 6.1 Facts (VERIFIED unless marked)

- The file system cache is on by default: dev since 16.1.0, build since
  16.3.0. Dev cache: `.next/dev/cache/turbopack`. Build cache:
  `.next/cache/turbopack`. Options: `experimental.
  turbopackFileSystemCacheForDev` and `...ForBuild`. [D5]
- The loader run is a normal cached task: `WebpackLoadersProcessedAsset::
  process` and `evaluate_webpack_loader` are plain `#[turbo_tasks::function]`
  ([S2] lines 446-447 and 586-591). Their value (code, source map) is
  serializable. Only the process pool itself is `serialization = "skip"`.
- The cache key of one loader run is: the source content, the path, the query,
  the loader list with options, `target`, `mode`, the source-map flag, and
  the asset context ([S2] lines 504-531).
- A run is invalidated by: a change of the source file; a change of a file,
  directory or env variable that the loader reported (`addDependency`,
  `addContextDependency`, `addMissingDependency`, `addBuildDependency`,
  `process.env` reads) ([S2] lines 820-882).
- A change to the loader's own code does not invalidate cached results. The
  code that did this is commented out: "TODO pass this into
  additional_invalidation again once we have proper pool handling" ([S2]
  lines 491-502 and 529). In 16.4.6 it is the same. A loader can protect
  itself with `this.addBuildDependency(<its own file or package.json>)`.
  VERIFIED (source); the protection idea is UNVERIFIED.
- Dependencies are reported after the loader ran: "there is a race condition
  where we may miss updates that race with the loader execution" ([S2] lines
  831-833).

### 6.2 What this does to a loader with side effects

- On a warm cache, the loader does not run for an unchanged module. Anything
  the loader did besides returning code (write a sidecar CSS file, add rules
  to an in-memory or on-disk registry, send to a server) does not happen in
  that session. UNVERIFIED by a run; it follows directly from 6.1.
- Failure case for a sidecar file: CI restores `.next/cache` on a clean
  checkout. The cached JS contains `import "./X.stylex.css"`, the loader does
  not run, and the file is not there.
- Failure case for a registry: the stylesheet built from the registry holds
  only the rules of modules that were compiled in this session.
- The data-URL design has no side effect. The CSS is inside the cached
  output, so a cache restore gives back JS and CSS together.

### 6.3 Shared state between modules

- Default runtime: "a pool of child processes" that talk "over sockets".
  Option `experimental.turbopackPluginRuntimeStrategy`: `childProcesses`
  (default), `workerThreads`, `forceWorkerThreads`; added in 16.4.0. [D6]
- Pool size: `concurrency: available_parallelism()` ([S18] line 403). So up
  to one process per CPU.
- Processes are reused: after an operation the process goes back to the idle
  queue ([S19] lines 619-621, 775-799). A process is not reused after an
  error ([S18] lines 776, 786). Next.js can scale the pool down to one or
  zero ([S19] lines 871-883).
- The worker gets an explicit env: "The worker will _not_ use the `env` of
  the parent process by default" ([S19] lines 622-623). Env reads by the
  loader are tracked one by one.
- Result: module-level state in the loader lives per process. Two modules can
  be compiled in two processes, and one process can be stopped at any time. A
  loader cannot hold "all rules of the build". State that only speeds things
  up (a compiled-options cache, a resolver cache) is safe. VERIFIED.
- With `workerThreads` the workers are threads in the Next.js process, but
  each still has its own JS heap. Our NAPI addon is a native addon; the docs
  warn that on Node.js 24.13.1+ a worker exit can abort the process "when a
  native addon has a live Node-API thread-safe function". [D6] VERIFIED
  (docs). Whether our addon has such a function was not checked.

## 7. App Router, Pages Router, server and client graphs

- A loader sees `this.target` = `node` or `web`, and `this.mode`. `web` is
  set whenever the `node` condition is absent, so the edge runtime also gets
  `web` ([S5] lines 152-164). VERIFIED.
- A rule can use `browser`, `node`, `edge-light`, `foreign`, `development`,
  `production`. The client context sets `browser`; the server contexts set
  `node` or `edge-light` ([S20], [S21]). VERIFIED.
- A loader cannot see: App Router or Pages Router, the layer (RSC, SSR,
  client), the route, or a build id. None of these is passed ([S2] lines
  515-528). VERIFIED. The WyW README says the same: "Turbopack's loader API
  does not expose a compilation identity that distinguishes server, client,
  and edge resolver graphs." [W1]
- A module that is used in several contexts is processed once per context:
  the cached task is keyed by the asset context ([S2] lines 172-177).
  A client component in the App Router is compiled for SSR and for the
  browser, so the loader runs twice for it (different `target`), each result
  cached. "One compile per module" is therefore "one compile per module per
  context" at best. This is the same as webpack with its several compilers.
  VERIFIED (key), run count UNVERIFIED.
- Pages Router: "The SSR and Client Graphs are not connected in Pages
  Router" ([S22] lines 1120-1122). The global CSS check runs on the client
  graph, and only "when there is not a `app` folder at the root of the
  project" (lines 1131-1141). `data:` CSS is exempt (4.3 A). VERIFIED.
- App Router: a server component is compiled only in a server context. If
  the loader emitted the CSS import only for `target === 'web'`, the styles
  of server components would be lost. The import must be emitted in every
  context. Next.js turns a CSS import in a server module into a CSS client
  reference [S10]. The App Router test in [T1] imports a `data:` stylesheet
  from a server component and from a client component. VERIFIED (test
  exists), not run here.
- `middleware` files: the WyW adapter excludes them from its rules by path
  [W2]. The reason is not stated there. UNVERIFIED whether a CSS import in
  middleware is an error.

## 8. Prior art named by the Next.js guide: `@wyw-in-js/nextjs` 2.8.1

Read from the npm tarballs of `@wyw-in-js/nextjs@2.8.1` and
`@wyw-in-js/turbopack-loader@2.8.1`. Third-party, but it is the adapter that
[G1] names. VERIFIED (package files).

- Next >= 16.2: "query" mode. Two rules per extension (`*.js`, `*.jsx`,
  `*.ts`, `*.tsx`), both with `{ not: 'foreign' }`:
  - JS rule, condition `not { query: <css query> }`: transforms the module and
    injects `import './<file>?<css query>'`.
  - CSS rule, condition `{ query: <css query> }`, `as: '*.module.css'`: runs
    the loader again on the same file with `outputCss: true` and returns the
    CSS.
- Next < 16.2: "sidecar" mode. "writes `*.wyw-in-js.module.css` next to the
  source file (only if content changed, atomically)" and injects an import of
  it. [W1]
- It uses `.module.css` and wraps selectors in `:global(...)` "so Next's CSS
  Modules pipeline does not rename WyW-generated class names". [W1] This is
  the workaround that [P1] replaces: "Reusing CSS Modules with `:global(...)`.
  Rejected: it works mechanically, but it relies on the module facade and on
  the meaning of `:global`."
- It does not use `data:` URLs.
- It isolates state per invocation because of the missing compilation
  identity (section 7).

## 9. What this means for the mechanism we want

Facts only; the design decision belongs to another ticket.

| Requirement                             | `data:` URL from the loader                              |
| --------------------------------------- | -------------------------------------------------------- |
| One compile per module                  | yes, per context (section 7)                             |
| No glob walk                            | yes                                                      |
| No PostCSS plugin of ours               | yes; the user's own PostCSS config still runs on the CSS |
| Production build                        | yes by source; not run                                   |
| App Router and Pages Router             | yes by source and Next.js tests; not run                 |
| HMR                                     | expected; not verified (5.3)                             |
| Released Next.js 16.x, no Vercel change | yes for `text/css` (16.4.6, 16.5.3)                      |
| Good production chunking                | needs `text/css+isolated`, canary only today             |
| Survives the file system cache          | yes, no side effect                                      |

Open costs that need a measurement: duplicate atomic rules across modules
(5.5), one PostCSS evaluation per stylesheet when a config exists (4.3 A),
rule order across stylesheets (5.2), bundle size of the JS source that
carries the data URL text before Turbopack removes the import.

## 10. Could not determine

1. HMR behavior of a `data:` CSS import whose text changes on each edit
   (flash of unstyled content, stale rules, full reload). Needs a run.
2. Whether the string of the data URL stays anywhere in the emitted JS
   chunks, in dev or build. Not read.
3. The final rule order on a page when many data-URL stylesheets are merged,
   and whether the `graph` algorithm changes it. The code keeps cascade
   order, but the StyleX priority model was not checked against it.
4. Whether Lightning CSS changes StyleX output (for example the
   `:not(#\#)` specificity step, `@layer` order, vendor prefixes, 5-digit
   number precision [D3]). Not tested.
5. The effect of an identity collision between two data-URL modules in one
   directory (5.5).
6. Which stable release gets `text/css+isolated` [P1], and whether Next.js 17
   changes anything in the loader surface. Nothing is published.
7. Whether webpack inline loader syntax (`!`) is supported. Not found in the
   parser; no doc says either way.
8. Whether a CSS import in `middleware`/`proxy` or in an edge route is an
   error.
9. Size limits of a `data:` URL specifier. No limit was found in the parser
   [S7]; not tested with a large stylesheet.
10. Memory eviction in dev (`turbopackMemoryEviction`) and its effect on how
    often a loader runs again. Not read.
11. Whether [P1] is an answer to our discussion comment. It was merged one
    day after the comment and matches the case, but the PR does not link it.

## Sources

Base for `[S*]`: `https://github.com/vercel/next.js/blob/<tag>/<path>`.
Tag is `v16.5.3` unless noted.

| Key | Path or URL                                                                                                                                                                                       | Lines                                                                                                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| B1  | https://nextjs.org/blog/deprecating-webpack-support-as-nextjs-moves-to-turbopack                                                                                                                  | whole post                                                                                                                                |
| G1  | https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/migrating/turbopack.mdx (same text: https://nextjs.org/docs/app/guides/migrating/turbopack)                                   | 23, 69-70, 345, 360-370                                                                                                                   |
| D1  | https://github.com/vercel/next.js/blob/v16.5.3/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopack.mdx (https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack) | "Missing Webpack loader features", "Advanced webpack loader conditions", "Module types", "Inline loader configuration", "Version History" |
| D2  | installed copy: `apps/nextjs-turbopack-example/node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopack.md` (16.4.6)                                             | 68-86, 217-295, 439-451                                                                                                                   |
| D3  | `docs/01-app/03-api-reference/08-turbopack.mdx` (https://nextjs.org/docs/app/api-reference/turbopack)                                                                                             | 91-124, 351-371, 401-423                                                                                                                  |
| D4  | `docs/01-app/03-api-reference/05-config/01-next-config-js/cssChunking.mdx`                                                                                                                        | whole page                                                                                                                                |
| D5  | `docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackFileSystemCache.mdx`                                                                                                           | whole page                                                                                                                                |
| D6  | `docs/01-app/03-api-reference/05-config/01-next-config-js/turbopackPluginRuntimeStrategy.mdx`                                                                                                     | whole page                                                                                                                                |
| S1  | `turbopack/crates/turbopack-node/js/src/transforms/webpack-loaders.ts`                                                                                                                            | 157-670                                                                                                                                   |
| S2  | `turbopack/crates/turbopack-node/src/transforms/webpack.rs`                                                                                                                                       | 87-94, 159-177, 446-591, 813-1010                                                                                                         |
| S3  | `turbopack/crates/turbopack/src/module_options/mod.rs`                                                                                                                                            | 69-81, 83-165, 280-300, 441-542, 865-1008                                                                                                 |
| S4  | `turbopack/crates/turbopack/src/lib.rs`                                                                                                                                                           | 625-895                                                                                                                                   |
| S5  | `crates/next-core/src/next_shared/webpack_rules/mod.rs`                                                                                                                                           | 52-68, 139-176                                                                                                                            |
| S6  | `turbopack/crates/turbopack-core/src/data_uri_source.rs`                                                                                                                                          | 14-95                                                                                                                                     |
| S7  | `turbopack/crates/turbopack-core/src/resolve/parse.rs` (and `resolve/mod.rs` 2192-2227)                                                                                                           | 95-97, 212-224                                                                                                                            |
| S8  | `turbopack/crates/turbopack-resolve/src/ecmascript.rs`                                                                                                                                            | 58-96                                                                                                                                     |
| S9  | `crates/next-api/src/module_graph.rs` (16.4.6: 842-845, 865)                                                                                                                                      | 780-964                                                                                                                                   |
| S10 | `crates/next-core/src/next_client_reference/css_client_reference/css_client_reference_module.rs`                                                                                                  | 18-61                                                                                                                                     |
| S11 | `turbopack/crates/turbopack-core/src/module.rs`                                                                                                                                                   | 8-13                                                                                                                                      |
| S12 | `turbopack/crates/turbopack-css/src/asset.rs`                                                                                                                                                     | 183-194                                                                                                                                   |
| S13 | `turbopack/crates/turbopack-core/src/chunk/chunking/mod.rs`                                                                                                                                       | 328-390                                                                                                                                   |
| S14 | `turbopack/crates/turbopack-core/src/module_graph/style_groups_loose/mod.rs`                                                                                                                      | 66-150, 275-380                                                                                                                           |
| S15 | `turbopack/crates/turbopack-css/src/chunk/mod.rs`                                                                                                                                                 | 262-290                                                                                                                                   |
| S16 | `turbopack/crates/turbopack-core/src/module_graph/style_groups.rs` and `chunk/chunking/style_production.rs`                                                                                       | 30-94; 18-116                                                                                                                             |
| S17 | `crates/next-core/src/next_client/context.rs`                                                                                                                                                     | 636-676                                                                                                                                   |
| S18 | `turbopack/crates/turbopack-node/src/evaluate.rs`                                                                                                                                                 | 310-410, 766-790                                                                                                                          |
| S19 | `turbopack/crates/turbopack-node/src/process_pool/mod.rs`                                                                                                                                         | 617-640, 775-799, 864-883                                                                                                                 |
| S20 | `crates/next-core/src/next_client/context.rs`                                                                                                                                                     | 272-286                                                                                                                                   |
| S21 | `crates/next-core/src/next_server/context.rs`                                                                                                                                                     | 456-469                                                                                                                                   |
| S22 | `crates/next-api/src/pages.rs`                                                                                                                                                                    | 1120-1141                                                                                                                                 |
| P1  | https://github.com/vercel/next.js/pull/103692 (merge commit `42e235a4fd01`, in tag `v16.6.0-canary.29`)                                                                                           | description                                                                                                                               |
| P2  | https://github.com/vercel/next.js/pull/89901 (merge commit `5fa40c806cad`)                                                                                                                        | description                                                                                                                               |
| T1  | `test/e2e/css-data-url-global-pages/` and `test/e2e/app-dir/css-modules-data-urls/`                                                                                                               | test files                                                                                                                                |
| W1  | `@wyw-in-js/turbopack-loader@2.8.1` `README.md` (https://registry.npmjs.org/@wyw-in-js/turbopack-loader/-/turbopack-loader-2.8.1.tgz)                                                             | "Output strategy", "Eval resolver modes"                                                                                                  |
| W2  | `@wyw-in-js/nextjs@2.8.1` `esm/index.mjs` (https://registry.npmjs.org/@wyw-in-js/nextjs/-/nextjs-2.8.1.tgz)                                                                                       | 232-330                                                                                                                                   |
| X1  | https://github.com/vercel/next.js/discussions/103420 (our comment: `#discussioncomment-20568391`)                                                                                                 | 2 comments on 2026-12-22                                                                                                                  |
