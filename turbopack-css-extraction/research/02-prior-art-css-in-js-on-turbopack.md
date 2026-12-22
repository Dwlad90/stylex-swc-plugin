# Prior art: how build-time CSS tools emit CSS under Turbopack

Ticket: `../issues/02-prior-art-css-in-js-on-turbopack.md`
Date of the reading: 2026-12-22. Next.js `latest` on npm was 16.5.3.

Each finding has a mark:

- VERIFIED: I read the owning source (repository code or official docs) at
  the commit given.
- UNVERIFIED: the claim comes from a pull request text, an issue, or an
  inference. Nobody ran code for this ticket. No finding here is a test result.

## 1. Short answer

Turbopack has no plugin lifecycle and no `emitFile`. Every tool that emits CSS
from a compile step does the same thing: the JS loader adds an `import` to its
output, and that import resolves to something that Turbopack treats as a CSS
module. The tools differ only in what the import points at. There are seven
carriers in use:

| Id  | Carrier of the CSS                                 | Used by                     |
| --- | -------------------------------------------------- | --------------------------- |
| A   | `data:text/css;base64,...` import                  | yak, next-with-linaria      |
| B   | Placeholder file + query that holds the CSS        | vanilla-extract             |
| C   | Self-import with a query, loader runs again        | wyw-in-js (16.2+)           |
| D   | Real file written by the loader, then imported     | wyw-in-js (old), Pigment PR |
| E   | Placeholder file + side state the CSS loader reads | devup-ui, Kuma UI           |
| F   | Placeholder file, CSS loader compiles all sources  | Plumeria, Compiled PR       |
| G   | PostCSS plugin scans or compiles the sources       | Tailwind, Panda, StyleX     |

A to D give one CSS module per JS module (or per rule). Only E, F and G give
one global sheet, and each of them pays for it: E needs a completion signal
that Turbopack does not give, F and G compile a second time.

No tool found gives all of: one compile per module, one global sorted sheet,
and no out-of-band state. Section 5 lists what looks transferable.

## 2. Turbopack facts that every mechanism depends on

All read in `vercel/next.js` at tag `v16.5.3`.

- **Loader API limits.** `emitFile`: no support. `loadModule`: no support.
  `importModule`: partial. `fs`: only async `readFile` and `stat`. Loader
  options must be plain JSON values. VERIFIED.
  `docs/01-app/03-api-reference/05-config/01-next-config-js/turbopack.mdx`
  <https://github.com/vercel/next.js/blob/v16.5.3/docs/01-app/03-api-reference/05-config/01-next-config-js/turbopack.mdx>
- **Rule shape.** A rule has `loaders`, `as`, `type` and `condition`. A rule
  value can be an array of rules. Conditions: `path`, `content`, `query`,
  `contentType`, the built-ins `browser`, `foreign`, `development`,
  `production`, `node`, `edge-light`, and `all` / `any` / `not`. `type: 'css'`
  and `type: 'css-module'` set the module type with no rename. `as: '*.css'`
  renames and starts rule matching again. VERIFIED, same file.
- **Import attributes.** `import x from './f' with { turbopackLoader,
  turbopackLoaderOptions, turbopackAs, turbopackModuleType }` applies a loader
  to one import. No tool in this survey uses it. VERIFIED, same file.
- **Data URLs are CSS.** The rule conditions for the CSS module type are
  `ResourcePathEndsWith(".css")` or `ContentTypeStartsWith("text/css")`.
  `text/css+module` is a CSS Module. The PostCSS transform rule uses the same
  condition, so data URL CSS also goes through a PostCSS config when one
  exists. VERIFIED.
  `turbopack/crates/turbopack/src/module_options/mod.rs` lines 280-285,
  877-889, 909-913.
- **Data URL identity.** The module ident of a data URL is
  `lookup_path.join("data:" + first 6 hex of xxh3(data, media type,
  encoding))`. VERIFIED,
  `turbopack/crates/turbopack-core/src/data_uri_source.rs`. That
  `lookup_path` is the directory of the importing module is UNVERIFIED from
  the resolver code, but an error trace in a yak issue shows
  `./app/data:ddd797` for a page in `app/`
  (<https://github.com/galaxuslabs/yak/issues/445>). Consequence: the same CSS
  text imported from two directories is two modules. It is one module only
  inside one directory.
- **Pages Router global CSS check.** Turbopack does enforce "global CSS only
  from `_app`". The exemptions are: the CSS file is in `node_modules`, the CSS
  is a `data:` URL module, or the importer is a `.module.css` file. VERIFIED,
  `crates/next-api/src/module_graph.rs` lines 913-941. The data URL exemption
  came with <https://github.com/vercel/next.js/pull/89901> (merged
  2026-03-03). The merge commit is an ancestor of `v16.2.0` and not of
  `v16.1.0` (GitHub compare API). VERIFIED.
