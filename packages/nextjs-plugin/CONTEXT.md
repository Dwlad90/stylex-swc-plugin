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
two cannot disagree. It defaults to the webpack plugin's copy. On the Turbopack
entry it defaults to the copy of this package. The copies of the turbopack,
webpack and rspack plugins also get the CSS there if they are installed and an
application imports one.
In the carrier setup, the sheet has the content of the file, then
`carrierContent`, then the rules after `transformCss`.
_Avoid_: output path, css entry

**Turbopack entry**:
The separate `turbopack` export, served by a loader from
[@stylexswc/turbopack-plugin](../turbopack-plugin/CONTEXT.md). Turbopack applies
every rule that matches, in order, and does not select one of them. A `type`
stops the rules after it. The StyleX loader is therefore placed so that it runs
one time on a module, on the side that `loaderOrder` asks for: in the rule of
the user if that rule always applies and has the correct place, and in a
separate rule in other cases. In one rule, loaders run from right to left, so
there `loaderOrder: 'first'` means last in the array.
_Avoid_: turbo mode, alternative build

**PostCSS setup**, **carrier setup**:
The two values of `cssExtraction` on the Turbopack entry: who makes the
stylesheet. In the PostCSS setup, the default, it is
[@stylexswc/postcss-plugin](../postcss-plugin/CONTEXT.md). In the carrier setup
it is the loaders of this plugin, which write into the [carrier
stylesheet](../plugin-shared/CONTEXT.md). In `next dev`, the sheet has the
styles of the modules that are compiled so far. Its config wrapper returns a
function, because only a function gets the Next.js phase, and the phase selects
the [rule transport](../plugin-shared/CONTEXT.md). `NODE_ENV` cannot select it:
`next build --debug-prerender` sets it to `development`. The StyleX rule of the
carrier setup is always separate and comes first, so it reads the source that
the user wrote. The sheet of a build has all rules of the webpack plugin, in the
same order, and sometimes more; the README gives the limits. As with that
plugin, `enableFontSizePxToRem` is on by default. `dev` comes from the Next.js
phase, not from the user. In the PostCSS setup, `enableFontSizePxToRem` is off
by default, and `dev` comes from the user. After the compile, a build with the
carrier setup looks for [missing styles](../turbopack-plugin/CONTEXT.md), and
`missingStyles` selects an error or a warning. A page without the stylesheet,
when a different page has it, always gives a warning.
_Avoid_: carrier mode, extraction mode
