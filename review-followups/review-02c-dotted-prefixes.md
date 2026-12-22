# Review: undo log for dotted theme prefixes (item 2c)

Change: `DottedPrefixes` (theme.rs) replaces the reader's map; a rollback
removes only the prefixes logged since its mark instead of restoring a clone.

- Standards: no issues; nit `mark()` had no doc → added.
- Spec: identical behaviour; marks nest LIFO (one mark site, recursive);
  empty set ≡ absent for `var_group`; prefix order cannot change output.
- Performance: the full map clone per mark is gone; the log is bounded by the
  map size. Optional `get_mut` tweaks skipped: they add coverage-gate branches
  to save a refcount increment.
- Security: none.
