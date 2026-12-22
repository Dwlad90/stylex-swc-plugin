# 09 — Build gate: sheet parity with the webpack plugin, and completeness on a warm cache

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** The proof that the build is right. A user moves the sheet
options from the PostCSS config to the plugin options and gets the sheet that
the webpack plugin makes: one test builds the same source with both and compares
the sheets, with layers on and off. Then gate 2 of the spec on the real loaders:
a build with a warm Turbopack disk cache ships the same sheet that a cold build
of the same source ships.

**Blocked by:**

- 07 — One compile per module: the compile memo
- 08 — Reach every module in a build: aliases, packages, both routers, extra
  roots

**Read:**

- `../spec.md` — section "Testing Decisions", sheet parity
- `../research/03-stylex-upstream-and-rule-order.md` — when two sheets differ
  and you must tell an order defect from a superset difference
- `../spec.md` — section "Gates", gate 2
- `../research/07-store-and-carrier-under-turbopack.md` — when a warm build is
  stale; it explains what the disk cache restores

**Acceptance criteria:**

Sheet options and parity:

- [ ] `useCSSLayers` on and off each give the sheet of the webpack plugin for
      the same source and options
- [ ] Each other sheet option of the webpack plugin is passed to the sheet
      builder and has a test
- [ ] The comparison is by CSS rules and class names in order, not by the bytes
      of a bundle
- [ ] The compared source has pseudo-classes of equal specificity, media
      queries, `defineVars`, `createTheme`, `defineConsts` in a value and in a
      media query, `keyframes`, `positionTry` and `viewTransitionClass`
- [ ] The user's other PostCSS plugins still run on the emitted sheet, shown by
      one test with autoprefixer
- [ ] A difference that comes from the superset property is listed in the test
      with its reason, and there is no other difference
- [ ] The compared sheet is the CSS that Next.js emits, after Lightning CSS; any
      change that Lightning CSS makes to `:not(#\#)`, to `@layer` or to number
      precision is listed with its effect

Completeness on a cold and a warm cache (gate 2):

- [ ] A cold build gives the rule set of the webpack plugin for the same
      application
- [ ] After one module's style is edited, a warm build has the new rule and does
      not have the old rule of that module
- [ ] After one module is deleted, a warm build is green and has no rule that
      only that module used
- [ ] After one route file is added, a warm build has its rules
- [ ] After the compile memo is deleted and the Turbopack cache is kept, a warm
      build gives the same sheet
- [ ] The results on 16.4.6 and on 16.5.3 are written under a `## Result`
      heading in this ticket
- [ ] If a check is red, the ticket status is `ready-for-human`; the build
      fallback ticket states what happens next
