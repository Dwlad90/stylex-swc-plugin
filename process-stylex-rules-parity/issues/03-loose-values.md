# 03 — Values outside the published types are read as the reference reads them

**Status:** in-review

The port refused a class name that is not a string, a `constKey` that is not a
string, an object or array `constVal`, an array or object priority, a string
`before`/`after` or one with non-string entries, and a `prefix` that is not a
string. The reference coerces each.

- [x] `stylex_js::value::JsValue` with `to_js_string`, `to_js_number`,
      `to_js_boolean`, `to_js_join_element`, `same_value_zero_key`
- [x] `ClassName(JsValue)`: spelled for a constant name, a `Map` key in the
      dedupe, the receiver check under the legacy sort
- [x] `LayerOptions` read by spread and `join`; the prefix by truthiness, then
      spelled
- [x] Where the reference throws (a non-iterable rule or layer option, a
      nullish style, a legacy-sort receiver that is not a string), the port
      throws with its own message
