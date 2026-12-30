# Under Turbopack the rules reach one sheet by two transports

**Status:** accepted

With `cssExtraction: 'carrier'`, one `processStylexRules` call makes the
stylesheet, on one carrier stylesheet. The rules get to that call through the
**graph transport** in a build, and through the **ledger transport** in dev. The
[glossary of the Turbopack plugin](../../packages/turbopack-plugin/CONTEXT.md)
defines the two.

## Why one sheet

A StyleX sheet is correct only as one sorted sheet with no duplicates. Rules of
equal specificity, for example `:hover` and `:active`, get their order from
their position. A `defineConsts` value in an at-rule is not CSS before a global
substitution. One call keeps the text of the sheet the same as upstream.

## Why two transports

Turbopack has no plugin lifecycle. Loaders share no memory, no loader sees the
finished stylesheet, and no signal says that all modules are compiled. A warm
disk cache does not run a loader again.

- A build must be complete. When the carrier loader follows the imports itself,
  it knows when it has all modules. A ledger does not know this.
- Dev must stay lazy. When the graph transport runs in dev, the first request
  compiles each module that a route can reach. The ledger has only the modules
  that the browser asked for.

## Considered options

**A `data:` URL import per module.** Rejected. It has no second pass, and it is
the form that Next.js tests. It cannot keep the order of rules with equal
specificity, and it cannot emit a `defineConsts` at-rule per module.

**A specifier per rule.** Rejected. It has the same problem with the order, and
makes one module per rule per file.

**A self-import with a query.** Rejected. It compiles each module two times.

**A second module graph in a build**, with `this.importModule` and a second form
of each module that gives its rules. This was the first form of the graph
transport. The sheet was correct, but the second graph took 13 s of an 18 s cold
build with 5,000 modules on Next.js 16.5.3.

**The ledger in a build.** Rejected. A dependency does not run a loader again in
one build. The only barrier is `experimental.deferredEntries`, which has no
documents and needs a generated App Router route.

**A sheet that is written after the compile.** Rejected. The stylesheet keeps a
name that is a hash of the placeholder, and browsers keep it as immutable.

**A carrier loader that watches each source file in dev.** Rejected. The CSS then
arrives together with the JavaScript, and with one open route a style edit takes
64 ms and not 81 ms. But each edit of code also makes the stylesheet again. With
5,000 modules compiled, such an edit takes 148 ms and not 62 ms, and a style edit
is not faster: 164 ms and 162 ms. These are medians of 3 runs on Next.js 16.5.3.

**An index of the rules graph for warm builds.** Rejected. The carrier loader
needs about 1.2 s of a 3.5 s warm build with 5,000 modules, but an index that is
wrong one time loses styles with no message. Each search must also go to
Turbopack, or it does not run the loader again when a file moves.

**PostCSS with globs.** It stays as the default setup, but it compiles each
module two times. The carrier setup exists to remove that.

## Consequences

- There are two paths to test. They share the compile memo, the sheet builder
  and the carrier loader.
- The build must agree with Turbopack about the file of each import, so it asks
  Turbopack for each one.
- In dev, the CSS arrives after the JavaScript, in a second pass.
- Turbopack does not say when it uses its cache and runs no loader. The ledger
  can then have rules from a different text or from different options. Each entry
  thus has a hash of its source text, and the id of the ledger has a hash of the
  options. The carrier loader compiles a file itself if the text is different.
- The sheet has the rules of each module that a route reaches, also if no page
  uses them. It can thus have more rules than the sheet of the webpack plugin.
- A module that the graph does not reach has no styles in a build. A check after
  the compile thus stops a build that has missing styles.
