# @stylexswc/nextjs-plugin

> StyleX plugin for Next.js, powered by a Rust compiler (NAPI-RS + SWC).
> Supports Webpack, Rspack, and Turbopack builds. Part of the
> [StyleX SWC Plugin](https://github.com/Dwlad90/stylex-swc-plugin#readme)
> workspace.

This plugin integrates [StyleX](https://stylexjs.com) into Next.js using
[`@stylexswc/rs-compiler`](https://www.npmjs.com/package/@stylexswc/rs-compiler),
a Rust implementation of the StyleX transform, instead of the official Babel
plugin. That means you keep Next.js's fast SWC toolchain — no `.babelrc`, no
Babel fallback — and your StyleX code stays exactly the same. Per-file
transforms are 5x to 10x faster than with Babel — see
[performance](https://github.com/Dwlad90/stylex-swc-plugin#performance).

This is a community project and is not affiliated with Meta. It tracks the
official StyleX releases
<!-- stylex-compatibility:start -->(currently compatible with StyleX v0.19.2)<!-- stylex-compatibility:end -->,

requires Node.js 20 or newer, and supports Next.js 15+ (App Router and Pages
Router).

## Installation

```bash
npm install --save-dev @stylexswc/nextjs-plugin
```

Your application still needs the StyleX runtime:

```bash
npm install @stylexjs/stylex
```

## Usage

The plugin supports all three Next.js bundlers. Pick the export that matches
your setup.

For the Webpack and Rspack integrations, import the carrier stylesheet **once**
at your app entrypoint — the root layout (`app/layout.tsx`) for the App Router,
or `pages/_app.tsx` for the Pages Router:

```tsx
// App Router: app/layout.tsx (Webpack)
import '@stylexswc/webpack-plugin/stylex.css';
// or for the /rspack export:
import '@stylexswc/rspack-plugin/stylex.css';
```

The plugin replaces this asset's content with the extracted StyleX CSS during
the build.

The carrier import is a **recommendation, not a hard requirement**. The plugin
also appends tiny per-module CSS imports to every StyleX module, so any route
that renders a StyleX component — statically imported, behind `next/dynamic`, or
a Server Component — links the stylesheet on its own. What the carrier in the
root layout adds is a guarantee that doesn't depend on the module graph:
**every** route links the stylesheet, including routes that render no StyleX
component at all (a plain 404 page, for example). Without the carrier, such
routes omit the stylesheet — harmless if they truly consume nothing from it,
broken if they consume StyleX output indirectly: plain CSS reading `defineVars`
custom properties (`var(--x…)`), or injected markup carrying StyleX class names.
If styles would actually be lost (no CSS asset exists to receive them at all),
the build raises a compilation warning; it stays silent as long as the output is
correct, carrier or not.

> [!IMPORTANT]
> **Migrating from 0.17.x**: version 0.18.0 replaces the
> auto-injected `stylex.virtual.css` imports with the carrier contract above —
> add the carrier import to your root layout / `_app` (recommended; see above
> for when you can skip it). The App Router cross-compiler rule registry is now
> enabled by default (`nextjsAppRouterMode: true`), so styles authored in Server
> Components reach the client CSS; pass `nextjsAppRouterMode: false` when using
> the Pages Router. `experimental.webpackBuildWorker` is force-disabled because
> the registry requires all compilers to share one process.

### Using with Webpack

For standard Next.js Webpack builds, use the default import:

```js
// next.config.js
const stylexPlugin = require('@stylexswc/nextjs-plugin');

module.exports = stylexPlugin({
  // StyleX options here
})({
  // Next.js config here
});
```

### Using with Rspack

For Next.js with [Rspack](https://rspack.rs), use the `/rspack` export. It
applies the experimental
[`next-rspack`](https://www.npmjs.com/package/next-rspack) adapter for you — no
manual `withRspack` composition needed:

```ts
import stylexPlugin from '@stylexswc/nextjs-plugin/rspack';

module.exports = stylexPlugin({
  // StyleX options here
})({
  // Next.js config here
});
```

> [!NOTE]
> Run `next dev` and `next build` without the `--webpack`/`--turbopack`
> flags. For `next start`, set `NEXT_RSPACK=true` in the environment (the
> production server only serves prebuilt output, but it still evaluates the
> config).

The Rspack integration extracts StyleX CSS from both Server and Client
Components, with the same options as the Webpack plugin, plus `stylexPackages`
from
[`@stylexswc/rspack-plugin`](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/packages/rspack-plugin).

> [!NOTE]
> Packages listed in `transpilePackages` are automatically added to the
> `stylexPackages` allowlist, so StyleX source shipped in `node_modules` (e.g.
> `@stylexjs/open-props`) is picked up without extra configuration.

### Using with Turbopack

> [!IMPORTANT]
> Turbopack does not support webpack plugins
> ([see Next.js docs](https://nextjs.org/docs/app/api-reference/turbopack#webpack-plugins)).
> When using Turbopack, the loader only compiles StyleX code but does not
> extract CSS.
>
> You must configure the PostCSS plugin for CSS extraction. Install
> `@stylexswc/postcss-plugin` and configure it in `postcss.config.js`:
>
> ```js
> // postcss.config.js
> module.exports = {
>   plugins: {
>     '@stylexswc/postcss-plugin': {
>       rsOptions: {
>         dev: process.env.NODE_ENV === 'development',
>       },
>     },
>     autoprefixer: {},
>   },
> };
> ```

For Next.js with Turbopack, use the `/turbopack` export:

```ts
import withStylexTurbopack from '@stylexswc/nextjs-plugin/turbopack';

export default withStylexTurbopack({
  // StyleX options here, same as postcss-plugin
  rsOptions: {
    dev: process.env.NODE_ENV === 'development',
  },
})({
  // Next.js config here
});
```

> [!NOTE]
> When using Turbopack, the following options are not supported and will
> be ignored:
>
> - `useCSSLayers`
> - `nextjsMode`
> - `transformCss`
> - `extractCSS`

<!-- stylex:include-extensions -->

The plugin adds one rule for each module extension it compiles: `js`, `jsx`,
`mjs`, `cjs`, `ts`, `tsx`, `mts` and `cts`.

You can also write rules of your own in `turbopack.rules`. Turbopack applies
every rule that matches a module, in the order of your config, and gives each
rule the output of the one before it. A `type` stops the rules after it. The
plugin places StyleX so that it runs one time on a module, also when none of your
conditions agree.

`loaderOrder` selects the place. With `'first'`, the default, StyleX runs before
your loaders. With `'last'`, it runs after them.

The plugin adds the StyleX loader to your rule if that rule always applies and
the place is correct. Turbopack then passes the source map between the loaders.
In other cases StyleX gets a rule of its own, before or after all of your rules,
and Turbopack does not join the source maps of the two rules.

If your rule makes a new module with `as: '*.js'`, Turbopack matches the new name
again. With `'first'`, StyleX then runs a second time, on code that it already
compiled. This does not change the result.

## Plugin Options

### Basic Options

#### `rsOptions`

- Type: `Partial<StyleXOptions>`
- Optional
- Description: StyleX compiler options passed to `@stylexswc/rs-compiler`. For
  the standard options, see the
  [official StyleX documentation](https://stylexjs.com/docs/api/configuration/babel-plugin/).

> [!NOTE]
> The `include` and `exclude` options are exclusive to the Rust compiler
> and are not available in the official StyleX Babel plugin.

##### `rsOptions.include`

- Type: `(string | RegExp)[]`
- Optional
- Description: Glob patterns or regular expressions selecting the files to
  transform. When specified, only files matching at least one pattern are
  transformed. Patterns are matched against paths relative to the current
  working directory.

##### `rsOptions.exclude`

- Type: `(string | RegExp)[]`
- Optional
- Description: Glob patterns or regular expressions excluding files from the
  transform. A file matching any exclude pattern is skipped even if it matches
  an `include` pattern. Patterns are matched against paths relative to the
  current working directory.

#### `stylexImports`

- Type: `Array<string | { as: string, from: string }>`
- Default: `['stylex', '@stylexjs/stylex']`
- Description: Specifies where StyleX is imported from. Supports both string
  paths and import aliases.

#### `useCSSLayers`

- Type: `UseLayersType`
- Default: `false`
- Description: Wraps the generated CSS in cascade layers for better style
  isolation.

#### `extractCSS`

- Type: `boolean`
- Optional
- Default: `true`
- Description: Controls whether the generated CSS is extracted into a separate
  file. Set to `false` when `@stylexswc/postcss-plugin` owns extraction.

#### `carrierCss`

- Type: `string`
- Optional
- Default: the packaged `<plugin package>/stylex.css`
- Description: Path to a custom carrier stylesheet (the file imported in your
  root layout / `_app`) that receives the extracted StyleX CSS. Absolute, or
  relative to the project directory. Replaces the default packaged carrier. When
  styles are extracted but no CSS asset exists to receive them at all, the build
  raises a compilation warning instead of silently dropping the CSS.
- Note: carrier matching compares resolved absolute paths, which assumes the
  default symlink resolution. With `resolve.symlinks: false` or
  `node --preserve-symlinks`, Node and the bundler can disagree about the
  carrier's real path — if the missing-carrier warning appears in such a setup,
  point `carrierCss` at a file inside your own source tree.

#### `rspackServerPersistentCache`

- Type: `boolean`
- Optional
- Default: unset (auto-detect)
- Applies to: the `/rspack` export only
- Description: Whether the server compilers keep Rspack's persistent cache.
  Next.js 16 enables `experiments.cache = { type: 'persistent' }` for every
  `next-rspack` compiler, and a `proxy.ts`/`middleware.ts` entry makes that
  cache degrade catastrophically in the server compilers — the build stalls
  inside Rspack's native filesystem layer and can look like a hang (see the FAQ
  entry below). Left unset, the plugin disables the cache for the server
  compilers of a **production build** when it finds a proxy/middleware entry in
  the project root or `src/`, and logs a warning saying so. `next dev` is left
  alone — it shows no such stall, and keeping its cache is worth ~200ms on the
  first compile of a route. Set `true` to keep Next.js' setting untouched,
  `false` to always disable it (dev included). The client compiler always keeps
  its cache.
- Note: auto-detection also stands down when your own `webpack()` hook
  configures `experiments.cache`, so an explicit choice there always wins. If
  you set it by accident and the build crawls, either drop it or pass
  `rspackServerPersistentCache: false`, which outranks the hook.

### Advanced Options

#### `transformCss`

- Type:
  `(css: string, filePath: string | undefined) => string | Buffer | Promise<string | Buffer>`
- Optional
- Description: Custom CSS post-processing. The plugin injects CSS after all
  loaders have run, so use this to apply PostCSS or other CSS transformations.

### Example Configuration

#### Webpack Configuration

```js
const path = require('path');
const stylexPlugin = require('@stylexswc/nextjs-plugin');
const rootDir = __dirname;

module.exports = stylexPlugin({
  rsOptions: {
    dev: process.env.NODE_ENV !== 'production',
    // Include only specific directories
    include: [
      'app/**/*.{ts,tsx}',
      'components/**/*.{ts,tsx}',
      'src/**/*.{ts,tsx}',
    ],
    // Exclude test files and API routes
    exclude: ['**/*.test.*', '**/*.stories.*', '**/__tests__/**', 'app/api/**'],
    aliases: {
      '@/*': [path.join(rootDir, '*')],
    },
    unstable_moduleResolution: {
      type: 'commonJS',
    },
  },
  stylexImports: ['@stylexjs/stylex', { from: './theme', as: 'tokens' }],
  useCSSLayers: true,
  transformCss: async (css, filePath) => {
    const postcss = require('postcss');
    const result = await postcss([require('autoprefixer')]).process(css, {
      from: filePath,
      map: {
        inline: false,
        annotation: false,
      },
    });
    return result.css;
  },
})({
  transpilePackages: ['@stylexjs/open-props'],
  // Optionally, add any other Next.js config below
});
```

#### Turbopack Configuration

```ts
import path from 'path';

import withStylexTurbopack from '@stylexswc/nextjs-plugin/turbopack';

const rootDir = __dirname;

export default withStylexTurbopack({
  rsOptions: {
    dev: process.env.NODE_ENV !== 'production',
    aliases: {
      '@/*': [path.join(rootDir, '*')],
    },
    unstable_moduleResolution: {
      type: 'commonJS',
    },
  },
  stylexImports: ['@stylexjs/stylex'],
})({
  transpilePackages: ['@stylexjs/open-props'],
  // Optionally, add any other Next.js config below
});
```

Required PostCSS configuration for CSS extraction under Turbopack:

<!-- stylex:include-extensions -->

```js
// postcss.config.js
const path = require('path');

module.exports = {
  plugins: {
    '@stylexswc/postcss-plugin': {
      include: [
        'app/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}',
        'components/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}',
      ],
      rsOptions: {
        aliases: {
          '@/*': [path.join(__dirname, '*')],
        },
        unstable_moduleResolution: {
          type: 'commonJS',
        },
        dev: process.env.NODE_ENV === 'development',
      },
    },
    autoprefixer: {},
  },
};
```

### Path Filtering Examples

Include only specific directories:

```js
stylexPlugin({
  rsOptions: {
    include: ['app/**/*.tsx', 'components/**/*.tsx'],
  },
});
```

Exclude test files and API routes:

```js
stylexPlugin({
  rsOptions: {
    exclude: ['**/*.test.*', '**/*.stories.*', '**/__tests__/**', 'app/api/**'],
  },
});
```

Using regular expressions (exclude always takes precedence over include):

```js
stylexPlugin({
  rsOptions: {
    include: [/app\/.*\.tsx$/, /components\/.*\.tsx$/],
    exclude: [/\.test\./, /\.stories\./],
  },
});
```

Exclude `node_modules` except specific packages (negative lookahead):

```js
stylexPlugin({
  rsOptions: {
    exclude: [/node_modules(?!\/@stylexjs\/open-props)/],
  },
});
```

Transform only specific packages from `node_modules`:

```js
stylexPlugin({
  rsOptions: {
    include: [
      'app/**/*.{ts,tsx}',
      'components/**/*.{ts,tsx}',
      'node_modules/@stylexjs/open-props/**/*.js',
      'node_modules/@my-org/design-system/**/*.js',
    ],
    exclude: ['**/*.test.*', 'app/api/**'],
  },
});
```

## FAQ

### Which bundler mode should I pick?

Webpack (the default export) is the most battle-tested path and supports every
option. Turbopack gives the fastest dev server but needs the PostCSS plugin for
CSS extraction. Rspack is experimental in Next.js itself but works end to end
through the `/rspack` export.

### Do I still need `@stylexjs/babel-plugin` or a `.babelrc`?

No — that is the point of this plugin. StyleX is compiled by the Rust compiler
inside the SWC pipeline, so Next.js never falls back to Babel.

### My styles from `@stylexjs/open-props` (or another library) are missing

Add the package to `transpilePackages` in your Next.js config. It is then
transpiled by Next.js and automatically allowlisted for the StyleX transform.

### Does this work with React Server Components?

Yes. Styles are extracted at build time from both Server and Client Components
into static CSS, so there is no runtime cost either way.

### My Rspack build hangs when I add a `proxy.ts`

This is an upstream Next.js 16 + `next-rspack` issue, not a StyleX one: Next.js
enables Rspack's persistent cache for every compiler, and a proxy/middleware
entry makes it spend minutes in Rspack's native filesystem layer walking the
workspace. It reproduces with no StyleX plugin installed at all, it scales with
the size of the workspace rather than the app, and warm builds are slower than
cold ones. On the example app the server compile went from 1.6s to 27s cold and
50s warm; in a large monorepo the build never appears to finish.

The `/rspack` export detects the proxy entry and disables the persistent cache
for the server compilers of a production build, which restores the original
build time (1.6s on the example app) and leaves the emitted CSS byte-identical.
`next dev` keeps its cache: it boots in ~240ms and compiles the proxy entry in
~310ms with the cache on, so the stall does not appear there. See
[`rspackServerPersistentCache`](#rspackserverpersistentcache) to control it. The
`--webpack` bundler is unaffected.

### Is this an official StyleX package?

No. It is a community-maintained alternative to the official tooling and is not
affiliated with or supported by Meta.

## Examples

- [Example repo](https://github.com/Dwlad90/nextjs-app-dir-stylex)
- [CodeSandbox with example repo](https://codesandbox.io/p/github/Dwlad90/nextjs-app-dir-stylex/main)

## Documentation

- [StyleX documentation](https://stylexjs.com)
- [`@stylexswc/rs-compiler` compiler options](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/crates/stylex-rs-compiler)

## Acknowledgments

This plugin was inspired by
[`stylex-webpack`](https://github.com/SukkaW/stylex-webpack).

## License

MIT — see
[LICENSE](https://github.com/Dwlad90/stylex-swc-plugin/blob/develop/LICENSE)
