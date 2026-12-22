# Research 08: can StyleX rules keep their order without one sheet

Ticket: `../issues/08-position-independent-rule-order.md`
Date of the reading: 2026-12-22

This file gives facts and sketches. It does not select a mechanism.

## Sources

- Upstream `meta/stylex` (formerly `facebook/stylex`), `main` at
  `8aad6b615170471684021562e3898a2e0df594c9` (2026-12-15), a shallow clone.
  Short names: `BP` = `packages/@stylexjs/babel-plugin/src`,
  `RT` = `packages/@stylexjs/stylex/src`,
  `PP` = `packages/@stylexjs/shared/src/utils/property-priorities.js`,
  `SVP` = `packages/style-value-parser/src`.
- The published 0.19.2 build, read in this repository's `node_modules`:
  `@stylexjs/babel-plugin/lib/index.js` and
  `@stylexjs/stylex/lib/cjs/inject.js`.
  The clone has no history, so 0.19.2 was compared through these files.
- Local: this repository at `c9f13e211`.
- Next.js `v16.5.3` source. `TP` = `turbopack/crates`. For `v16.4.6` only
  `style_production.rs` was found; the loose algorithm file was not located
  in that checkout.
- CSS Cascading and Inheritance 5, https://www.w3.org/TR/css-cascade-5/
- Selectors 4, https://www.w3.org/TR/selectors-4/ (section 15, specificity).

Marks. VERIFIED: I read the source that owns the behaviour. UNVERIFIED: my
reasoning from verified parts, or a thing that needs a browser or a build.
Nothing in this file was run in a browser or in Turbopack.

## 0. Short answer

- The cascade of one StyleX sheet is decided by four things in this order:
  the level, the specificity that the selector already has, the exact
  priority (with the width order), and last a text comparison. Section 3.
- The level and the specificity do not depend on file order. The priority
  and the text comparison do. Research 03 said that at-rules add no
  specificity. That is not correct: the compiler repeats the class one time
  for each at-rule. Section 1.
- With `@layer`, an encoding exists that makes the level, the specificity,
  the exact priority and the pixel width order independent of file order and
  of repeated rules. It needs no header file. Section 6.1. UNVERIFIED.
- Without `@layer`, an encoding exists only for a closed table of priority
  values, and not for the width order unless the breakpoints are given as a
  table. It costs about 100 to 400 bytes for each conditional rule.
  Section 6.2. UNVERIFIED.
- Three things stay impossible for one module alone, in both modes: a rule
  whose at-rule is a `defineConsts` value, exact parity for two rules that
  tie on priority, and exact parity with the dense level index of the
  webpack output. Section 8.
- Turbopack does not guarantee that one header module loads first. Section 9.

## 1. Corrections to research 03

1.1 VERIFIED. An at-rule adds specificity through the compiler. The selector
is the class, plus one more copy of the class for a `:where(` pseudo, plus
one more copy for each at-rule and each `defineConsts` at-rule
(`BP/shared/utils/generate-css-rule.js:51-59`; 0.19.2 `lib/index.js:5007-5008`;
local `crates/stylex-css/src/css/common.rs:117-135`). So
`@media (min-width: 600px){.xb.xb{color:blue}}` has specificity (0,2,0) and
`.xa{color:red}` has (0,1,0). The media rule wins in any file order.
Research 03 section 4.2, first item, and the example in 5(a) are wrong: a
late copy of `color:red` does not hide the media rule.

1.2 VERIFIED. What research 03 said about the order inside a level is still
true for pairs with equal specificity. Example that does fail across files:
module A has `color: {default: 'red', ':hover': 'blue', ':active': 'green'}`
and module B has `color: {':hover': 'blue'}`. Both emit `.x:hover{color:blue}`
(3130). A also emits `.y:active{color:green}` (3170). Both selectors are
(0,2,0). If B's CSS loads after A's, an element of A that is hovered and
active is blue, not green.

