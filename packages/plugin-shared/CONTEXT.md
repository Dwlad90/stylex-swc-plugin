# @stylexswc/plugin-shared

The core the webpack, Rspack and Next.js plugins are built from: the loader, the
rule registry, and the CSS-extraction machinery.

## Language

**Carrier stylesheet**:
The physical `stylex.css` a consumer imports once at its entrypoint. The plugin
**appends** the extracted CSS to it and never replaces the content: during
`processAssets` in webpack and Rspack, and in a loader in Turbopack. The file is
real and nearly empty, which is what makes the import resolvable before anything
is extracted. It is resolved to an absolute path and matched by that path, with
the filename patterns as a fallback. Each wrapper ships its own copy, because
npm `exports` cannot point across packages, and `carrierCss` replaces the
default match rather than adding to it.
_Avoid_: virtual css, output css, bundle, entrypoint

**Rule transport**:
How a compiler's rules reach the plugin core, and the two hosts differ. Webpack
carries them on `buildInfo` under a reserved key, which survives webpack's
filesystem cache when the loader does not re-run. Rspack before 1.4.0 does not
keep `buildInfo`, and no version keeps an `Infinity` in it, so there the rules
are in the resource query of the dummy import, and the plugin reads them from
the module identifiers. Turbopack does not use the plugin core. Its two
transports, `graph` and `ledger`, are in the
[turbopack-plugin glossary](../turbopack-plugin/CONTEXT.md).
_Avoid_: rules map, cache, store

**Dummy import**:
The per-module import of `stylex-virtual.css` the loader appends, carrying that
module's serialized rules in its resource query. The content the virtual loader
stamps is development-only, for HMR invalidation, but the import itself is
load-bearing in production: it is the Rspack rule transport, and it routes the
module into the StyleX chunk through the cache group's test.
_Avoid_: marker import, side-effect import, virtual module

**Transformed flag**:
The comment the loader appends after a successful transform, so a module fed
through the loader chain twice — which Next.js App Router does — is not
transformed again.
_Avoid_: sentinel, guard, cache key

**Transformable extension**:
A file extension the StyleX loader compiles: the eight JavaScript and TypeScript
extensions `INCLUDE_EXTENSIONS` names. Every bundler plugin reads that one list,
as the list, the path form `INCLUDE_REGEXP`, or the glob form
`buildIncludeGlob`, and the three always agree. A plugin that leaves an
extension out sends the StyleX in it to the browser uncompiled. The list has its
own `./constants` entry point, which loads no compiler, because a config file
reads it.
_Avoid_: page extension, source extension, supported file type

**Next.js global registry**:
The `globalThis` registry that lets Next.js App Router's three compilers
(client, server, edge-server) share rules, since server-only modules are never
seen by the client compiler. Only the client compiler merges and emits. It
requires `experimental.webpackBuildWorker` off, which
[nextjs-plugin](../nextjs-plugin/CONTEXT.md) enforces, and in development the
merged CSS can lag one invalidation behind.
_Avoid_: global cache, shared state, singleton

**Module selection scan**:
The text scan that decides which modules a bundler plugin hands to the compiler.
Every plugin asks `shouldProcessSource` and gets the same answer. It reads the
module source as text, so a mention in a string or a comment counts; a false
positive costs one compile that changes nothing, while a false negative leaves
an element silently unstyled. It has two halves, because a module can need the
compiler for either reason: it names one of the built-in import sources
(`stylex`, `@stylexjs/stylex`) or one of the configured ones, or it uses the
`sx` prop. The compiler adds the configured sources to the built-in ones, so the
scan does too. A leaf component that only forwards the prop has nothing to
import, so the prop half must stand on its own. The scan must match every prop
form a build step writes, bare and quoted alike -- the shapes named in
[stylex-transform](../../crates/stylex-transform/CONTEXT.md), **Compiled `sx`
prop**. Two forms the compiler accepts stay out of reach, because a pattern
reads text and cannot count: a key spelled with escape sequences, and a numeric
key, which only a prop name spelled as digits could name. An import source given
as a `from`/`as` pair is searched for under both halves. That is wider than the
Rollup plugin and the unplugin used to search, which read `from` alone: a
project that imports `react-strict-dom` as `css` now selects every module that
holds the text `css`. The wider answer is deliberate, because a false negative
is the expensive error.
_Avoid_: filter, matcher, include, import check

**Selection pattern**:
The answer of the module selection scan as one regular expression, for a bundler
that selects modules in its own process. Turbopack does so through the `content`
condition of a rule, and Rspack 2.3 and later through the `codeFilter` of a
loader. The scan and the pattern are made from the same
parts and must give the same answer: a module that only the pattern drops gets
no styles, with no message. The pattern has no lookaround and no back reference,
because Turbopack reads such a pattern with a slow engine. The two forms differ
in the start of a word only, where each engine needs its own spelling.
_Avoid_: content filter, import regex
