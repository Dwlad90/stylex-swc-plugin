# 01 — Probe both rule transports on bare fixtures, and keep the probes as a canary

**Status:** ready-for-human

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

- [x] The fixture builds with Turbopack on Next.js 16.4.6 and on 16.5.3, and the
      emitted CSS holds the data of every route file
- [x] The same result holds for a fixture with App Router only, with Pages
      Router only, and with both routers
- [x] Two data modules that import each other resolve, and the result has both
- [x] A data module that throws gives a build error that names its source file
      (accepted with a limit, see the decision in the result)
- [x] A user module with a top-level side effect is in the graph, and the side
      effect is not seen in the loader process
- [x] A data module that the gather module reaches only through an import with
      no used binding is tested, and the result says if Turbopack kept it
- [x] The result of each check, per Next.js version, is written under a `##
      Result` heading in this ticket
- [x] If a check is red, the ticket status is `ready-for-human` and no build
      ticket starts; the build fallback ticket states what happens next
- [x] The checks run with the default loader runtime and with
      `experimental.turbopackPluginRuntimeStrategy: 'workerThreads'`
- [ ] The fixture runs on the Windows CI leg, and the form of each generated
      specifier that works there is recorded

Ledger transport probe (gate 3 mechanics):

- [x] In `next dev` on 16.4.6 and on 16.5.3, an edit to a module changes the CSS
      in the browser with no full reload
- [x] An edit that leaves the module's data the same writes no stamp, and the
      CSS loader does not run
- [x] After the directory is deleted and dev starts again with a new id in the
      loader options, every JavaScript loader runs again
- [x] With the id unchanged and a warm disk cache, the test records whether the
      loaders run, so the role of the id is shown and not assumed
- [x] 200 modules compiled at one time give CSS that lists all 200 with no
      further edit
- [x] The time from the stamp write to the CSS update in the browser is recorded
      for a stamp at the project root and for a stamp under `node_modules`
- [x] The result of each check, per Next.js version, is written under a `##
      Result` heading in this ticket
- [x] If a check is red, the ticket status is `ready-for-human` and the dev
      tickets do not start
- [x] The checks run with the default loader runtime and with
      `experimental.turbopackPluginRuntimeStrategy: 'workerThreads'`
- [x] The Next.js config is evaluated more than one time in a run; the test
      records how many times, and the id is the same each time

Canary, only after both probes are green:

- [x] One command runs both probes against a named Next.js version
- [~] A scheduled CI job runs them against the floor, the current release and
  the canary
- [~] A red canary run does not block a pull request; a red floor or current run
  does
- [~] The job reports which check failed and on which version

## Result

Commits `479195e06` (the probes) and `7cbde847d` (the CI job), on
`feat_turbopack-css-extraction`, not pushed. The command is
`pnpm probe:turbopack --next <version>`; the README is in
`scripts/turbopack-probes/`. Measured on macOS arm64 with Node.js 24.22.1 and
React 19.3.1. Each version has 51 passed checks and no failed check.

### What a person must do

**Push the branch and open a pull request that is not a draft.** The workflow
does not run for a push to a branch or for a draft. No run of the job exists. The
Windows criterion is thus open, and the three criteria about the job are
configured but not proved.

### Decision: the error text (accepted on 2026-12-22)

Next.js does not name the source file when a data module throws in its own code.
It names the file when the loader of the data module fails. This is accepted: we
make the whole data module, so ticket 06 throws in the loader, or puts the path
in the message.

No design check is red, so tickets 06 and 10 do not need the fallback.

### Graph transport

The result is the same for `childProcesses` and for worker threads.

| Check                                                       | 16.4.6  | 16.5.3  | canary.26 |
| ----------------------------------------------------------- | ------- | ------- | --------- |
| App Router, Pages Router, and both: CSS has all the data    | pass    | pass    | pass      |
| Two data modules that import each other                     | pass    | pass    | pass      |
| No user code runs in the loader process (with a control)    | pass    | pass    | pass      |
| A failed loader of a data module: the error names the file  | pass    | pass    | pass      |
| A data module that throws: the build stops                  | pass    | pass    | pass      |
| A data module that throws: the error names the file         | **no**  | **no**  | **no**    |
| Import with no used binding, usual package                  | kept    | kept    | kept      |
| Import with no used binding, `"sideEffects": false` package | removed | removed | removed   |

Specifiers on macOS (Windows is open):

| Form                                                      | Works                                        |
| --------------------------------------------------------- | -------------------------------------------- |
| `import`: relative                                        | yes                                          |
| `import`: absolute path, file URL, relative with `\`      | no                                           |
| `import.meta.glob`: relative, or `/` as the project       | yes                                          |
| `import.meta.glob`: `/` as the Turbopack root             | no, and it gives an empty list with no error |
| `importModule`: absolute path (both separators), relative | yes                                          |

### Ledger transport

| Check                                               | 16.4.6     | 16.5.3     | canary.26  |
| --------------------------------------------------- | ---------- | ---------- | ---------- |
| An edit changes the CSS with no full reload         | pass       | pass       | pass       |
| An edit with the same data: no stamp, no CSS loader | pass       | pass       | pass       |
| Deleted ledger, new id: each JavaScript loader runs | pass       | pass       | pass       |
| Same id, warm cache: loader runs                    | 0          | 0          | 0          |
| 200 modules at one time are all in the sheet        | pass       | pass       | pass       |
| Stamp at the project root to the browser, median    | 44-45 ms   | 48-53 ms   | 40-45 ms   |
| Stamp under `node_modules` to the browser, median   | 223-234 ms | 229-234 ms | 229-237 ms |
| Config evaluations in one `next dev` / `next build` | 1 / 2      | 1 / 1      | 1 / 1      |

Each median is from 7 edits, while the three versions ran at the same time. They
support "about 45 ms against about 230 ms", and no comparison of versions.

The id was the same in each evaluation. The criterion says that the config is
evaluated more than one time in a run. That was true only for `next build` on
16.4.6, so the probe also compares the ids of two servers and of a build.

### Facts for the later tickets

- **06, 08:** the query rule must match every file that can get the query, and
  must be before the carrier rule. If the carrier rule answers a request for the
  carrier with the query, the carrier waits for itself. `next build` then stops
  with no message and never ends. Seen on 16.5.3; not tried on 16.4.6.
- **08:** a package with `"sideEffects": false` loses a module that is imported
  with no used binding. Its rules are then not in the graph.
- **04, 10:** Next.js changes `workerThreads` back to `childProcesses` on Node.js
  24.13.1 and later, with only a warning. The probes thus use
  `forceWorkerThreads`, not the value that the criterion names.
- **11:** `next dev` writes its disk cache some seconds after the last change,
  and a stop does not write it. A test of a warm start must wait for the write.
- **11:** after a deleted ledger, 16.4.6 can load the page two times. Next.js
  reloads when a chunk changes between the server render and the HMR connection.
- **11, open question:** the check "an edit changes the CSS" failed one time, in
  a run that changed the ledger id on purpose while three other probes ran. It
  was not a reload. The old check did not record more, so a late or a lost
  update is possible. It did not occur again in 56 dev server starts with 336
  edits. The check now names its cause.

The review is in [review-01.md](../review-01.md).