1.3 VERIFIED. The runtime does not rewrite a user when a constant arrives
after it. `trackDependencies` records a rule only if the constant is already
known (`RT/inject.js:76`), and `inject` updates dependents only when a known
constant changes value (`RT/inject.js:126-133`). Research 03 section 2.3,
last item, is wrong on this point. See 5.3.

1.4 VERIFIED. Literal `@media` conditions of one object are made exclusive
by the compiler, per module, before any sheet exists (section 4.1). The
width sort of `processStylexRules` is a second mechanism and it is the only
one for `defineConsts` media queries. Research 03 named only the second.

## 2. The value space of a priority

2.1 VERIFIED. A `stylex.create` rule has
`priority = share(property) + sum of share(key)` over every pseudo key,
at-rule key and constant key on its path
(`BP/shared/utils/generate-css-rule.js:106-110`; local `common.rs:206-209`).
The keys come from the nesting path (`BP/shared/preprocess-rules/PreRule.js:
61-76`). `share` is `getPriority` (`PP:832-849`). It tests in this order:

| Key                                                                                     | Share                                                   | Source       |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------ |
| starts with `--` (custom property)                                                      | 1                                                       | `PP:756-758` |
| starts with `@supports`                                                                 | 30                                                      | `PP:760-762` |
| starts with `@media`                                                                    | 200                                                     | `PP:764-766` |
| starts with `@container`                                                                | 300                                                     | `PP:768-770` |
| chain of 2 or more pseudo parts, none with `(`                                          | sum of the parts: 5000 for `::x`, table or 40 for `:x`  | `PP:737-753` |
| starts with `::`                                                                        | 5000                                                    | `PP:773-777` |
| `stylex.when` ancestor / descendant / any sibling / sibling before / sibling after      | 10 / 15 / 20 / 30 / 40, plus table value divided by 100 | `PP:728-808` |
| starts with `:`                                                                         | table value of the name before `(`, else 40             | `PP:810-814` |
| property: shorthand of shorthands / of longhands / logical longhand / physical longhand | 1000 / 2000 / 3000 / 4000                               | `PP:817-830` |
| any other key                                                                           | 3000                                                    | `PP:848`     |

"Any other key" includes an unknown property, an attribute selector key
(`[data-x]`, accepted as a condition by
`BP/shared/preprocess-rules/basic-validation.js:36, 65`), an at-rule that is
not one of the three (`@starting-style`, `@scope`), and a `defineConsts`
placeholder `var(--hash)` (`BP/index.js:771-778, 791`).

2.2 VERIFIED. The pseudo-class table has 53 names and 50 different values,
from 40 to 170 (`PP:658-712`; local
`crates/stylex-constants/src/constants/priorities.rs:3-64`). Two facts:

- `:checked` and `:indeterminate` are both 101. `:is`, `:where`, `:not` and
  every name that is not in the table are 40.
- The table spells `:focusWithin` (140) and `:focusVisible` (160) in camel
  case (`PP:708, 710`; 0.19.2 `lib/index.js:547, 549`; local lines 60, 62).
  The CSS spellings `:focus-within` and `:focus-visible` are not in the
  table, so they get 40. Local and upstream agree.

2.3 VERIFIED. Rules that do not come from `stylex.create`:

| Rule                                                        | Priority            | Source                                                                                                                                                     |
| ----------------------------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@keyframes`, `@position-try`, `@property`, constant record | 0                   | `BP/shared/stylex-keyframes.js:74`, `stylex-position-try.js:62`, `stylex-define-vars.js:86`, `visitors/stylex-create.js:243`, `stylex-define-consts.js:40` |
| `defineVars` group, n at-rules                              | 0.1 x (1 + n)       | `stylex-define-vars.js:123`, `stylex-vars-utils.js:65-70`                                                                                                  |
| `createTheme`, n at-rules                                   | 0.4 + 0.1 x (1 + n) | `stylex-create-theme.js:70`                                                                                                                                |
| `viewTransitionClass`                                       | 1                   | `stylex-view-transition-class.js:67`                                                                                                                       |

A variable group with 4 at-rules and a theme with none are both 0.5. The
local port has the same two formulas
(`crates/stylex-transform/src/shared/utils/core/define_vars_utils.rs:281-316`).

2.4 VERIFIED. The nesting depth has no limit. Validation only refuses the
same key two times on one path (`basic-validation.js:37-38, 73-74`). The
message `ILLEGAL_NESTED_PSEUDO` exists (`BP/shared/messages.js:40`) but no
code uses it. So a priority is any finite sum of the shares above.

2.5 The answer to "is the set of sub-level values closed". VERIFIED by a
count over the upstream table (my script, not upstream code):

- The generators are a closed, small set: 50 pseudo-class values, 3 at-rule
  values, 250 `stylex.when` values (5 bases x 50, from 10.40 to 41.70 in
  steps of 0.01), and 1, 3000 and 5000.
- The sums are not a closed set, because depth is free. They are countable.
- One condition: 53 different values (30 to 300). Up to two conditions
  without `stylex.when`: 300 values (max 600). Up to three: 600 (max 900).
  With `stylex.when` included: 304, 7880 and 32513 values.
- A sum can leave its level. Four conditions can add 1000 or more (for
  example `@container` + `@container` + `@media` + `@media`, with different
  queries), and each attribute key, unknown at-rule or uncorrected constant
  adds 3000. So "level" is `floor(priority / 1000)` of the full sum, not the
  level of the property. The level also has no upper bound.
- A sum with a `stylex.when` share is a binary float. Two paths that add the
  same shares in a different order can differ in the last bit. UNVERIFIED:
  I did not test whether that occurs for real values.

2.6 VERIFIED. After the sort, a `defineConsts` at-rule share is corrected
from 3000 to 30, 200 or 300 (`BP/index.js:779-801`; local
`crates/stylex-stylesheet/src/process.rs:418-473`). Before that correction
the rule is priced three levels too high.

## 3. What decides the cascade in one sheet

3.1 VERIFIED parts, one conclusion. For two declarations of one property on
one element, CSS Cascade 5 section 6.1 compares the layer, then the
specificity, then the order of appearance ("The last declaration in document
order wins"). In a StyleX sheet:

- With layers the layer is the level. Without layers the level is the count
  of `:not(#\#)`, which is the ID part of the specificity (Selectors 4
  section 15: the specificity of `:not()` is that of its argument, and the
  parts compare A first, then B, then C).
- Then the specificity that the selector has from the compiler: one class,
  plus one for `:where(`, plus one for each at-rule, plus the pseudo-classes
  and attribute selectors of the keys, plus the pseudo-element. Call it the
  natural specificity. The RTL twin adds (0,1,1) through
  `html:not([dir='rtl'])` (`BP/index.js:971-974`).
- Then the position, which is the sort: priority, property name, width key,
  declaration text, rule text (`BP/index.js:870-904`).

So the order key of a rule is `(level, natural specificity, priority, width
key, text)`, and it is the same key in both modes. Only the last three parts
need a position.

3.2 VERIFIED. Priority order and natural specificity can disagree.
`:hover:focus` is 280 with (0,3,0). `@container` is 300 with (0,2,0). In one
sheet the first wins by specificity, though its priority is lower. An
encoding that orders by priority alone changes such pairs. An exact encoding
must keep the natural specificity above the priority.

3.3 Which pairs depend on position (equal level, equal natural specificity,
same property, can match one element). VERIFIED from 1.1 and section 2:

- Two pseudo-classes: `:hover` (130) and `:active` (170).
- A pseudo-class and an at-rule: `:hover` (130) and `@media` (200).
- Two kinds of at-rule: `@supports` (30), `@media` (200), `@container` (300).
- Two at-rules of one kind (equal priority): the width order, then text.
- Any two paths with the same number of conditions.
- A `defineVars` default and its at-rule variant: same selector
  `:root, .group`, priorities 0.1 and 0.2
  (`BP/shared/stylex-define-vars.js:113-124`). Also a theme and its at-rule
  variant, 0.5 and 0.6.