- **CSS order.** "Turbopack will follow JS import order to order CSS modules
  which are not otherwise ordered." VERIFIED,
  `docs/01-app/03-api-reference/08-turbopack.mdx`, "CSS Module Ordering".
  There is no hook to sort rules across modules or chunks.
- **Official guidance.** The migration guide has one row for this problem:
  "CSS-in-JS webpack plugins like WyW-in-JS or Linaria: check for a maintained
  Next.js and Turbopack adapter like `@wyw-in-js/nextjs`". For
  `webpack-virtual-modules` it says to generate modules on disk. VERIFIED,
  <https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/migrating/turbopack.mdx>
  lines 69-70.
- **The discussion thread.** The StyleX blocker comment of 2026-12-20 in
  <https://github.com/vercel/next.js/discussions/103420> had no reply from
  the Turbopack team at the time of reading. VERIFIED.

## 3. Mechanisms, tool by tool

### 3.1 yak (`@yak/react`, before 10.x `next-yak`) — carrier A

Repository moved: `DigitecGalaxus/next-yak` is now `galaxuslabs/yak`. Read at
commit `a81bebf` (2026-12-19), `@yak/react` 10.2.3.

- **How CSS leaves the loader.** The Turbopack loader runs `@swc/core` with
  the yak SWC plugin itself. The plugin strips the template literals and adds
  `import "data:text/css;base64,<css>"` to the module. The loader then resolves
  cross-file constants and rewrites that one import line with the final CSS.
  One compile, one output, no file on disk. VERIFIED.
  `packages/yak-react/loaders/turbo-loader.ts`
  <https://github.com/galaxuslabs/yak/blob/a81bebf/packages/yak-react/loaders/turbo-loader.ts>
- **`turbopack.rules` shape.** VERIFIED,
  `packages/yak-react/withYak/index.ts`:

  ```js
  rules['*.{js,jsx,cjs,mjs,ts,tsx,cts,mts}'] = {
    condition: {
      all: [
        { content: /@yak\/react/ },
        { not: { path: /(?:@yak\/react|packages\/yak-react)\// } },
      ],
    },
    loaders: [{ loader: '<abs>/loaders/turbo-loader.js', options: {...} }],
  };
  ```

  An existing rule for the key is kept: `[existing, yakRule].flat()`.
  `undefined` option values are removed first, because Turbopack rejects them.
  The switch between webpack and Turbopack is
  `process.env.TURBOPACK === '1' || 'auto'`.

- **Next.js versions.** `@yak/react` 10.x: `next >= 16.4.0`. `next-yak` 9.x:
  `>= 16.1.0`. `next-yak` 8.x: `>= 16.0.0`, the first Turbopack release.
  VERIFIED, `packages/yak-react/package.json` and
  `docs/src/content/docs/getting-started.mdx`.
- **HMR.** The e2e suite has HMR cases (`hmr-css-change`: edit `color: red` to
  `blue`, expect the new computed style and no full reload) and runs every
  case against `next-app-turbopack` and `next-pages-turbopack`. VERIFIED that
  the tests exist (`e2e/cases/hmr-*`, `e2e/bundlers/`). Not run here. The
  mechanism explains it: new CSS text is a new data URL, so the JS module and
  its CSS module change in one update.
- **Server components and Pages Router.** Docs claim both routers under both
  bundlers. VERIFIED as a claim (`docs/src/content/docs/faq.mdx`). The webpack
  path patches Next's global CSS rule for Pages Router
  (`withYak/allow-global-css.ts`); the Turbopack path needs no patch because
  of the data URL exemption in section 2, which yak's authors contributed.
  An early server component defect for data URL CSS Modules was fixed in
  Next.js (<https://github.com/vercel/next.js/issues/78096>, closed
  2025-04-23).
- **Known defects.**
  - One CSS module per JS module, and Turbopack does not merge them well: a
    user reported 32 CSS files on one page; the maintainer's answer is
    `experimental.inlineCss`.
    <https://github.com/galaxuslabs/yak/issues/458> VERIFIED.
  - Turbopack parses the CSS with Lightning CSS, which rejects `:global()`
    in plain CSS. <https://github.com/galaxuslabs/yak/issues/445> VERIFIED.
  - Cross-file values: `loadModule` does not exist, so yak reads and compiles
    the imported files itself through `this.fs.readFile` and registers them
    with `this.addDependency`. VERIFIED in the loader.
- **Atomic rules and a global priority order.** Poor fit as it is. The same
  atomic rule from N modules in N directories is N CSS modules (data URL
  identity), so there is no dedup. Order between modules is import order.
  It can carry StyleX only if order does not depend on position, see 5.1.

`next-with-linaria` (community, `dlehmhus/next-with-linaria` 1.5.0, commit
`417f211`) uses the same carrier: `import "data:text/css;base64,..."` from a
rule on `'*.{ts,tsx,js,jsx}'` with a `not: { path: /middleware.../ }`
condition. VERIFIED, `src/loaders/turbopack-transform-loader.ts` and
`src/add-turbopack-config.ts`.

