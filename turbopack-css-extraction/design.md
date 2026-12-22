# Design: StyleX CSS extraction under Turbopack, one compile per module

Status: draft. Where this file and [spec.md](./spec.md) differ, `spec.md`
is right; it has later additions.

Original note: No part of this design has been run. It stays a draft until
the gates in section 9 pass.

Map: [map.md](./map.md). Decision record: [adr-draft.md](./adr-draft.md).

## 1. Problem

Next.js 17 removes webpack in early 2027. Turbopack runs loaders and has no
plugin lifecycle, so `@stylexswc/turbopack-plugin` compiles each module and
drops the rules. The stylesheet comes from `@stylexswc/postcss-plugin`, which
globs the code base and compiles each file a second time. In a large
monorepo that is too slow and can run out of memory.

## 2. Goal

With `cssExtraction: 'carrier'`, the Turbopack path gives the same sheet text
as the webpack plugin gives through `processStylexRules`, with:

- one compile per module, and no glob that the user must maintain;
- HMR for a style edit in dev, with no full reload;
- production `next build`;
- App Router, including rules from server-only modules, and Pages Router;
- `useCSSLayers` on or off, and the other sheet options;
- a released Next.js, 16.4 or later, with no change from Vercel;
- build time and HMR time faster than the webpack plugin path.

Not in scope: Turbopack outside Next.js, and a change of the default. The
PostCSS setup stays the default and stays documented.

## 3. Mechanism in one paragraph

The user imports the carrier stylesheet once, as with the webpack plugin. A
loader on the carrier stylesheet builds the full sheet with
`processStylexRules`. The rule transport differs by mode. In a build, the
carrier loader gets the rules through the module graph: it imports a gather
module, which imports a rules variant of each route file, and each rules
variant returns its own rules and the rules variant of each of its imports.
In dev, the JavaScript loader writes each module's rules to a rule ledger on
disk and the carrier loader reads the ledger. Both modes share the compile
memo, the sheet builder and the carrier loader.

Why two transports: only the graph transport makes a build complete by
construction, and only the ledger transport keeps dev lazy per route. See the
decision record.

## 4. Terms

Proposed additions to the glossaries. They are not yet in any `CONTEXT.md`.
The name "rule ledger" needs a ruling: `plugin-shared` says to avoid "store"
and "cache" for a rule transport, so this spec does not use them.

- **Graph transport**: the build rule transport. Rules reach the carrier
  loader as the evaluated result of `this.importModule`.
- **Ledger transport**: the dev rule transport. Rules reach the carrier
  loader as files in the rule ledger.
- **Rules variant**: the second form of a source module, requested with the
  query `?stylexswc-rules`. It holds rules and imports, and no user code.
- **Gather module**: the generated module that lists the route files with
  `import.meta.glob` and imports the rules variant of each.
- **Rule ledger**: the directory of one file per module that holds the rules
  of that module's last compile in dev.
- **Change stamp**: the one tracked file whose content changes when the rule
  ledger changes. It is how Turbopack learns that the carrier is stale.
- **Compile memo**: the record of one compile result, keyed by source content
  and options, that lets the JavaScript loader and the rules variant loader
  share one compile.

## 5. Public surface

`@stylexswc/nextjs-plugin/turbopack`:

| Option                                     | Type                     | Default            | Meaning                                          |
| ------------------------------------------ | ------------------------ | ------------------ | ------------------------------------------------ |
| `cssExtraction`                            | `'postcss' \| 'carrier'` | `'postcss'`        | Selects this mechanism                           |
| `carrierCss`                               | path                     | the package's copy | The carrier stylesheet                           |
| `useCSSLayers` and the other sheet options | as in the webpack plugin | as there           | Passed to `processStylexRules`                   |
| `extractionPackages`                       | string list              | `[]`               | Packages to follow, added to `transpilePackages` |
| `extractionRoots`                          | glob list                | `[]`               | Extra roots for the gather module                |
| `cleanBeforeBuild`                         | boolean                  | `false`            | Clears the compile memo before a build           |

Rules:

- The option names `extractionPackages`, `extractionRoots` and
  `cleanBeforeBuild` are proposals.
- With `'carrier'` on a Next.js below 16.4 the plugin throws a named error
  that points to the PostCSS setup.
- With `'carrier'` the user removes `@stylexswc/postcss-plugin` from the
  PostCSS config. The plugin does not check this.
- The user imports the carrier stylesheet in the root layout or in `_app`.

Open point from the grilling: the answer for packages was "all needed
packages". This spec reads that as `transpilePackages` plus the explicit
list. Automatic detection of every package that holds StyleX is not designed
here, because a package entry with no StyleX import can re-export a file that
has one.