Pairs that do not depend on position: different levels; a plain rule against
any conditional rule (1.1); a theme against a default (the doubled class,
`BP/index.js:950-963`).

3.4 UNVERIFIED (reasoning). The pairs in 3.3 can come from two modules. The
legacy form `':hover': {color: ...}` makes the key `:hover_color`
(`BP/shared/preprocess-rules/flatten-raw-style-obj.js:170-178`), and two
such keys from two modules can be on one element. So a module cannot fix
the order with knowledge of its own rules only; the key must be absolute.

## 4. The order of two media rules of the same priority

4.1 VERIFIED. First mechanism, at compile time, per module.
`enableMediaQueryOrder` is `true` by default
(`BP/shared/utils/default-options.js:21`; release note
`packages/docs/content/blog/2025-11-25-Release-v0.17.1.mdx:137-140`; local
`crates/stylex-structures/src/core_stylex_options.rs:100`). The compiler
rewrites the literal `@media ` keys of one object so that each query also
excludes every later query (`SVP/at-queries/media-query-transform.js:72-109`,
called at `flatten-raw-style-obj.js:30-32`; local
`crates/stylex-css-parser/src/at_queries/media_query_transform.rs`). Two
such rules cannot match at the same time, so their order has no effect. This
is position-independent now and costs no specificity.

It does not cover: a `defineConsts` media query (the key is `var(--hash)`,
not `@media `; the docs say so,
`packages/docs/content/docs/api/javascript/defineConsts.mdx:9-10`);
`enableMediaQueryOrder: false`; two media rules from two objects or two
modules (3.4); `@container` and `@supports`, which have no such rewrite.

4.2 VERIFIED. Second mechanism, in the sort. For equal priority and equal
property name, `compareWidthSortKeys` (`BP/index.js:656-679`) orders:

1. Rules with a width key before rules without one.
2. Then by context: the at-rule chain with the media query blanked, compared
   as text (`BP/index.js:615-640, 668-670`).
3. Then `min-width` before `max-width`.
4. Then `min-width` ascending by the number, `max-width` descending.

A rule has a key only if its chain has exactly one `@media`, and that query
gives exactly one bound in `px` (or zero) through `and` only. A `not`, an
`or`, a range of two bounds, `em` or `rem` give no key
(`BP/index.js:517-592, 624-626`). So a query that 4.1 rewrote with `not`
has no key.

4.3 Can the width order be made absolute?

- VERIFIED: the key for the plain context is `(kind, number)`. It does not
  refer to other rules. So it is absolute as a value.
- UNVERIFIED: as a cascade encoding it is absolute only with layers (a
  number can be a layer path, section 6.1). In specificity a number must
  become a small rank, and the rank of a breakpoint among the breakpoints of
  the application is global. A table of breakpoints from the user's
  configuration would make the rank absolute; a value outside the table has
  no rank.
- VERIFIED: step 2 and the two text comparisons after the width key are
  text orders. See 8.2.

## 5. Constants (`defineConsts`)

5.1 VERIFIED. The module that uses a constant does not read the module that
defines it. An import from a `.stylex` or `.const` file becomes a proxy that
makes `var(--hash)` from the file name and the export name
(`BP/utils/evaluate-path.js:430-441`). The value is in the defining module's
metadata as `{constKey, constVal}` with no CSS text
(`BP/shared/stylex-define-consts.js:31-44`).

5.2 A constant in a value. VERIFIED: the rule text holds `var(--hash)` and
the priority is correct. The single sheet replaces the text and, when the
constant is itself a `var(...)`, renames a `--hash:` declaration
(`BP/index.js:843-864`). Per module, three ways exist. All are UNVERIFIED
design reasoning:

- The loader reads the defining module (one more file read and one more
  dependency for each import of constants). Then the rule is ordinary.
