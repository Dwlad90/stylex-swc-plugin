# @stylexswc/nextjs-plugin

> StyleX plugin for Next.js, powered by a Rust compiler (NAPI-RS + SWC).
> Supports Webpack, Rspack, and Turbopack builds. Part of the
> [StyleX SWC Plugin](https://github.com/Dwlad90/stylex-swc-plugin#readme)
> workspace.

This plugin adds [StyleX](https://stylexjs.com) to Next.js with
[`@stylexswc/rs-compiler`](https://www.npmjs.com/package/@stylexswc/rs-compiler),
a Rust implementation of the StyleX transform. You need no `.babelrc` and no
`@stylexjs/babel-plugin`, so Next.js keeps its fast SWC toolchain. Your StyleX
code stays the same. The transform of one file is 5 to 10 times faster than with
Babel: see
[performance](https://github.com/Dwlad90/stylex-swc-plugin#performance).

This is a community project and is not affiliated with Meta. It tracks the
official StyleX releases
<!-- stylex-compatibility:start -->(currently compatible with StyleX v0.19.2)<!-- stylex-compatibility:end -->,

requires Node.js 20 or newer, and supports Next.js 15 or later, with the App
Router and the Pages Router.

## Choose a setup

Find the row of your project, and follow only that section.

| Your project                             | Setup                                      | Next.js |
| ---------------------------------------- | ------------------------------------------ | ------- |
| Turbopack, the default of Next.js 16     | [Turbopack: carrier setup](#carrier-setup) | 16.4.6+ |
| Turbopack, and an older Next.js version  | [Turbopack: PostCSS setup](#postcss-setup) | 15.3+   |
| webpack                                  | [webpack](#using-with-webpack)             | 15+     |
| Rspack, which is experimental in Next.js | [Rspack](#using-with-rspack)               | 15.3+   |

webpack is the oldest setup here and has each option for it, but Next.js 17
removes webpack. To move a project from one setup to a different one,
see [Change the setup](#change-the-setup).

All setups need these packages:

```bash
npm install @stylexjs/stylex
npm install --save-dev @stylexswc/nextjs-plugin
```

webpack and Rspack each need one more package. Their sections name it.

## Using with Turbopack

Turbopack does not support webpack plugins ([see the Next.js
docs](https://nextjs.org/docs/app/api-reference/turbopack#webpack-plugins)), so
this plugin has two setups for it. The [`cssExtraction`](#cssextraction) option
selects one.

### Carrier setup

The loaders of this plugin compile each module one time, and add the CSS to one
stylesheet: the carrier stylesheet.

1. Set `cssExtraction: 'carrier'`:

   ```ts
   // next.config.ts
   import withStylexTurbopack from '@stylexswc/nextjs-plugin/turbopack';

   export default withStylexTurbopack({
     cssExtraction: 'carrier',
   })({
     // Next.js config here
   });
   ```

2. Import the carrier stylesheet one time in each root layout, or in
   `pages/_app` for the Pages Router:

   ```tsx
   // app/layout.tsx
   import '@stylexswc/nextjs-plugin/stylex.css';
   ```

3. Run `next dev` or `next build`. A build stops with an error if a page uses a
   style that no stylesheet has.

You do not need a PostCSS config. If you have one, it processes the finished
stylesheet, so `autoprefixer` still works.

Styles from `node_modules` or from a workspace package need the name of the
package in `transpilePackages`, or in
[`extractionPackages`](#extractionpackages) if Next.js does not have to
transpile it. The packages of the scope `@stylexjs/`, such as
`@stylexjs/open-props`, do not need this.

Make this plugin the outermost one. In this setup it returns a function, because
Next.js gives the phase only to a function. If your config is a function too,
write `phase => withStylexTurbopack(options)(config(phase))(phase)`. If that
function is async, wait for its result first:
`async phase => withStylexTurbopack(options)(await config(phase))(phase)`.

In `next dev`, the stylesheet has the styles of the modules that are compiled so
far. The plugin then keeps files in the directory `.stylexswc` of your project,
which Git ignores.

The [carrier
example](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/apps/nextjs-turbopack-carrier-example)
uses this setup. Read also the [limits](#limits-of-the-carrier-setup).

### PostCSS setup

This plugin compiles the JavaScript, and `@stylexswc/postcss-plugin` compiles the
same modules again for the CSS.

1. Install the PostCSS plugin:

   ```bash
   npm install --save-dev @stylexswc/postcss-plugin
   ```

2. Add it to the PostCSS config:

   ```js
   // postcss.config.js
   module.exports = {
     plugins: {
       '@stylexswc/postcss-plugin': {
         rsOptions: {
           dev: process.env.NODE_ENV === 'development',
         },
       },
     },
   };
   ```

3. Add this plugin to the Next.js config, with the same `rsOptions`. The class
   names in the JavaScript and in the CSS are different if the options are
   different.

   ```ts
   // next.config.ts
   import withStylexTurbopack from '@stylexswc/nextjs-plugin/turbopack';

   export default withStylexTurbopack({
     rsOptions: {
       dev: process.env.NODE_ENV === 'development',
     },
   })({
     // Next.js config here
   });
   ```

4. Make a CSS file with the `@stylex` directive. The PostCSS plugin replaces the
   directive with the CSS:

   ```css
   /* app/stylex.css */
   @stylex;
   ```

5. Import that file in each root layout, or in `pages/_app` for the Pages
   Router:

   ```tsx
   // app/layout.tsx
   import './stylex.css';
   ```

The PostCSS plugin finds your source files and your direct dependencies that use
StyleX. If you set its `include` option, add the files of your packages there
too.

Next.js searches for the loader in the `node_modules` of your project. Add
`@stylexswc/turbopack-plugin` to your `devDependencies` if Next.js does not find
it.

The [PostCSS
example](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/apps/nextjs-turbopack-example)
uses this setup.

## Using with Webpack

1. Install the plugin for webpack, in the same version as this package:

   ```bash
   npm install --save-dev @stylexswc/webpack-plugin
   ```

   If you upgrade from version 0.20.3 or older, do this too: it was installed
   with this package before, and is not now.

2. Add the plugin to the Next.js config:

   ```js
   // next.config.js
   const stylexPlugin = require('@stylexswc/nextjs-plugin');

   module.exports = stylexPlugin({
     // StyleX options here
   })({
     // Next.js config here
   });
   ```

3. Next.js 16 uses Turbopack by default, so add the flag `--webpack` to the
   commands. Next.js 15 uses webpack by default and does not know this flag. In
   a custom server, use `next({ webpack: true })`. The plugin gives a warning if
   Turbopack compiles the project.

   ```json
   {
     "scripts": {
       "dev": "next dev --webpack",
       "build": "next build --webpack"
     }
   }
   ```

4. Import the [carrier stylesheet](#the-carrier-stylesheet-of-webpack-and-rspack)
   one time in the root layout, or in `pages/_app` for the Pages Router:

   ```tsx
   // app/layout.tsx
   import '@stylexswc/webpack-plugin/stylex.css';
   ```

With the Pages Router only, set `nextjsAppRouterMode: false`.

## Using with Rspack

1. Install the plugin for Rspack, in the same version as this package, and
   [`next-rspack`](https://www.npmjs.com/package/next-rspack), the adapter of
   Next.js, in the version of your Next.js, for example:

   ```bash
   npm install --save-dev @stylexswc/rspack-plugin next-rspack@16.4.3
   ```

   If you upgrade from version 0.20.3 or older, do this too: these packages were
   installed with this package before, and are not now.

2. Add the plugin to the Next.js config. It applies the adapter for you, so do
   not add `withRspack` yourself:

   ```ts
   // next.config.ts
   import stylexPlugin from '@stylexswc/nextjs-plugin/rspack';

   export default stylexPlugin({
     // StyleX options here
   })({
     // Next.js config here
   });
   ```

3. Run `next dev` and `next build` without the flags `--webpack` and
   `--turbopack`. For `next start`, set `NEXT_RSPACK=true` in the environment:
   it compiles nothing, but it reads the config.

4. Import the [carrier stylesheet](#the-carrier-stylesheet-of-webpack-and-rspack)
   one time in the root layout, or in `pages/_app` for the Pages Router:

   ```tsx
   // app/layout.tsx
   import '@stylexswc/rspack-plugin/stylex.css';
   ```

The options are the same as for webpack. The CSS has the styles of the Server
Components and of the Client Components.

## The carrier stylesheet of webpack and Rspack

The plugin adds the CSS to the end of the carrier stylesheet. This import is
recommended, and not necessary: the plugin also adds a small CSS import to each
module with StyleX, so a route that renders a StyleX component links the
stylesheet itself.

With the import in the root layout, **each** route links the stylesheet. Without
it, a route with no StyleX component, such as a simple 404 page, does not link
it. That route has a problem only if it uses the CSS indirectly: a plain CSS
file that reads a variable of `defineVars`, or inserted HTML with StyleX class
names.

If no CSS file of the build can get the styles, the build gives a warning.

## Change the setup

### From webpack or Rspack to Turbopack

Change the import path in `next.config` to `@stylexswc/nextjs-plugin/turbopack`,
and then each row that applies to you:

| webpack or Rspack                                  | [Carrier setup](#carrier-setup)                                             | [PostCSS setup](#postcss-setup)                                    |
| -------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| The flag `--webpack`                               | Remove it                                                                   | Remove it                                                          |
| `import '@stylexswc/webpack-plugin/stylex.css'`    | `import '@stylexswc/nextjs-plugin/stylex.css'`                              | Import your CSS file with `@stylex;`                               |
| `rsOptions.dev` comes from Next.js                 | The same                                                                    | Set it in both configs                                             |
| `rsOptions.enableFontSizePxToRem` is on by default | The same                                                                    | It is off by default. Set `true` in both configs to keep the names |
| A function in `rsOptions.env` or `debugFilePath`   | An error. See [`rsOptions`](#rsoptions)                                     | A warning, and the loader does not get the function                |
| `useCSSLayers`                                     | The same                                                                    | Move it to the PostCSS config                                      |
| `carrierCss`                                       | The same                                                                    | Put `@stylex;` in that file                                        |
| `transformCss`                                     | The path of a module with the function. See [`transformCss`](#transformcss) | Move its work to your PostCSS config                               |
| `stylexPackages`                                   | [`extractionPackages`](#extractionpackages), with names such as `@my-org/*` | `include` of the PostCSS plugin, if you use it                     |
| `extractCSS: false`                                | Use the PostCSS setup                                                       | Remove it                                                          |
| `cacheGroup`, `nextjsMode`, `nextjsAppRouterMode`  | Remove it                                                                   | Remove it                                                          |
| `loaderOrder: 'last'`                              | Not possible. See [SWC plugins](#run-a-swc-plugin-before-stylex)            | The same                                                           |
| Your own `webpack()` function                      | Move its work to `turbopack.rules`                                          | Move its work to `turbopack.rules`                                 |

You can then remove `@stylexswc/webpack-plugin` or `@stylexswc/rspack-plugin`
and `next-rspack` from your project.

The way back: use the import path `@stylexswc/nextjs-plugin`, the flag
`--webpack`, the package `@stylexswc/webpack-plugin` and the first column again.

### From the PostCSS setup to the carrier setup

The carrier setup is the fastest choice for Turbopack in dev, and its cold build
takes the same time. See [the numbers](#speed-under-turbopack).

1. Update Next.js to 16.4.6 or later.
2. Do the steps of the [carrier setup](#carrier-setup). Put the import of the
   carrier stylesheet at the position that the import of your `@stylex;` file
   had. If you use cascade layers, the first stylesheet has the layers with the
   lowest priority. An import after your reset styles thus keeps StyleX above
   them, if the reset styles are in a layer.
3. Copy `useCSSLayers` and the `rsOptions` of `@stylexswc/postcss-plugin` to the
   options of this plugin. Do not copy `dev`: it now comes from Next.js.
4. Remove `@stylexswc/postcss-plugin` from the PostCSS config, and the
   `@stylex;` directive from your CSS. If they stay, the page can get each rule
   two times.
5. Add each package that has StyleX to `transpilePackages` or to
   [`extractionPackages`](#extractionpackages). Do this also if you had no
   `include`, because the PostCSS plugin then found the packages itself.
6. Examine your font sizes. `enableFontSizePxToRem` is on by default in this
   setup, and changes `fontSize: '16px'` to `1rem`. To keep `px`, set
   `rsOptions.enableFontSizePxToRem: false`.
7. Run `next build`, and read its warnings.

The way back: undo steps 2 to 5, and set
`rsOptions.enableFontSizePxToRem: true` in both configs to keep the font sizes.

### From version 0.17 to 0.18 or later

The plugin no longer adds imports of `stylex.virtual.css`. Add the import of the
[carrier stylesheet](#the-carrier-stylesheet-of-webpack-and-rspack). The option
`nextjsAppRouterMode` is now on by default, so set it to `false` if you use only
the Pages Router.

## Turbopack in detail

### Limits of the carrier setup

A build has all rules of the webpack plugin, in the same order. It can have some
more, for example those of a module that webpack removes as dead code.

#### Can lose styles or stop a build

| Limit                                                                                                                                                                                                                                       | What to do                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| The build follows only imports with a constant path. It does not follow `import(variable)`, `require(variable)`, `require.context`, `require.resolve`, `module.require`, the imports of an MDX file, or an import that another loader adds. | Add the module that is not found to [`extractionRoots`](#extractionroots). |
| If a package has one file for `import` and a different one for `require`, the build reads only the first one, also for a `require`.                                                                                                         | If the second file has other styles, add it to `extractionRoots`.          |
| The build does not find the styles of a package that is not in `transpilePackages`. This includes a workspace package that also has an alias with its name.                                                                                 | Add the package to [`extractionPackages`](#extractionpackages).            |
| If an alias in `turbopack.resolveAlias` has conditions, the stylesheet has only the rules of the browser file, and there is no message.                                                                                                     | If the server file has other styles, add it to `extractionRoots`.          |
| With the Pages Router, Turbopack ignores CSS in `_document`, and Next.js refuses global CSS from a shared package.                                                                                                                          | Import the carrier stylesheet only in `pages/_app` of the app.             |
| A compile error in one module stops the full stylesheet. The module can be a file for a runtime that you do not use, or a file whose `require` or `import()` Turbopack removes from the build.                                              | Correct the module, or skip it with `rsOptions.exclude`.                   |
| From a different directory, `next build <dir>` stops with an error, and `next dev <dir>` keeps its state in the current directory.                                                                                                          | Start Next.js in the directory of the project.                             |

The build looks for missing styles after the compile, and
[`missingStyles`](#missingstyles) selects an error or a warning. The check does
not find these cases:

- `app/global-error` imports the carrier stylesheet, and a root layout does not.
- A package has a file with `defineVars`, you use the variables only in
  `stylex.create`, and the package is not in `transpilePackages` or
  `extractionPackages`. The build gives a warning that names the package.
- The plugin could not save the compile result of a module, for example on a
  full disk.
- `cleanDistDir: false` keeps a stylesheet of an older build. If no module
  imports the carrier now, you get a warning and not an error.

#### Only in `next dev`

| Limit                                                                                                                                                                 | What to do                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| There is no message if no module imports the carrier stylesheet.                                                                                                      | Run `next build`, which gives an error for this.                                                      |
| A new class can show for a moment before its rule.                                                                                                                    | There is no remedy.                                                                                   |
| Next.js sometimes keeps the old version of a page after an edit, if the system is busy. The page then has a class with no rule.                                       | Save the file again. If this occurs frequently, set `experimental.turbopackServerFastRefresh: false`. |
| With the Pages Router, code in `_app` requests the stylesheet again after the first load.                                                                             | If you have a Content Security Policy, permit this request, for example with `connect-src 'self'`.    |
| This request stops about 2 seconds after the load, or later if a stylesheet loads slowly, and `_app.mdx` does not have it. A slow first load can then have no styles. | Load the page again, or use `_app.js` or `_app.tsx`.                                                  |
| A style can be absent if you delete single files in `.next/dev/cache/stylexswc`.                                                                                      | Delete the full `.next/dev` directory and start again.                                                |

#### Rare

| Limit                                                                                                                                                        | What to do                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| On Windows, a relative glob in `extractionRoots` finds no file if the project is on a network path, such as `\\server\share`.                                | Map the network path to a drive letter.                     |
| The saved state of a module that is deleted or has a new path stays, and each build reads it. A CI that restores `.next/cache` to a different path has this. | Set [`cleanBeforeBuild`](#cleanbeforebuild).                |
| The plugin compiles a module more than one time with `propertyValidationMode: 'warn'`, or if it does not find the file of a SWC plugin.                      | Use a different value, or give the full path of the plugin. |

A package can have different files for the browser, for Node.js, for the edge
runtime and for the server components, for example with the `react-server` export
condition. The stylesheet has the rules of all of them.

### Path aliases

StyleX reads the token files that you import, so it needs your aliases in
`rsOptions.aliases`. Turbopack takes its aliases from `tsconfig.json`. The two
lists must agree, or StyleX and Turbopack can take different files.

They select in different ways if two aliases match one import, for example `@/*`
and `@/ui/*`: `tsconfig.json` takes the longest prefix, and StyleX takes the
first alias that finds a file. The official Babel plugin does the same. Write the
longer alias first in `rsOptions.aliases`, and do not have a file with the same
name in both places.

### Run a SWC plugin before StyleX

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

If the plugin adds no imports, also set
[`swcPluginsKeepImports`](#swcpluginskeepimports). A build with no cache is then
faster.

In the PostCSS setup, set the same `rsOptions.swcPlugins` in the PostCSS config
too, because `@stylexswc/postcss-plugin` reads the source files itself. This
setup then also writes files into the directory `.stylexswc` of your project.
Start Next.js in the directory of the project: with `next build <dir>` from a
different directory, a new version of the plugin does not update the stylesheet
until you delete `.next`.

### Your own Turbopack rules

<!-- stylex:include-extensions -->

The plugin compiles modules with the extensions `js`, `jsx`, `mjs`, `cjs`, `ts`,
`tsx`, `mts` and `cts`.

You can also write rules of your own in `turbopack.rules`. Turbopack applies
every rule that matches a module, in the order of your config, and gives each
rule the output of the one before it. A `type` stops the rules after it. The
plugin places StyleX so that it runs one time on a module, also when none of
your conditions agree. [`loaderOrder`](#loaderorder) selects the side.

In the PostCSS setup, the plugin adds the StyleX loader to your rule if that rule
always applies and the place is correct. Turbopack then passes the source map
between the loaders. In other cases, and always in the carrier setup, StyleX gets
a rule of its own, before or after all of your rules, and Turbopack does not join
the source maps of the two rules.

If your rule makes a new module with `as: '*.js'`, Turbopack matches the new name
again. StyleX then runs a second time, on code that it already compiled. This
does not change the result.

With `loaderOrder: 'last'`, such a rule can match a file that defines variables.
Its glob must then have only extensions from the list above, for example
`*.stylex.{ts,tsx}` and not `*.stylex.*`. StyleX makes the names of the variables
from the path, and must thus read the file before it has its new name. With a
different glob, the build stops with an error.

### Speed under Turbopack

With 5,000 StyleX modules, the carrier setup is much faster than webpack in each
measure. Compared with the PostCSS setup, the first load of a route in dev takes
64% less time and a style edit 56% less, and the cold builds are equal. The
[speed
fixture](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/scripts/speed-fixture#results)
has all numbers and the command.

## Plugin options

| Option                                                                                                                                                                                                                                                 | webpack    | Rspack     | Carrier setup        | PostCSS setup          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ---------- | -------------------- | ---------------------- |
| [`rsOptions`](#rsoptions), [`stylexImports`](#styleximports)                                                                                                                                                                                           | yes        | yes        | yes                  | yes                    |
| [`loaderOrder`](#loaderorder)                                                                                                                                                                                                                          | yes        | yes        | `'first'`            | yes                    |
| [`useCSSLayers`](#usecsslayers)                                                                                                                                                                                                                        | yes        | yes        | yes                  | in your PostCSS config |
| [`carrierCss`](#carriercss)                                                                                                                                                                                                                            | yes        | yes        | yes                  | no                     |
| [`cssExtraction`](#cssextraction)                                                                                                                                                                                                                      | no         | no         | yes                  | yes                    |
| [`extractionPackages`](#extractionpackages), [`extractionRoots`](#extractionroots), [`carrierContent`](#carriercontent), [`missingStyles`](#missingstyles), [`cleanBeforeBuild`](#cleanbeforebuild), [`swcPluginsKeepImports`](#swcpluginskeepimports) | no         | no         | yes                  | no                     |
| [`transformCss`](#transformcss)                                                                                                                                                                                                                        | a function | a function | the path of a module | no                     |
| [`extractCSS`](#extractcss), [`stylexPackages`](#stylexpackages), [`cacheGroup`](#cachegroup), [`nextjsAppRouterMode`](#nextjsapproutermode)                                                                                                           | yes        | yes        | no                   | no                     |
| [`rspackServerPersistentCache`](#rspackserverpersistentcache)                                                                                                                                                                                          | no         | yes        | no                   | no                     |

The carrier setup stops with an error for an option that it does not have. The
PostCSS setup gives one warning with the names of such options.

### Options for all setups

#### `rsOptions`

- Type: `Partial<StyleXOptions>`
- Optional
- Description: The options of the StyleX compiler, `@stylexswc/rs-compiler`. For
  the standard options, see the [official StyleX
  documentation](https://stylexjs.com/docs/api/configuration/babel-plugin/).
  `include` and `exclude` are only in the Rust compiler. Except in the PostCSS
  setup, `dev` comes from Next.js, and your value has no effect.

Next.js gives the options to a Turbopack loader as JSON. JSON cannot hold a
function, for example in `rsOptions.debugFilePath` or `rsOptions.env`, and it
cannot hold `NaN` or `Infinity`. The carrier setup stops with an error that names
the option. In the PostCSS setup, a warning names the option, and the loader does
not get the value. Call the function in your config, and give its result to
`rsOptions.env`.

##### `rsOptions.include`

- Type: `(string | RegExp)[]`
- Optional
- Description: Glob patterns or regular expressions that select the files to
  transform. If you set it, only files that match at least one pattern are
  transformed. Patterns are matched against paths relative to the current
  working directory. See [Path filtering](#path-filtering).

##### `rsOptions.exclude`

- Type: `(string | RegExp)[]`
- Optional
- Description: Glob patterns or regular expressions of files that are not
  transformed, also if they match an `include` pattern. The paths are the same
  as for `include`.

#### `stylexImports`

- Type: `Array<string | { as: string, from: string }>`
- Default: `['stylex', '@stylexjs/stylex']`
- Description: Where StyleX is imported from: paths and import aliases.

#### `loaderOrder`

- Type: `'first' | 'last'`
- Default: `'first'`
- Description: Whether StyleX runs before or after your other loaders. The
  carrier setup accepts only `'first'`, because the CSS and the JavaScript must
  come from the same source text. For a SWC plugin that must run before StyleX,
  see [below](#run-a-swc-plugin-before-stylex).

### Options for webpack, Rspack and the carrier setup

#### `useCSSLayers`

- Type: `UseLayersType`
- Default: `false`
- Description: Puts the generated CSS in cascade layers for better style
  isolation. `true` makes the layers `priority1`, `priority2` and so on. An
  object can have these fields:
  - `prefix`: a text before each name. With `prefix: 'stylex'`, the layers are
    `stylex.priority1`, `stylex.priority2` and so on, all in the layer `stylex`.
  - `before` and `after`: names of your own layers that come before and after the
    layers of StyleX in the order.

#### `carrierCss`

- Type: `string`
- Optional
- Default: the stylesheet of the setup: `@stylexswc/nextjs-plugin/stylex.css`,
  `@stylexswc/webpack-plugin/stylex.css` or
  `@stylexswc/rspack-plugin/stylex.css`. The carrier setup accepts each of them
  that is installed, and also `@stylexswc/turbopack-plugin/stylex.css`.
- Description: The path of a stylesheet of your own that gets the CSS, in the
  place of the default one. Import it in your root layout or `pages/_app`. The
  path is absolute, or relative to the project directory.
- Note for the carrier setup: the file must have an extension, such as `.css`,
  and cannot be a CSS module. Write the path with the letter case of the file.
- Note for webpack and Rspack: the plugin compares real paths. With
  `resolve.symlinks: false` or `node --preserve-symlinks`, Node.js and the
  bundler can disagree about the path. If you then get the warning about a
  missing carrier, use a `carrierCss` file in your own source tree.

#### `transformCss`

- Type for webpack and Rspack:
  `(css: string, filePath: string | undefined) => string | Buffer | Promise<string | Buffer>`
- Type for the carrier setup: `string`, the path of a module whose default export
  is such a function
- Optional
- Description: Changes the CSS of StyleX, for example with PostCSS. The function
  gets only the CSS of StyleX.
- Note for webpack and Rspack: the plugin adds the CSS after all loaders, so a
  loader cannot do this. Your PostCSS config already runs before this function.
  In `next dev`, the plugin calls this function again only if the StyleX CSS
  changed, and not if a file that the function reads changed.

Next.js cannot give a function to a Turbopack loader, so the carrier setup needs
the path of a module. The path is absolute, or relative to the directory where
you run Next.js. The module can be an ES module or CommonJS, and Node.js loads it
with no compile step.

Your PostCSS config also works in this setup, and it changes all stylesheets. Use
`transformCss` for a change of only the StyleX rules. This example converts `px`
to `rem` in these rules, and your other CSS keeps its units:

```bash
npm install --save-dev postcss postcss-pxtorem
```

```js
// stylex-transform.mjs
import postcss from 'postcss';
import pxtorem from 'postcss-pxtorem';

const processor = postcss([pxtorem({ propList: ['*'] })]);

/** @type {import('@stylexswc/nextjs-plugin/turbopack').CSSTransformer} */
const transformCss = async (css, filePath) =>
  (await processor.process(css, { from: filePath })).css;

export default transformCss;
```

```ts
// next.config.ts
import withStylexTurbopack from '@stylexswc/nextjs-plugin/turbopack';

export default withStylexTurbopack({
  cssExtraction: 'carrier',
  transformCss: './stylex-transform.mjs',
})({
  // Next.js config here
});
```

- `filePath` is the path of the carrier stylesheet.
- Your PostCSS config runs after this function, on the full stylesheet.
- Do not change the class names. The scripts have the same names, and the
  [check for missing styles](#missingstyles) looks for them.
- After an edit of the module, the plugin makes the stylesheet again. In
  `next dev`, a module that is outside the root of Turbopack needs a new start.
- The plugin does not watch the files that the module imports, and Turbopack
  keeps the old stylesheet on the disk. After a change of such a file or package,
  also change the module itself. You can also stop `next dev`, delete
  `.next/dev` and start it again. For a build that keeps the output directory,
  delete that directory.

#### `stylexPackages`

- Type: `string[]`
- Default: `['@stylexjs/']`
- Description: Parts of the paths of packages in `node_modules` that have StyleX
  source. The plugin adds the packages of `transpilePackages` itself.

#### `cacheGroup`

- Type: a [cache
  group](https://webpack.js.org/plugins/split-chunks-plugin/#splitchunkscachegroups),
  a string, a `RegExp` or `false`
- Optional
- Description: Replaces the cache group that puts the CSS into one file. An
  object replaces all of it, and its `name` must be a text. A string or a
  `RegExp` is the `test` of a group that has only the default name. `false` makes
  no group.

#### `nextjsAppRouterMode`

- Type: `boolean`
- Default: `true`
- Description: Adds the styles of the Server Components to the CSS of the
  browser. All compilers of Next.js must then be in one process, so the plugin
  sets `experimental.webpackBuildWorker` to `false`. Set the option to `false` if
  you use only the Pages Router.

#### `rspackServerPersistentCache`

- Type: `boolean`
- Default: not set
- Applies to: Rspack only
- Description: Whether the server compilers keep the persistent cache of Rspack.
  With a `proxy.ts` or `middleware.ts` file, this cache makes a build with
  Next.js 16.1 or 16.2 very slow: see
  [the FAQ](#my-rspack-build-hangs-when-i-add-a-proxyts). If the option is not
  set, the plugin turns off the cache for the server compilers of a **production
  build** with these versions when it finds such a file in the project root or in
  `src/`, and says so in a warning. `next dev` keeps its cache, which saves about
  200 ms on the first compile of a route. `true` keeps the setting of Next.js. `false` always turns
  off the cache, also in dev. The client compiler always keeps its cache.
- Note: the plugin also keeps the cache if your own `webpack()` function sets it.
  `rspackServerPersistentCache: false` is stronger than that function.

### Options for Turbopack

#### `cssExtraction`

- Type: `'postcss' | 'carrier'`
- Default: `'postcss'`
- Description: Selects what makes the stylesheet. See [Using with
  Turbopack](#using-with-turbopack).

The options below are for the carrier setup only.

#### `extractionPackages`

- Type: `string[]`
- Default: none
- Description: The names of packages whose StyleX goes into the stylesheet, in
  addition to `transpilePackages`, for example `['@my-org/design-system']`. In a
  name, `*` is any text without a `/`: `@my-org/*` is each package of that scope,
  and `ui-*` is each package whose name starts with `ui-`. No other glob
  characters are possible, the scope cannot have a `*`, and `@my-org/` gives an
  error. The packages that they import are not included. The packages of the
  scope `@stylexjs/`, such as `@stylexjs/open-props`, are always included.

#### `extractionRoots`

- Type: `string[]`
- Default: none
- Description: Globs of modules whose StyleX goes into the stylesheet, but that
  no route imports with a constant path. A relative glob starts at the directory
  where you run Next.js. A `!` before a glob removes files. Use `/` as the
  separator on all systems, because `\` before a character such as `(` or `[`
  escapes it. The build gives a warning for a glob that matches no file.

#### `carrierContent`

- Type: `string`
- Optional
- Description: Text that the plugin puts after the content of the carrier
  stylesheet and before the CSS of StyleX. [`transformCss`](#transformcss) does
  not get it. The text can have only complete rules and at-rules, with the last
  `;` or `}`.

For example, StyleX wins over the layer `reset` here:

```ts
export default withStylexTurbopack({
  cssExtraction: 'carrier',
  useCSSLayers: { prefix: 'stylex' },
  carrierContent: '@layer reset, stylex;',
})({});
```

The names must be those of real layers, so this order has no effect without
[`useCSSLayers`](#usecsslayers) and its `prefix`. The first stylesheet of the
page that names a layer decides its position, so import the carrier stylesheet
before the one with the layer `reset`.

Use this option for a short text that belongs to the config, with the default
carrier stylesheet. For all other text, a CSS file of your own in
[`carrierCss`](#carriercss) is better. It can have the same text, and also
`@import` and `@charset`, which must be at the start of a stylesheet and give an
error here.

#### `missingStyles`

- Type: `'error' | 'warn'`
- Default: `'error'`
- Description: What a build does if a page uses a style that no stylesheet has,
  or if no page has the carrier stylesheet. `'warn'` only writes the message. If
  only some pages do not have the stylesheet, the build always gives a warning.

#### `cleanBeforeBuild`

- Type: `boolean`
- Default: `false`
- Description: Deletes the saved state of this plugin before a build. The build
  then compiles each module again. The state of `next dev` stays, because a dev
  server can run at the same time. `next typegen` reads the config as a build
  does, so it also deletes this state. Do not run it while a build runs.

#### `swcPluginsKeepImports`

- Type: `boolean`
- Default: `false`
- Description: Set it to `true` if no plugin in `rsOptions.swcPlugins` adds an
  import or changes the path of one. A build must find the imports of each
  module without StyleX, and with this option it does not run the plugins for
  that. This makes a build with no cache faster. If a plugin does add an import,
  do not set it, or the stylesheet does not have the styles of that module.

## Examples

### A full configuration for webpack

```js
const path = require('path');
const cssnano = require('cssnano');
const postcss = require('postcss');
const stylexPlugin = require('@stylexswc/nextjs-plugin');

module.exports = stylexPlugin({
  rsOptions: {
    aliases: {
      '@/*': [path.join(__dirname, '*')],
    },
    unstable_moduleResolution: {
      type: 'commonJS',
    },
  },
  stylexImports: ['@stylexjs/stylex', { from: './theme', as: 'tokens' }],
  useCSSLayers: true,
  // Your PostCSS config runs before this function.
  transformCss: async css =>
    (await postcss([cssnano]).process(css, { from: undefined })).css,
})({
  transpilePackages: ['@stylexjs/open-props'],
  // Next.js config here
});
```

### A full configuration for the carrier setup

```ts
import path from 'path';

import withStylexTurbopack from '@stylexswc/nextjs-plugin/turbopack';

export default withStylexTurbopack({
  cssExtraction: 'carrier',
  useCSSLayers: true,
  extractionPackages: ['@my-org/design-system'],
  rsOptions: {
    aliases: {
      '@/*': [path.join(__dirname, '*')],
    },
    unstable_moduleResolution: {
      type: 'commonJS',
    },
  },
})({
  transpilePackages: ['@stylexjs/open-props'],
  // Next.js config here
});
```

For the PostCSS setup, put the same `rsOptions` in both configs. To select the
files yourself, use `include`:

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
      useCSSLayers: true,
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

### Path filtering

`exclude` is stronger than `include`. Each pattern can be a glob or a regular
expression:

```js
stylexPlugin({
  rsOptions: {
    // Only these directories, and one package
    include: [
      'app/**/*.{ts,tsx}',
      /components\/.*\.tsx$/,
      'node_modules/@my-org/design-system/**/*.js',
    ],
    // No tests and no API routes
    exclude: ['**/*.test.*', /\.stories\./, '**/__tests__/**', 'app/api/**'],
  },
});
```

To skip all packages except some, use a negative lookahead:

```js
stylexPlugin({
  rsOptions: {
    exclude: [/node_modules(?!\/@stylexjs\/open-props)/],
  },
});
```

### Applications

- The Next.js applications in
  [`apps/`](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/apps): one
  for each setup
- [Example repo](https://github.com/Dwlad90/nextjs-app-dir-stylex)
- [CodeSandbox with example
  repo](https://codesandbox.io/p/github/Dwlad90/nextjs-app-dir-stylex/main)

## FAQ

### My styles from `@stylexjs/open-props` (or another library) are missing

Add the package to `transpilePackages` in your Next.js config. The carrier setup
includes the packages of the scope `@stylexjs/` itself. If you set `include` in the PostCSS plugin, add the files of the package there too.

### Does this work with React Server Components?

Yes. The build puts the styles of Server Components and Client Components into
static CSS, so neither has a runtime cost.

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

This is an issue of Next.js 16.1 and 16.2 with `next-rspack`, not a StyleX one: Next.js
turns on the persistent cache of Rspack for every compiler. With a proxy or
middleware file, that cache spends minutes in the native file system code of
Rspack. It occurs with no StyleX plugin too, it grows with the size of the
workspace and not of the app, and a warm build is slower than a cold one. In the
example app, the server compile went from 1.6 s to 27 s cold and 50 s warm. In a
large monorepo, the build does not seem to end.

With these versions, the `/rspack` export finds the file, and turns off the cache for the server
compilers of a production build. This gives the original build time and the same
CSS. `next dev` does not have the problem: with the cache, it starts in about 240
ms and compiles the proxy file in about 310 ms. The option
[`rspackServerPersistentCache`](#rspackserverpersistentcache) controls this.
webpack does not have the problem.

### Is this an official StyleX package?

No. It is a community-maintained alternative to the official tooling and is not
affiliated with or supported by Meta.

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
