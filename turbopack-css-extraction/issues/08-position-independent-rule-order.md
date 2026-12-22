# Can StyleX rules keep their order without a position in one sheet

Status: resolved
Type: research

## Question

For the "`data:` URL per module" family: is there an encoding that makes the
cascade independent of file order and of repeated rules, with layers and
without layers?

- What is the full value space of a StyleX priority: property levels,
  pseudo-class and pseudo-element values, at-rule values, and their sums? Is
  the set of sub-level values closed?
- How does upstream order two media rules of the same priority (the
  breakpoint order), and can that be made absolute?
- Can a rule that uses a `defineConsts` value in an at-rule be emitted per
  module at all?
- What does upstream runtime injection (`inject.js`) do for each of these?
- Under Turbopack, can one small CSS module (a layer-order header) be made
  to load before every other StyleX CSS module in every chunk?

Findings: `../research/08-position-independent-rule-order.md`

## Answer

Findings: `../research/08-position-independent-rule-order.md`.

- Order key: level, natural specificity, exact priority (with width key),
  text. Only the last two need a position. An at-rule already adds a class
  copy, so a plain rule never hides a conditional one (corrects 03).
- Priority: closed set of shares, open set of sums; no depth or level limit.
- With `@layer`: a nested layer path per key, lists repeated in each
  module, no header; covers priority and `px` width order. Unverified.
- Without `@layer`: specificity steps from a closed table, 100-400 bytes
  per conditional rule; width order only with a breakpoint table.
- Impossible per module: a `defineConsts` at-rule, exact parity for ties
  (text order), the dense level index.
- Runtime injection needs one sheet. Turbopack guarantees no first header.