- The defining module emits a real custom property `:root{--hash: value}`
  and users keep `var(--hash)`. This gives the same computed value where
  `var()` is valid in a declaration value. It does not work in an at-rule
  prelude, in `@property` descriptors, or for the `--hash:` rename. A
  `var()` value also fails at computed-value time and not at parse time, so
  a fallback declaration before it is not used. The text is not the webpack
  text.
- A global substitution step.

5.3 A constant as an at-rule. VERIFIED: the rule is
`var(--hash){.x.x{...}}`, which is not CSS, and its priority is 2700 to 2970
too high until the value is known (2.6). CSS has no variable in a media
query prelude. So no per-module CSS exists for this rule unless the compile
of the using module knows the value. If it does, the rule is an ordinary
at-rule rule, but 4.1 does not apply to it, so it needs the width order of
4.2. This is the main documented use of `defineConsts`
(`defineConsts.mdx:12-14`).

## 6. Encodings

Both sketches are UNVERIFIED: design reasoning from the specifications and
the sources. No browser, Lightning CSS or Turbopack run was made.

Both need the compiler to give, for each rule: the level, the natural
specificity, the exact priority, and the width key. The first, third and
fourth are known today. The natural specificity of a key with arguments
(`:is(#a)`, `:not(.a.b)`, `:nth-child(2n of .x)`) needs a specificity
calculation of the argument (Selectors 4 section 15). I did not find one in
the local crates; I did not search for long.

### 6.1 With layers: a layer path per key

Facts used. VERIFIED from CSS Cascade 5: layers "are sorted by the order in
which they first are declared, with nested layers grouped within their
parent layers before any unlayered rules" (6.4.3); a name with periods "is a
shorthand representing those layers nested in order" (6.4.2); order is
"defined by first occurrence of the layer name" (6.4.4.2 note); a layer wins
over specificity (6.1).

Sketch. Each rule goes in a nested layer whose path is its key:
`level / natural specificity / priority digits / width digits`. A number is
written as a fixed count of digits, one nesting step for each digit, so that
layer order equals number order. Each module's CSS declares, for each parent
layer it uses, the full list of that parent's children in order
(`@layer d0, d1, ..., d9;`) before it uses one. Every module writes the same
list for the same parent, so the first one to load sets the same order.

- File order: no effect. Repeated rules: no effect; all copies of a rule
  are in one layer with one specificity and one declaration.
- No header module is necessary. The lists travel with each module.
- A rule cannot stay directly in a parent layer: such rules sort after all
  nested layers (6.4.3). So every layerable rule is wrapped, plain rules
  also.
- An open set is covered up to the digit count that is fixed in the
  encoder: for example 2 digits for the level, 5 for the sub-level priority
  (3 integer digits and 2 decimals), 7 for a width in `px`. A value outside
  that range has no path (8.5).
- Cost in bytes (estimate): about 25 to 40 bytes for each distinct path in a
  module for the nested blocks, and about 35 bytes for each list of ten
  names, with about 8 to 15 lists for each distinct path. Rules with one
  path share one block. So the cost is per distinct key in a module, a few
  hundred bytes each, not per rule.
- Cost in specificity: none. As today, every unlayered author rule wins
  over every StyleX rule (research 03 5(b)).
- `useLayers.before`, `after` and `prefix` go in the top list of every
  module. The level names become absolute, so the text differs from the
  webpack text.
- Not known: how many layers a browser handles well (one application can
  make hundreds); whether Lightning CSS in Turbopack keeps nested `@layer`
  blocks and repeated `@layer` statements as written; the effect of two
  plugin versions in one persistent cache that write different lists.

### 6.2 Without layers: specificity steps from a closed table

Facts used. VERIFIED from Selectors 4 section 15: "Repeated occurrences of
the same simple selector are allowed and do increase specificity"; `:not()`
takes the specificity of its argument (`#s12:not(FOO)` is (1,0,1)); the
parts compare A, then B, then C. So there are three unbounded counters and
each step costs one selector of 7 to 9 bytes (`:not(#\#)` is 9).

