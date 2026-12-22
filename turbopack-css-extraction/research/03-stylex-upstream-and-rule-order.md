# Research 03: the StyleX upstream position and what rule order needs

Ticket: `../issues/03-stylex-upstream-and-rule-order.md`
Date of the reading: 2026-12-22

## Sources

- Upstream: `facebook/stylex` (now served as `meta/stylex`), `main` at
  `8aad6b615170471684021562e3898a2e0df594c9` (2026-12-15), read from a clone.
  Paths below that start with `packages/@stylexjs/` or `packages/docs/` are in
  that tree. Line numbers are for that commit.
- Short names: `BP` = `packages/@stylexjs/babel-plugin/src`,
  `RT` = `packages/@stylexjs/stylex/src` (the runtime).
- The published version is 0.19.2, commit `d7e6174c5` (2026-11-12). `main` is
  61 commits ahead. `BP/index.js` changed once after the release (PR #2066,
  see section 6).
- Local: this repository at `c9f13e211`.
- CSS Cascading and Inheritance Level 5, https://www.w3.org/TR/css-cascade-5/
- MDN browser-compat-data, `css/at-rules/layer.json`.

Each finding has a mark. VERIFIED: I read the source that owns the behaviour.
UNVERIFIED: the statement is my reasoning from verified parts, or I did not
read the owning source.

## 1. The upstream position on Turbopack

1.1 VERIFIED. Issue #1140 "Is there any plan to support Next.js Turbopack?"
is CLOSED. It was opened 2025-07-15 and closed 2025-07-28 by the maintainer
`nmn` with the first comment: "We only support a Babel plugin and a PostCSS
plugin which can be used with NextJS. [...] We don't have additional nextjs
specific plans at the moment." The same comment recommends this project.
https://github.com/meta/stylex/issues/1140#issuecomment-3125496165

1.2 VERIFIED. The thread has seven comments, the last on 2025-10-28. No
maintainer wrote after the closing comment. The timeline has no linked PR and
no cross-reference. The other comments are from SukkaW and Dwlad90:

- SukkaW (2025-09-04): Turbopack is too limited for a real StyleX plugin.
- SukkaW (2025-10-28): PostCSS extraction has worse HMR; "The best approach
  would always be to tap into a CSS chunk directly into the compiler
  instance. Currently, turbopack doesn't expose any code split or asset
  manipulation API."
- SukkaW (2025-10-28): the PostCSS plugin walks the code base and the
  transformer runs twice on each file; with HMR the full code base is
  scanned again. The loader solutions work on all webpack projects except
  the App Router, which runs more than one compiler.
- Dwlad90 (2025-10-28): the same double-compile concern was raised in
  discussion #842, https://github.com/meta/stylex/discussions/842

1.3 VERIFIED. Upstream `main` now has a first-party Next.js path, and it is
still loader plus PostCSS. PR #2126 (merged 2026-12-16, not in 0.19.2)
https://github.com/meta/stylex/pull/2126 added:

- `packages/@stylexjs/postcss-plugin/src/next.js`: `withStylex` adds a loader
  to `turbopack.rules` for Next.js 16 (lines 188-208) and 15.3+ (209-226),
  and to webpack (248-259).
- `packages/@stylexjs/postcss-plugin/src/loader.js:27-28`: "A webpack and
  Turbopack loader for files that import StyleX. The PostCSS plugin collects
  the CSS." The loader drops `metadata` (lines 37-47): it returns only code
  and map.
- `packages/docs/content/docs/learn/installation/nextjs.mdx:5-8`: "A loader
  compiles StyleX in JS/TS, and the PostCSS plugin replaces the `@stylex`
  directive with the generated CSS." Line 16-19 tells the user to configure
  `include` globs; "Without `include`, the plugin scans the whole project."

So upstream has no Turbopack path without PostCSS and no stated plan for one.
Each StyleX file is compiled two times there also (loader, then
`bundler.transform` in the PostCSS plugin,
`packages/@stylexjs/postcss-plugin/src/bundler.js:28-67`). The upstream
answer to the cost is a faster compiler, not one pass: see 1.4.