## 6. Design

### 6.1 Turbopack rules that the config wrapper registers

1. The JavaScript rule, as today, on each transformable extension, with the
   condition `not: { query: /stylexswc-rules/ }`. A `content` condition on
   the import sources moves the import bail-out into Rust.
2. The rules variant rule: condition `query: /stylexswc-rules/`, on every
   path, with `type: 'ecmascript'` so that no later rule matches. Its loader
   is the rules variant loader. It must match every file that can receive
   the query: a request that no rule matches becomes the real module and its
   code runs in the loader process.
3. The carrier rule: the resolved `carrierCss` path, with the carrier loader.

### 6.2 Compile memo

- Location: `<distDir>/cache/stylexswc/memo/`. It is not a tracked
  dependency, because Turbopack denies `.next` to tracked reads.
- Key: hash of the source text, the file path, the loader options and the
  plugin version. Value: code, source map, rules, and the import list.
- One compile: the loader that misses takes a lock (an exclusive create of
  `<key>.lock`), compiles, writes the entry by temp file and rename, and
  removes the lock. A loader that finds the lock waits for the entry. A lock
  older than a fixed age is taken over.
- The memo is never needed for correctness. A lost memo costs a compile.

### 6.3 Addon change

`transform()` also returns the import list of the module after the
TypeScript strip: each static import and each dynamic import with a literal
specifier, without type-only imports. The rules variant loader needs it and
must not parse the module a second time.

### 6.4 Graph transport (build)

Rules variant loader, for request `M?stylexswc-rules`:

1. If the file is not a transformable extension, return an empty variant.
2. Read the compile memo, or compile under the lock.
3. Return a module with no user code:
   - one namespace import per followed import, each with the query;
   - `export function collect(seen, out)`, which returns if `seen` has this
     module, adds it, pushes its own rules to `out`, and calls `collect` of
     each import.

   A function and namespace bindings make it safe for import cycles, and a
   used binding is not removed as a side-effect-only import.

Which imports are followed:

- relative and alias specifiers, except those with a known asset extension;
- a bare specifier only when its package is in `transpilePackages` or in
  `extractionPackages`;
- nothing else. Dynamic imports with an expression, and imports that another
  loader adds (for example MDX), are not seen. `extractionRoots` is the
  remedy.

Gather module:

- A generated file, `<projectRoot>/.stylexswc/gather.js`. The directory
  holds a `.gitignore` with `*`, so the user adds nothing to git.
- Content: `import.meta.glob` with `eager: true` and the query, over the
  route files of `app` and `pages` (by the Next.js file conventions and
  `pageExtensions`) and over `extractionRoots`. It exports one `collect`.
- The listing is a tracked directory read of names. A new route file
  invalidates it.

Carrier loader in a build:

1. `await this.importModule(<gather module>)`.
2. Call `collect`, then `processStylexRules` with the sheet options.
3. Return the sheet text, after the carrier's own content.

The loader task awaits the imported graph, so the carrier cannot return
before its imports. The disk cache restores variant results as loader
output. No barrier, no stub route and no `experimental` option is needed.

The sheet is a superset: it has the rules of every module the routes reach,
with no tree shaking. The webpack plugin has the same property.

### 6.5 Ledger transport (dev)

JavaScript loader in dev, after a compile:

1. Write `<distDir>/cache/stylexswc/ledger/<ledgerId>/<hash of path>.json`
   by temp file and rename. The entry holds the path and the rules.
2. If the rules differ from the entry's old content, write the change stamp
   with new content. No stamp write when the rules are the same, so an edit
   that changes no style does not rebuild the sheet.

Change stamp: `<projectRoot>/.stylexswc/stamp`. It is outside `.next`
(denied) and outside `node_modules` (a 200 ms watcher batch against 10 ms).

Carrier loader in dev:

1. Read the change stamp through `this.fs.readFile`, which registers the
   tracked read before the read happens.
2. Read every ledger entry. Drop an entry whose source path no longer
   exists (`stat`).
3. `processStylexRules`, and return the sheet.

Ledger id: the config wrapper reads `<ledger>/id`, or creates the directory
with a new random id, and puts the id in the loader options. The options are
part of the loader's cache key, so a lost ledger makes every loader run
again.

Known properties of dev:

- The CSS update follows the JavaScript update in a second pass. A new class
  can render for a moment before its rule. This also applies to the first
  load of each route.
- Each rule change rebuilds the full sheet. The cost grows with app size.
- Entries of modules that are no longer imported stay until the ledger is
  cleared. They add bytes and do not change styles.

### 6.6 Routers and server-only modules

- App Router, build: the gather module lists route files, and the variants
  follow imports from them, so server component modules are reached. The
  whole rules graph resolves in the client context.
