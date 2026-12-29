# Project Structure

Monorepo with `pnpm` workspaces (`pnpm-workspace.yaml`): `apps/*`, `crates/*`,
`packages/*`. Turbo (`turbo.json`) orchestrates all tasks.

## Rust Crates (`crates/`)

Atomic crates arranged in a strict dependency DAG (higher layers depend only on
lower layers). Each crate owns exactly one concern -- no mixed-domain files, and
no re-export facades. For what a `pub use` may and may not do, see
[Rust / SWC](./stack/RUST.md#re-exports).

The layer decides what a crate may depend on. What each one is _responsible
for_, and the vocabulary it defines, is in
[CONTEXT-MAP.md](../CONTEXT-MAP.md).

A crate's layer is the **longest** path down to a crate with no workspace
dependency: a crate must sit above the deepest crate it reaches. Layer 0 means
no internal dependencies. The `[dependencies]` tables decide these numbers, and
`the_documented_ladder_matches_the_manifests`, in the addon's test module, fails
when the list below stops matching them. Edit the list by hand and let the
workspace suite check it. `cargo tree -p <crate> -e normal` prints the path a
number is measured along. Dev dependencies are not counted.

- **0 -- Primitives** (no internal dependencies): `postcss-value-parser`,
  `stylex-constants`, `stylex-regex`, `stylex-utils`
- **1 -- Macros and style merging**: `stylex-macros`, `stylex-styleq`
- **2 -- Domain leaves**: `stylex-ast`, `stylex-css-parser`, `stylex-enums`,
  `stylex-js`, `stylex-logs`, `stylex-path-resolver`
- **3 -- Core data structures, lookup and the stylesheet step**: `stylex-atoms`,
  `stylex-state-index`, `stylex-structures`, `stylex-stylesheet`
- **4 -- Types, diagnostics and nested config**: `stylex-diagnostics`,
  `stylex-nested-config`, `stylex-types`
- **5 -- CSS processing and compilation state**: `stylex-css`, `stylex-state`
- **6 -- Evaluation**: `stylex-evaluator`
- **7 -- StyleX transform**: `stylex-transform`
- **8 -- Compilers** (top-level consumers): `stylex-rs-compiler`

Two crates on one layer never depend on each other. A crate can depend on any
lower layer, not only the layer directly below. `stylex-css` sits _below_
`stylex-evaluator`, so CSS generation cannot call the evaluator.

`stylex-test-parser` sits outside the DAG: nothing depends on it, and it is a
developer binary rather than part of the compiler. The ladder check reads only
what the addon links, so this crate stays out without being named.

`postcss-value-parser` is third-party code rather than this project's own, and
that is why it is a crate rather than a module. It has no dependencies, not
even workspace ones, and the boundary is what keeps it that way -- a module
inside a crate can quietly reach for a sibling; a crate with an empty
`[dependencies]` cannot. The workspace `members` glob only matches
`crates/stylex-*`, so it is listed explicitly in the root `Cargo.toml`.
Third-party code _ported_ into this project belongs beside it on the same
terms.

An upstream tree carried **as upstream wrote it** would belong under `vendor/`
rather than in `crates/`, on the reasoning that a carried tree keeps its own
workspace and cannot be a member of this one. Nothing is carried that way today:
the JavaScript engine the evaluator folds method calls through was, for a
version-bound conflict its release has since resolved, and it is now an ordinary
registry dependency like every other.

Workspace dependencies are defined in the root `Cargo.toml`.

### Every crate is `rlib` only, and the addon is `cdylib` only

`crates/stylex-rs-compiler` declares `crate-type = ["cdylib"]`, because Node
loads its `cdylib` as the `.node` addon. Every other crate that builds a library
declares `crate-type = ["rlib"]`. `stylex-test-parser` builds only a binary, so
it declares no `crate-type`.

**Never give the addon an `rlib`.** LTO reaches only a final artifact. A crate
that also emits an `rlib` is not final, so it gets no LTO, and cargo prints no
warning: an unused `rlib` held the fat LTO of `profile.release` off the shipped
`.node`. Measured with `pnpm bench` in `crates/stylex-rs-compiler`, two runs per
configuration: without the `rlib`, every fixture is faster, by a median of
16% and up to 39%, with no overlap between runs. The release build then takes
about four times as long.

For every other crate the rule is build cost, not throughput. No target linked
the `cdylib` those crates used to emit. Dropping it from nineteen crates cut the
workspace-only rebuild by about a quarter, in the `dev` and `release` profiles,
and took the dynamic libraries the workspace emits from 20 to 1. Seven bench
builds found no throughput effect. Two of twelve groups read 1 to 2 points
_slower_ without it, but that sign changes from build to build. Do not add a
`cdylib` back.

## TS/JS Packages (`packages/`)

How they stack (each package's `dependencies` is the authority):

- `plugin-shared` -- the shared core, on `rs-compiler`
- `webpack-plugin`, `rspack-plugin` -- on `plugin-shared` alone; they reach
  `rs-compiler` through it
- `turbopack-plugin` -- on `rs-compiler`, plus single entry points of
  `plugin-shared`, such as `module-selection`, `compile` and `stylesheet`, not
  the loader core
- `nextjs-plugin` -- composes the webpack, rspack and turbopack plugins rather
  than the core directly. The webpack and rspack plugins are optional peers, and
  the entry of each bundler loads its own only when it compiles. It also uses
  the entry points of `plugin-shared` that a config file may read, which the
  Turbopack rules are built from
- `jest` -- on `rs-compiler` alone; its host has no loader chain to share
- `rollup-plugin`, `unplugin`, `postcss-plugin` -- on `rs-compiler`, plus these
  entry points of `plugin-shared`: `module-selection` for the files to compile,
  and `transformed-options` and `stylesheet` for the text of the sheet.
  `unplugin` and `postcss-plugin` also use `constants` for the transformable
  extension list. `rollup-plugin` and `unplugin` also use `source-map-options`.
  `unplugin` also uses `rules-json`, and `postcss-plugin` also uses
  `cjs-interop`

A config file may read these entry points of `plugin-shared`, because none of
them loads the compiler: `constants` (the extension list and the path matcher),
`cjs-interop` (publishes a plugin under CommonJS, which every plugin a host
loads with `require` needs), `memoized`, `module-selection`, `regexp`,
`rules-json` and `transformed-options`. Import the package root only from code
that already needs the loader core.

Shared configs: `typescript-config`, `playwright` (neither depends on the
compiler), `design-system` (does).

What each is responsible for is in [CONTEXT-MAP.md](../CONTEXT-MAP.md).

## Example Apps (`apps/`)

20+ apps covering Next.js, Vite, Webpack, Rollup, Rspack, Rsbuild, Farm,
esbuild, Vue, Solid, and Storybook integrations. Each has a
`playwright.config.ts` for visual testing.

## Testing & Coverage Infrastructure

### Test Runner: `cargo-nextest`

All Rust tests use [`cargo-nextest`](https://nexte.st/) as the primary test
runner. Configuration lives in `.config/nextest.toml`.

- **Workspace tests:** `cargo nextest run --workspace --all-features`
- **Doc tests:** `cargo test --doc --workspace --all-features` (nextest does not
  support doc tests; `cargo test --doc` is used separately)
- **Per-crate tests:** `cargo nextest run --all-features` (from crate directory)
- **CI profile:** `cargo nextest run --profile ci` (retries flaky tests)

### Coverage: `cargo-llvm-cov`

Code coverage uses [`cargo-llvm-cov`](https://github.com/taiki-e/cargo-llvm-cov)
with LLVM source-based instrumentation. All flags are passed via CLI (no config
file).

- **Workspace coverage:** `pnpm test:coverage:workspace`. It runs
  `cargo llvm-cov nextest --workspace --all-features` with
  `--fail-uncovered-lines 0`, `--fail-uncovered-regions 0`,
  `--fail-under-functions 0`, an `--ignore-filename-regex` for test, bench and
  example paths, and one `--exclude` for each crate below. Run the script, not
  a copy of the command.
- **100% line coverage is enforced** via `--fail-uncovered-lines 0`.
- **Coverage exclusion:** Use `#[cfg_attr(coverage_nightly, coverage(off))]` on
  functions/impls that cannot be meaningfully tested (e.g., panic branches,
  mutex poisoning). On stable Rust this is a no-op; file-level exclusions via
  `--ignore-filename-regex` handle the rest. Do NOT add new exclusions without
  justification.

### Excluded from Coverage

Five lists hold the crate names and must agree: `test:coverage:workspace` in the
root `package.json`, `EXCLUDED_CRATES` in `scripts/coverage-missing.sh`, the
`case` in `scripts/packages/test/coverage.sh`, `EXCLUDED` in
`scripts/git/crate-coverage-runner.test.mjs`, which asserts that `case` starts
no cargo for a name it holds, and the rows below. `case` and `EXCLUDED` spell a
crate by its directory name and the other three by its Cargo package name. The
two differ by the hyphens alone.

`scripts/git/coverage-exclusions.test.mjs` compares the five and names the list
that disagrees, so a row taken off four of them fails where it was edited. It
also refuses a row for a crate this workspace does not hold, which is what a
rename or a deletion leaves behind. Edit the five together.

A crate can also fall off the gate without a row anywhere:
`scripts/packages/test/coverage.sh` measures nothing for a crate that has no
tests and nothing for one with no `src/lib.rs`. The five lists are the
_declared_ exclusions, not the whole of what goes unmeasured.

This section says why a crate is off the gate. Each row is permanent, with the
reason stated, or temporary, with the ticket that removes it named. Do not add a
row without one of the two. A new crate joins the gate at full coverage when it
is created. A temporary row must say why the coverage is not there: either it
could not travel with the code, or the tests are not written yet.

Permanent:

- `stylex_logs` -- logging utilities
- `stylex_rs_compiler` -- NAPI-RS bindings
- `stylex_test_parser` -- test fixture parser

There is no temporary row. Every crate that is not named above is on the gate.

`stylex_rs_compiler` is permanent for a reason the gate cannot work around, and
the reason is worth stating because the row reads like a choice. The crate is
the NAPI boundary. Its entry point is `#[napi] pub fn transform(env: Env, ..)`,
and most of `src/utils/fn_parser.rs` takes the same `&napi::Env`. That type
comes from a running JavaScript machine, so no Rust test can make one and no
`cargo test` can reach the code behind it. Measured with the gate's own command
and this one exclusion taken off: 630 regions go unread, against a gate that
permits none.

The code is tested, only not where `llvm-cov` can see it. The Node suite drives
it through the built addon, which is a different process and a different
measurement. Taking the row off would therefore need the NAPI surface marked
with `coverage(off)`, which is an exclusion wearing a different hat, or a Rust
harness that starts Node, which nothing in this workspace does.

`stylex_transform` held the last one. It was off the gate because its tests were
not written, and tickets `63-cover-the-transform-shared-utils` through
`67-remove-the-transform-coverage-exclusion` wrote them: the crate is on the
gate at full coverage, and the figures each batch measured are in ticket
`62-record-the-transform-coverage-baseline`.

Write a temporary row as a `- ` bullet under a `Temporary:` heading, the way the
permanent rows are written. The reader of these lists is a regular expression
that matches a line starting with `` - ` `` and a crate name, so a paragraph
above the rows is prose and a bullet that starts with a crate name is a row.

## Key Config Files

- `Cargo.toml` -- Rust workspace definition and shared dependencies.
- `.config/nextest.toml` -- nextest test runner configuration.
- `pnpm-workspace.yaml` -- pnpm workspace globs.
- `turbo.json` -- task dependency graph and caching.
- `rust-toolchain.toml` -- Rust version and compilation targets.
- `rustfmt.toml` -- Rust formatting rules.
- `clippy.toml` -- Rust linting thresholds.
- `.oxfmtrc.json` -- formatting rules for all Node files (one root config).
- `NOTICE.md` -- third-party work that is _in_ the repository: StyleX, `styleq`
  and `postcss-value-parser`, each with its copyright holder and where its
  licence text lives. Registry dependencies are not listed there; the lockfiles
  are the record for those. Add a row when something else is carried, ported or
  reimplemented here.
- `.oxlintrc.jsonc` -- root Oxlint config (one root config, path overrides).
- `scripts/packages/` -- shared `scripty` build/check scripts used by most TS
  packages.
- `crates/*/scripts/` -- generators for checked-in fixtures a crate's tests read
  (e.g. `stylex-utils/scripts/generate-parse-float-cases.mjs`). A generator is
  exposed as a `generate:<name>` script on the crate's `package.json`, paired
  with a `generate:<name>:check` that diffs a fresh run against what is
  committed, so the fixture cannot drift unnoticed. Generated files carry an
  `@generated` header and are never edited by hand. Pipe the generator through
  `rustfmt --edition 2024` in both scripts when its rows are long enough for
  `cargo fmt` to rewrap them -- otherwise the next `pnpm format` reformats the
  committed fixture and the `:check` fails against a generator that changed
  nothing. The `:check` runs as its own package's `pretest`, ahead of that
  package's `test` script, so a stale fixture fails locally rather than only in
  review. `scripts/git/generated-fixtures.test.mjs` asserts that wiring: each
  generator has a `:check`, something runs it, and a generator that reads
  another package declares that package as a Turbo input. It finds a generator
  by what the script does: a `generate:*` name is one signal, and a `:check`
  twin that runs the same script file is the other.

  One chain crosses crates and is easy to trip over: `postcss-value-parser`'s
  `src/tests/cases.rs` is generated from the parity corpus in
  `stylex-rs-compiler`, which is itself harvested from every Rust source in the
  workspace. Adding a test that carries a CSS value therefore invalidates a
  fixture in a crate you did not touch:

  ```text
  Rust test sources
    -> rs-compiler: parity:harvest
         -> stylex-rs-compiler/parity/corpus/harvested.json
              -> postcss-value-parser: generate:value-parser-cases
                   -> postcss-value-parser/src/tests/cases.rs
  ```

  `cases.rs` row order is the corpus order, so anything reordering the corpus
  rewrites the whole file. The corpus is not one of `postcss-value-parser`'s own
  files, so the root `turbo.json` names it in the `inputs` of that package's
  `test` task. Without it Turbo replays a cached pass and the `pretest` never
  sees the drift. Keep the entry at the root: 23 of the 24 crates reach one
  `turbo.rs.json` through a symlink, so a per-crate edit would reach them all.

  `parity:harvest` is that harvester. `parity:harvest:check` is its `:check`,
  and the `pretest` of `stylex-rs-compiler` alone. It walks the Rust sources of
  the whole workspace, so putting it on each crate would rescan the same tree
  and fail in whichever package ran first. It reads the crate names off the
  tree, not from a list: a stale list dropped the crates a split had created,
  and nothing failed. Sources marked `@generated` in their header are skipped,
  which keeps `cases.rs` out of the corpus it is generated from. Run the
  harvester after adding tests that carry CSS values. The root `turbo.json`
  also gives the `stylex-rs-compiler` `test` task an input for the workspace
  Rust sources, so a test edited in another crate moves that task's hash.

- `docs/agents/` -- machine-read configuration for the agent skills (issue
  tracker, triage labels, domain docs).