Sketch. Keep A as the level (absolute `floor(priority / 1000)` copies of
`:not(#\#)`, as the runtime does, `RT/inject.js:140`). Put the natural
specificity and a rank of the sub-level priority in B and C so that the
natural specificity stays the more significant part, for example
`B = natural B`, `C = natural C x R + rank`, where `rank` is the position of
the priority in a fixed, published table of R values, and each unit of C is
a type-level no-op such as `:not(\#)`. Every selector of a selector list
needs the steps.

- File order and repeated rules: no effect, for rules whose priority is in
  the table.
- The table must be closed, and 2.5 shows the full set is not. A table of
  the 53 one-condition values covers one condition. Two conditions need 300
  entries without `stylex.when`.
- Cost in bytes (estimate): 0 for a plain rule. With the 53-value table
  `:hover` is rank 47, about 370 bytes for one rule; `@container` is rank
  53, about 420 bytes. Splitting the rank over B and C (base 8) lowers this
  to about 100 to 170 bytes, and then each unit of natural B costs 8 steps.
  A rule with a pseudo-element or an RTL twin pays R more steps.
- Cost in specificity: B and C of StyleX rules grow by tens. A is the
  absolute level and not the dense index, so it can be higher than in the
  webpack output (8.3).
- The width order has no table of its own (4.3). Without a breakpoint table
  from configuration it is not covered.
- A cheaper form ranks by priority only and ignores 3.2. It is not exact
  for the pairs in 3.2.
- Not known: whether every target browser accepts tens of repeated no-op
  selectors on each rule with no cost; nothing was measured.

## 7. Each class of rule

"Free" means that the natural specificity or the level already decides it.
All rows about an encoding are UNVERIFIED; the "one sheet" column is
VERIFIED from the lines in sections 1 to 5.

| Class                                                       | What orders it in one sheet                                        | With layers (6.1)                   | Without layers (6.2)                              |
| ----------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------- |
| Plain rule                                                  | level; wins nothing inside a level                                 | yes: absolute level                 | yes: absolute level, 9 bytes x level              |
| Pseudo-class                                                | priority 40-170 at (0,2,0)                                         | yes                                 | yes, in the table; 100-400 bytes                  |
| Pseudo-element                                              | level (adds 5000)                                                  | yes                                 | yes; level 8 or 9 is 72-81 bytes of `:not(#\#)`   |
| `@media`, literal                                           | 200 at (0,2,0); siblings exclusive (4.1)                           | yes                                 | yes against other kinds; table for width          |
| `@supports`                                                 | 30 at (0,2,0); two of them tie (8.2)                               | yes against other kinds             | yes against other kinds                           |
| `@container`                                                | 300 at (0,2,0); two of them tie (8.2)                              | yes against other kinds             | yes against other kinds                           |
| Combinations                                                | sum; natural B grows with each                                     | yes, to the digit limit             | only sums in the table                            |
| `defineVars`, theme                                         | 0.1 / 0.2.. and 0.5 / 0.6.. in level 0; theme over default is free | yes                                 | yes; one step for each at-rule, on both selectors |
| `@keyframes`, `@property`, `@position-try`, view transition | priority 0, by name; copies are equal                              | free, no encoding                   | free, no encoding                                 |
| Logical-float block                                         | constant text, two rules in order (`BP/index.js:497-506`)          | free if the two rules stay together | the same                                          |
| `defineConsts` in a value                                   | global substitution                                                | only with 5.2                       | only with 5.2                                     |
| `defineConsts` in an at-rule                                | global substitution and priority fix                               | not per module (8.1)                | not per module (8.1)                              |
| Breakpoint order (`px` width key)                           | number of the bound                                                | yes: digits of the number           | no, unless a breakpoint table exists              |

## 8. What stays impossible for one module alone

8.1 A rule whose at-rule is a `defineConsts` value. VERIFIED cause (5.3):
the text is not CSS and the level is wrong until the value is known, and
the using module does not know it. Both modes. It becomes possible only if
the compile of the using module gets the value, or a global step stays.

