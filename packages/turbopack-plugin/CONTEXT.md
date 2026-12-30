# @stylexswc/turbopack-plugin

The Turbopack loaders. Turbopack runs no plugin lifecycle, so the loader of a
module cannot emit CSS: it transforms the module and returns it. The stylesheet
comes from [@stylexswc/postcss-plugin](../postcss-plugin/CONTEXT.md), or, with
the [carrier setup](../nextjs-plugin/CONTEXT.md), from the carrier loader of
this package.

## Language

**Loader**, **JavaScript loader**:
The function that Turbopack calls for each module. It compiles the module and
gives back the code, but it cannot make a stylesheet. In the PostCSS setup, it
drops the rules. In a build with the carrier setup, the rules stay in the
**compile memo**, and in dev they go into the **rule ledger**. Use the name
"JavaScript loader" in a text that also speaks of the **carrier loader**. The
main export of the package is not this loader. It is a plugin that only throws
an error, because Turbopack runs no webpack plugin.
_Avoid_: plugin, transformer, hook

**Import bail-out**:
The text check that returns the module untouched before the compiler is called:
the text names no import source and has no `sx` prop. In the
[carrier setup](../nextjs-plugin/CONTEXT.md) Turbopack drops most of these
modules before, with the
[selection pattern](../plugin-shared/CONTEXT.md), and the check stays for other
configs. The carrier loader uses the same check. It reads the compiler options,
with `stylexImports` folded into `rsOptions.importSources`, so the check and the
compiler agree on the import sources. It runs after the empty-input check, tests both fields of a
`{ from, as }` object, and is a search of the text rather than a parse, because
it is paid on every file.
_Avoid_: filter, include check, guard

**Module that is empty on purpose**:
A module with no source text that is correct: its path ends in `empty`,
`client-only` or `server-only`, with or without a JavaScript extension. In the
carrier setup, the loader gives a warning for each other module with no source
text. In the PostCSS setup, it gives none, so that the output of a build stays
the same.
_Avoid_: ignored file, excluded module

**Graph transport**, **ledger transport**:
The two [rule transports](../plugin-shared/CONTEXT.md) of the carrier setup,
which the loader option `transport` names. With `graph`, in a build, the carrier
loader follows the imports to the rules. With `ledger`, in dev, the rules arrive
through files on disk. The option is absent in the PostCSS setup.
[ADR
0004](../../docs/adr/0004-turbopack-rules-reach-one-sheet-by-two-transports.md)
gives the reason for two.
_Avoid_: mode, strategy

**Rules graph**:
The modules that a build reaches from the **graph roots**, and the rules of each
one. The carrier loader makes it: it reads a file, gets the rules and the
imports from the compiler or the **compile memo**, and goes to the files of the
imports. Turbopack only finds the file of an import. It does not import the
modules, because it would then make a second graph of the whole application.
_Avoid_: module graph, dependency graph, rules variant

**Followed import**:
An import that the rules graph goes through. It is an import of a file of the
application, by a relative path or an alias, or an import of a **followed
package**: a package in `transpilePackages` or `extractionPackages`, or one with
the scope `@stylexjs/`, but not the runtime `@stylexjs/stylex`. An alias
looks the same as the name of a package. The file that Turbopack finds, and a
link in `node_modules`, show the difference. If a workspace package has a link
and an alias with the same name, it is a package, and it must be in one of the
two lists. An alias of the `aliases` option must also be in the Next.js config
or in `tsconfig.json`. If not, the application itself does not build. A package
can have a different file for the browser, for Node.js, for the edge runtime and
for the server components. The rules graph goes through each of these files.
_Avoid_: internal import, tracked import

**Graph roots**:
The files where the rules graph starts: the route files of both routers, and the
files of `extractionRoots`. `mdx-components` is also one, because Next.js adds it
to each MDX file and no import of the user names it. The Next.js config lists
the roots and gives them to the carrier loader as an option. A new or deleted
route thus changes the options, and Turbopack makes the stylesheet again. A glob
of `extractionRoots` that matches no file gives a warning.
_Avoid_: entry files, gather module, manifest

**Carrier loader**:
The loader on the [carrier stylesheet](../plugin-shared/CONTEXT.md). It puts the
sheet after the content of the carrier. In dev, it reads the rule ledger. In a
build, it collects the rules of each module in the rules graph, and gives each
warning of the graph one time. An example is the warning for an **unlisted
package**: a package with styles that is not a followed package.
_Avoid_: CSS loader, sheet plugin

**Compile memo**:
The compile results on disk, in `cache/stylexswc/compile` of the Next.js output
directory, which is `.next` in a build and `.next/dev` in dev. All loaders and
each context (server, client, edge) read one result, so the compiler runs one
time for each module. A lock file makes the other loaders wait. It has the
number of the process that made it, so the next build does not wait for a
process that stopped. An entry is not used if a token file or a package that it
depends on has a new name, or if the file of a SWC plugin changed. The sheet and
the JavaScript are the same without it.
In a build, it is also the record of the modules that a loader compiled, which
the **missing styles** check reads. Its id, a random text, is then in the
options of each loader. A lost memo gets a new id, and Turbopack then runs each
loader again.
_Avoid_: compile cache, store, registry

