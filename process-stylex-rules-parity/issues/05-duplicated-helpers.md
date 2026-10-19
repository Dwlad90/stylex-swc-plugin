# 05 — process.rs reuses the language helpers

**Status:** in-review

`process.rs` carried its own `is_js_whitespace`, `js_trim` and
`js_string_to_number` (which rounded a radix literal per digit).

- [x] Deleted; `stylex_utils::number::is_js_whitespace` and
      `stylex_js::coercions::string_to_js_number` (through `JsValue`) are used
