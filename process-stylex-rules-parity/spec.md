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
- Read both arguments as a data-level JavaScript value
  (`stylex_js::value::JsValue`) with `ToString`, `ToNumber`, `ToBoolean` and a
  `SameValueZero` key, and read the rules and the config off it as the
  reference's JavaScript does. Where the reference throws, throw with the
  repo's own wording under `processStylexRules:`; the circular-constant message
  keeps the reference's text.
- The addon walks `Unknown` into `JsValue` itself
  (`crates/stylex-rs-compiler/src/utils/js_value_reader.rs`): `undefined` and
  `null` apart, a hole kept, numbers as `f64`. A function, symbol, big integer
  or external value is refused, and so is a cycle and a nesting past 64 levels
  (the same limit as `MAX_ENV_NESTING_DEPTH`).
- A rule's `ltr`/`rtl` stay as values and are refused where they are read (the
  comparator, the output), so a rule that is never read is never refused.
- `LayerOptions` holds the spelled names (`Vec<String>`) and the prefix as
  `Option<String>`, read once.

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

## Stays different (documented in the rs-compiler README)

- A function, symbol, `BigInt`, cycle or 64-level nesting anywhere in the
  arguments is refused; the reference reads it only where it is used.
- An object with an own `toString`/`valueOf` spells `[object Object]`, and an
  object that is not plain reads as its enumerable properties.
- One object used twice as a class name is two `Map` keys (no identity).
- An array `ltr` that is the second operand of a comparison is refused there;
  the reference reads it through the array methods.
- Collation at the root locale, not the build host's; `slice(-1)` on an astral
  character takes the whole character.
- A shared-reference graph that grows exponentially when walked (`a = [b, b]`,
  `b = [c, c]`, ...) is walked in full; the reference reads it only where used.

## Verification

- `stylex-js`: the TimSort port makes V8's comparisons: call counts and FNV
  checksums of every `(a, b)` operand pair match V8 on 8 scenarios (consistent
  orders with runs and galloping, `NaN` and infinite priorities, 37 to 3000
  items), plus stability against `sort_by` up to 10 000 items and random
  comparators.
- `processStylexRules.spec.ts`: every row compares the addon with the npm
  plugin (sheet or refusal), including an 80-rule `NaN` case under three
  configs.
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