**Sheet record**:
The paths of the modules and the keys of the rules that the carrier loader put
into the sheet of a build. It is one file beside the compile memo.
_Avoid_: manifest, sheet cache

**State directory**:
The directory below which the loaders keep their files, which the loader option
`stateDir` names: the output directory of Next.js in a build, and its `dev`
directory in dev. It can differ from the `distDir` of the user, because an
export builds in `.next`.
_Avoid_: build directory, output directory, cache directory

**Missing styles**:
The styles that a page uses and that no stylesheet of a build has. The check
runs after the compile. It takes the modules of the compile memo that are not in
the sheet record, and those whose rules changed after it or are different from
the rules of the text before. The user can edit a module between the read of
Turbopack and the one of the carrier loader, and the memo thus keeps the rules
of the replaced text. The check searches the scripts of each page for the keys
of these rules. It finds these scripts through the names in the manifests of
Next.js, because a directory of the output can have files of an older build. The
memo alone is not enough: it can have a module that is not in the application
now, and Turbopack can remove a style that nobody uses. If the stylesheets do not
have the content of the sheet record, no module imports the carrier stylesheet.
If only some pages have it, the other pages that use its rules are named. If the
output has the stylesheet and no page seems to have it, the check gives only a
warning, because the manifests can have a new format. The same applies if it
cannot read a manifest: a new version of Next.js must not stop a correct build.
A module whose file is deleted is not missing, but its entry in the memo stays.
_Avoid_: coverage, lost rules, unreachable modules

**Sheet mark**:
A file in the state directory of dev that shows that a loader made the
stylesheet. If modules with styles are compiled and the file is absent, no module
imports the carrier stylesheet, and the dev server gives a warning.
_Avoid_: sheet record, flag

**Import lists**:
The imports of each module that has no rules for the stylesheet, because it has
no StyleX or `exclude` skips it. The rules graph goes through these modules. The
carrier loader keeps all lists in one file beside the compile memo, because an
application can have thousands of such modules.
_Avoid_: import cache, module list

**Rule ledger**:
The rules of each module that is compiled in dev, in `cache/stylexswc/ledger` of
the Next.js output directory. It has one entry for each module. The loader
writes the entry after a compile, and the carrier loader reads all entries. An
entry also names the **token files** that the module imports, and has a hash of
the source text. The entry of a module that is deleted, or that has no StyleX
now, stays on the disk, but the carrier loader does not use it. If a file is
newer than its entry and has a different text, the carrier loader compiles the
file itself. The reason is that Turbopack can have the result for that text in
its cache, for example after a revert, and then no loader writes the entry
again.
_Avoid_: rule store, rule cache, manifest

**Ledger id**:
A random text, a hash of the options and versions that make the rules, and the
path of the project. It is in the rule ledger and also in `.stylexswc/id`. The
start of the dev server removes a ledger with the hash of different options, or
with the path of a different project, which came with a copy. It also removes
entries that have no id, which remain if the process stops during a removal. The
JavaScript loader of each module watches the second file. A loader that finds a
ledger with no id gives both files a new id, and Turbopack then runs each loader
again. Without the id, Turbopack would use its cache, no loader would write its
entry, and the stylesheet would lose rules. _Avoid_: version, session id, hash

**Change stamp**:
The generated file `.stylexswc/stamp` in the root of the project, for dev. The
loader gives it a new text when an entry of the rule ledger changes. Turbopack
watches this file and not the ledger, so a new text makes the stylesheet again.
An edit that changes no rule writes no stamp, and it does not make the ledger
newer. The start of the dev server writes a new stamp if the ledger is newer,
because the last process then stopped between the two writes.
_Avoid_: version file, timestamp, trigger

**Token file**:
A file with `defineVars` or `defineConsts`, which the compiler finds by its
name, for example `tokens.stylex.ts`. After the compile, the code has the names
of the variables and often does not use the import. Turbopack then drops the
import and runs no loader on the file. In dev, the carrier loader thus compiles
each token file that the ledger names. An edit of a token file runs the carrier
loader and not each module that imports the file.
_Avoid_: theme file, vars file

**Stylesheet refresh**:
The code that the plugin adds to `pages/_app` in dev. It requests each
stylesheet of the page again after the start, and replaces one that has new
rules. Without it, the first load of a page in the Pages Router has no styles:
Turbopack writes the stylesheet before all modules are in the rule ledger, and
Next.js sends only the changes that come after the browser connects. The App
Router does not need it.
_Avoid_: live reload, polling, runtime injection