8.2 Exact parity for ties. VERIFIED cause: two rules with equal level,
equal natural specificity, equal priority and no width difference are
ordered by `{declaration}` text and then by rule text (`BP/index.js:
897-901`), and two width contexts by context text (`668-670`). An order of
unbounded texts has no bounded layer path and no specificity step. Cases
that can match one element: `:checked` with `:indeterminate`; any two of
`:not(...)`, `:is(...)`, `:where(...)`, `:focus-visible`, `:focus-within`
and names outside the table (all 40); two `@container` queries; two
`@supports`; two `@media` with no `px` width key (`em`, `rem`, range of two
bounds, `prefers-*`) from different objects. Without a decision the last
copy to load wins, which changes from page to page. A sub-key from a hash of
the text gives one stable winner on every page, but it is not the upstream
winner in every case. The upstream winner also changes between 0.19.2
(`localeCompare`) and `main` (code units, research 03 6.5).

8.3 Parity with the dense level index, without layers. VERIFIED cause: the
webpack sheet uses the index of the level among the levels present
(`BP/index.js:923-926, 946`; local `process.rs:738-742, 914`). A module
cannot know which levels the application has. An absolute level gives the
same order between StyleX rules, but a StyleX rule can have more ID steps
than before, so it can win over author CSS that it lost to before. With
layers the names differ but no computed style changes.

8.4 The width order without layers, for breakpoints that are not in a
table (4.3). Also every priority outside the table of 6.2.

8.5 Values outside the fixed digit counts of 6.1, and float sums that
differ in the last bit (2.5).

8.6 A constant in a value, where `var()` is not valid or not equal (5.2).

8.7 Deduplication. VERIFIED cause: one module cannot know that another
module has the same rule (research 01 5.5). With a full key the copies are
harmless, but the bytes stay.

## 9. Runtime injection for each class

All VERIFIED from `RT/inject.js` and
`RT/stylesheet/createOrderedCSSStyleSheet.js`. The 0.19.2 build has the same
code (`lib/cjs/inject.js:268-334`). The docs say the option "may be useful
during development but should be disabled in production"
(`packages/docs/content/docs/api/configuration/babel-plugin.mdx:74-75`).

- Level: `Math.floor(priority / 1000)` copies of `:not(#\#)`, absolute
  (`inject.js:140`). No layer mode exists.
- Priority: one sheet with a group for each exact priority, ascending
  (`createOrderedCSSStyleSheet.js:62-88, 212-216`). So it solves 3.3 with a
  position in one sheet, which is the thing a CSS file per module cannot do.
- Inside a group: insertion order. No property-name order, no width order,
  no text order. So breakpoints from constants apply in the order the
  modules ran.
- Repeated rules: dropped by selector and at-rule prelude (`101-103,
  229-243`). The first copy stays.
- RTL: `inject` reads `ltr` only (`inject.js:123`). The `rtl` text is not
  injected.
- Themes: the class is not doubled; that is only in `processStylexRules`.
  The theme wins over the default by group order (0.5 after 0.1).
- `@keyframes`: no specificity step (`RT/stylesheet/utils.js:21-23`).
- Constant in a value: replaced at insert time if the constant is already
  known (`inject.js:33-61, 138`). If the constant comes later, the rule
  keeps `var(--hash)` and nothing rewrites it (1.3). A later change of a
  known constant rewrites its users (`89-112`). UNVERIFIED: that module
  evaluation order always defines the constant first.
- Constant as an at-rule: the text is replaced the same way, but the
  priority is not corrected. The rule stays in the group and at the level of
  its placeholder price, three levels too high (2.6).

Upstream has no design for rules that arrive in separate CSS files.

## 10. Can one header CSS module load first in every chunk

10.1 VERIFIED. For each chunk group Turbopack makes the list of style
modules in post-order of a depth-first walk that follows imports in order
(`TP/turbopack-core/src/module_graph/style_groups_loose/mod.rs:83-161`). In
development all style items of a chunk group go in one chunk in that order
(`TP/turbopack-core/src/chunk/chunking/mod.rs:342-343, 368-378`).

