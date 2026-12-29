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

Next.js 16 uses Turbopack by default, so add the flag `--webpack` to the
commands. Next.js 15 uses webpack by default and does not know this flag.

```json
{
  "scripts": {
    "dev": "next dev --webpack",
    "build": "next build --webpack"
  }
}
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

Use the `/turbopack` export. Turbopack does not support webpack plugins ([see
Next.js
docs](https://nextjs.org/docs/app/api-reference/turbopack#webpack-plugins)), so
there are two other ways to make the stylesheet. The
[`cssExtraction`](#cssextraction) option selects one:

| Setup             | Who makes the stylesheet                            | Compiles each module | Source globs                           | Next.js |
| ----------------- | --------------------------------------------------- | -------------------- | -------------------------------------- | ------- |
| PostCSS (default) | `@stylexswc/postcss-plugin`, in your PostCSS config | two times            | found automatically, or your `include` | 15.3+   |
| Carrier           | the loaders of this plugin                          | one time             | none                                   | 16.4.6+ |

#### Carrier setup

Set `cssExtraction: 'carrier'`:

```ts
// next.config.ts
import withStylexTurbopack from '@stylexswc/nextjs-plugin/turbopack';

export default withStylexTurbopack({
  cssExtraction: 'carrier',
  // Packages with StyleX that are not in `transpilePackages`
  extractionPackages: ['@my-org/design-system'],
})({
  transpilePackages: ['@stylexjs/open-props'],
  // Next.js config here
});
```

Import the carrier stylesheet one time in each root layout, or in `pages/_app`
for the Pages Router:

```tsx
// app/layout.tsx
import '@stylexswc/nextjs-plugin/stylex.css';
```

The plugin adds the StyleX CSS to this file. You do not need a PostCSS config or
`@stylexswc/postcss-plugin`. If you have a PostCSS config, it processes the
finished stylesheet, so `autoprefixer` still works.

The import `@stylexswc/turbopack-plugin/stylex.css` still works. Do not use it in
a new project: a strict package manager, such as pnpm, finds that file only if
you also install its package. You can also use a stylesheet of your own with
[`carrierCss`](#carriercss).

Make this plugin the outermost one. In this setup, it returns a function,
because Next.js gives the phase only to a function. A different plugin around it
that expects an object loses your config.

A build gives all rules of the webpack plugin, in the same order. It can have
some more, for example those of a module that webpack removes as dead code. In
`next dev`, the stylesheet has the styles of the modules that are compiled so
far. The plugin then keeps files in the directory `.stylexswc` of your project.
Git ignores this directory.

The [carrier
example](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/apps/nextjs-turbopack-carrier-example)
uses this setup.

#### PostCSS setup

Install `@stylexswc/postcss-plugin` and add it to `postcss.config.js`:

```js
// postcss.config.js
module.exports = {
  plugins: {
    '@stylexswc/postcss-plugin': {
      rsOptions: {
        dev: process.env.NODE_ENV === 'development',
      },
    },
    autoprefixer: {},
  },
};
```

```ts
// next.config.ts
import withStylexTurbopack from '@stylexswc/nextjs-plugin/turbopack';

