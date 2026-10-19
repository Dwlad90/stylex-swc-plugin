# 01 — A NaN priority comparison is a tie, sorted as V8 sorts

**Status:** in-review

`firstPriority - secondPriority` is `NaN` for a missing priority and for two
equal infinities; the reference returns it (`NaN !== 0`), and V8's
`SortCompareUserFn` reads it as 0. The port mapped it to `Equal` and went on to
the property-name comparison, and sorted with Rust's `sort_by`, which visits
other pairs for a comparator that is not a consistent order.

- [x] `compare_rules` answers the reference's number and returns a `NaN`
      priority difference as it is
- [x] `stylex_js::array_sort::array_tim_sort` ports V8's TimSort function by
      function; V8's comparison sequence is pinned by checksum on 8 scenarios
- [x] `compare_width_sort_keys` answers a number (two infinite bounds are `NaN`)
- [x] The 80-rule `NaN` case agrees with the plugin under three configs
