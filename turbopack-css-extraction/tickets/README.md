# Ticket drafts: StyleX CSS extraction under Turbopack

These are drafts. None is published to GitHub. They are in `tickets/` and not
in `issues/`, because `issues/` holds the map's decision tickets with the
same numbers. Move a draft to `issues/` when it is approved.

The feature spec is [spec.md](../spec.md). Each ticket names the spec
section to read.

A merged ticket groups its acceptance criteria under labels. Do the groups
in the order they are listed.

| No. | Title                                                                              | Blocked by         | Status          |
| --- | ---------------------------------------------------------------------------------- | ------------------ | --------------- |
| 01  | Probe both rule transports on bare fixtures, and keep the probes as a canary       | none               | ready-for-human |
| 02  | Make the 5,000-module speed fixture and record the two baselines                   | none               | needs-triage    |
| 03  | Return the import list from `transform()`                                          | none               | needs-triage    |
| 04  | One sheet builder for loaders, and the config surface of the feature               | none               | needs-triage    |
| 05  | Examine `this.emitFile` and `text/css+isolated` on the Next.js canary              | none               | needs-triage    |
| 06  | Build skeleton: a carrier sheet from `next build` in App Router                    | 01, 03, 04         | needs-triage    |
| 07  | One compile per module: the compile memo                                           | 06                 | needs-triage    |
| 08  | Reach every module in a build: aliases, packages, both routers, extra roots        | 06                 | needs-triage    |
| 09  | Build gate: sheet parity with the webpack plugin, and completeness on a warm cache | 07, 08             | needs-triage    |
| 10  | Dev skeleton: a carrier sheet with HMR in `next dev`                               | 01, 04             | needs-triage    |
| 11  | Dev gate: a ledger that survives loss and load, and browser tests                  | 10                 | needs-triage    |
| 12  | Speed gate: measure the feature against the two baselines                          | 02, 09, 11         | needs-triage    |
| 13  | Fail loudly on a rule the graph missed and on a carrier that nobody imports        | 09, 11             | needs-triage    |
| 14  | Ship surface: the example app, the documents, and a draft reply for upstream       | 05, 08, 09, 11, 12 | needs-triage    |
| 15  | Build fallback: the ledger transport with the deferred-entries barrier             | 04, 10             | backlog         |