### 3.2 vanilla-extract — carrier B

Read `vanilla-extract-css/vanilla-extract` at commit `9ec8844` (2026-12-22):
`@vanilla-extract/next-plugin` 2.5.2, `@vanilla-extract/turbopack-plugin`
0.1.4.

- **How CSS leaves the loader.** The loader evaluates a `.css.ts` file with
  the vanilla-extract compiler (a Vite server inside the loader process) and
  returns JS that holds the class name exports plus CSS imports. Each import
  is
  `@vanilla-extract/css/vanilla.virtual.css?ve-css=<base64url or gzip of CSS>`.
  `vanilla.virtual.css` is a real, empty file in the `@vanilla-extract/css`
  package. The same loader is registered for that file name; when it sees the
  `?ve-css=` query it returns the decoded CSS. VERIFIED.
  `packages/turbopack-plugin/src/index.ts`
  <https://github.com/vanilla-extract-css/vanilla-extract/blob/9ec8844/packages/turbopack-plugin/src/index.ts>
  and `packages/integration/src/serialize.ts`.
- **`turbopack.rules` shape.** VERIFIED, `packages/next-plugin/src/index.ts`:

  ```js
  rules['**/*.css.{js,cjs,mjs,jsx,ts,tsx}'] = {
    as: '*.js',
    loaders: [{ loader: '<turbopack-plugin>', options: {...} }],
  };
  rules['vanilla.virtual.css'] = {
    as: '*.css',
    loaders: ['<turbopack-plugin>'],
  };
  ```

  The plugin throws if the user already has a rule for one of its globs.

- **One module per rule.** `unstable_splitCssPerRule` (default `true`) emits
  one import per CSS rule, not per file. Because the placeholder path is the
  same for every importer and the query is the rule text, the same rule from
  two files is the same Turbopack module. The docs say this is the purpose:
  "one virtual CSS module per rule so Turbopack can deduplicate identical
  rules across stylesheets", and that with it off "identical rules ... may be
  emitted more than once. This can ... change which rules win in the cascade".
  VERIFIED, `packages/compiler/src/compiler.ts` lines 487-500 and
  `site/docs/integrations/next.mdx` "Turbopack CSS splitting".
- **Next.js versions.** `next ^16.0.0`. Turbopack support is opt-in
  (`unstable_turbopack: { mode: 'auto' }`, default `off`) and documented as
  experimental. Released 2026-03-15 (PR 1639 and 1686). VERIFIED.
- **HMR.** No HMR test or doc statement found. UNVERIFIED. In dev the loader
  drops the compiler's whole module graph before every file, because
  Turbopack calls the loader faster than Vite can invalidate. VERIFIED,
  loader source.
- **Server components and Pages Router.** No statement in the docs.
  UNVERIFIED. The placeholder is in `node_modules`, so it passes the Pages
  Router check of section 2 by the `node_modules` exemption; the source
  comment says the file "must be resolvable from any context where css is
  imported".
- **Known defects.**
  - Module count. One user measured 8,676 virtual modules for 2 sprinkles
    files, 22 GB peak dev memory and 189 s cold compile, against 3.4 GB and
    51 s with splitting off; a second user saw `next build` go from 257 s to
    74-84 s. <https://github.com/vanilla-extract-css/vanilla-extract/issues/1786>
    (closed 2026-12-21 by making the option public). VERIFIED as a report.
    The same report says production CSS was byte-identical with and without
    splitting in an App Router app, and that dev served two near-identical
    4.1 MB chunks.
  - The CSS travels inside the import specifier. Large rules are gzipped to
    keep the specifier short. VERIFIED, `serialize.ts`.
  - `next/font` and `next/image` need special transforms; other Next modules
    do not work in `.css.ts`. VERIFIED, PR 1639 text.
- **Atomic rules and a global priority order.** This is the only shipped
  mechanism that dedups one rule across many modules with no side state. It
  does not sort: order is first-import order in the graph. The cost grows
  with files x rules.

### 3.3 wyw-in-js / Linaria — carriers C and D

Repository moved: `Anber/wyw-in-js` is now `wyw-in-js/wyw-in-js`. Read at
commit `5e2217f` (2026-12-18): `@wyw-in-js/nextjs` and
`@wyw-in-js/turbopack-loader` 2.8.1. This is the adapter that the Next.js
migration guide names.

- **Carrier D, "sidecar" (fallback).** The loader writes
  `<name>.wyw-in-js.module.css` next to the source file (only when changed)
  and adds `import './<name>.wyw-in-js.module.css'`. Selectors are wrapped in
  `:global(...)` so the CSS Modules pipeline does not rename the classes; the
  `.module.css` name is what makes the import legal from any module. Users
  must add the files to `.gitignore`. VERIFIED,
  `packages/turbopack-loader/src/index.ts` and its README.
