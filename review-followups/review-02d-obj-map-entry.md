# Review: one declaration map per rule (item 2d)

Change: `obj_map_entry` fills a caller-owned `MappedEntries` after `clear()`.
Keyframes reuses one map for all steps of a rule; positionTry sorts the map in
place (no Vec).

- First round (iterator version): no defects; reviewer pointed to the bigger
  win (one map per rule, sort in place) → adopted.
- Second round: output identical (dedupe slot, UTF-16 sort, RTL starts from a
  cleared map, no leak between steps). Nit: doc says the map is sorted in place
  → added. Performance: one map per rule instead of a map and a Vec per step.
  Security: none.