1.4 VERIFIED. `main` has a new package `@stylexjs/rust-plugin` ("StyleX
compiler on oxc, with a Babel plugin drop-in",
`packages/@stylexjs/rust-plugin/package.json`), added 2026-12-15 by PRs #2008,
#2030 and #2124. The PostCSS plugin and the unplugin take `compiler: 'rust'`
(`packages/@stylexjs/postcss-plugin/src/compiler.js:30-34, 94-113, 137-143`).
The docs call it "experimental" (`nextjs.mdx:21-25`). The package is not on
npm on the day of this reading (`npm view @stylexjs/rust-plugin` gives 404).
This is new competition for this project and is outside this ticket.

1.5 VERIFIED. No file in the upstream tree names a Turbopack mechanism other
than the loader. A search for "turbopack" finds only the files in 1.3, the
changelog line "Fix named exports detection on Turbopack" (0.17.4) and a
`/ROOT/` path fix in `BP/utils/state-manager.js:885`.

1.6 UNVERIFIED. I could not search upstream issues by text (the `gh search`
call was refused for this repository). There can be newer issues about
Turbopack that I did not see.

## 2. How upstream collects rules

2.1 VERIFIED. Every upstream integration keeps a map from module id to that
module's rules and gives the flat list to one `processStylexRules` call:

- PostCSS: `styleXRulesMap`, `bundler.js:13, 59-64, 75-83`.
- unplugin: `stylexRulesById`, `packages/@stylexjs/unplugin/src/core.js:307`,
  `collectCss` at 499-527, and the call at 63-79 (it also runs the result
  through lightningcss).

2.2 VERIFIED. The unplugin already has two side channels for rules that one
compiler instance does not see: a `globalThis.__stylex_unplugin_store` map
"to aggregate across environments (client/ssr/rsc)" (`core.js:308-319`), and
`persistRulesToDisk`, a JSON file of rules by module id for dev
(`core.js:529-544`, read back at 501-508). Both feed the same single
`processStylexRules` call. Upstream never emits CSS per module.

2.3 VERIFIED. There is one upstream design in which rules arrive one at a
time in an order the tool does not control: runtime injection. With
`runtimeInjection` the compiler writes an `inject({ltr, rtl, priority,
constKey, constVal})` call per rule (`BP/utils/state-manager.js:745-800`).
The runtime (`RT/inject.js`, `RT/stylesheet/createOrderedCSSStyleSheet.js`)
shows what upstream thinks is necessary for that case:

- An absolute specificity level: `addSpecificityLevel(resolved,
  Math.floor(priority / 1000))` (`RT/inject.js:140`).
- An ordered sheet: each rule goes into a group keyed by its exact priority,
  and groups stay in ascending order (`createOrderedCSSStyleSheet.js:62-88,
  90-115`).
- Dedupe by rule text (`seenRules`, lines 101-103).
- A table of constants and a dependency table, so that a constant that
  arrives after its users rewrites them (`RT/inject.js:17-21, 33-61, 66-112,
  125-136`).

It has no width-bound order and no at-rule constant priority correction.
It is a dev-time feature; I did not read a doc page that says so, so that
statement is UNVERIFIED.

## 3. What `processStylexRules` does

All of 3.x is VERIFIED from `BP/index.js:687-1008`.

A rule is `[className, {ltr, rtl?, constKey?, constVal?}, priority]`
(`BP/index.js:474-483`). The steps, in order:

1. Options (701-720). `useLayers` (`true` or `{before, after, prefix}`),
   `enableLTRRTLComments`, `legacyDisableLayers`, `useLegacyClassnamesSort`.
2. Split constants from styles (726-731). A constant is a rule with
   `constKey` and `constVal`; it writes no CSS.
