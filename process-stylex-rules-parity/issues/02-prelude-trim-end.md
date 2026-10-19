# 02 — A prelude is trimmed as trimEnd trims

**Status:** in-review

`at_rule_preludes` used `str::trim_end` (Unicode `White_Space`); the reference
uses `trimEnd` (ECMAScript white space). They differ at U+0085 and U+FEFF.

- [x] `trim_end_matches(stylex_utils::number::is_js_whitespace)`
- [x] Unit tests for both characters, and spec rows against the plugin