10.2 UNVERIFIED (reasoning from 10.1, not run). If the loader makes the
header the first import of every StyleX module, then in each chunk group's
list a header comes before each module's own StyleX CSS.

10.3 VERIFIED. A `data:` header is not one module. The identity of a data
URL includes the directory of the importer
(`TP/turbopack-core/src/data_uri_source.rs:60-73`), so there is one header
module for each directory. A header as a real file of the package would be
one module; I did not test that form.

10.4 VERIFIED. In production the default ("loose") algorithm merges style
modules into shared chunks. A candidate is refused only if one of its
dependents is already in the chunk, or if global CSS would reach a chunk
group that does not load it (`style_groups_loose/mod.rs:327-366`). A merged
chunk is written where its first member is met in the chunk group
(`TP/turbopack-core/src/chunk/chunking/style_production.rs:47-63`; the same
line is in `v16.4.6`). The `graph` algorithm orders by an approximate
minimum feedback arc set (`style_groups_graph/algorithm.rs:276-281`).

10.5 UNVERIFIED (reasoning from 10.4). So a module that is later in the
list can be written before the header, when it was merged into a chunk
whose first member is earlier. Nothing in the source makes "first" a rule.

10.6 VERIFIED. The docs give no such guarantee. The default "will try to
merge CSS files whenever possible"; `'strict'`, which loads "in the correct
order they are imported", is "webpack only"
(`docs/01-app/03-api-reference/05-config/01-next-config-js/cssChunking.mdx:
36-39`). The Turbopack page promises import order for CSS Modules "which
are not otherwise ordered" (`docs/01-app/03-api-reference/08-turbopack.mdx:
353`). The `text/css+isolated` PR says "Ordering between stylesheets a page
needs still follows the existing chunking heuristics" (research 01 4.3).

Answer: not guaranteed. In development it is likely to hold inside one chunk
group (10.2). In production it can fail (10.5). Sketch 6.1 does not need a
header, and sketch 6.2 has none.

## 11. Local port against upstream

- VERIFIED equal: the priority tables and `getPriority`
  (`crates/stylex-constants/src/constants/priorities.rs:3-119`,
  `crates/stylex-css/src/css/common.rs:219-345`), with the camel-case names
  of 2.2; the repeated class (1.1); the two formulas of 2.3; the media
  rewrite of 4.1; the constant fix of 2.6; the dense index
  (`process.rs:689, 738-742, 914`).
- VERIFIED different: text comparison. Local and 0.19.2 use `localeCompare`
  collation (`lib/index.js:5112, 9855, 9972-9982`); upstream `main` uses
  code units (research 03 6.5). This changes only the ties of 8.2.
- Upstream quirk, VERIFIED upstream only: `addSpecificityLevel` puts the
  steps before the first `::` or the last `{` (`BP/index.js:1054-1056`). For
  a selector list (the three `::thumb` variants, `generate-css-rule.js:
  61-65`) only one selector of the list gets them. I did not check the
  local `insert_specificity` for this case.
- Not checked: the local runtime-injection output against `RT`; the local
  default of `styleResolution` against upstream's `'application-order'`.

## 12. Not determined

- Every row of section 7 and both sketches in a browser.
- Lightning CSS and Turbopack behaviour on nested `@layer` blocks, repeated
  `@layer` statements and long no-op selector chains.
- Browser cost of hundreds of layers, and of long selectors.
- A real count of the distinct priorities and breakpoints in an
  application. The table sizes in 2.5 are the theoretical set.
- Whether a specificity calculator for selector arguments exists in the
  local crates (section 6).
- 10.2 and 10.5 in a build; the order of CSS between chunk groups of one
  page in App Router (layout, page, client references, dynamic imports).
- Whether a header as a package file is one module in every chunk group.
- The loose algorithm in `v16.4.6` (file not located in that checkout).
- Whether float sums differ in the last bit for real paths (2.5).
- Whether the RTL twin is emitted under default options; it changes the
  natural specificity when it is.
