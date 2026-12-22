# 12 — Standards and structure

**Status:** in-review

- `process.rs` is split: the reading is in `process/read.rs`, and the replace
  helpers are in `stylex_js::string`.
- `Rule` and `ClassName` keep private fields; `read_rules` and
  `ProcessStylexRulesConfig::read` are crate-private; `RuleStyle::read`
  returns the error type; `OrderedConstants` uses the Fx hasher.
- `js_join` is gone; arrays join through `write_js_join`. The `serde`
  self-dependency is a dev-dependency.
- `stylex-css` `js_trim` uses `is_js_whitespace`.
- No action, as reasoned in the plan: the `class_name, kind` clump, the
  `gallop_*`/`merge_*` pairs, the Smi guard, the `dyn` comparator.

Commits: `f99b2d42d`, `6650b6532`, `044f57a5a`, `141714eb7`.

Follow-up after the second review (2026-10-20):

- The value entry refuses in the reference's order: a style that cannot be
  spread after the constants, a bad layer list after the grouping, and a
  character cut in the output after the whole output (`c48d6f1fd`,
  `9bcc079e3`).
- A priority group keeps its priority (`ca679610e`); the packed rule kinds
  have one definition, exported by the addon (`350710814`).
