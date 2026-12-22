# 10 — The gate, the guards and the native fast path

**Status:** in-review

- `fast-path-gate.ts` reads through descriptors and packs the rules into one
  string, UTF-16 lengths, kinds and priorities. Narrower than the plan's
  shape list: string class names, number priorities, no holes, array layer
  names. Every other input goes to the reference.
- `built-ins.ts` compares every reachable built-in with a fresh `vm` realm on
  the first call (own keys, native source text, and the place of each native
  function in a walk of both realms), and by identity later.
- `collation.ts`: a root-collation language with default options, and the
  ICU major, Unicode and CLDR major of the addon's data for text beyond
  printable ASCII.
- `process_stylex_rules.rs` answers `null` for every
  `ProcessStylexRulesError`.
- The review found two holes, both fixed with tests: the gate read the
  program's `Symbol` global, and a native function moved to another key
  passed the source-text test.

Commits: `2e183ba5f`, `5b43aba93`, `4171a72d0`, `a9c18dac2`.
