# Review: a blank property name in a pair (item 1)

Change: `Pair::as_css_text` (dropped a pair with a blank half) → `push_css_text`
(writes `key:value;` as it is, into the caller's buffer). `is_blank_css_text`
removed (no users). Babel: `{'': 'red'}` → `:red;` (`x16ltt27-B`, `xhy0nj0-B`,
`x1654acv`); ours matched after the change.

- Standards: line 98 over 100 chars → reflowed. Stale "blank CSS text" in a test
  comment → rephrased. `+2` sizing in two crates → `Pair::css_text_len`.
  positionTry blank-key test → not added: property validation refuses `''`
  first (both compilers), as the spec review confirmed.
- Spec: matches the reference; no scope creep; both new tests red on old code.
- Performance: nothing slower; per-pair `reserve` is amortised. Missed win:
  `obj_map_entry` builds a map and a Vec per keyframe step and clones keys →
  item 2.
- Security: none; the blank check never filtered `;`, `}` or `{`.

Gate after fixes: nextest 10560, clippy, fmt, doc, harvest, coverage 0.