3. Resolve constants against one another, with a cycle check (733-769).
4. Correct the priority of a rule wrapped in a `defineConsts` at-rule
   (771-800). The compiler priced the placeholder `var(--hash)` at 3000; the
   real at-rule is worth 30, 200 or 300.
5. Substitute constant values into rule text, and rename `--key:` overrides
   (827-869).
6. Sort (870-904): by priority; then by declared property name; then by the
   width bound of the media query (`min-width` ascending before `max-width`
   descending, 656-680); then by declaration text; then by rule text.
   `useLegacyClassnamesSort` replaces everything after priority with the
   class name.
7. Group by `Math.floor(priority / 1000)` (906-919).
8. Write the logical-float variables block if any rule uses them (921,
   485-508).
9. Write the `@layer a, b, c;` header when layers are on (923-936).
10. Write each group (938-1006): dedupe by class name inside the group (939),
    add `index` copies of `:not(#\#)` when layers are off (945-948,
    1043-1061), double the theme selector `.x, .x:root` to `.x.x, .x.x:root`
    (950-963), write the RTL twin (965-977), and wrap the group in
    `@layer priorityN{...}` when layers are on (982-1005). Rules of priority
    exactly 0 stay outside the layer (991-992).

Three facts about step 7 and step 10 decide most of this ticket.

3.1 VERIFIED. The layer name and the number of `:not(#\#)` copies come from
the group's index in this sheet, not from the priority. `layerName(index)`
is `priority${index + 1}` (923-926) and `addSpecificityLevel(ltrRule,
index)` takes the same index (946). The groups are only the levels that are
present. A sheet with levels 3 and 4 names them `priority1` and `priority2`;
a sheet with levels 0, 3 and 4 names level 3 `priority2`. The runtime
injector does not do this: it uses `Math.floor(priority / 1000)` directly
(`RT/inject.js:140`).

3.2 VERIFIED. One group holds many priorities. The priority of a rule is the
sum of the property's share, each pseudo's share and each at-rule's share
(`BP/shared/utils/generate-css-rule.js:106-110`). The shares
(`packages/@stylexjs/shared/src/utils/property-priorities.js`):

| Part                                                  | Share                                                 | Lines        |
| ----------------------------------------------------- | ----------------------------------------------------- | ------------ |
| shorthand of shorthands                               | 1000                                                  | 817-819      |
| shorthand of longhands                                | 2000                                                  | 820-822      |
| logical longhand, and any unknown key                 | 3000                                                  | 823-825, 848 |
| physical longhand                                     | 4000                                                  | 826-828      |
| pseudo-element                                        | 5000                                                  | 736          |
| pseudo-class                                          | 40 to 170 (`:hover` 130, `:focus` 150, `:active` 170) | 658-717      |
| `@supports` / `@media` / `@container`                 | 30 / 200 / 300                                        | 725-729      |
| `--custom` property key                               | 1                                                     | 765-767      |
| `@property`, `@keyframes`, `@position-try`, constants | 0                                                     | see below    |
| `defineVars` group                                    | 0.1, plus 0.1 per at-rule                             | see below    |
| `createTheme` override                                | 0.5, plus 0.1 per at-rule                             | see below    |

Zero and fractional values: `BP/shared/stylex-define-vars.js:86, 123`,
`BP/shared/stylex-vars-utils.js:65-70`, `BP/shared/stylex-create-theme.js:70`,
`BP/shared/stylex-keyframes.js:74`, `BP/shared/stylex-position-try.js:62`,
`BP/shared/stylex-define-consts.js:40`, `BP/visitors/stylex-create.js:243`.

So `color` (3000), `color` on `:hover` (3130), `color` on `:active` (3170) and
`color` in `@media` (3200) are all in level 3. They get the same number of
`:not(#\#)` copies or the same layer. Inside the level, only the position in
the sheet orders them.

3.3 VERIFIED. Dedupe is per group and by class name: `new Map(rules.map(([a,
b]) => [a, b]))` (939). A class name that many modules emit is written once.

## 4. The properties of a correct sheet

