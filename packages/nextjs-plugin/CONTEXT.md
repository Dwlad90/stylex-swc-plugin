# @stylexswc/nextjs-plugin

`withStyleX(...)`, the Next.js config wrapper, plus separate `./turbopack` and
`./rspack` entry points. Its vocabulary is largely Next's internals.

## Language

**Config wrapper**:
The `withStyleX(pluginOptions)(nextConfig)` shape Next.js plugins take. It
spreads the Next config into a new object, and mutates the _webpack_ config in
place inside the callback, because Next's CSS rules must be found and amended
where they are.
_Avoid_: plugin, hoc, middleware

**App Router registry mode**:
`nextjsAppRouterMode`, on by default — whether to use the
[cross-compiler registry](../plugin-shared/CONTEXT.md) that lets server-only
modules' rules reach the client compiler's CSS asset. While it is on, the plugin
force-sets `experimental.webpackBuildWorker` to `false` and warns, because
separate worker processes share no `globalThis`.
_Avoid_: app mode, ssr mode, shared mode

**CSS container rule**:
The `oneOf` rule inside Next's webpack config that owns stylesheet handling. The
plugin locates it and inserts its own loaders there, and throws a named error
identifying the incompatible Next version when it cannot find it.
_Avoid_: css rule, loader chain, style rule

**Carrier CSS**:
The `carrierCss` option, naming which stylesheet the extracted CSS is appended
to — the Next.js-side selection of
[plugin-shared's carrier stylesheet](../plugin-shared/CONTEXT.md). Resolved to
an absolute path once and shared by the CSS rule's `test` and the plugin, so the
two cannot disagree. It defaults to the webpack plugin's copy.
_Avoid_: output path, css entry

**Turbopack entry**:
The separate `turbopack` export, served by a loader from
[@stylexswc/turbopack-plugin](../turbopack-plugin/CONTEXT.md). Turbopack reads a
rule list as alternatives rather than as a chain, so the loader is added to
every item, and `loaderOrder: 'first'` means last in the array.
_Avoid_: turbo mode, alternative build

**PostCSS setup**, **carrier setup**:
The two values of `cssExtraction` on the Turbopack entry: who makes the
stylesheet. In the PostCSS setup, the default, it is
[@stylexswc/postcss-plugin](../postcss-plugin/CONTEXT.md). In the carrier setup
it is the loaders of this plugin, which write into the
[carrier stylesheet](../plugin-shared/CONTEXT.md). The carrier setup is not
complete: its config is here, and the loader that writes the CSS is not. Its
config wrapper returns a function, because only a function gets the Next.js
phase, and the phase selects the
[rule transport](../plugin-shared/CONTEXT.md). `NODE_ENV` cannot select it:
`next build --debug-prerender` sets it to `development`. Turbopack applies every
rule that matches, in the order of the config, so the StyleX rule of this setup
is separate and comes first. It thus reads the source that the user wrote.
_Avoid_: carrier mode, extraction mode