- **Carrier C, "query" (Next >= 16.2).** The JS loader adds
  `import "./Button.tsx?__wyw_css"`: the module imports itself with a query.
  A second rule matches the query, runs the same loader with
  `outputCss: true`, and renames the result `as: '*.module.css'`. The loader
  then returns CSS text in place of JS. No file on disk. VERIFIED, same file
  and `packages/shared/src/cssOutputProtocol.ts`.
- **`turbopack.rules` shape (query mode).** VERIFIED,
  `packages/nextjs/src/index.ts` lines 437-485. For each of `*.js`, `*.jsx`,
  `*.ts`, `*.tsx` the value is an array, CSS rule first:

  ```js
  [
    {
      // CSS rule
      loaders: [
        { loader, options: { cssOutputMode: 'query', outputCss: true } },
      ],
      as: '*.module.css',
      condition: {
        all: [
          { not: 'foreign' },
          { not: { path: /(?:^|[\\/])middleware\.[jt]sx?$/ } },
          { query: /^\??__wyw_css$/ },
        ],
      },
    },
    {
      // JS rule
      loaders: [{ loader, options: { cssOutputMode: 'query' } }],
      condition: {
        all: [
          { not: 'foreign' },
          { not: { path: /...middleware.../ } },
          { not: { query: /^\??__wyw_css$/ } },
        ],
      },
    },
  ];
  ```

  User rules for the same keys win: `{ ...wywRules, ...userRules }`.

- **Compile count.** In query mode the transform runs twice for a module that
  has CSS: once for JS, once for CSS. The loader isolates its transform cache
  per call by default, because "Turbopack's loader API does not expose a
  compilation identity that distinguishes server, client, and edge resolver
  graphs"; `resolverScopeKey` opts into reuse. VERIFIED, loader source and
  README. This is two compiles per module, but with no glob walk and only for
  modules in the graph.
- **Next.js versions.** Peer `next >= 13.0.0`; query mode from 16.2 (the
  version check is `supportsTurbopackQueryConditions`); e2e pins a minimum of
  16.2. VERIFIED.
- **HMR.** No statement found for query mode. UNVERIFIED.
- **Server components and Pages Router.** Both go through the CSS Modules
  type, so the Pages Router check does not apply. A webpack-only defect broke
  Pages Router styles when an `app/` directory existed
  (<https://github.com/wyw-in-js/wyw-in-js/issues/369>, "Turbopack is
  unaffected"). VERIFIED as a report.
- **Known defects.**
  - Sidecar mode failed the first production build: the import was resolved
    before the file existed
    (<https://github.com/wyw-in-js/wyw-in-js/issues/324>). Query mode was
    added for this: "Fix Next.js Turbopack production builds by routing
    generated WyW CSS through a Turbopack query loader path" (changelog
    792b6df). VERIFIED.
  - Turbopack reads a CSS source map only from the loader callback, not from a
    `sourceMappingURL` comment, and drops it in production unless
    `productionBrowserSourceMaps` is set. VERIFIED, changelog ed2b607.
  - The `:global()` wrapper needed several fixes (issues 236, 417).
- **Atomic rules and a global priority order.** One CSS module per JS module,
  no dedup, import order. Same limits as carrier A, plus the second run.

### 3.4 Pigment CSS — no Turbopack support; open PR uses carrier D

Read `mui/pigment-css` at commit `d144c57` (2026-06-06),
`@pigment-css/nextjs-plugin` 0.0.31.

- `withPigment` returns the config unchanged under Turbopack and prints "Turbo
  mode is not supported yet". The docs say "Next.js (no Turbopack yet)".
  VERIFIED, `packages/pigment-css-nextjs-plugin/src/index.ts` line 15.
- Tracking issue, open since 2024: <https://github.com/mui/pigment-css/issues/6>.
  The maintainer's reason: "turbopack does not allow loaders to inject css".
- Open, unmerged PR <https://github.com/mui/pigment-css/pull/422> (last
  update 2026-08-26): the loader writes `<slug>.css` into a `virtual/`
  directory inside the plugin package, wraps the text in
  `@layer pigment._<hash> { ... }` "to maintain CSS ordering", and imports it
  through an alias to the package "to bypass global CSS imports check".
  UNVERIFIED as a working mechanism; VERIFIED as the PR's content.

### 3.5 Panda CSS — carrier G (scanner, no JS transform)

Read `packages/postcss/src/index.ts` on `chakra-ui/panda` `main`.

- Panda is a PostCSS plugin. On a CSS file that holds its at-rules it runs a
  `Builder` that extracts from the source files and writes the result into
  the PostCSS root, and it registers PostCSS dependency messages. Class names
  come from a codegen'd runtime, so no JS loader is needed. VERIFIED.
