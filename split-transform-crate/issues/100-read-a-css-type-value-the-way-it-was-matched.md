# 100 — Read a CSS type value the way it was matched

**What to fix:** `get_css_value` in `crates/stylex-structures/src/base_css_type.rs`
matches a property on the pair a shorthand name stands for, and then takes the
value from the property as the object holds it. The two readings disagree for
one spelling.

`{ syntax: '<color>', value }` matches, because `prop_named` reads the shorthand
`value` as the pair `value: value`. The caller then asks the raw property for
its pair, a shorthand holds none, and the build stops with "Expected key-value
property" rather than reading the value the author gave.

**How old it is.** Pre-existing. The reader spelled the walk out twice before
[90](./90-stop-the-copies-that-go-straight-to-waste.md) made it one function,
and both spellings had this shape.

**Why it was first left.** No source reaches it. Both callers --
`stylex_define_vars.rs:70` and `stylex_create_theme.rs:105` -- are given a
declaration the evaluator rebuilt, and a rebuilt object holds no shorthand. The
fix was read as needing a `Cow` answered to the caller and read back through an
arm no source takes, which is an uncovered region on a crate the workspace gate
measures.

**Blocked by:** None.

**Status:** resolved

- [x] A shorthand `value` beside a `syntax` reads the value the author gave
- [x] The case is covered, by a unit test that builds the shape directly

## Answer

The second criterion was the wrong one to wait for. It asked for a **source**
that reaches the shape, and a source cannot: the evaluator rebuilds every
object that reaches these two callers. But the file already covers three arms
no source reaches -- a spread, a getter, and a numeric key -- each with a unit
test that builds the object by hand. The arm a shorthand takes is coverable the
same way, so the trade the ticket refused was never the trade on offer.

**The fix removes a reading rather than adding an arm.** The disagreement was
that `prop_named` matched a property through the pair a shorthand stands for
and then answered the property *as the object holds it*, leaving the caller to
take the pair a second time. Two readings of one property, and they disagreed
for the one spelling that has no pair to take.

`prop_named` is now `value_named`, and it answers the **value** it matched. The
match and the answer are one step, so they cannot disagree. A shorthand answers
`Cow::Owned(Expr::Ident(..))`, which is the identifier the name stands for;
every other property answers `Cow::Borrowed` and copies nothing, as before.
`stylex_panic!("Expected key-value property")` is deleted, because the caller no
longer has a second reading to fail.

`BaseCSSType::from(ObjectLit)` already read a shorthand correctly -- it goes
through `get_key_values_from_object`, which expands one. So `get_css_value` was
the only reader of this object that did not.

### The cases

Eight, and five of them compare **two spellings** rather than pinning one
answer, because the defect was that the two disagreed and a pinned answer would
record whichever one was written down. `{ x }` and `{ x: x }` now answer the
same, whether that answer is a value or a refusal:

| Shape | `{ short }` and `{ short: short }` |
| --- | --- |
| `{ syntax: '<color>', value }` | agree, and no longer "Expected key-value property" |
| `{ syntax, value: 10 }` | agree, both refused for a syntax that is not a string |
| `{ syntax, value }` | agree |
| `{ syntax: '<color>', value, value: 10 }` | agree |
| `{ colour }` | object handed back whole |
| `{ syntax }` | object handed back whole |
| `{ syntax: '<color>', valueOf }` | not read as `value`, so the object is whole |

### Measured against upstream

`parity:probe` over `vars.stylex.js`, both spellings of the source shape:

```
stylex.defineVars({ brand: { syntax, value } })
stylex.defineVars({ brand: { syntax: syntax, value: value } })
```

Both compile here to the same CSS and the same module, byte for byte, before
and after this change -- which is the ticket's premise confirmed from the
outside: the evaluator rebuilds the object, so a source never reaches the arm.

### The other two spellings, measured the same way

A review of the follow-up asked whether the same claim had been measured for a
quoted and a computed key, or only argued. It had been measured, and the record
is here so the next reader does not have to take it on trust.

`parity:probe` over `vars.stylex.js`, three spellings of one declaration:

```
stylex.defineVars({ brand: { syntax: '<color>', value: 'red' } })
stylex.defineVars({ brand: { "syntax": '<color>', "value": 'red' } })
stylex.defineVars({ brand: { ["syntax"]: '<color>', ["value"]: 'red' } })
```

All three give the same CSS and the same module, `@property --x1k4blp8` and the
class `xop34xu` in each. The compiler answered them alike **before** the reader
was taught to read a quoted or a computed key, which is what shows the evaluator
rebuilds every key as a bare name before either reader sees it. Had a source
reached the reader with one of those spellings, the untaught reader would have
handed the object back untyped and the CSS would have differed.

**One thing the probe showed that is not this ticket.** Upstream refuses every
`{ syntax, value }` shape with "Default value is not defined for brand
variable" -- the shorthand, the written-out pair, an inline string value, and
`value: { default: 'red' }` alike. So the whole CSS-type form diverges, not the
spelling of it, and this change moves that divergence neither way. Written down
here because the probe is what measured it and the next reader of this file is
who needs it.