Each row says what gives the property, and whether it is kept when rules
arrive in more than one CSS file or in an order the tool does not control.

4.1 Order between levels (shorthand before longhand, pseudo-element levels).
VERIFIED source: 906-919, 945-948, 982-1005. Without layers the level is in
the selector, so the order of files does not matter. With layers the level is
in the layer name, and the layer order comes from the first statement that
names the layers (CSS Cascade 5, section 6.4.3: "Cascade layers are sorted by
the order in which they first are declared"). Both hold across files only if
all files use the same absolute level numbers. The stock function does not
(3.1). Kept: yes, with an absolute level and, for layers, a header that loads
first. UNVERIFIED as a whole design: upstream does not do this for CSS files;
it does it for the runtime (2.3).

4.2 Order inside a level. VERIFIED source: 870-904. This order carries these
guarantees:

- A conditional value wins over the default: `@media`, `@supports` and
  `@container` add no specificity, so only position puts 3200 after 3000.
- Pseudo-classes win in the StyleX order (`:hover` < `:focus` < `:active`).
  The selectors `.a:hover` and `.b:active` have equal specificity.
- A condition on a pseudo-class wins over the plain pseudo-class (3330 after
  3130).
- Breakpoints apply mobile-first for one property (656-680; added in 0.19.1,
  `CHANGELOG.md`).
- `defineVars` defaults come before their `@media` variants (0.1 before 0.2),
  and the same for themes (0.5 before 0.6). Both use the same selector.
- The sheet is deterministic: two rules with equal priority that both match
  always resolve the same way on every page.

Kept across files: no. Neither `:not(#\#)` nor one layer per level encodes
it. Section 5(b) has the detail.

4.3 Deduplication. VERIFIED source: 939. In one sheet it is a size property.
Across files it becomes a correctness matter: see 5(a).

4.4 Constants (`defineConsts`). VERIFIED source: 726-800, 827-869. A rule
that uses a constant from another module holds `var(--hash)` until the
constant's value is known. A rule whose at-rule is a constant is not valid
CSS before substitution: its text is `var(--hash){.x{...}}` (771-778). Kept
across files: only if each module's CSS is written after the constants it
uses are known. See 5(c).

4.5 `defineVars` and `createTheme` output. VERIFIED source: see 3.2 and
950-963. They are ordinary rules with low priorities. A theme wins over the
defaults by specificity (`.x.x` against `:root, .group`), not by position, so
that guarantee is kept in any order. The order of a default against its own
at-rule variant is position only (4.2).

4.6 `@property`, `@keyframes`, `@position-try`. VERIFIED source: 991-992,
1022-1028, 1044-1049. Priority 0, never layered, never given specificity. A
repeat of the same text in another file changes nothing. Kept: yes.

4.7 Logical-float variables. VERIFIED source: 485-508, 921. A fixed block
that is written when any rule uses `--stylex-logical-start` or `-end`. The
test is global but the block is constant and safe to repeat. Kept: yes.

4.8 RTL twin and theme-selector doubling. VERIFIED source: 950-977,
1018-1037. Both are text changes on one rule. Kept: yes.

## 5. The three questions

### (a) The same atomic rule in several CSS files

VERIFIED parts: 3.2, 3.3, 4.2 and the cascade rules in CSS Cascade 5 section
6.1 ("the last declaration in document order wins" after layer and
specificity). The conclusion is my reasoning: UNVERIFIED as a tested result.

A repeated rule is not harmful by itself: the text is the same, so the same
declaration is applied. But a rule's effective position is that of its last
copy. So the result is correct only for pairs of rules that do not depend on
position:

- Rules in different levels: correct in any order and with any number of
  copies, if the level is absolute (4.1).
- Rules in the same level that compete (4.2): not correct in general.

Example. Module A has `color: {default: 'red', '@media (min-width: 600px)':
'blue'}`. Module B has `color: 'red'`. Both emit the class for `color:red`
(3000); A also emits the media rule (3200). If B's CSS loads after A's, the
second copy of `color:red` is after the media rule and has the same
specificity (or layer). The element in A is red at every width. One sheet
cannot have this bug, because the dedupe leaves one copy and the sort puts
it first.

Cost of copies that are harmless: bytes. Atomic CSS gets its size advantage
from one copy per declaration; per-module CSS gives that away in proportion
to how much modules share.

### (b) Different priorities in an arbitrary file order

Which guarantees break: all of 4.2. Which do not: 4.1 (with absolute
levels), 4.5 for theme against default, 4.6, 4.7, 4.8.

Does `@layer` per priority level, with one layer-order statement loaded
first, restore them? No, not at the granularity upstream uses. VERIFIED: an
upstream layer is one thousand-level (906-919, 999-1003), and every rule in
4.2 competes inside one level. Layers per level give across files exactly
what `:not(#\#)` already gives across files (4.1) and nothing more. The docs
agree with this reading: the option "switches StyleX from using `:not(#\#)`
to using `@layer` for handling CSS specificity"
(`packages/docs/content/docs/api/configuration/postcss-plugin.mdx:111-115`).

What would restore 4.2 (UNVERIFIED: my design reasoning; no upstream code
does this):

- A layer, or a specificity step, per exact priority value and not per
  level. The set of values is open: shares add up (two pseudo-classes, two
  at-rules, fractional relational selectors at
  `property-priorities.js:777-806`). The layer-order statement must name
  every layer before any file uses it, so the set of priorities in the app
  must be known when the statement is written. That is a small global step.
- A further key for breakpoints: two `@media` rules for one property have the
  same priority (both 3200), and the width order of 656-680 puts them in
  order. This needs a sub-layer per width rank inside one at-rule context,
  and the rank is relative to the other breakpoints in the app. That is also
  global.
- The last tie-breaks (declaration text, rule text) only give determinism. A
  fixed total order of layers would give it too.
- A specificity step per exact priority is not practical: a value such as
  3130 would need thousands of `:not(#\#)` copies, or a mapping from values
  to dense ranks, which is again global.
- The at-rule constant correction (step 4) changes a priority after compile.
  A module cannot name the correct layer for such a rule alone.

Costs.

- `:not(#\#)` (layers off). VERIFIED: 1043-1061. Each copy adds an ID-level
  specificity step, so a level-3 rule has specificity (3,1,0) and a
  pseudo-element rule can have (9,1,0). StyleX then wins over almost all
  other author CSS. With the dense index (3.1) the count depends on which
  levels exist in the sheet; with an absolute level it is the level number,
  which is a few more bytes per rule. Works in every browser.
  `legacyDisableLayers` turns the bump off and leaves position as the only
  order (945).
- `@layer` (layers on). VERIFIED from the spec: layered rules lose to all
  unlayered rules for normal declarations, and `!important` reverses the
  layer order (CSS Cascade 5, section 6.1 "Layers": "for normal rules the
  declaration whose cascade layer is last wins, and for important rules the
  declaration whose cascade layer is first wins"). A user's unlayered reset
  therefore wins over StyleX unless the user puts it in a layer, which is why
  the upstream example wraps its reset in `@layer resets`
  (`nextjs.mdx:81-89`).
- Browser support for `@layer`. VERIFIED from MDN browser-compat-data:
  Chrome 99, Firefox 97, Safari 15.4. Older browsers drop the full block, so
  there is no partial fallback.
- User layers. VERIFIED: 713-720, 928-936 and `postcss-plugin.mdx:117-158`.
  `before` and `after` place user layer names in the one header; `prefix`
  makes the StyleX layers sub-layers of one parent (`stylex.priority1`).
  With more than one CSS file the header must be the first place any of
  these names occur, or the first file to load sets the order. With a
  `prefix`, the user can pin the parent layer's place with one statement of
  their own, and only the order of the sub-layers stays a StyleX concern.
- The layer names. VERIFIED: 3.1. If modules or chunks call the stock
  function separately, `priority1` means a different level in each file. A
  multi-file design must name layers by absolute level, which changes the
  text of the sheet from the upstream text (the local port matches upstream
  "byte for byte").

Whether Turbopack keeps a layer-order file first, and whether its CSS
pipeline merges or moves `@layer` blocks, is not in this ticket and I did
not check it.

### (c) Global-only steps in `processStylexRules`

VERIFIED for each row: the lines named, in `BP/index.js`.

| Step                                                    | Lines                 | Per module possible?                                                                |
| ------------------------------------------------------- | --------------------- | ----------------------------------------------------------------------------------- |
| Constant resolution, cycle check                        | 733-769               | No. Needs all constants.                                                            |
| At-rule constant priority fix                           | 771-800               | No. Needs the constant's value; changes level and order.                            |
| Constant substitution, `--key:` rename                  | 827-869               | No, unless the module's own compile already knows the value.                        |
| Sort inside a level, width order                        | 870-904               | No. It is a relation between rules.                                                 |
| Level index for layer name and `:not(#\#)` count        | 906-919, 923-926, 946 | No as written (dense index). Yes with an absolute level.                            |
| `@layer` header                                         | 928-936               | No as written (lists the levels present). Yes with a fixed list of absolute levels. |
| Dedupe by class name                                    | 939                   | No. Harmless to lose only where position does not matter (5a).                      |
| Logical-float block                                     | 485-508, 921          | Global test, constant output. Safe to repeat.                                       |
| `:not(#\#)`, theme doubling, RTL twin, LTR/RTL comments | 945-977               | Yes. One rule at a time.                                                            |
| Unlayered priority-0 rules                              | 991-992               | Yes.                                                                                |

Items the ticket prompt named that are not global steps here:

- `defineVars`. VERIFIED: no step of the function reads variables as a
  group. They are rules with priority 0.1+ (3.2). Their only global needs
  are the ones every rule has: order inside level 0 and dedupe.
- `@property`. VERIFIED: emitted by the compiler per module
  (`BP/shared/stylex-define-vars.js:82-88`, `BP/visitors/stylex-create.js:
  241-246`). The function only keeps them out of layers.
- `light-dark` or other post-passes. VERIFIED: the function has none; a
  search of `BP` outside tests finds no `light-dark`. The upstream unplugin
  runs the finished sheet through lightningcss
  (`packages/@stylexjs/unplugin/src/core.js:63-79`); that is a pass of the
  plugin, not of `processStylexRules`. Whether lightningcss needs the full
  sheet (for merging) is UNVERIFIED.
- `legacy-expand-shorthands`. VERIFIED: the function does not read
  `styleResolution`. That option changes which rules and priorities the
  compiler emits per module. `useLegacyClassnamesSort` and
  `legacyDisableLayers` are the only legacy options in the function, and
  both are in the table above.

The constants are the hardest item. UNVERIFIED (reasoning): a module's CSS is
final only when every constant it uses is known, and a change to a constant's
value changes the CSS of every module that uses it without a change to those
modules. The upstream runtime handles this with a dependency table
(`RT/inject.js:66-112`). A per-module CSS design needs the same thing in the
bundler's dependency graph, or it must keep constant substitution in a global
step.

## 6. This repository against upstream

6.1 VERIFIED. `crates/stylex-stylesheet` is a port of `processStylexRules`
"function by function and in its order", pinned to `d7e6174c5` (0.19.2), with
byte-equal output (`crates/stylex-stylesheet/CONTEXT.md:3-9`). It has the same
dense index: `format!("priority{}", index + 1)`
(`crates/stylex-stylesheet/src/process.rs:738-742`),
`SPECIFICITY_LEVEL.repeat(index)` (`process.rs:914`), and the group by
`(rule.priority() / 1000.0).floor()` (`process.rs:689`). The unlayered and
layerable split is at `process.rs:923-949`. So 3.1, 3.2 and 3.3 are true of
the local code too.

6.2 VERIFIED. The local glossary already names the global steps the same
way: **Constant substitution**, **At-rule constant key**, **Priority group**,
**Layer options**, **Sort**, **Width sort key**
(`crates/stylex-stylesheet/CONTEXT.md`).

6.3 VERIFIED. Every local plugin collects the same way as upstream (2.1): a
map of rules by module, flattened into one call.
`packages/plugin-shared/src/plugin-core.ts:344-353`,
`packages/postcss-plugin/src/bundler.ts:51-58, 69-74`,
`packages/unplugin/src/utils/getStyleXRules.ts:16`. All import
`processStylexRules` from `@stylexswc/rs-compiler`. The options reach it
through `toTransformedOptions`
(`packages/plugin-shared/src/transformed-options.ts:32-39`).

6.4 VERIFIED. The local Turbopack path is the same shape as the new upstream
one (1.3). The loader compiles and drops the metadata
(`packages/turbopack-plugin/src/turbopack-loader.ts:53-65`,
`packages/turbopack-plugin/CONTEXT.md`: "extracted metadata is logged and
dropped"), and `withStyleX` for Turbopack does not accept `useCSSLayers`
(`packages/nextjs-plugin/src/turbopack.ts:51-54`); the PostCSS plugin owns
that option (`packages/postcss-plugin/src/plugin.ts:29, 100`).

6.5 VERIFIED. Local differences from upstream:

- The local webpack path has what upstream's unplugin has in a different
  form: a cross-compiler registry on `globalThis` (**Next.js global
  registry**, `packages/plugin-shared/CONTEXT.md`; `plugin-core.ts:330-342`)
  against upstream's `__stylex_unplugin_store` plus a rules file on disk
  (2.2). The local code has no on-disk rule store.
- The local sheet goes to a **Carrier stylesheet** by append
  (`packages/plugin-shared/CONTEXT.md`). Upstream PostCSS replaces an
  `@stylex` directive; upstream unplugin appends to a chosen CSS asset.
- Upstream `main` sorts with UTF-16 code-unit comparison since PR #2066
  (2026-11-24, `BP/shared/utils/compare-strings.js:10-13`). The local port
  follows 0.19.2 and uses `localeCompare` collation
  (`crates/stylex-stylesheet/CONTEXT.md`, **Collation**). This is by policy
  (the port follows the published version) and will change the tie-break
  order when the next version is published.
- The root `CONTEXT-MAP.md` lists `stylex-stylesheet` as "the stylesheet
  step: the emitted rules assembled into one sheet". No local context
  describes a sheet in more than one file.

## 7. What this means for the map

These are consequences, not decisions.

- "One stylesheet result with rules deduplicated and sorted by priority
  across all modules" (map, Destination) is not a convenience. Section 4.2
  shows it is the only form in which upstream StyleX is known to be correct.
  A mechanism that produces one CSS module per JS module fails 5(a) and 5(b)
  unless it adds an order encoding that upstream does not have.
- A mechanism that keeps one global `processStylexRules` call, and changes
  only how rules reach it (one compile per module, then a rule store that a
  thin reader turns into the sheet), keeps every property in section 4 and
  every option, with no change to the sheet text. Upstream's own unplugin
  uses that shape for multi-environment dev (2.2).
- If a multi-file design is still wanted, its minimum is: absolute level
  numbers, a first-loaded header, constants resolved before any file is
  written, and a solution for order inside a level. The last item has no
  upstream precedent for CSS files.

## 8. Not determined

- Newer upstream issues or discussions about Turbopack (1.6).
- Whether a published doc states that runtime injection is for development
  only (2.3).
- Whether Turbopack keeps a given CSS file first and leaves `@layer` blocks
  in place (5b). Other tickets own this.
- The behaviour of 5(a) and 5(b) in a browser. The answers come from the
  source and the cascade specification; nothing was run.
- Whether the lightningcss pass in the upstream unplugin needs the full
  sheet (5c).
