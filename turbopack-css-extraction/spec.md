# StyleX CSS extraction under Turbopack with one compile per module

Status: draft. Not published. No ticket exists for it.

This is the text of a GitHub issue. It is complete without the local map,
the design draft or the research files.

No part of this design has been run. Every claim about Next.js comes from a
read of its source at 16.4.6 and 16.5.3. The work therefore starts with four
gates, and a gate can end the feature.

## Problem Statement

I build a large Next.js application with StyleX and
`@stylexswc/nextjs-plugin`. Next.js 17 removes webpack in early 2027, so I
must move to Turbopack.

Under webpack the plugin compiles each module one time and makes the
stylesheet from the rules of that compile. Under Turbopack there is no
plugin lifecycle. The Turbopack loader compiles each module and drops the
rules, and the stylesheet comes from `@stylexswc/postcss-plugin`. That
plugin needs a list of globs that I must maintain, and it compiles every
matched file a second time. In my monorepo this makes the dev server and the
build too slow, and the build sometimes runs out of memory.

Upstream StyleX has the same shape for Turbopack: a loader plus PostCSS.

## Solution

I set one option, `cssExtraction: 'carrier'`, on
`@stylexswc/nextjs-plugin/turbopack`, and I import the carrier stylesheet
one time in my root layout or in `_app`. I remove the StyleX entry from my
PostCSS config.

From then on:

- each module is compiled one time, and I maintain no glob;
- the stylesheet has the same text that the webpack plugin makes;
- a style edit in dev reaches the browser through HMR with no full reload;
- `next build` gives a complete stylesheet on a cold cache and on a warm
  cache;
- App Router, server components and Pages Router all work;
- I select `useCSSLayers` on or off;
- the build and HMR are faster than with the webpack plugin.

The PostCSS setup stays the default and stays documented.

## User Stories

Application developer:

1. As an application developer, I want to turn the feature on with one
   option, so that I can try it without a change to my components.
2. As an application developer, I want the PostCSS setup to stay the
   default, so that an upgrade of the plugin does not change my build.
3. As an application developer, I want to import one carrier stylesheet in
   my root layout, so that the setup is the same as with the webpack plugin.
4. As an application developer, I want each module compiled one time, so
   that my dev server and build are fast in a large monorepo.
5. As an application developer, I want to maintain no list of source globs,
   so that a new directory needs no config change.
6. As an application developer, I want the stylesheet text to be the same
   as the webpack plugin makes, so that the move to Turbopack changes no
   style.
7. As an application developer, I want a style edit in dev to show in the
   browser with no full reload and no manual refresh, so that I keep my
   component state.
8. As an application developer, I want an edit that changes no style to
   leave the stylesheet alone, so that such an edit costs no CSS update.
9. As an application developer, I want a new route to get its styles when I
   open it in dev, so that I restart nothing.
10. As an application developer, I want a cold `next build` to ship every
    rule that my routes reach, so that no page is unstyled in production.
11. As an application developer, I want a warm `next build` after an edit
    to ship the new rules, so that the disk cache cannot ship a stale sheet.
12. As an application developer, I want a warm `next build` after I delete
    a module to be correct, so that the disk cache is safe to keep in CI.
13. As an application developer, I want styles from server components and
    from server-only modules in the stylesheet, so that App Router pages
    are styled.
14. As an application developer, I want the feature in a Pages Router
    project, with the carrier imported in `_app`, so that I do not have to
    move to App Router first.
15. As an application developer, I want the feature in a project that has
    both routers, so that I can migrate route by route.
16. As an application developer, I want to select `useCSSLayers` on or off,
    so that I control how StyleX rules rank against my other CSS.
17. As an application developer, I want the other sheet options of the
    webpack plugin with the same names, so that I move my config without a
    lookup.
18. As an application developer, I want StyleX from workspace packages and
    from packages in `transpilePackages` in the stylesheet, so that my
    design system is styled.
19. As an application developer, I want to name more packages to follow, so
    that a package outside `transpilePackages` is covered.
20. As an application developer, I want to name extra roots, so that a
    module reached only through a computed dynamic import or through an MDX
    import gets its rules.
21. As an application developer, I want `defineVars`, `createTheme`,
    `defineConsts`, `keyframes`, `positionTry` and `viewTransitionClass`
    output to be correct, so that every StyleX API works.
22. As an application developer, I want a `defineConsts` value in a media
    query to resolve, so that my shared breakpoints work.
23. As an application developer, I want a named error on a Next.js version
    below the floor, so that I know to stay on PostCSS.
