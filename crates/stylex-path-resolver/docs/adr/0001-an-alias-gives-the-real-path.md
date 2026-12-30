# An alias gives the real path of its file, as a relative import does

**Status:** accepted

The name of a variable is a hash of the path of its file. The module that
declares the variable and the module that uses it must thus have the same path.
A bundler loads a file by its real path, so that is the path of the module that
declares the variable.

`@stylexjs/babel-plugin` also uses the real path for a relative import and for a
package. But for an alias with an absolute target, or with a `/ROOT/` target, it
uses the path as it is written. If a folder on that path is a symbolic link, the
two names do not agree. This is a run of 0.19.2 with `src/tokens` as a link to
`shared`:

| module                      | `@stylexjs/babel-plugin` | here        |
| --------------------------- | ------------------------ | ----------- |
| declares the variable       | `--xm8npsx`              | `--xm8npsx` |
| imports `./tokens/t.stylex` | `--xm8npsx`              | `--xm8npsx` |
| imports `@/tokens/t.stylex` | `--xpchjko`              | `--xm8npsx` |

**This compiler gives the real path for each import.** The style of Babel
has no effect there, and no message tells the user. A link to a full package
changes nothing, because the hash has only the name of the package and the path
in it.

The output is different from the output of Babel in these cases:

- a symbolic link changes the path in the package;
- the import does not have the letter case of the disk, on a disk that ignores
  it;
- the project has no `package.json`, and its root dir is a symbolic link. The
  path then starts at the root dir. A relative import already did this.

## Consequences

**A bundler that keeps the links does not agree.** With `resolve.symlinks: false`
the module that declares the variable has the path of the link. A relative import
already did not agree there, in the two compilers. Now an alias does the same.

**An import with the wrong letter case also agrees.** On a disk that ignores the
letter case, Babel uses the text of the import, and a bundler uses the name on
the disk. Here, each import gives the name on the disk. On Linux, such an import
finds no file.

**Yarn PnP keeps its paths.** A file in an archive, or below a virtual folder, is
not on the disk. Its path stays as the resolver gives it. An archive does not
change, but a file below a virtual folder can move, so each import of such a file
gets a second search.

**A folder is not a file.** Babel also accepts a folder with the name of a token
file for such an alias. This compiler tries the next extension.
