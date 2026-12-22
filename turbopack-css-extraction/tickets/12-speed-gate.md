# 12 — Speed gate: measure the feature against the two baselines

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** Gate 4 of the spec. The speed fixture is built and served
with the feature, and the numbers are set beside the baselines of the webpack
plugin path and the PostCSS path.

**Blocked by:**

- 02 — Make the 5,000-module speed fixture and record the two baselines
- 09 — Build gate: sheet parity with the webpack plugin, and completeness on a
  warm cache
- 11 — Dev gate: a ledger that survives loss and load, and browser tests

**Read:**

- `../spec.md` — section "Gates", gate 4
- `guidelines/PERFORMANCE.md` in the repository — before you call a difference
  real

**Acceptance criteria:**

- [ ] Cold build, warm build, dev start, first load of a route and the full time
      of a style edit are measured with the feature, with the method of the
      baseline ticket
- [ ] The time between the JavaScript update and the CSS update in dev is
      measured, with 5,000 ledger entries
- [ ] The cost of the second loader visit in a build is reported apart from the
      compile time
- [ ] The table of three paths is written under a `## Result` heading in this
      ticket
- [ ] Green means build time and style-edit time are both lower than the webpack
      plugin path
- [ ] If red, the ticket status is `ready-for-human`, with the slowest step
      named. No workaround is built in this ticket
- [ ] Peak memory of the build and of the dev server is measured with the
      feature and set beside the baselines
- [ ] The time of one carrier run in a build is reported: the transfer of the
      rules graph, its evaluation, and the sheet build
