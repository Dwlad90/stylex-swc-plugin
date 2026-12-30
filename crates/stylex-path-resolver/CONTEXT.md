# stylex-path-resolver

Turns an import specifier into a filesystem path, so the compiler can follow a
`defineVars` import into the file that declares it. Wraps `oxc_resolver` and
adds the cases bundlers introduce.

## Language

**Root path**:
The folder where the search for a package or for a path such as `/src/a` starts
again, after the folder of the module gives no file. It is the folder of the
closest package.json. If there is none, it is the root dir, and then the folder
of the module.
_Avoid_: cwd, base dir, project dir

**Root dir**:
The `unstable_moduleResolution.rootDir` option. In this crate it has one use: it
takes the place of `/ROOT/`, the placeholder of Turbopack, in the target of an
alias. With no root dir, such an alias finds no file. The caller also uses it as
the root path of a module that is in no package.
_Avoid_: root, source root

**Alias**:
A configured specifier rewrite, applied before module resolution. An alias that
expands to an absolute path or to `/ROOT/` is resolved straight against the
filesystem, because module resolution expects a relative or module-style
specifier.
_Avoid_: mapping, path mapping, shortcut

**pnpm path**:
The `node_modules/.pnpm/<name>@<version>/node_modules/<name>` location behind a
symlinked package. Resolution prefers it where it exists, so two versions of one
package stay distinct.
_Avoid_: store path

**Real path**:
The path of a file with no symbolic link in it, and with the letter case that
the disk has. A relative import gives it, and an alias with an absolute target
too. In Babel, such an alias does not, see [ADR
0001](./docs/adr/0001-an-alias-gives-the-real-path.md). The names of the
variables are made from this path.
_Avoid_: canonical path, which is the package name with the path in the package

**First search, second search**:
An import that does not start with a dot gets two searches. `RESOLVER` does the
first one with the conditions of Babel, `node` and `import`. If it finds no file
for any extension, `FALLBACK_RESOLVER` does the second one with more conditions,
such as `require`. Babel does not find the files of the second search.
_Avoid_: retry, root search

**Extended package.json**:
`PackageJsonExtended` — the name of a package, which is the only field that the
compiler reads. The other fields can have any type.
`exports` resolution is left to `oxc_resolver` and its condition names.
_Avoid_: manifest, package info
