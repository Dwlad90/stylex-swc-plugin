# Rust / SWC Guidelines

## Toolchain

- Edition 2024 or later, toolchain 1.90.0 or later, SWC core v56 or later.
- WASM target `wasm32-wasip1` is supported (see `rust-toolchain.toml` for all
  targets).
- Release profile: `opt-level = 3`, fat LTO, symbol stripping. Never `"z"` or
  `"s"` -- they cut the inliner budget, and the hot path is SWC's visitor
  traversal.
- `lto = true` applies only to a final artifact, so the addon is `cdylib`
  only: a crate that also emits an `rlib` gets no LTO, and cargo gives no
  warning. The measurements are in [Project Structure](../STRUCTURE.md), and
  the reasoning in the `[profile.release]` comments of `Cargo.toml`.

## Key Modules

- `StyleXTransform<C: Comments>` in
  `crates/stylex-transform/src/transform/mod.rs` -- main SWC visitor. All
  transform logic lives under `crates/stylex-transform/src/transform/`.
- `crates/stylex-state/` -- per-file compilation state (`StateManager`) and its
  value types.
- `crates/stylex-structures/` -- core data models (`PluginPass`,
  `StyleXOptions`, etc.).
- `crates/stylex-rs-compiler/` -- the NAPI entry point: parses, drives the
  transform, prints, and owns source-map and comment plumbing.
- `crates/stylex-path-resolver/` -- path resolution and package.json parsing.
- `crates/stylex-css-parser/` -- CSS value parsing using `cssparser` crate.

## Coding Standards

- Use workspace dependencies defined in root `Cargo.toml`. Do not add duplicate
  version specs in crate-level `Cargo.toml`.
- Use `FxHashMap`/`FxHashSet` (from `rustc-hash`), not std `HashMap`/`HashSet`.
- Prefer `anyhow` for error propagation. Do not use `.expect()` or `.unwrap()`
  -- handle all cases with `match` statements.
- Use `serde` / `serde_json` for serialization. The compiler crate also uses
  `serde_plain` for simple string conversions.
- Avoid using `unsafe` blocks unless absolutely necessary.
- `Err` means that something failed. Do not use it to return a good answer early.
- Do not use `cfg(test)` in a function that ships. The test then checks code
  that no user runs.

## Items Kept But Not Called

Mark an item that is kept on purpose and has no caller with
`#[allow(dead_code)]`. Do not mark it with a leading underscore in the name.

The dead-code lint skips any name that starts with `_`. The underscore therefore
hides the item from the lint. An item that loses its last caller then stays
silent. The attribute lets the lint fire.

Write next to the attribute why the item is kept. On a public item of a library
crate the lint cannot fire, so the attribute is only a note.

Rename underscore-named items from before this rule when you touch them. To find
them:

```bash
grep -rn --include='*.rs' -E '\bfn _[a-z]' crates/
```

## Re-exports

A `pub use` must make a boundary. It must not copy a path that exists.

Permitted:

- `lib.rs` publishes what the crate defines. The module tree stays free to
  change.
- A parent publishes an item from a private `mod`. That module has no path of
  its own, so this is the only route to the item.
- A crate publishes a dependency type that its own API shows. Callers then do
  not add that dependency again and get a second version of it.
- A test prelude. Test code is not part of the crate graph.

Not permitted:

- A shim that keeps an old path alive after a move. Update the callers.
- A shorter path to a module that is already public.
- A glob, such as `pub use foo::*`. A new item upstream then changes this API.

Import from the crate that defines the item. A republished item hides the true
crate graph.

## SWC Pitfalls

These fail silently rather than at compile time, so they are worth knowing
before touching the parse/print path in `crates/stylex-rs-compiler/src/lib.rs`.

- Comments are not carried by the AST. The lexer, the transform and the printer
  each need the _same_ `Comments` store, or comments are dropped -- taking
  `/* webpackChunkName */` chunk names and `/* #__PURE__ */` annotations with
  them. Pass one `SingleThreadedComments` to all three.
- Do not hand a transform `PluginCommentsProxy` in this codebase. It only
  forwards to a wasm plugin host; outside `wasm32` every method is a no-op, and
  there is no wasm plugin build here. Prefer a real store, and keep helpers
  generic over `C: Comments` rather than naming a concrete one.
- `SourceMap::build_source_map_with_config` returns `orig` verbatim once its
  mappings are adjusted whenever an input map is chained. Anything the printer
  would have inlined -- `sourcesContent` above all -- is discarded, so options
  of that kind must be applied to the input map before printing, not passed to
  the printer and assumed to take effect.
- `adjust_mappings` keeps the input map's own tokens and shifts each by one
  delta per covering range, so the emitted column granularity of a chained map
  is the upstream map's, not this compiler's.

## Commands

Run from within a crate directory:

- `cargo nextest run --all-features -p <package-name>` -- unit/integration tests
- `cargo test --doc --all-features -p <package-name>` -- doc tests only
- `cargo fmt --all -p <package-name>` / `cargo fmt -- --check -p <package-name>`
- `cargo clippy --all-targets --all-features -- -D warnings -p <package-name>`
- `cargo build --release -p <package-name>` -- release build

## Coverage

- Use `#[cfg_attr(coverage_nightly, coverage(off))]` to exclude functions from
  coverage (replaces the old `#[cfg(not(tarpaulin_include))]` pattern). On
  stable Rust, this is a no-op; on nightly with `--cfg coverage_nightly`, it
  activates `#[coverage(off)]`.
- Do NOT add new coverage exclusions without justification.
- 100% line coverage is enforced via
  `--fail-uncovered-lines 0 --fail-uncovered-regions 0 --fail-under-functions 0`.

### A step the gate cannot cover

A guard no input can enter has no test, and the gate reads it as an uncovered
region. Four answers exist, and they are ranked. Take the first that fits.

1. **Prove the claim against a source, and keep the guard.** "No case can enter
   this" has to be measured, not argued from the call site. Write the source
   that reaches it; where one exists, the region is coverable and the question
   is closed.
2. **Make the shape unrepresentable.** Give the step a type with exactly the
   states its caller can build, so the refusal has nowhere to live. This is the
   only answer that removes the region without hiding anything.
3. **Mark the step with `#[cfg_attr(coverage_nightly, coverage(off))]`**, and
   say in the same place why the step is total.
4. **Delete the guard**, and record what now goes unchecked and which producer
   holds the invariant instead. Assert the invariant where it is created --
   a producer test costs no region.

Never reshape a signature to move a region. Two shapes do this. The first is a
parameter that every shipped caller fills with the same constant. The second is
a substitution such as `unwrap_or`, which charges the region to `library/core`.
Each one gives the reader production code whose shape serves the coverage tool
and not the caller.

A substitution is safe only if the value it puts in cannot become part of a
folded answer. If it can, the refusal is hidden and the compiler emits a value
that the source does not state.