- App Router, dev: the JavaScript loader runs in every context and each run
  writes the same ledger entry.
- Pages Router: the same, with the carrier imported in `_app`. A Pages-only
  project needs no `app` directory.
- An app with both routers can have two client contexts, so two rules
  graphs. Each gives the full sheet.

### 6.7 Errors

- An error in any rules variant is an error of the carrier. The message must
  name the source module.
- Named errors: Next.js below 16.4; `carrierCss` not found; the project root
  not writable for `.stylexswc/`.

## 7. Package ownership

- `@stylexswc/turbopack-plugin`: the JavaScript loader, the rules variant
  loader, the carrier loader, the compile memo, the ledger, the gather
  module writer.
- `@stylexswc/nextjs-plugin`: the Turbopack rules, the option checks, the
  version check.
- `plugin-shared`: the sheet builder call and the shared option types.
- `stylex-rs-compiler`: the import list in the `transform()` result.

## 8. What the design depends on

"Read" means read at the owning source for Next.js 16.4.6 or 16.5.3. Nothing
here has been run.

| Claim                                                                                | State                                                    |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| `importModule` applies the caller's context, rules and aliases to the imported graph | Read; Next.js has an e2e test                            |
| The loader task awaits the imported graph                                            | Read                                                     |
| The disk cache restores loader output without a loader run                           | Read                                                     |
| `importModule` works from a CSS loader in the client context                         | Not known; no test and no tool does it                   |
| `import.meta.glob` with `query` passes the query to the rules                        | Read for 16.4.6 and 16.5.3                               |
| A rule with `type: 'ecmascript'` stops later rule matching                           | Read                                                     |
| A side-effect-only import can be removed; a used binding is kept                     | Read for the first part; the second is reasoning         |
| `this.fs.readFile` registers the read before it happens                              | Read                                                     |
| `.next` is denied to tracked reads                                                   | Read                                                     |
| A CSS chunk update needs no full reload                                              | Read                                                     |
| The size of the dev gap and of the per-edit sheet rebuild                            | Not known                                                |
| The cost of a second loader visit per reachable module                               | Not known                                                |
| These APIs stay in Next.js 17                                                        | Not known                                                |
| Sheet text equals the webpack plugin's for the same rule set                         | Follows from one `processStylexRules` call; to be tested |

## 9. Gates

The first step of implementation is these gates, before feature work. Each
uses `apps/nextjs-turbopack-example` or a probe fixture.

1. **Probe.** A carrier loader calls `importModule` on a gather module with
   `import.meta.glob` and a query, with no StyleX compile. It must work in
   App Router and Pages Router, on 16.4.6 and 16.5.3. Check import cycles,
   the error message for a failing variant, and that no user code runs.
   If this fails, the build falls back to the ledger transport with the
   `experimental.deferredEntries` barrier, a generated stub route and a
   `runAfterProductionCompile` check, as decided in the map. If that also
   fails, the feature stops and the PostCSS path stays.
2. **Build completeness.** Cold build; warm build with one module edited;
   warm build with one module deleted. The rule set must equal the webpack
   plugin's for the same app.
3. **Dev ledger.** Delete the ledger and start dev: every loader runs.
   Compile 200 modules at once: the sheet has all of them with no further
   edit.
4. **Speed.** On a fixture of 5,000 modules, measure cold build, warm
   build, dev start, first load of a route, the gap between the JavaScript
   and CSS updates, and the full time of a style edit. Compare with the
   webpack plugin path and with the PostCSS path. The result must be faster
   than the webpack plugin path. Check that the machine is idle first, and
   use more than one run per leg.

Gate 4 can fail. The dev sheet rebuild grows with app size and the webpack
plugin updates in one pass. A failure is a valid result and goes back to a
decision, not to a workaround.

## 10. Tests

- Unit: the rules variant output (cycles, followed and unfollowed imports),
  the compile memo lock, the ledger write and the stamp rule, the option
  checks.
- A counter test: one compiler run per module, and no glob over sources.
  The lock makes this exact; without it the count can be two by timing.
- Parity: the sheet from this path against the webpack plugin's sheet for
  the example apps, with layers on and off.
- `test:visual` on the Turbopack example with `cssExtraction: 'carrier'`.
- Both Next.js versions of the floor and the current release.

## 11. Open points

- Automatic detection of packages that hold StyleX (section 5).
- The name "rule ledger" (section 4).
- How the user learns that the carrier stylesheet is not imported.
- `this.emitFile` is on canary 16.6. Nobody has examined what it permits.
- `text/css+isolated` is not used by this design.
- A check on each Next.js minor and on 17, because the APIs carry no promise.