- No `turbopack.rules` entry. Works wherever Next.js runs PostCSS.
- Known cost: the first sync was about 20 times slower than a batch parse
  (<https://github.com/chakra-ui/panda/issues/4003>, closed 2026-10-21).
- It parses every source file once, but it is a glob walk. Not a model for
  "one compile per module in the loader".

### 3.6 Tailwind CSS v4 — carrier G (scanner), the contrast case

Read `packages/@tailwindcss-postcss/src/index.ts` on `tailwindlabs/tailwindcss`
`main` at `4a74dde` (2026-12-09).

- A PostCSS plugin with an LRU cache of contexts per input CSS file. Each
  context owns an `@tailwindcss/oxide` `Scanner` that scans source globs for
  class candidates. The plugin emits `dependency` messages for every scanned
  file and `dir-dependency` messages for every glob, keeps an mtime table,
  and picks a "full" or "incremental" rebuild. VERIFIED.
- The scan is a token scan in Rust, not a compile, and Tailwind does not
  transform JS at all. That is why the same architecture is cheap for
  Tailwind and expensive for StyleX: StyleX must also compile each module.

### 3.7 StyleX official packages — carrier G with a JS loader

Repository moved: `facebook/stylex` is now `meta/stylex`. Read at commit
`8aad6b6` (2026-12-15), `@stylexjs/postcss-plugin` 0.19.2.

- **Shape.** `withStylex` from `@stylexjs/postcss-plugin/next` adds a loader
  that compiles the files that import StyleX and drops the metadata; the
  PostCSS plugin globs `include`, compiles every file again, and replaces the
  `@stylex` directive with the sheet. The loader source says: "The PostCSS
  plugin collects the CSS." VERIFIED,
  `packages/@stylexjs/postcss-plugin/src/next.js`, `src/loader.js`,
  `src/builder.js` (uses `fast-glob`, an mtime map, and `dir-dependency`
  messages modelled on Panda). Added by
  <https://github.com/meta/stylex/pull/2126> (merged 2026-12-16).
- **`turbopack.rules` shape (Next >= 16).** VERIFIED, `src/next.js`:

  ```js
  rules['*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'] = [
    { condition: { all: [<not foreign, or a StyleX package path>,
                         'development'] },
      loaders: [loader(/* dev */ true)] },
    { condition: { all: [<same>, 'production'] },
      loaders: [loader(false)] },
    ...existingRulesForTheGlob,
  ];
  ```

  Next 15.3-15.x gets a condition-map form. Below 15.3 it warns and skips.

- **Compiler.** `compiler: 'babel'` or `'rust'`. `@stylexjs/rust-plugin` is a
  new, experimental official Rust compiler on oxc. It exposes
  `transformSync` and `processStylexRules`. VERIFIED,
  `packages/@stylexjs/rust-plugin/README.md`. It does not change the
  architecture: the docs still require the PostCSS plugin for Next.js.
- **`@stylexjs/unplugin`.** No Next.js or Turbopack entry (`src/` has bun,
  esbuild, farm, rolldown, rollup, rspack, unloader, vite, webpack).
  VERIFIED.
- **Upstream position.** "We only support a Babel plugin and a PostCSS plugin
  which can be used with NextJS ... We don't have additional nextjs specific
  plans" (<https://github.com/meta/stylex/issues/1140>, 2025-07-28).
  VERIFIED.
- This is the same double compile that this repository has today. There is no
  upstream mechanism to copy.

### 3.8 devup-ui — carrier E with a coordinator process

Read `dev-five-git/devup-ui` at commit `be88bff` (2026-12-22),
`@devup-ui/next-plugin` 1.1.5. An atomic CSS tool with a Rust/WASM extractor.
It is the closest shipped analogue to "one compile per module and one global
atomic sheet".

- **How CSS leaves the loader.** `next.config` starts an HTTP "coordinator" in
  the config process and writes its port to a file. The JS loader does no
  compile: it POSTs the source to `/extract`; the coordinator compiles it,
  keeps the global sheet, class map and file map in memory, and returns the
  code. That code imports `<cssDir>/devup-ui.css?fileNum=N` (per-file sheets)
  or `devup-ui.css` (single sheet). A CSS loader on that placeholder GETs
  `/css` from the coordinator. VERIFIED,
  `packages/next-plugin/src/loader.ts`, `css-loader.ts`, `coordinator.ts`.
- **`turbopack.rules` shape.** VERIFIED, `src/plugin.ts` lines 1078-1127:

  ```js
  rules['./<cssDir>/*.css'] = [
    {
      loader: '@devup-ui/next-plugin/css-loader',
      options: { coordinatorPortFile, themeFiles, watch, stateKey },
    },
  ];
  rules['*.{tsx,ts,mts,cts,jsx,js,mjs,cjs}'] = {
    loaders: [
      {
        loader: '@devup-ui/next-plugin/loader',
        options: { coordinatorPortFile, themeFiles, stateKey },
      },
    ],
    condition: { not: { path: excludeRegex } },
  };
  ```

  `stateKey` is a hash of the settings; it exists only to make Turbopack run
  the loaders again when settings change.

- **The completion problem.** The source comments state it directly: "In
  production builds the response of that call is what Turbopack bundles for
  the `devup-ui.css` module — there is no second chance", and "Turbopack can
  request a CSS module before it has scheduled every source loader. Waiting
  for a quiet window is not a compilation-complete signal". The tool went
  through three answers, all still in the code: (1) an idle timer (2.5 s
  default), which "dropped late members' atoms" and gave "flaky CI
  rendering"; (2) per-bucket waits on a file set known from a static import
  graph pre-pass; (3) a production "prewarm" that extracts every candidate
  source before Turbopack starts. Answer 3 is a walk over the sources.
  VERIFIED, `coordinator.ts` lines 395-425 and `plugin.ts` lines 820-900.
- **Persistent cache.** "When the dev server restarts, Turbopack may skip
  re-running loaders for unchanged files. Without importing previous state,
  the coordinator's [sheet is incomplete]". The tool saves its state to disk
  and restores it. VERIFIED, `plugin.ts` lines 590-600.
- **HMR.** A change to one file's CSS used to rewrite `devup-ui.css`, which
  re-ran every CSS module and delivered the rules "in a second update, after
  the markup naming them: slower, and unstyled in between". The fix is a
  content version in the specifier, `devup-ui.css?fileNum=N&v=<hash>`: "New
  content is a new module, which Turbopack compiles in the same pass as the
  markup naming it." VERIFIED, `coordinator.ts` lines 594-612.
- **Order.** Class and file numbers depend on extraction order, so the tool
  numbers files in path order up front and reserves shared slots; a warning
  says numbers "can differ between builds of the same source" when that
  fails. VERIFIED, `plugin.ts` lines 750-830.
- **Next.js versions.** Peer `next >= 13.0.0`. Benchmarks in the README run
  on 16.5.3. Server component and Pages Router behaviour: not read.
  UNVERIFIED.
- **Atomic rules and a global priority order.** It can carry them: one
  process owns the whole sheet and can sort and dedup. The price is about
  5,000 lines of coordination code, a second process channel, and a
  pre-pass for production.

### 3.9 Kuma UI — carrier E with a disk cache

Read `kuma-ui/kuma-ui` at commit `6f07db1` (2026-12-15).
`@kuma-ui/turbopack-loader` 1.0.0 is merged
(<https://github.com/kuma-ui/kuma-ui/pull/461>) but its release PR was still
open; npm had `@kuma-ui/next-plugin` 1.4.2.

- **How CSS leaves the loader.** The JS loader compiles once, writes the CSS
  to `node_modules/.cache/kuma-ui/<md5 of path>/` tagged with the source
  mtime, and adds `import "<pkg>/assets/__kuma-ui__.css?file=<rel path>"`.
  The CSS loader on that placeholder reads the cache entry whose tag matches
  the source on disk; if there is none it compiles the file again. It
  depends on the source file and on a `latest` marker file that every write
  touches. VERIFIED, `packages/turbopack-loader/src/loader.ts`,
  `cssLoader.ts`, `cssCache.ts`.
- **`turbopack.rules` shape.** `rules['__kuma-ui__.css'] = { loaders:
  [{ loader: CSS_LOADER_PATH, options }], as: '*.css' }` plus the JS rule.
  "Turbopack matches rules by file name, so its file gets a name no app would
  use." VERIFIED, `packages/next-plugin/src/index.ts`.
- **HMR.** "In client components the new class names can render before the
  updated stylesheet loads." In dev the loader appends a call that injects
  the module's CSS in a `<style>` until a generation marker rule shows up in
  a real stylesheet. VERIFIED, `src/devStyle.ts`.
- **Known defects.** Workers race on the cache (hence atomic rename, three
  kept versions, mtime tags, a Windows rename retry in PR 464). VERIFIED.
- **Atomic and ordered.** Per-module sheets, no dedup, import order.

### 3.10 Plumeria and the Compiled PR — carrier F

- **Plumeria** (`zss-in-js/plumeria`, commit `520823a`, 22.16.0; atomic CSS).
  The JS loader transforms the module and adds an import of one shared
  placeholder `zero-virtual.css` in the loader package. The CSS loader on
  that file calls `compileStylesheet`, which compiles every file matched by
  `**/*.{js,jsx,ts,tsx}` again, and calls `addDependency` for every source
  file under the project so that any edit re-runs it. VERIFIED,
  `packages/turbopack-loader/src/index.ts`, `css.ts`,
  `packages/next-plugin/src/index.ts` (rule
  `'zero-virtual.css': { loaders: [cssLoader], as: '*.css' }`). In dev it
  keeps the last three sheets concatenated and injects a `<style>` "bridge"
  from JS until the new sheet lands. This is the PostCSS design moved into a
  loader: one global sorted sheet, two compiles, a full walk.
- **Compiled** (`atlassian-labs/compiled`).
  <https://github.com/atlassian-labs/compiled/pull/2013> proposed the same
  design: a placeholder sheet that a loader fills "with every rule from the
  app's source and from every `*.compiled.css` in `node_modules`, with
  duplicates removed and the rest sorted". Closed, not merged. The PR text
  states the constraint: Turbopack "never shows a loader the finished
  stylesheet". UNVERIFIED as a mechanism; VERIFIED as PR content.

### 3.11 Griffel — refused extraction (atomic CSS with ordered buckets)

`microsoft/griffel` has no Turbopack package (commit `04ffa47`). The tracking
issue is open (<https://github.com/microsoft/griffel/issues/730>).
<https://github.com/microsoft/griffel/pull/1150> (closed, not merged,
2026-12-02) added a loader that compiles but leaves the rules in JS for
runtime insertion. Its reason is the most relevant sentence in this survey
for StyleX: "Turbopack strips comments that mark style buckets and does not
allow sorting rules across chunks. A naive version of extraction produced a
wrong cascade in the browser, for example `padding-left: 1px` instead of
`10px`. Rules are inserted at runtime instead, so the bucket order is kept."
VERIFIED as PR content; the experiment itself is UNVERIFIED.

## 4. Comparison

"Compiles" counts runs of the tool's compiler per module that has styles.
"Walk" means a pass over files that the bundler did not ask for.

| Tool (carrier)        | Compiles              | Walk       | Global sheet | Dedup across modules | Side state         | Released for Turbopack |
| --------------------- | --------------------- | ---------- | ------------ | -------------------- | ------------------ | ---------------------- |
| yak (A)               | 1                     | no         | no           | no (per directory)   | none               | yes, Next >= 16.4      |
| next-with-linaria (A) | 1                     | no         | no           | no                   | none               | yes                    |
| vanilla-extract (B)   | 1                     | no         | no           | yes, per rule        | none               | yes, experimental, 16  |
| wyw-in-js query (C)   | 2                     | no         | no           | no                   | none               | yes, Next >= 16.2      |
| wyw-in-js sidecar (D) | 1                     | no         | no           | no                   | files in `src`     | yes, fallback          |
| Pigment PR (D)        | 1                     | no         | no           | no                   | files in package   | no (open PR)           |
| devup-ui (E)          | 1 (+prewarm in build) | build only | yes          | yes                  | HTTP process, disk | yes                    |
| Kuma UI (E)           | 1 (2 on cache miss)   | no         | no           | no                   | disk cache         | merged, not on npm     |
| Plumeria (F)          | 2                     | yes        | yes          | yes                  | tmp file (dev)     | yes                    |
| Compiled PR (F)       | 2                     | yes        | yes          | yes                  | —                  | no (closed PR)         |
| StyleX official (G)   | 2                     | yes        | yes          | yes                  | mtime map          | yes, Next >= 15.3      |
| Panda (G)             | 1 scan                | yes        | yes          | yes                  | builder            | yes                    |
| Tailwind v4 (G)       | 1 scan                | yes        | yes          | yes                  | scanner cache      | yes                    |
| Griffel PR            | 1                     | no         | runtime only | runtime              | none               | no (closed PR)         |

| Tool (carrier)      | HMR evidence                                | Pages Router path                | Mark for HMR/Pages             |
| ------------------- | ------------------------------------------- | -------------------------------- | ------------------------------ |
| yak (A)             | e2e cases on app and pages Turbopack        | data URL exemption, Next >= 16.2 | VERIFIED (tests exist)         |
| vanilla-extract (B) | none found                                  | placeholder in `node_modules`    | UNVERIFIED                     |
| wyw-in-js (C)       | none found                                  | `.module.css` type               | UNVERIFIED                     |
| devup-ui (E)        | versioned specifier, described in source    | not read                         | VERIFIED (source) / UNVERIFIED |
| Kuma UI (E)         | needs a JS `<style>` bridge                 | placeholder in `node_modules`    | VERIFIED (source)              |
| Plumeria (F)        | needs a JS `<style>` bridge + 3 generations | placeholder in `node_modules`    | VERIFIED (source)              |
| StyleX official (G) | PostCSS dependency messages                 | one CSS file imported in `_app`  | VERIFIED (source)              |

Patterns that repeat across tools:

1. A CSS module whose content is a pure function of its specifier (A, B, and
   the `&v=<hash>` form of E) updates in the same HMR pass as the JS that
   names it. A CSS module whose content comes from side state (E without a
   version, F) updates in a later pass, and three tools added a JS `<style>`
   bridge to hide the gap.
2. Three ways pass the Pages Router global CSS check: a data URL, a
   placeholder inside `node_modules`, or the CSS Modules type with
   `:global()`.
3. Every tool that builds one global sheet from loader side effects had to
   answer "when is the sheet complete?", and no answer uses a Turbopack
   signal, because there is none.
4. Turbopack's persistent cache skips loaders, so side state must be saved
   and restored (devup-ui) or be re-creatable by the CSS loader (Kuma UI).

## 5. Mechanisms that look transferable to StyleX

No winner is picked here. Each entry gives the reason it could fit and the
open point that a later ticket must close.

### 5.1 Content-addressed CSS in the specifier, per rule (from vanilla-extract)

The one compile returns JS with one import per atomic rule:
`<placeholder in a package>.css?<query that encodes the rule>`. A tiny CSS
loader decodes the query. Same rule from many modules is one Turbopack module,
so dedup is done by the module graph. HMR is in one pass. No side state, so
the persistent cache and the server/client split need no extra work.
Reason: it is the only shipped answer to "atomic rules repeat across many
modules". Open points: (a) it does not sort; StyleX order would have to live
inside each rule (`@layer` per priority, or the specificity form that
`processStylexRules` emits without layers) plus one layer-order statement
that loads first; (b) module count is files x rules, and vanilla-extract
users hit 22 GB of dev memory with about 10k rules. VERIFIED mechanism;
the fit for StyleX priority is UNVERIFIED.

### 5.2 Data URL CSS import, per module (from yak)

Same idea with `import "data:text/css;base64,..."`, one per module. Reason:
the simplest carrier, needs only the JS rule, no placeholder file, has HMR
tests on both routers, and Next.js carries an explicit Pages Router
exemption for it since 16.2. Open points: no dedup across directories
(identity includes the importer's directory), so each rule ships once per
module that uses it unless the bundler or minifier merges them; order is
import order, so the same "order inside the rule" condition as 5.1 applies;
the text also passes through the user's PostCSS config. VERIFIED mechanism;
size and order effects for StyleX UNVERIFIED.

### 5.3 Self-import with a query and a second rule (from wyw-in-js)

`import "./File.tsx?__stylex_css"`, matched by a rule with
`condition: { query }` and `as: '*.css'` or `type: 'css'`. Reason: it is the
adapter the Next.js migration guide names, needs no placeholder and keeps the
CSS out of the specifier. Open point: as wyw-in-js does it, the loader runs
twice per module. One compile is only possible if the second run reads the
first run's result from a cache, which makes it a form of 5.4. Needs
Next >= 16.2. VERIFIED mechanism.

### 5.4 Placeholder sheet fed from recorded rules (from devup-ui, Kuma UI)

The JS loader records its rules in shared state (a process, or files in a
cache directory) and imports `<placeholder>.css?v=<hash>`; a CSS loader
builds the sheet from the recorded rules. Reason: it is the only family that
yields one sorted, deduplicated sheet from one compile per module, and it is
where `processStylexRules` and `useCSSLayers` fit with no change. Open
points, all shown by the prior art: there is no "all modules compiled"
signal, so a production build needs either a known file set or a pre-pass
(devup-ui walks the sources for this, which the map forbids); workers race
on the state; the persistent cache skips loaders, so the state must outlive
the process; the version in the specifier must change when any module's
rules change, or HMR arrives one pass late. VERIFIED that the mechanism
ships; that it can meet "no walk" in production is UNVERIFIED and prior art
suggests it cannot without a new idea.

### 5.5 Hybrid: per-module carrier in dev, aggregated sheet in build

Not shipped by any tool as such, but vanilla-extract issue 1786 and devup-ui
both treat dev and build as different problems (per-file or per-rule modules
with versioned specifiers in dev; one settled sheet in build). Listed
because the evidence says the hard constraints differ: dev needs same-pass
HMR, build needs global order. UNVERIFIED.

### Not transferable

- Carrier D (write a real file): race on first build, files in the user's
  tree, superseded by its own author.
- Carriers F and G: they are the double compile and walk that this work is
  meant to remove.
- Griffel's runtime insertion: it gives up static extraction.

## 6. What could not be determined

- Nothing was built or run. HMR claims rest on source comments and on the
  existence of tests, not on a test result.
- Whether Turbopack merges or dedups identical rules from different CSS
  modules in production chunks (one report says the output was
  byte-identical with and without per-rule splitting; no source read).
- Whether `lookup_path` of a data URL is always the importer's directory
  (one error trace agrees; resolver code not read).
- How Turbopack orders CSS modules that reach a chunk through several
  importers, and whether a "layer order" module can be forced to load first
  in every chunk.
- Server component and Pages Router behaviour of vanilla-extract, wyw-in-js
  query mode and devup-ui under Turbopack. Not documented by the tools.
- The first Next.js version with `condition.query`, `condition.content`,
  `contentType` and rule `type`. wyw-in-js gates `query` on 16.2; the Next.js
  changelog was not read. Ticket 01 owns this.
- Any limit on import specifier length or on module count in Turbopack. The
  vanilla-extract report gives memory numbers, not a limit.
- The Next.js version that removes webpack. Not part of this ticket.
