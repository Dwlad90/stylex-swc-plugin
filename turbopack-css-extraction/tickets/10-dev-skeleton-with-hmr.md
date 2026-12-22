# 10 — Dev skeleton: a carrier sheet with HMR in `next dev`

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** The first end-to-end path in dev. With `cssExtraction:
'carrier'`, `next dev` serves a stylesheet with the rules of every module
compiled so far, and a style edit reaches the browser with no full reload. The
JavaScript loader writes the rule ledger and the change stamp, and the carrier
loader reads them and builds the sheet.

**Blocked by:**

- 01 — Probe both rule transports on bare fixtures, and keep the probes as a
  canary
- 04 — One sheet builder for loaders, and the config surface of the feature

**Read:**

- `../spec.md` — section "Ledger transport"
- the `## Result` of the ledger probe ticket — first; a check that was red there
  changes this design

**Acceptance criteria:**

- [ ] A page of the test application is styled in `next dev`, in App Router and
      in Pages Router
- [ ] A style edit changes the page with no full reload
- [ ] Rules of a server component and of a server-only module are in the sheet
- [ ] An edit that changes no rule writes no change stamp
- [ ] A second route opened later gets its styles with no restart
- [ ] The ledger and the stamp are in generated locations that stay out of git
      with no action from the user
- [ ] Loader tests cover the ledger entry write and the stamp rule
