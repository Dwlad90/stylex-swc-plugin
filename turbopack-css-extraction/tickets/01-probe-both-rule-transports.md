# 01 — Probe both rule transports on bare fixtures, and keep the probes as a canary

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** Two small Next.js fixtures with no StyleX prove or refute the
two rule transports before any package changes. The graph probe: a loader on one
CSS file calls `importModule` on a gather module, which lists route files
through `import.meta.glob` with a query, and a terminal rule answers the query
with a data module. The ledger probe: a loader on JavaScript files writes one
file per module under the dist cache and a change stamp at the project root, and
a loader on one CSS file reads the stamp through the tracked file read and then
the directory. In both, the emitted CSS shows what came back. The two probes are
independent; a red one does not stop the other. When both are green, the same
fixtures become a scheduled check against the floor, the current release and the
canary of Next.js.

**Blocked by:** None — can start immediately.

**Read:**

- `../spec.md` — section "Gates", gate 1, and "Graph transport"
- `../research/09-collect-rules-through-the-module-graph.md` — before you write
  the fixture; its section 6 describes this probe
- `../research/01-turbopack-loader-surface.md` — when a loader API or a rule
  condition does not behave as the spec says
- `../spec.md` — section "Ledger transport" and "Gates", gate 3
- `../research/07-store-and-carrier-under-turbopack.md` — before you write the
  fixture; it names the tracked-read order and the watcher batch times
- `../spec.md` — section "Further Notes", "What the design depends on"
- `guidelines/SCRIPTS.md` in the repository — before you add a script or a CI
  job

**Acceptance criteria:**

Graph transport probe (gate 1):

- [ ] The fixture builds with Turbopack on Next.js 16.4.6 and on 16.5.3, and the
      emitted CSS holds the data of every route file
- [ ] The same result holds for a fixture with App Router only, with Pages
      Router only, and with both routers
- [ ] Two data modules that import each other resolve, and the result has both
- [ ] A data module that throws gives a build error that names its source file
- [ ] A user module with a top-level side effect is in the graph, and the side
      effect is not seen in the loader process
- [ ] A data module that the gather module reaches only through an import with
      no used binding is tested, and the result says if Turbopack kept it
- [ ] The result of each check, per Next.js version, is written under a `##
      Result` heading in this ticket
- [ ] If a check is red, the ticket status is `ready-for-human` and no build
      ticket starts; the build fallback ticket states what happens next
- [ ] The checks run with the default loader runtime and with
      `experimental.turbopackPluginRuntimeStrategy: 'workerThreads'`
- [ ] The fixture runs on the Windows CI leg, and the form of each generated
      specifier that works there is recorded

Ledger transport probe (gate 3 mechanics):

- [ ] In `next dev` on 16.4.6 and on 16.5.3, an edit to a module changes the CSS
      in the browser with no full reload
- [ ] An edit that leaves the module's data the same writes no stamp, and the
      CSS loader does not run
- [ ] After the directory is deleted and dev starts again with a new id in the
      loader options, every JavaScript loader runs again
- [ ] With the id unchanged and a warm disk cache, the test records whether the
      loaders run, so the role of the id is shown and not assumed
- [ ] 200 modules compiled at one time give CSS that lists all 200 with no
      further edit
- [ ] The time from the stamp write to the CSS update in the browser is recorded
      for a stamp at the project root and for a stamp under `node_modules`
- [ ] The result of each check, per Next.js version, is written under a `##
      Result` heading in this ticket
- [ ] If a check is red, the ticket status is `ready-for-human` and the dev
      tickets do not start
- [ ] The checks run with the default loader runtime and with
      `experimental.turbopackPluginRuntimeStrategy: 'workerThreads'`
- [ ] The Next.js config is evaluated more than one time in a run; the test
      records how many times, and the id is the same each time

Canary, only after both probes are green:

- [ ] One command runs both probes against a named Next.js version
- [ ] A scheduled CI job runs them against the floor, the current release and
      the canary
- [ ] A red canary run does not block a pull request; a red floor or current run
      does
- [ ] The job reports which check failed and on which version