export default withStylexTurbopack({
  // The same compiler options as in postcss.config.js
  rsOptions: {
    dev: process.env.NODE_ENV === 'development',
  },
})({
  // Next.js config here
});
```

The [PostCSS
example](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/apps/nextjs-turbopack-example)
uses this setup.

Next.js searches for the loader in the `node_modules` of your project. Add
`@stylexswc/turbopack-plugin` to your `devDependencies` if Next.js does not find
it.

In this setup, `useCSSLayers` and `carrierCss` have no effect. Set
`useCSSLayers` in the PostCSS config.

> [!NOTE]
> The `/turbopack` export does not have the options `nextjsMode`,
> `nextjsAppRouterMode`, `transformCss`, `extractCSS`, `cacheGroup` and
> `stylexPackages`. The carrier setup stops with an error if you set one of
> them. The PostCSS setup ignores them.

#### Move from the PostCSS setup to the carrier setup

1. Update Next.js to 16.4.6 or later.
2. Set `cssExtraction: 'carrier'` in `next.config.ts`. Make this plugin the
   outermost one. If your config is a function, call this plugin in it, and
   return `withStylexTurbopack(options)(config)(phase)`.
3. Copy `useCSSLayers` and the `rsOptions` of `@stylexswc/postcss-plugin` to the
   options of this plugin. Do not copy `dev`: it now comes from Next.js.
   Remove the options that the `/turbopack` export does not have, such as
   `extractCSS`.
4. Remove `@stylexswc/postcss-plugin` from the PostCSS config. Its `include`
   globs are not necessary. Add each package that has StyleX to
   `transpilePackages` or to [`extractionPackages`](#extractionpackages). Do
   this also if you had no `include`, because the PostCSS plugin then finds the
   packages itself.
5. Remove the `@stylex;` directive from your CSS file.
6. Import the carrier stylesheet, as shown above. Put the import at the position
   that the directive had. If you use cascade layers, the first stylesheet has
   the layers with the lowest priority. An import after your reset styles thus
   keeps StyleX above them, if the reset styles are in a layer.
7. Examine your font sizes. `enableFontSizePxToRem` is on by default in this
   setup, as in the webpack plugin, and changes `fontSize: '16px'` to `1rem`. To
   keep `px`, set `rsOptions.enableFontSizePxToRem: false`.
8. Run `next build`, and read its warnings. It stops if a page uses a style that
   is not in the stylesheet, or if no page has the stylesheet. It gives only a
   warning if some pages do not have the stylesheet.

#### Limits of the carrier setup

| Limit                                                                                                                                                                                                      | What to do                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| The build follows only imports with a constant path. It does not follow `import(variable)`, `require`, the imports of an MDX file, or an import that another loader adds.                                  | Add the module that is not found to [`extractionRoots`](#extractionroots).                            |
| The build does not find the styles of a package that is not in `transpilePackages`. This includes a workspace package that also has an alias with its name.                                                | Add the package to [`extractionPackages`](#extractionpackages).                                       |
| A compile error in one module stops the full stylesheet. The module can be a file for a runtime that you do not use.                                                                                       | Correct the module, or skip it with `rsOptions.exclude`.                                              |
| `loaderOrder: 'last'` gives an error, because StyleX must read the source before other loaders change it.                                                                                                  | Use `'first'`. For a SWC plugin, see [below](#run-a-swc-plugin-before-stylex).                        |
| With the Pages Router, import the carrier only in `pages/_app` of the app. Turbopack ignores CSS in `_document`, and Next.js refuses global CSS from a shared package.                                     | Move the import to `pages/_app`.                                                                      |
| In `next dev`, a new class can show for a moment before its rule.                                                                                                                                          | There is no remedy. A build does not have this effect.                                                |
| In `next dev`, Next.js sometimes keeps the old version of a page after an edit, if the system is busy. The page then has a class with no rule.                                                             | Save the file again. If this occurs frequently, set `experimental.turbopackServerFastRefresh: false`. |
| In `next dev` with the Pages Router, code in `_app` requests the stylesheet again after the first load.                                                                                                    | If you have a Content Security Policy, permit this request, for example with `connect-src 'self'`.    |
| In `next dev` with the Pages Router, this request stops about 2 seconds after the load, or later if a stylesheet loads slowly, and `_app.mdx` does not have it. A slow first load can then have no styles. | Load the page again, or use `_app.js` or `_app.tsx`.                                                  |
| In `next dev`, a style can be absent if you delete single files in `.next/dev/cache/stylexswc`.                                                                                                            | Delete the full `.next/dev` directory and start again.                                                |
| On Windows, a relative glob in `extractionRoots` finds no file if the project is on a network path, such as `\\server\share`.                                                                              | Map the network path to a drive letter.                                                               |
| From a different directory, `next build <dir>` stops with an error, and `next dev <dir>` keeps its state in the current directory.                                                                         | Start Next.js in the directory of the project.                                                        |
| The saved state of a module that is deleted or has a new path stays, and each build reads it. A CI that restores `.next/cache` to a different path has this.                                               | Set [`cleanBeforeBuild`](#cleanbeforebuild).                                                          |

A package can have different files for the browser, for Node.js, for the edge
runtime and for the server components, for example with the `react-server`
export condition. The stylesheet has the rules of all of them. There is one
exception: if an alias in `turbopack.resolveAlias` has conditions, the
stylesheet has only the rules of the browser file, and there is no message. If
the server file has other styles, add it to `extractionRoots`.

The check for missing styles does not find these cases:

- `app/global-error` imports the carrier stylesheet, and a root layout does not.
- A package has a file with `defineVars`, you use the variables only in
  `stylex.create`, and the package is not in `transpilePackages` or
  `extractionPackages`. The build gives a warning that names the package.
- The plugin could not save the compile result of a module, for example on a
  full disk.
- `cleanDistDir: false` keeps a stylesheet of an older build. If no module
  imports the carrier now, you get a warning and not an error.

#### Run a SWC plugin before StyleX

Some projects use a SWC plugin that changes the values in `stylex.create`, for
example to expand macros. Such a plugin must run before StyleX. In the carrier
setup, Next.js runs the plugins of `experimental.swcPlugins` after StyleX, so
also add the plugin to `rsOptions.swcPlugins`:

```ts
const macros = '@my-org/swc-plugin-macros';
const macroOptions = { theme: 'light' };

