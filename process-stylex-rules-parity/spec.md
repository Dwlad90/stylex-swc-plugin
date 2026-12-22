# processStylexRules parity audit

**Status:** in-review

## Reference

`crates/stylex-stylesheet` ports `processStylexRules` from
`@stylexjs/babel-plugin` 0.19.1, facebook/stylex `1fcb9a51` (the HEAD of
upstream at the audit; nothing moved). The audit read
`packages/@stylexjs/babel-plugin/src/index.js` lines 483-971 against
`crates/stylex-stylesheet/src/{process,width_sort_key,collation}.rs`, the
addon export in `crates/stylex-rs-compiler/src/lib.rs`, V8's
`third_party/v8/builtins/array-sort.tq` at 13.6.233.17 (Node 24.16), and the
serde bridge of napi 3.13 (`src/js_values/de.rs`).

## Findings

Each finding was measured on the npm plugin before its fix
(`/private/tmp/.../scratchpad/probe.cjs`, which loads `@stylexjs/babel-plugin`
from `crates/stylex-rs-compiler` and the built `dist/`). "Before" is the addon
at `1f9e8e9ad`.

| #   | Finding                                                   | Counterexample                                   | Plugin                       | Before                     |
| --- | --------------------------------------------------------- | ------------------------------------------------ | ---------------------------- | -------------------------- |
| 1   | A `NaN` priority comparison went on to the next key        | `[['x1',{ltr:'.x1{b:0}'}],['x2',{ltr:'.x2{a:0}'}]]` | keeps the order              | swaps the two              |
| 1   | Two equal infinities are `NaN` too                         | the same with `Infinity` priorities              | keeps the order              | swaps the two              |
| 2   | `trimEnd` is ECMAScript white space, not Unicode's        | two `@media (min-width: Npx)\u0085{...}` rules   | no bound, text order         | sorted by bound            |
| 2   |                                                           | the same with `﻿`                           | sorted by bound              | no bound                   |
| 3   | Values outside the published types were refused           | `[12, style, 3000]`, `constVal: {}`, `before: 'ab'`, `prefix: 5`, priority `[1000]` | writes a sheet | refused |
| 4   | The serde bridge read `undefined` as `null`, and clamped a whole number to `i64` | `undefined` priority; `1e21` class name | `NaN`; `var(--1e+21)` | 0; `9223372036854776000` |
| 5   | `process.rs` copied `is_js_whitespace` and `StringToNumber` | (no output change)                             |                              |                            |
| 6   | A first rule at priority level -1 has no group upstream    | `[['x1', style, -1]]`                            | throws (`acc[-1].push`)      | `.x1{a:0}`                 |
| 7   | `filter` skips a hole; a list of holes has a length        | `[, ,]` with `useLayers: true`                   | `\n@layer ;\n`               | `""`                       |
| 8   | An `ltr` is read only where it is used                     | `[['x1',{ltr:5},1000],['x1',{ltr:'.x1{a:0}'},1500]]` | `.x1{a:0}`                | refused                    |

Findings 6, 7 and 8 were not in the first audit; they came from reading the
reference again while writing the reader.

## Decisions

- Port V8's TimSort (`stylex_js::array_sort::array_tim_sort`), so each
  comparison is the one V8 makes. The comparator answers a JavaScript number;
  the sort reads `NaN` as 0.
