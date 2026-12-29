# @stylexswc/plugin-shared

Shared core for
[`@stylexswc/webpack-plugin`](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/packages/webpack-plugin)
and
[`@stylexswc/rspack-plugin`](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/packages/rspack-plugin).

> [!NOTE]
> This is an internal package. Use one of the bundler plugins above
> instead of depending on it directly; its API may change between minor
> releases.

> [!IMPORTANT]
> **Migration: `stylexImports` is no longer a loader option**
>
> `StyleXLoaderOptions` does not have a `stylexImports` field now. The
> loader reads the import sources from `rsOptions.importSources` only, and
> ignores a `stylexImports` field. If you add `stylex-loader` to a webpack
> or Rspack config yourself, move the list to `rsOptions.importSources`. The
> `stylexImports` option of the bundler plugins does not change: the plugin
> copies it into `rsOptions.importSources` when that option is not set.

## What lives here

- `StyleXPluginCore` — bundler-agnostic plugin logic: option normalization,
  StyleX rule bookkeeping, the Next.js App Router cross-compiler registry, and
  final CSS generation (`processStylexRules` + `transformCss`, appended to the
  asset).
- `buildStylesheet` — makes the text of the stylesheet from the rules of each
  module. A loader can import it from `@stylexswc/plugin-shared/stylesheet`,
  which loads no bundler and no plugin core.
- `stylex-loader` — runs the `@stylexswc/rs-compiler` Rust transform on JS/TS
  modules, stores extracted rules on `module.buildInfo` (webpack transport), and
  appends a context-relative dummy CSS import carrying the rules in its query
  (rspack transport + HMR invalidation).
- `stylex-virtual-css-loader` — stamps a content-hashed dummy rule in
  development so style edits invalidate HMR; passes through in production.
- `stylex.css` — the carrier stylesheet consumers import once at their app
  entrypoint; the plugin appends the extracted StyleX CSS to the emitted asset.
- `stylex-virtual.css` — the physical target of the per-module dummy imports.
- Shared constants, option types, and utilities used by both wrapper plugins.

## Rule transports

The two bundlers move extracted rules from the loader to the plugin differently:

- **webpack**: the loader writes rules to `module.buildInfo`; the plugin
  collects them in `compilation.hooks.finishModules`. `buildInfo` is persisted
  in webpack's filesystem cache, so cached rebuilds (where loaders don't re-run)
  keep their CSS.
- **rspack**: the plugin reads the rules from the dummy-import queries in the
  module identifiers, which survive caching. It parses only the queries that are
  new, and drops the rules of deleted files. The loader writes no `buildInfo`
  there: Rspack before 1.4.0 does not keep it, and no version keeps an
  `Infinity` in it.

All paths embedded in module identifiers (the `from` query parameter and the
contextified dummy request) are relative to `compiler.context`, keeping chunk
hashes machine-independent across CI runners.

## Acknowledgments

This package was inspired by
[`stylex-webpack`](https://github.com/SukkaW/stylex-webpack).
