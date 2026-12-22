# 11 — Dev gate: a ledger that survives loss and load, and browser tests

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** The proof that dev is right. The dev sheet stays complete
when the ledger is lost, when many modules compile at one time, and when a
source file is deleted. Browser tests hold what a user sees: an edit to a style
shows with the component state kept, and a route opened for the first time is
styled.

**Blocked by:**

- 10 — Dev skeleton: a carrier sheet with HMR in `next dev`

**Read:**

- `../spec.md` — sections "Ledger transport" and "Gates", gate 3
- `../spec.md` — section "Testing Decisions"
- the dev-server tests of `packages/unplugin` in the repository — before you
  write a wait; a fixed pause and a fixture that watches the directory it writes
  were the two causes of flaky tests there

**Acceptance criteria:**

Ledger robustness (gate 3 on the real loaders):

- [ ] After the ledger is deleted and the Turbopack disk cache is kept, the next
      `next dev` runs every loader again and the sheet is complete
- [ ] The config wrapper creates a ledger with a new id when none exists and
      passes the id in the loader options
- [ ] 200 modules compiled at one time give a sheet with the rules of all 200
      with no further edit
- [ ] An entry is written by temp file and rename
- [ ] After a source file is deleted, its entry is dropped at the next sheet
      build
- [ ] `cleanBeforeBuild` removes the ledger before a build
- [ ] The results on 16.4.6 and on 16.5.3 are written under a `## Result`
      heading in this ticket
- [ ] If a check is red, the ticket status is `ready-for-human`
- [ ] After the ledger gets a new id, the carrier loader also runs again, and no
      cached sheet of the old ledger is served
- [ ] Two evaluations of the Next.js config in one run give one ledger id
- [ ] The ledger and the compile memo are outside the versioned Turbopack cache
      directory, which Turbopack removes as an old version

Browser tests:

- [ ] A test edits a style while a counter component holds a value; the new
      style shows and the value is unchanged
- [ ] A test opens a second route after start and checks its computed styles
- [ ] A test adds a new class through an edit and waits for its rule with a
      condition, not with a fixed pause
- [ ] The tests run for App Router and for Pages Router
- [ ] Each test passes 20 times in a row on a machine under load