24. As an application developer, I want a named error when the carrier
    stylesheet path does not resolve, so that I fix the option quickly.
25. As an application developer, I want an error in one module's rules to
    name that module, so that I find the file.
26. As an application developer, I want the files that the plugin generates
    to stay out of git with no action from me, so that my tree stays clean.
27. As an application developer, I want no new route and no new URL in my
    application, so that the feature does not change what I deploy.
28. As an application developer, I want my other PostCSS plugins to keep
    working on the stylesheet, so that autoprefixer still applies.
29. As an application developer, I want one option that clears the
    plugin's saved state before a build, so that I can rule it out when I
    debug.
30. As an application developer, I want a migration guide from the PostCSS
    setup, so that I can change over in one sitting.
31. As an application developer, I want the documentation to state the
    known limits, so that a missing rule does not surprise me.
32. As an application developer, I want `output: 'standalone'` and a
    normal deploy to work, so that the feature fits my pipeline.

33. As an application developer, I want the build to stay inside its memory
    limit in a large monorepo, so that it does not fail with an
    out-of-memory error.
34. As an application developer, I want an upgrade of the plugin to take
    effect with no manual cache clean, so that I never ship output of an
    old version.
35. As an application developer, I want a custom `distDir` honoured, so
    that the plugin's generated state follows my build output.
36. As an application developer, I want the feature on Windows, so that my
    whole team can use it.

Maintainer of this repository:

37. As a maintainer, I want the unproven Next.js behaviour tested by gates
    before feature work, so that we do not build on a wrong assumption.
38. As a maintainer, I want a recorded fallback for each gate, so that a
    red gate leads to a decision and not to a workaround.
39. As a maintainer, I want a test that counts compiler runs per module, so
    that the one-compile property cannot regress.
40. As a maintainer, I want a parity test of the sheet against the webpack
    plugin's sheet, so that the two paths cannot drift.
41. As a maintainer, I want the speed measured against the webpack plugin
    path and the PostCSS path, so that the claim of the feature is a number.
42. As a maintainer, I want the same checks to run on each supported
    Next.js minor, so that a change in an API with no promise is found
    early.
43. As a maintainer, I want the new terms in the glossaries, so that later
    work uses one name for one thing.
44. As a maintainer, I want the mechanism choice in an ADR, so that a later
    reader knows why dev and build differ.
45. As a maintainer, I want the Turbopack example app to use the feature,
    so that the visual tests cover it.
46. As a maintainer, I want the PostCSS example app to stay, so that the
    default path stays tested.

## Implementation Decisions

### Order of work

The work has five phases. Each phase ends on its completion criterion, and
the next phase starts only then.

1. **Gates.** Done when each of the four gates below is green or its
   recorded fallback is taken, and the result of each is written in the
   issue.
2. **Compiler and compile memo.** Done when the addon returns the import
   list, and two loaders that ask for one module at the same time cause one
   compiler run.
3. **Graph transport (build).** Done when `next build` of the Turbopack
   example ships a sheet whose rule set equals the webpack plugin's, cold
   and warm.
4. **Ledger transport (dev).** Done when a style edit in the Turbopack
   example reaches the browser with no full reload, and every case of gate
   3 is green on the real loaders.
5. **Surface and documents.** Done when every option in the table below is
   checked and documented, the example app uses the feature, and the
   glossary entries and the ADR are in the repository.

### Mechanism

- One **carrier stylesheet**, the same concept as in the webpack path. A
  loader on it makes the full sheet with one `processStylexRules` call, and
  puts it after the carrier's own content. One call keeps the order, the
  deduplication and the constant substitution identical to upstream.
- The **rule transport** depends on the mode:
  - **Graph transport**, in `next build`. The carrier loader gets the rules
    as the evaluated result of `this.importModule`.
  - **Ledger transport**, in `next dev`. The JavaScript loader writes each
    module's rules to disk and the carrier loader reads them.
- The reason for two transports: only the graph transport makes a build
  complete by construction, and only the ledger transport keeps dev lazy
  per route.
- The config wrapper selects the transport from the Next.js phase and
  passes it in the loader options.
- The loader options also carry the plugin version, the addon version and
  the resolved dist directory. Turbopack does not invalidate a cached loader
  result when the loader's own code changes, so the versions in the options
  are what makes an upgrade run every loader again.
- Carrier mode needs `loaderOrder: 'first'`. The rules variant reads the raw
  source, so the JavaScript loader must read the raw source too. Another
  value is a named error.
- Generated specifiers must work on Windows, where an absolute path is not
  an import specifier.
- The lock and the ledger must hold with both loader runtimes: child
  processes, which is the default, and worker threads.

