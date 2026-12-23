# @stylexswc/turbopack-plugin

A Turbopack loader. Turbopack runs no plugin lifecycle, so nothing here emits
CSS: the loader transforms the module and returns it, and the stylesheet is
produced separately by
[@stylexswc/postcss-plugin](../postcss-plugin/CONTEXT.md).

## Language

**Loader**:
The function Turbopack calls per module, exported from its own entry point. It
is the whole integration — there is nowhere to emit a stylesheet from, so
extracted metadata is logged and dropped. The package's main export is a plugin
that throws, since Turbopack runs no webpack plugin.
_Avoid_: plugin, transformer, hook

**Import bail-out**:
The substring check that returns the module untouched before the compiler is
called. In the
[carrier setup](../nextjs-plugin/CONTEXT.md) Turbopack drops most of these
modules before, with the
[selection pattern](../plugin-shared/CONTEXT.md), and the check stays for other
configs. It reads the compiler options, with `stylexImports` folded into
`rsOptions.importSources`, so the check and the compiler agree on the import
sources. It runs after the empty-input check, tests both fields of a
`{ from, as }` object, and is a plain `includes` rather than a parse, because it
is paid on every file.
_Avoid_: filter, include check, guard

**Skip-warn resource**:
A resource whose empty input is expected rather than suspicious — anything
matching `empty|client-only`. Everything else empty gets a warning.
_Avoid_: ignored file, excluded module

**Transport**:
The loader option that names the
[rule transport](../plugin-shared/CONTEXT.md) of the carrier setup: `graph` in a
build, where rules arrive through the module graph, or `ledger` in dev, where
they arrive through files on disk. It is absent in the PostCSS setup.
_Avoid_: mode, strategy
