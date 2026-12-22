# 14 — Ship surface: the example app, the documents, and a draft reply for upstream

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**Note:** The draft reply is written by the agent and posted only by the
maintainer.

**What to build:** What a user and a later maintainer see. The Turbopack example
application uses `cssExtraction: 'carrier'` with no StyleX entry in its PostCSS
config, and its visual tests pass; the PostCSS example stays as the test of the
default path. The READMEs say how to turn the feature on, how to move from the
PostCSS setup and what the limits are; the glossaries have the new terms and the
ADR records why there are two transports. A draft reply for discussion 103420
states what works, what the second pass in dev costs and what one hook would
remove, with the measured numbers.

**Blocked by:**

- 05 — Examine `this.emitFile` and `text/css+isolated` on the Next.js canary
- 08 — Reach every module in a build: aliases, packages, both routers, extra
  roots
- 09 — Build gate: sheet parity with the webpack plugin, and completeness on a
  warm cache
- 11 — Dev gate: a ledger that survives loss and load, and browser tests
- 12 — Speed gate: measure the feature against the two baselines

**Read:**

- `../spec.md` — section "User Stories", stories 45 and 46
- `../spec.md` — sections "Public options" and "Further Notes"
- `../adr-draft.md` — as the source of the ADR
- `docs/agents/domain.md` in the repository — before you edit a glossary
- `../map.md` — section "Out of scope", for why the feature does not wait for a
  hook
- the `## Result` of tickets 01, 09, 11 and 12 — as the only source of numbers

**Acceptance criteria:**

Example application and visual tests:

- [ ] The example imports the carrier stylesheet in its root layout and has no
      StyleX entry in its PostCSS config
- [ ] The example's design-system package and its open-props package give their
      rules through the package options
- [ ] The visual tests of the example pass with no snapshot change, or each
      changed snapshot has a stated reason
- [ ] The example builds on 16.4.6 and on the catalog version
- [ ] The PostCSS example application is unchanged and its tests pass
- [ ] The example builds with `output: 'standalone'`, and the served page has
      the full sheet
- [ ] The example's PostCSS config has no StyleX entry and no source glob, and
      the PostCSS plugin package is not loaded in its build

Documents, glossary and ADR:

- [ ] The README of the Next.js plugin and of the Turbopack plugin describe each
      option of the feature with its default
- [ ] A migration section gives the steps from the PostCSS setup
- [ ] The known limits of the spec are stated, each with its remedy
- [ ] The measured numbers of the speed gate are quoted with their fixture and
      machine
- [ ] The glossaries have the graph transport, the ledger transport, the rules
      variant, the gather module, the rule ledger, the change stamp and the
      compile memo, each in the package that owns it, and the Turbopack plugin's
      glossary no longer says that nothing emits CSS
- [ ] The ADR for the two transports is in the repository's ADR directory with
      the next number
- [ ] A fact that a test or a script could check is not stated twice; the
      documents name the option and let the code hold its default
- [ ] The limit for a package with a `react-server` export condition is stated:
      the rules graph resolves with client conditions

Draft reply for the Next.js discussion (a file; the maintainer posts it):

- [ ] The draft states the mechanism in five sentences or fewer, with the
      measured numbers
- [ ] The draft names the one capability that would remove the second pass in
      dev, and the one that would remove the second loader visit in a build
- [ ] Every number in the draft is in a `## Result` section of a ticket
- [ ] The draft is a file beside the spec, and nothing is posted
