# 13 — Fail loudly on a rule the graph missed and on a carrier that nobody imports

**Status:** needs-triage

Intended status: ready-for-agent after the proposal is approved. This file is a
draft.

**Note:** This ticket adds behaviour that the spec does not have. It needs
approval before it starts.

**What to build:** A proposal that is not in the spec. Today a module that the
graph transport does not reach gives a page with a missing style and no message.
In a build the JavaScript loader still runs for every module that is bundled, so
it can record which modules gave rules. After compilation, a check compares that
record with the modules that the gather module collected. A module in the first
set and not in the second is a missed module: the build fails, names it, and
names `extractionRoots` or `extractionPackages` as the remedy. The same check
reports a carrier loader that never ran, which means the carrier stylesheet is
not imported.

**Blocked by:**

- 09 — Build gate: sheet parity with the webpack plugin, and completeness on a
  warm cache
- 11 — Dev gate: a ledger that survives loss and load, and browser tests

**Read:**

- `../spec.md` — section "Further Notes", "Known limits to document" and "Points
  that wait for a ruling"
- `../research/07-store-and-carrier-under-turbopack.md` — before you rely on
  `compiler.runAfterProductionCompile`; it states when the hook runs and what a
  warm cache skips

**Acceptance criteria:**

- [ ] A module with rules that is reached only through a computed dynamic import
      fails the build with a message that names the module and the remedy
- [ ] With the remedy applied, the same build is green
- [ ] An application that does not import the carrier stylesheet fails the build
      with a message that says so
- [ ] A warm build gives the same verdict as a cold build of the same source
- [ ] One option turns the failure into a warning
- [ ] The check adds no compile and no walk over sources
