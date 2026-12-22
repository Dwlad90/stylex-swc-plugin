# 02 — Make the 5,000-module speed fixture and record the two baselines

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** A generator makes one Next.js application of 5,000 StyleX
modules that can build with the webpack plugin, with the PostCSS setup under
Turbopack, and later with the feature. The numbers for the first two are
measured now, so the target of the feature is a number before the feature
exists. A fixture that only the feature can build would prove nothing.

**Blocked by:** None — can start immediately.

**Read:**

- `../spec.md` — section "Gates", gate 4
- `guidelines/PERFORMANCE.md` in the repository — before you choose how to time
  a run

**Acceptance criteria:**

- [ ] One command generates the fixture, and the same seed gives the same files
- [ ] The fixture has shared atomic rules, pseudo-classes, media queries,
      `defineVars`, `defineConsts` in a media query, a workspace package, server
      components and client components
- [ ] The fixture is generated output and is not committed
- [ ] For the webpack plugin path and for the PostCSS path, these are measured:
      cold build, warm build, dev start, first load of a route, and the full
      time of a style edit
- [ ] Each leg has more than one run, on a machine that was checked for idle
      load first, and the spread is recorded
- [ ] The numbers and the machine are written under a `## Result` heading in
      this ticket
- [ ] Peak memory of the build and of the dev server is measured for both paths,
      because the reported problem includes out-of-memory failures