### Turbopack rules

The config wrapper registers three rules:

1. The JavaScript rule, on each transformable extension, for requests
   without the rules query. A `content` condition on the import sources
   does the import bail-out in Rust.
2. The rules variant rule, for every request that has the rules query, on
   every path. It is a terminal JavaScript rule, so that no later rule
   matches. It must match every file that can receive the query: a request
   that no rule matches becomes the real module, and its code then runs in
   the loader process.
3. The carrier rule, on the resolved carrier stylesheet path.

### Compile memo

- The **compile memo** holds one compile result per key: code, source map,
  rules and import list. The key is a hash of the source text, the file
  path, the loader options and the plugin version.
- It lives under the Next.js dist directory, in its cache directory, and
  outside the versioned Turbopack cache directory, which Turbopack removes
  as an old version.
- A loader that misses takes a lock by an exclusive file create, compiles,
  writes the entry by temp file and rename, and removes the lock. A loader
  that finds the lock waits for the entry. A lock older than a fixed age is
  taken over.
- The memo is an optimization only. A lost memo costs one compile and
  changes no output.
- `cleanBeforeBuild` removes it before a build.

### Addon

The `transform()` result gains the import list of the module after the
TypeScript strip: each static import and each dynamic import with a literal
specifier, without type-only imports. Callers that do not read it are not
affected.

### Graph transport

- A **rules variant** is the second form of a source module, requested with
  the rules query. Its loader reads the compile memo or compiles under the
  lock, and returns a module that has no user code:
  - one namespace import per followed import, each with the rules query;
  - one exported function that takes a seen-set and an output list. It
    returns if the seen-set has this module. Otherwise it adds the module,
    appends the module's own rules, and calls the same function of each
    import.
- A function with namespace imports is safe for import cycles. A binding
  that is used is kept; Turbopack can remove an import that is only a side
  effect.
- A file that is not a transformable extension gives an empty variant.
- Followed imports:
  - a relative or alias specifier, unless it has a known asset extension;
  - a bare specifier, only if its package is in `transpilePackages` or in
    `extractionPackages`.
- The **gather module** is a file that the plugin generates in a directory
  at the project root. The directory ignores itself in git. The module
  lists the route files of `app` and `pages` (by the Next.js file
  conventions and `pageExtensions`) and the `extractionRoots`, through
  `import.meta.glob` with `eager` and the rules query, and exports one
  collect function. The listing reads file names only.
- The carrier loader awaits `importModule` of the gather module, calls
  collect, and makes the sheet.
- The sheet is a superset: every rule of every module that the routes
  reach, with no tree shaking. The webpack plugin has the same property.

### Ledger transport

- The **rule ledger** is a directory under the Next.js dist cache with one
  file per module path. The JavaScript loader writes the entry after each
  compile, by temp file and rename.
- The **change stamp** is one generated file in the same project-root
  directory as the gather module. The JavaScript loader writes new content
  to it only when a module's rules differ from its ledger entry.
- The stamp is at the project root for two reasons: Turbopack does not
  track a file under the dist directory, and it batches a change under
  `node_modules` for 200 ms against 10 ms elsewhere.
- The carrier loader reads the stamp through the loader's tracked file
  read, then reads every ledger entry, drops an entry whose source file no
  longer exists, and makes the sheet.
- The config wrapper reads the ledger id, or creates the ledger with a new
  random id, and passes the id in the options of the JavaScript loader and
  of the carrier loader. Next.js can evaluate the config more than one time
  in a run, and each evaluation must give the same id. The options are part
  of Turbopack's cache key for a loader result, so a lost ledger makes
  every loader run again.
- Accepted properties of dev:
  - the CSS update follows the JavaScript update in a second pass, so a new
    class can render for a moment before its rule, also on the first load
    of a route;
  - each rule change makes the full sheet again;
  - an entry of a module that is no longer imported stays until the ledger
    is cleared. It adds bytes and changes no style.

### Routers

- App Router, build: the variants follow imports from the route files, so
  server component modules are reached. The rules graph resolves in the
  client context.
- App Router, dev: the JavaScript loader runs in each context, and each run
  writes the same ledger entry.
- Pages Router: the same, with the carrier imported in `_app`. A project
  without an `app` directory needs none.
- A project with both routers can have two client contexts and so two rules
  graphs. Each gives the full sheet.

### Public options

On `@stylexswc/nextjs-plugin/turbopack`:

