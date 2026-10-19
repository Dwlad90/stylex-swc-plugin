# 04 — The bridge reads undefined, null and numbers as JavaScript holds them

**Status:** in-review

napi's serde bridge reads `undefined` and `null` as one unit and a whole number
as `i64`. So an `undefined` priority read as 0 (the reference: `NaN`), and
`1e21` read as `9223372036854775807`.

- [x] `js_value_reader.rs` walks `Unknown` into `JsValue`, keeps holes, refuses
      a function, symbol, big integer, cycle or nesting past 64 levels
- [x] Spec rows for `undefined`/`null` priorities and class names, `1e21`, `-0`,
      a key with a NUL character, a shared object, and each refusal
