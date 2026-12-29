# @stylexswc/turbopack-plugin

> StyleX loader for Next.js Turbopack, powered by a Rust compiler (NAPI-RS +
> SWC). Part of the
> [StyleX SWC Plugin](https://github.com/Dwlad90/stylex-swc-plugin#readme)
> workspace.

This loader compiles [StyleX](https://stylexjs.com) code in Turbopack builds
with
[`@stylexswc/rs-compiler`](https://www.npmjs.com/package/@stylexswc/rs-compiler),
a Rust implementation of the StyleX transform, instead of the official Babel
plugin. Your StyleX code stays exactly the same — only the build step changes,
with per-file transforms 5x to 10x faster than Babel
([performance](https://github.com/Dwlad90/stylex-swc-plugin#performance)).

This is a community project and is not affiliated with Meta. It tracks the
official StyleX releases
<!-- stylex-compatibility:start -->(currently compatible with StyleX v0.19.2)<!-- stylex-compatibility:end -->

and requires Node.js 20 or newer. Most Next.js projects should reach for
[`@stylexswc/nextjs-plugin`](https://www.npmjs.com/package/@stylexswc/nextjs-plugin),
whose `/turbopack` export configures this loader for you.

## Installation

```bash
npm install --save-dev @stylexswc/turbopack-plugin
```

The Rust compiler (`@stylexswc/rs-compiler`) is installed automatically as a
dependency. Your application still needs the StyleX runtime:

```bash
npm install @stylexjs/stylex
```

## Usage

There are two ways to make the stylesheet:

- **The carrier setup.** The loaders of this package write the CSS into a
  carrier stylesheet, `@stylexswc/nextjs-plugin/stylex.css`, and compile each
  module one time. Only
  [`@stylexswc/nextjs-plugin`](https://www.npmjs.com/package/@stylexswc/nextjs-plugin)
  can configure it, with `cssExtraction: 'carrier'`. Its options are
  `carrierCss`, `transformCss`, `extractionPackages`,
  `extractionRoots`, `missingStyles`, `cleanBeforeBuild`,
  `swcPluginsKeepImports` and `useCSSLayers`. The [README of that
  package](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/packages/nextjs-plugin#carrier-setup)
  describes them, their defaults, the migration and the limits. The entry points
  `carrier-loader`, `carrier-setup` and `pages-app-loader` of this package are
  internal to that setup, and can change in each release.
- **The PostCSS setup.** You configure the loader, as shown below, and
  [`@stylexswc/postcss-plugin`](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/packages/postcss-plugin#readme)
  makes the stylesheet. The loader then gives no CSS.

For the PostCSS setup, add the plugin to your `postcss.config.js`:

<!-- stylex:include-extensions -->

```js
// postcss.config.js
module.exports = {
  plugins: {
    '@stylexswc/postcss-plugin': {
      include: [
        'app/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}',
        'components/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}',
      ],
      rsOptions: {
        dev: process.env.NODE_ENV === 'development',
      },
    },
    autoprefixer: {},
  },
};
```

Then add the loader to your `next.config.ts`. The rule must have each extension
that your StyleX files use. A token file such as `tokens.stylex.ts` is one of
them. `rsOptions` must be the same as in `postcss.config.js`, because the two
must give the same class names.

<!-- stylex:include-extensions -->

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}': {
        loaders: [
          {
            loader: '@stylexswc/turbopack-plugin/loader',
            options: {
              rsOptions: {
                dev: process.env.NODE_ENV === 'development',
                // ... other StyleX options
              },
            },
          },
        ],
      },
    },
  },
};

export default nextConfig;
```

## Loader Options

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

##### `rsOptions.include`

- Type: `(string | { source: string, flags?: string })[]`
- Optional
- Description: Glob patterns or regular expressions selecting the files to
  transform. When specified, only files matching at least one pattern are
  transformed. Patterns are matched against paths relative to the current
  working directory.

##### `rsOptions.exclude`

- Type: `(string | { source: string, flags?: string })[]`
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

### Example Configuration

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}': {
        loaders: [
          {
            loader: '@stylexswc/turbopack-plugin/loader',
            options: {
              rsOptions: {
                dev: process.env.NODE_ENV === 'development',
                include: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
                exclude: ['**/*.test.*', '**/*.stories.*', '**/__tests__/**'],
              },
              stylexImports: ['@stylexjs/stylex'],
            },
          },
        ],
      },
    },
  },
};

export default nextConfig;
```

### Path Filtering Examples

Put these `options` beside `loader`, as in the example above.

Include only specific directories:

```ts
options: {
  rsOptions: {
    include: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
  },
},
```

Exclude test and build files:

```ts
options: {
  rsOptions: {
    exclude: ['**/*.test.*', '**/*.spec.*', '**/dist/**'],
  },
},
```

Using regular expressions (exclude always takes precedence over include):

```ts
options: {
  rsOptions: {
    include: [{ source: 'app/.*\\.tsx$' }, { source: 'components/.*\\.tsx$' }],
    exclude: [{ source: '\\.(test|stories)\\.', flags: 'i' }],
  },
},
```

Next.js accepts only JSON values in the options of a loader, and refuses a
`RegExp` object. Write its `source` and `flags` as shown.
[`@stylexswc/nextjs-plugin`](https://www.npmjs.com/package/@stylexswc/nextjs-plugin)
accepts a `RegExp` object and does this for you.

## FAQ

### Why are my styles missing in the browser?

In the carrier setup, make sure that each root layout, or `pages/_app`, imports
the carrier stylesheet. A build tells you which styles are missing.

In the PostCSS setup, `postcss.config.js` must have `@stylexswc/postcss-plugin`.
Your app must also import a CSS file that has the `@stylex;` directive.

### Should I use this package directly or `@stylexswc/nextjs-plugin`?

Prefer `@stylexswc/nextjs-plugin` — its `/turbopack` export sets up this loader
and keeps one config surface across Webpack, Rspack, and Turbopack. Use this
package directly only if you need raw control over Turbopack rules.

### Do I still need `@stylexjs/babel-plugin`?

No. The loader replaces the Babel plugin in your build. You only keep
`@stylexjs/stylex` as your app's runtime dependency, and your `stylex.create` /
`stylex.props` code does not change.

### Is this an official StyleX package?

No. It is a community-maintained alternative to the official tooling and is not
affiliated with or supported by Meta.

## Documentation

- [StyleX documentation](https://stylexjs.com)
- [`@stylexswc/rs-compiler` compiler
  options](https://github.com/Dwlad90/stylex-swc-plugin/tree/develop/crates/stylex-rs-compiler)

## Acknowledgments

This loader was inspired by
[`stylex-webpack`](https://github.com/SukkaW/stylex-webpack).

## License

MIT — see
[LICENSE](https://github.com/Dwlad90/stylex-swc-plugin/blob/develop/LICENSE)
