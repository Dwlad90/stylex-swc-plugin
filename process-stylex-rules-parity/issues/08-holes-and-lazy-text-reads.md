# 08 — Holes, the length check, and text reads where they are used

**Status:** in-review

- `rules.length === 0` is the one early return: `''` and `{ length: 0 }` give
  `''`; any other value that is not an array has no `filter` and throws.
- `filter` skips a hole, so `[, ,]` has a length and writes `\n@layer ;\n`
  under `useLayers`.
- The reference reads `ltr` only in the comparator (within one priority) and
  where the rule is written; a rule that a later rule of its class replaces in
  its group is never read. The port refused every non-string `ltr` up front.

- [x] `process_stylex_rule_values` keeps the reference's order: length check,
      config, rules
- [x] `JsValue::Hole`, skipped by `read_rules`
- [x] `Rule::ltr`/`Rule::rtl` refuse at the read
