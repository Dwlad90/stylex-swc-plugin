# The StyleX upstream position and what correct rule order needs

Status: resolved
Type: research

## Question

What does StyleX upstream say and do about Turbopack, and what does a correct
StyleX stylesheet need if the CSS does not come from one global pass?

- The content and state of https://github.com/facebook/stylex/issues/1140 and
  linked work. Does upstream have, or plan, a Turbopack path without PostCSS?
- Which properties of the final stylesheet matter for correctness: priority
  order, deduplication, `@layer` use, constants and `defineVars` output?
  Which of them can be kept if rules arrive in more than one CSS file or in
  an order the tool does not control?
- What do `useCSSLayers` and the other `processStylexRules` options change
  about that?

Findings: `../research/03-stylex-upstream-and-rule-order.md`

## Answer

Full findings: `../research/03-stylex-upstream-and-rule-order.md`.

- Upstream #1140 is closed (2025-07-28), no Next.js plans. Upstream `main`
  (PR #2126, unreleased) adds a Turbopack loader, but its PostCSS plugin
  still collects the CSS. No path without PostCSS exists or is planned.
- `processStylexRules` names layers and counts `:not(#\#)` by the index of
  the levels present in one sheet, not by absolute level. Two sheets do not
  agree on `priority1`.
- Order between thousand-levels can survive many files (absolute level).
  Order inside a level cannot: default against `@media`, pseudo-class order,
  breakpoint order. `@layer` per level does not restore it.
- A repeated atomic rule is safe only where position does not matter. A late
  copy of a default rule beats an earlier `@media` rule of the same level.
- Global-only steps: constants (resolve, substitute, at-rule priority fix),
  the sort, the level index and header, dedupe.
- One global `processStylexRules` call fed by a rule store keeps everything.
