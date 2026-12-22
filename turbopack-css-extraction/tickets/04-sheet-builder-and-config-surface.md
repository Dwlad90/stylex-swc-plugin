# 04 — One sheet builder for loaders, and the config surface of the feature

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** Everything the two skeletons need from the shared package and
from the config wrapper, with no change for a user of the PostCSS setup. First,
the step that turns rules and sheet options into sheet text becomes one function
in `plugin-shared` that a loader can call, and the webpack and Rspack plugins
call the same function. Then a user can write `cssExtraction: 'carrier'`: the
config wrapper checks the options, the Next.js version and the carrier path,
chooses the transport from the Next.js phase, and passes the loader options.
Last, in carrier mode a module with no StyleX import source does not reach the
JavaScript loader, because the rule carries a `content` condition.

**Blocked by:** None — can start immediately.

**Read:**

- `../spec.md` — section "Ownership"
- `packages/plugin-shared/CONTEXT.md` in the repository — before you name
  anything; "rule transport" and "carrier stylesheet" are defined there
- `../spec.md` — section "Public options"
- `packages/nextjs-plugin/CONTEXT.md` in the repository — before you touch the
  rule list; "Turbopack entry" explains why the loader is added to every item
- `../spec.md` — section "Turbopack rules", rule 1
- `packages/turbopack-plugin/CONTEXT.md` in the repository — before you change
  the check; "import bail-out" states what the loader check reads today
- `../research/01-turbopack-loader-surface.md` — when the condition does not
  match as expected

**Acceptance criteria:**

Sheet builder (a prefactor, no change in behaviour; do it first):

- [ ] One exported function takes rules and sheet options and returns the sheet
      text
- [ ] The webpack and Rspack plugin core uses it, and every existing test of
      those packages passes with no snapshot change
- [ ] The function loads no bundler module
- [ ] The shared type of the sheet options is exported for the config wrapper

Options, version floor and loader options:

- [ ] With no option and with `'postcss'`, the returned Next.js config equals
      the config before this change
- [ ] With `'carrier'` on a Next.js below 16.4 the wrapper throws an error that
      names the floor and points to the PostCSS setup
- [ ] With `'carrier'` and a `carrierCss` path that does not resolve, the
      wrapper throws an error that names the path
- [ ] The loader options carry the transport: graph in the build phase, ledger
      in the dev phase
- [ ] `useCSSLayers` and the other sheet options are accepted with the names of
      the webpack plugin, and an unknown option fails the type check
- [ ] Tests at the config wrapper seam cover each case
- [ ] `extractionPackages`, `extractionRoots` and `cleanBeforeBuild` are
      accepted and typed, and each is ignored with `'postcss'`
- [ ] The loader options carry the plugin version and the addon version, so an
      upgrade makes Turbopack run every loader again and no cached result of an
      old version is used
- [ ] The loader options carry the resolved dist directory, so a custom
      `distDir` moves the generated state with it
- [ ] With `'carrier'` and a `loaderOrder` other than `'first'` the wrapper
      throws a named error: the rules variant reads the raw source, so the
      JavaScript loader must read the raw source too

Import bail-out in a `content` condition:

- [ ] With `'carrier'`, a module with no import source in its text causes no
      JavaScript loader run, shown by a loader run counter
- [ ] The condition is made from the same import sources that the compiler
      reads, with `stylexImports` included, and both fields of a `{ from, as }`
      object
- [ ] A module that has the import source only in a comment still reaches the
      loader, and the loader's own check still returns it untouched
- [ ] With `'postcss'` the returned config is unchanged
- [ ] The loader run count of the speed fixture is recorded before and after