export default withStylexTurbopack({
  cssExtraction: 'carrier',
  rsOptions: { swcPlugins: [[require.resolve(macros), macroOptions]] },
})({
  // For the modules that do not use StyleX
  experimental: { swcPlugins: [[macros, macroOptions]] },
});
```

A module that uses StyleX goes through the plugin two times. The second time,
the plugin gets code that it already changed, and it must accept this code. The
plugin runs with the `@swc/core` of your project, so add that package to your
`devDependencies`.

In the PostCSS setup, `@stylexswc/postcss-plugin` reads the source files itself.
Set the same `rsOptions.swcPlugins` in the PostCSS config too.

Start Next.js in the directory of the project. If you run `next build <dir>` from a
different directory, a new version of the plugin does not update the stylesheet
until you delete `.next`.

#### Speed under Turbopack

Median of 5 runs, with 5,000 StyleX modules and Next.js 16.5.3:

| Measure                                 | webpack plugin | PostCSS setup | Carrier setup |
| --------------------------------------- | -------------- | ------------- | ------------- |
| Cold build                              | 54.48 s        | 9.45 s        | 9.60 s        |
| Warm build after one style edit         | 36.48 s        | 3.94 s        | 3.29 s        |
| First load of a route in dev            | 3.19 s         | 3.80 s        | 1.36 s        |
| Style edit to the browser               | 679 ms         | 178 ms        | 79 ms         |
| Style edit, all routes compiled         | not measured   | 192 ms        | 154 ms        |
| New JavaScript without its CSS          | 74 ms          | 2 ms          | 22 ms         |
| The same, all routes compiled           | not measured   | 2 ms          | 100 ms        |
| Dev start                               | 0.99 s         | 0.69 s        | 0.71 s        |
| Peak memory of dev, all routes compiled | not measured   | 3.71 GiB      | 3.66 GiB      |

The cold builds of the PostCSS setup and of the carrier setup are equal here,
because their ranges overlap. On Next.js 16.4.6, a cold build of the carrier
setup was 6% slower than one of the PostCSS setup, at commit `982025dd5`:
12.33 s and 11.67 s.

Measured on 2026-12-24, at commit `510bfe917`, with an Apple M1 Max (10 cores,
64 GiB), Node.js 24.22.1 and React 19.3.1. The [speed
fixture](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/scripts/speed-fixture)
has the application and the command.

#### Your own Turbopack rules

<!-- stylex:include-extensions -->

The plugin adds one rule for each module extension it compiles: `js`, `jsx`,
`mjs`, `cjs`, `ts`, `tsx`, `mts` and `cts`.

You can also write rules of your own in `turbopack.rules`. Turbopack applies
every rule that matches a module, in the order of your config, and gives each
rule the output of the one before it. A `type` stops the rules after it. The
plugin places StyleX so that it runs one time on a module, also when none of
your conditions agree.

`loaderOrder` selects the place. With `'first'`, the default, StyleX runs before
your loaders. With `'last'`, it runs after them.

The plugin adds the StyleX loader to your rule if that rule always applies and
the place is correct. Turbopack then passes the source map between the loaders.
In other cases StyleX gets a rule of its own, before or after all of your rules,
and Turbopack does not join the source maps of the two rules.

If your rule makes a new module with `as: '*.js'`, Turbopack matches the new name
again. StyleX then runs a second time, on code that it already compiled. This
does not change the result.

With `loaderOrder: 'last'`, such a rule can match a file that defines variables.
Its glob must then have only extensions from the list above, for example
`*.stylex.{ts,tsx}` and not `*.stylex.*`. StyleX makes the names of the
variables from the path, and must thus read the file before it has its new name.
With a different glob, the build stops with an error.

## Plugin Options

### Basic Options

#### `rsOptions`

- Type: `Partial<StyleXOptions>`
- Optional
- Description: StyleX compiler options passed to `@stylexswc/rs-compiler`. For
  the standard options, see the
  [official StyleX
  documentation](https://stylexjs.com/docs/api/configuration/babel-plugin/).

> [!NOTE]
> The `include` and `exclude` options are exclusive to the Rust compiler
> and are not available in the official StyleX Babel plugin.

> [!IMPORTANT]
> The loader of the `/turbopack` export cannot use a function, for example in
> `rsOptions.debugFilePath` or `rsOptions.env`. Next.js gives the options to
> the loader as JSON, which cannot hold a function. In the PostCSS setup, the
> loader does not get the function, and a warning names the option. With
> `cssExtraction: 'carrier'`, the plugin stops with an error that names the
> option.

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
- Default: the packaged `<plugin package>/stylex.css`. The `/turbopack` export
  uses `@stylexswc/nextjs-plugin/stylex.css`.
- Description: Path to a custom carrier stylesheet (the file imported in your
  root layout / `_app`) that receives the extracted StyleX CSS. Absolute, or
  relative to the project directory. Replaces the default packaged carrier. When
  styles are extracted but no CSS asset exists to receive them at all, the build
  raises a compilation warning instead of silently dropping the CSS. With
  `cssExtraction: 'carrier'`, the file must have an extension, such as `.css`.
- Note: carrier matching compares resolved absolute paths, which assumes the
  default symlink resolution. With `resolve.symlinks: false` or
  `node --preserve-symlinks`, Node and the bundler can disagree about the
  carrier's real path — if the missing-carrier warning appears in such a setup,
  point `carrierCss` at a file inside your own source tree.

#### `cssExtraction`

- Type: `'postcss' | 'carrier'`
- Optional
- Default: `'postcss'`
- Applies to: the `/turbopack` export only
- Description: Selects what makes the stylesheet. See
  [Using with Turbopack](#using-with-turbopack).

#### `extractionPackages`

- Type: `string[]`
- Optional
- Default: none
- Applies to: `cssExtraction: 'carrier'`
- Description: The names of packages whose StyleX goes into the stylesheet, in
  addition to `transpilePackages`. The packages that they import are not
  included.

#### `extractionRoots`

- Type: `string[]`
- Optional
- Default: none
- Applies to: `cssExtraction: 'carrier'`
- Description: Globs of modules whose StyleX goes into the stylesheet, but that
  no route imports with a constant path. A relative glob starts at the directory
  where you run Next.js. A `!` before a glob removes files. Use `/` as the
  separator on all systems, because `\` before a character such as `(` or `[`
  escapes it. The
  build gives a warning for a glob that matches no file.

#### `missingStyles`

- Type: `'error' | 'warn'`
- Optional
- Default: `'error'`
- Applies to: `cssExtraction: 'carrier'`
- Description: What a build does if a page uses a style that no stylesheet has.
  The same applies if no page has the carrier stylesheet. `'warn'` only writes
  the message. If only some pages do not have the stylesheet, the build always
  gives a warning.

#### `cleanBeforeBuild`

- Type: `boolean`
- Optional
- Default: `false`
- Applies to: `cssExtraction: 'carrier'`
- Description: Deletes the saved state of this plugin before a build. The build
  then compiles each module again. The state of `next dev` stays, because a dev
  server can run at the same time. `next typegen` reads the config as a build
  does, so it also deletes this state. Do not run it while a build runs.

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

PostCSS configuration for the [PostCSS setup](#postcss-setup) under Turbopack:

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
option, but Next.js 17 removes it. Turbopack with the [carrier
setup](#carrier-setup) is much faster than webpack in our
[measurements](#speed-under-turbopack), and needs Next.js 16.4.6 or later. On an
older version, use Turbopack with the PostCSS plugin. Rspack is experimental in
Next.js itself but works end to end through the `/rspack` export.

### Do I still need `@stylexjs/babel-plugin` or a `.babelrc`?

No — that is the point of this plugin. StyleX is compiled by the Rust compiler
inside the SWC pipeline, so Next.js never falls back to Babel.

### My styles from `@stylexjs/open-props` (or another library) are missing

Add the package to `transpilePackages` in your Next.js config. It is then
transpiled by Next.js and automatically allowlisted for the StyleX transform. If
you set `include` in the PostCSS plugin, add the files of the package there too.
Without `include`, that plugin finds your direct dependencies that use StyleX.

### Does this work with React Server Components?

Yes. Styles are extracted at build time from both Server and Client Components
into static CSS, so there is no runtime cost either way.

### A Server Action that returns a Client Component fails

This is a Next.js issue, not a StyleX one
([vercel/next.js#83186](https://github.com/vercel/next.js/issues/83186)). It
occurs if a Client Component imports the action, and only the action imports the
component that it returns. Next.js then does not put that component in the
client manifest of the page. The action fails with `Could not find the module …
in the React Client Manifest`, but its HTTP status can still be 200.

Until Next.js corrects this, use one of these solutions:

- Import the action in a Server Component of the page, and give it to the Client
  Component as a prop.
- Import the returned component in a Server Component of the page. Also use the
  import, for example as an argument of a function, so that the bundler does not
  remove it.

The [carrier setup](#carrier-setup) extracts the styles of that component in all
cases. The `/rspack` export extracts them only with one of these solutions.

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
- [CodeSandbox with example
  repo](https://codesandbox.io/p/github/Dwlad90/nextjs-app-dir-stylex/main)

## Documentation

- [StyleX documentation](https://stylexjs.com)
- [`@stylexswc/rs-compiler` compiler
  options](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/crates/stylex-rs-compiler)

## Acknowledgments

This plugin was inspired by
[`stylex-webpack`](https://github.com/SukkaW/stylex-webpack).

## License

MIT — see
[LICENSE](https://github.com/Dwlad90/stylex-swc-plugin/blob/develop/LICENSE)