| Option                                     | Default                  | Meaning                                               |
| ------------------------------------------ | ------------------------ | ----------------------------------------------------- |
| `cssExtraction`                            | `'postcss'`              | `'carrier'` selects this feature                      |
| `carrierCss`                               | the package's copy       | The carrier stylesheet                                |
| `useCSSLayers` and the other sheet options | as in the webpack plugin | Passed to `processStylexRules`                        |
| `extractionPackages`                       | none                     | Packages to follow, added to `transpilePackages`      |
| `extractionRoots`                          | none                     | Extra globs for the gather module                     |
| `cleanBeforeBuild`                         | `false`                  | Clears the compile memo and the ledger before a build |

The last three names are proposals. The floor is Next.js 16.4. Named
errors: a version below the floor, a carrier path that does not resolve, a
project root that the plugin cannot write to, and a failed rules variant
(with the source module's path).

### Ownership

- `@stylexswc/turbopack-plugin`: the three loaders, the compile memo, the
  ledger, the gather module writer.
- `@stylexswc/nextjs-plugin`: the Turbopack rules, the option checks, the
  version check, the transport choice.
- `@stylexswc/plugin-shared`: the sheet builder call and the shared option
  types.
- `stylex-rs-compiler`: the import list.

### Gates

A gate is green when every listed check passes on Next.js 16.4.6 and on
16.5.3.

1. **Probe.** A fixture with no StyleX compile: a carrier loader calls
   `importModule` on a gather module that uses `import.meta.glob` with a
   query. Checks: it works in App Router and in Pages Router; an import
   cycle resolves; a failed variant gives an error that names the file; no
   user module's code runs in the loader process.
   Red: the build uses the ledger transport with the build fallback below.
2. **Build completeness.** Cold build; warm build with one module edited;
   warm build with one module deleted. Check: the rule set equals the
   webpack plugin's for the same application each time.
   Red: the same fallback as gate 1.
3. **Dev ledger.** Delete the ledger and start dev: every loader runs.
   Compile 200 modules at one time: the sheet has all 200 with no further
   edit.
   Red: back to a decision. No fallback is recorded for dev.
4. **Speed.** A fixture of 5,000 modules. Measure cold build, warm build,
   dev start, first load of a route, the time between the JavaScript update
   and the CSS update, the full time of a style edit, and peak memory. Compare with the
   webpack plugin path and the PostCSS path, on an idle machine, with more
   than one run per leg. Green: build time and style-edit time are both
   lower than the webpack plugin path.
   Red: back to a decision. The dev sheet is made again in full on each
   rule change, and the webpack plugin updates in one pass, so this gate
   can be red.

**Build fallback** (only if gate 1 or 2 is red): the ledger transport in
the build, with a barrier from `experimental.deferredEntries` and
`experimental.onBeforeDeferredEntries`. The plugin generates one stub App
Router route and writes the change stamp in the callback, so that the
carrier runs again after all other entries. A
`compiler.runAfterProductionCompile` check fails the build if the emitted
sheet does not carry a stamp that matches the full ledger. A Pages-only
project is then unverified. If this fallback is also red, the feature stops
and the PostCSS path stays the only Turbopack path.

## Testing Decisions

A good test here states what a user of the plugin can observe: the text of
the emitted stylesheet, the rules that the config wrapper registers, the
errors, and the number of compiler runs. It does not read the memo layout,
the ledger file format or the text of a rules variant beyond its exported
contract.

Seams, highest first:

1. **A built Next.js application.** The Turbopack example app, built and
   served. This is the main seam and carries the parity test, the
   completeness cases, the router cases and the visual tests.
   Prior art: the example apps' `test:visual` suites.
2. **A loader called with a stand-in loader context.** For the rules
   variant loader (cycles, followed and unfollowed imports, a
   non-transformable file), the carrier loader in each transport, the stamp
   rule of the JavaScript loader, and the memo lock under two concurrent
   callers.
   Prior art: the loader test of `@stylexswc/turbopack-plugin`.
3. **The config wrapper's returned config.** For the three rules, the
   option checks, the version floor and the transport choice.
   Prior art: the Turbopack test of `@stylexswc/nextjs-plugin`.

Specific tests:

- **Compiler run count.** A run counter that the addon or the loader
  exposes for tests. Build the example and assert one run per module.
- **Sheet parity.** The same source built with the webpack plugin and with
  this feature, with layers on and off. The sheets are compared as CSS
  rules and class names, not as printed bytes of the bundles.
- **Import list.** Rust tests in the compiler crate for static, dynamic
  literal and type-only imports.
- **Both floor and current Next.js** for seam 1.
- **No source glob.** A test shows that the feature's build loads no glob
  library in JavaScript and does not load the PostCSS plugin.
- **Lightning CSS.** The parity test reads the CSS that Next.js emits, so a
  change that Lightning CSS makes to the sheet is seen.
- **Platform and runtime.** The Windows CI leg, `output: 'standalone'`, a
  route with the edge runtime, and both loader runtimes.

A test at seam 1 needs a rebuilt addon after any crate edit.

## Out of Scope

- Turbopack outside Next.js.
- A change of the default from `'postcss'`. It is planned for the next
  major release, after the example apps and the visual tests are green on
  the feature.
- Removal of `@stylexswc/postcss-plugin`.
- A sheet whose text differs from upstream `processStylexRules`. This
  excludes a `data:` URL import per module and a specifier per rule.
- Automatic detection of every package that holds StyleX. A package entry
  with no StyleX import can re-export a file that has one, so detection
  needs its own design.
- Tree shaking of the sheet to the rules in use.
- A request to the Turbopack team for a plugin hook.
- Use of `this.emitFile` and of the `text/css+isolated` content type. Both
  are on canary 16.6 only and are not examined.
- Next.js below 16.4.

## Further Notes

### What the design depends on

| Claim about Next.js 16.4.6 and 16.5.3                                                | State                         |
| ------------------------------------------------------------------------------------ | ----------------------------- |
| `importModule` applies the caller's context, rules and aliases to the imported graph | Read; Next.js has an e2e test |
| A loader task awaits the graph that it imports                                       | Read                          |
| The disk cache restores a loader result with no loader run                           | Read                          |
| `importModule` works from a CSS loader in the client context                         | Unknown; gate 1               |
| `import.meta.glob` passes its `query` to the rules                                   | Read                          |
| A terminal JavaScript rule stops later rule matching                                 | Read                          |
| The loader's tracked file read registers before the read                             | Read                          |
| Files under the dist directory are not tracked                                       | Read                          |
| A CSS chunk update needs no full reload                                              | Read                          |
| The time between the two updates in dev                                              | Unknown; gate 4               |
| The cost of a second loader visit per reachable module                               | Unknown; gate 4               |
| These APIs stay in Next.js 17                                                        | Unknown                       |

"Read" means read at the source. None of it has been run.

### Why the alternatives were rejected

- **A `data:` URL import per module.** It is the path that Next.js tests
  for build-time CSS tools. StyleX rules of equal specificity, for example
  `:hover` and `:active`, are ordered by position in one sheet, and a
  `defineConsts` value in an at-rule is not CSS before a global
  substitution. Per-module CSS cannot keep either.
- **A specifier per rule.** The same order problem, and one Turbopack
  module per rule per file.
- **A self-import with a query and a second rule.** It compiles each
  module two times.
- **The graph transport in dev.** The first carrier request compiles every
  module that any route reaches.
- **A sheet written after compilation.** The emitted chunk keeps a name
  hashed from the placeholder content under an immutable cache header.

### Known limits to document

- A module reached only through a computed dynamic import, or through an
  import that another loader adds, needs `extractionRoots`.
- A package outside `transpilePackages` needs `extractionPackages`.
- In dev a new class can render for a moment before its rule. No remedy
  is known: the versioned specifier that other tools use does not apply to
  one global sheet.
- A followed package with a `react-server` export condition gives the rules
  of its client form, because the rules graph resolves with client
  conditions.
- An error in one rules variant fails the whole sheet.
- No tool uses the graph transport. This is its first use.

### Points that wait for a ruling

- The glossary of `plugin-shared` says to avoid "store" and "cache" for a
  rule transport. "Rule ledger" is the proposed name.
- The three proposed option names.
- How the user learns that the carrier stylesheet is not imported.

### Findings outside the feature

- The present Turbopack loader reads the webpack compiler's logger, which
  is always undefined under Turbopack. Its "logged and dropped" metadata is
  therefore only dropped.
- Upstream `main` now breaks sort ties by UTF-16 code units, and the local
  sheet builder uses locale collation. The order of ties changes at the
  next upstream release. This is parity work with its own ticket, not part
  of this feature.
- The priority table spells `:focusWithin` and `:focusVisible` in camel
  case, locally and upstream, so the CSS spellings get the lowest
  pseudo-class priority. This matches upstream and needs no change.
- `this.emitFile` and `text/css+isolated` are on the Next.js canary. A
  research ticket examines them for Next.js 17.

### Context

- Next.js 16 is LTS through late 2028.
- Upstream StyleX merged a Turbopack path on 2026-12-16 that is a loader
  plus PostCSS, and has an experimental Rust compiler that is not on npm.
- The same checks must run on each new Next.js minor and on 17.