- (2026-10-20, replaces "refuse with repo wording" and "walk Unknown
  eagerly".) The export mirrors upstream for every input, errors included.
  `src/process-stylex-rules/index.ts` runs a gate, a native fast path, and a
  fallback:
  - the gate (`fast-path-gate.ts`) reads the arguments through property
    descriptors, accepts only plain values in the shapes a build emits, and
    packs what the reference reads into one string and three typed arrays;
  - the built-ins guard (`built-ins.ts`) compares every built-in the
    reference can reach with a fresh `vm` realm on the first call, and by
    identity after that;
  - the collation guard (`collation.ts`) allows the native sort only under a
    root-collation locale, and beyond printable ASCII only on the ICU data the
    addon was built with;
  - the native entry (`process_stylex_rules.rs`) answers `null` for every
    `ProcessStylexRulesError`, and the vendored reference (`reference.ts`,
    generated from the installed plugin) then runs.
- The napi value reader (`js_value_reader.rs`) is gone, and with it the
  refusals of functions, symbols, big integers, cycles and deep nesting. No
  value the reference does not read crosses the boundary.
- The Rust API (`process_stylex_rules`, `process_stylex_rule_values`) keeps
  its typed errors. A text with no `{` that ends in an astral character is
  now refused there (`CharacterCutInTwo`): JavaScript cuts it in two.
- `stylex-js` has a `serde` feature for `JsValue` deserialization. Only tests
  turn it on.
- `LayerOptions` holds the spelled names (`Vec<String>`) and the prefix as
  `Option<String>`, read once.

## Review of 2026-10-20 (folded in from review-plan.md)

Nine reviews of `f9478e48d..a7541770d` found the lockfile gap, the reader's
exponential walk and sparse-array cost, lone surrogates, Proxies, eager
refusals, the error order, and a list of standards and performance items.
The plan `~/.claude/plans/create-detailed-plan-with-snoopy-dusk.md` took each
finding to a workstream; issues 09 to 14 record what landed. A second review
of the gate found two soundness holes, both fixed (issue 10).

## Review (standards, spec, performance)

- `JsValue::Object` is a boxed `IndexMap` with the Fx hasher, so a value is
  32 bytes, not 80; `read_rule` keeps the tuple's vector.
- The reader compares ancestors only when the depth limit trips, to name a
  cycle; no call to JavaScript per object on the normal path.
- Two V8 branches that cannot run here were removed with a note
  (`merge_force_collapse`'s lower merge, `merge_high`'s empty-A check), and
  the sort is compiled once per item type (the comparator is a `dyn`).
- The spec review found that an object that is not plain (a class instance, a
  boxed primitive, a getter, an inherited or hidden property) reads as its
  enumerable properties. That is now a row of the README table.

## Stays different

Nothing. Two limits are in the rs-compiler README: a program that replaces a
`vm` or `util` function before the addon loads can hide a changed built-in,
and with a changed built-in the fallback parses media queries with the addon's
parser.

## Verification

- `stylex-js`: the TimSort port makes V8's comparisons: call counts and FNV
  checksums of every `(a, b)` operand pair match V8 on 8 scenarios (consistent
  orders with runs and galloping, `NaN` and infinite priorities, 37 to 3000
  items), plus stability against `sort_by` up to 10 000 items and random
  comparators.
- `processStylexRules.spec.ts`: every row compares the addon with the npm
  plugin, the sheet or the error class and message, including an 80-rule
  `NaN` case under three configs, getters, Proxies, lone surrogates, changed
  built-ins and a Swedish locale.
- Gates, all green on 2026-10-20: `pnpm test:crates:workspace`, `pnpm test`,
  `pnpm typecheck`, `pnpm format:check`, `pnpm lint:all`,
  `pnpm test:coverage:workspace` (0 uncovered regions), `parity:harvest:check`,
  `parity:sheets` (8 configs identical).

## Issues

- [01 NaN priority and V8's sort](issues/01-nan-priority-timsort.md)
- [02 trimEnd of a prelude](issues/02-prelude-trim-end.md)
- [03 loose values](issues/03-loose-values.md)
- [04 undefined and large numbers at the bridge](issues/04-undefined-at-the-bridge.md)
- [05 duplicated helpers](issues/05-duplicated-helpers.md)
- [06 the plugins use the native export](issues/06-plugins-native-export.md)
- [07 first rule at priority level -1](issues/07-negative-first-priority-level.md)
- [08 holes and lazy text reads](issues/08-holes-and-lazy-text-reads.md)
- [09 the vendored reference](issues/09-vendored-reference.md)
- [10 the gate and the guards](issues/10-gate-and-guards.md)
- [11 the README, spec and CONTEXT](issues/11-docs.md)
- [12 standards and structure](issues/12-standards-and-structure.md)
- [13 performance](issues/13-performance.md)
- [14 release notes](issues/14-release-notes.md)
