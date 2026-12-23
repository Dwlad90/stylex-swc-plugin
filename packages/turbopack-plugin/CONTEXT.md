# @stylexswc/turbopack-plugin

The Turbopack loaders. Turbopack runs no plugin lifecycle, so the loader of a
module cannot emit CSS: it transforms the module and returns it. The stylesheet
comes from [@stylexswc/postcss-plugin](../postcss-plugin/CONTEXT.md), or, with
the [carrier setup](../nextjs-plugin/CONTEXT.md), from the carrier loader of
this package.

## Language

**Loader**:
The function Turbopack calls per module, exported from its own entry point. It
has nowhere to emit a stylesheet from. In the PostCSS setup, extracted metadata
is dropped. With the **ledger transport**, it goes into the **rule ledger**. The
package's main export is a plugin that throws, since Turbopack runs no webpack
plugin.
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
matching `empty|client-only`. Everything else empty gets a warning in the
carrier setup. The PostCSS setup has no logger.
_Avoid_: ignored file, excluded module

**Transport**:
The loader option that names the
[rule transport](../plugin-shared/CONTEXT.md) of the carrier setup: `graph` in a
build, where rules arrive through the module graph, or `ledger` in dev, where
they arrive through files on disk. It is absent in the PostCSS setup.
_Avoid_: mode, strategy

**Rules variant**:
The second form of a source module, which a request with the `?stylexswc-rules`
query gets. It has the rules of the module and the rules variants of its
imports, and no code of the user. Its loader requests the resolved file of each
import and not the specifier of the user, because Turbopack before 16.6 loses
the query of a request for a directory.
_Avoid_: virtual module, rules module, shadow module

**Followed import**:
An import that the rules graph goes through. It is an import of a file of the
application, by a relative path or an alias, or an import of a **followed
package**: a package in `transpilePackages` or `extractionPackages`. An alias
looks the same as the name of a package. The file that Turbopack finds, and a
link in `node_modules`, show the difference. If a workspace package has a link
and an alias with the same name, it is a package, and it must be in one of the
two lists. An alias of the `aliases` option must also be in the Next.js config
or in `tsconfig.json`. If not, the application itself does not build. A package
can have a different file for the browser, for Node.js, for the edge runtime and
for the server components. The rules graph goes through each of these files.
Turbopack has no request for a file that a `browser` map in `package.json`
replaces, so such a file gives a warning if it has styles.
_Avoid_: internal import, tracked import

**Gather module**:
The generated file `.stylexswc/gather.js` in the root of the project, for a
build. It lists the route files of both routers and the files of
`extractionRoots`, and requests the rules variant of each one, so it is the
start of the rules graph. The directory ignores itself in git. A glob of
`extractionRoots` that matches no file gives a warning.
_Avoid_: entry file, manifest, registry

**Carrier loader**:
The loader on the [carrier stylesheet](../plugin-shared/CONTEXT.md). It puts the
sheet after the content of the carrier. In a build, it imports the gather module
and collects the rules of each module in the rules graph. In dev, it reads the
rule ledger. In a build, it also gives each warning of the rules graph one time,
for example for an **unlisted package**: a package with styles that is not a
followed package.
_Avoid_: CSS loader, sheet plugin

**Compile memo**:
The compile results on disk, in `cache/stylexswc/compile` of the Next.js output
directory, which is `.next` in a build and `.next/dev` in dev. All loaders and
each context (server, client, edge) read one result, so the compiler runs one
time for each module. A lock file makes the other loaders wait. It has the
number of the process that made it, so the next build does not wait for a
process that stopped. An entry is not used if a token file or a package that it
depends on has a new name. It is an optimization only: without it, the output is
the same.
_Avoid_: compile cache, store, registry

**Rule ledger**:
The rules of each module that is compiled in dev, in `cache/stylexswc/ledger` of
the Next.js output directory. It has one entry for each module. The loader
writes the entry after a compile, and the carrier loader reads all entries. An
entry also names the **token files** that the module imports. The entry of a
module that is deleted, or that has no StyleX now, stays on the disk, but the
carrier loader does not use it. If the same text comes back, Turbopack can use its
cache and run no loader, and then the entry is correct again.
_Avoid_: rule store, rule cache, manifest

**Ledger id**:
A random text that is in the rule ledger and also in `.stylexswc/id`. The
JavaScript loader of each module watches the second file. A loader that finds a
ledger with no id gives both files a new id, and Turbopack then runs each loader
again. Without the id, Turbopack would use its cache, no loader would write its
entry, and the stylesheet would lose rules.
_Avoid_: version, session id, hash

**Change stamp**:
The generated file `.stylexswc/stamp` in the root of the project, for dev. The
loader gives it a new text when an entry of the rule ledger changes. Turbopack
watches this file and not the ledger, so a new text makes the stylesheet again.
An edit that changes no rule writes no stamp. The start of the dev server writes
a new one if the ledger is newer, because the last process then stopped between
the two writes.
_Avoid_: version file, timestamp, trigger

**Token file**:
A file with `defineVars` or `defineConsts`, which the compiler finds by its
name, for example `tokens.stylex.ts`. After the compile, the code has the names
of the variables and often does not use the import. Turbopack then drops the
import and runs no loader on the file. In dev, the carrier loader thus compiles
each token file that the ledger names. An edit of a token file runs the carrier
loader and not each module that imports the file. _Avoid_: theme file, vars file

**Stylesheet refresh**:
The code that the plugin adds to `pages/_app` in dev. It requests each stylesheet of
the page again after the start, and replaces one that has new rules. Without it, the
first load of a page in the Pages Router has no styles: Turbopack writes the
stylesheet before all modules are in the rule ledger, and Next.js sends only the
changes that come after the browser connects. The App Router does not need it.
_Avoid_: live reload, polling, runtime injection
