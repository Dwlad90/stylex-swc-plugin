# Turbopack probes

These probes test Next.js, not StyleX. They prove the two behaviours that CSS
extraction under Turbopack depends on:

- **Graph transport** (`next build`): a loader on a CSS file gets the route
  files in its options, and follows the imports itself. It finds each file with
  `this.getResolve`, for the browser and for the server, and reads it. In a
  build with a disk cache, a changed file or a changed option runs the loader
  again.
- **Ledger transport** (`next dev`): a loader on JavaScript files writes one
  file for each module, and then a change stamp. A loader on a CSS file reads
  the stamp through the tracked read of Turbopack, and then reads all the files.

In both, the CSS that Next.js gives to the browser shows what came back. No
probe uses a StyleX package, so a red probe is not a defect of the compiler.

## Run

```sh
pnpm exec playwright install --only-shell chromium # one time, for the ledger probe
pnpm probe:turbopack --next 16.4.6
```

| Option      | Value                                | Default |
| ----------- | ------------------------------------ | ------- |
| `--next`    | A version or a dist-tag. Required.   |         |
| `--probe`   | `graph` or `ledger`                  | both    |
| `--runtime` | `childProcesses` or `workerThreads`  | both    |
| `--keep`    | Keeps the temporary directory        | off     |
| `--summary` | A file that gets the Markdown report | no file |

The command installs Next.js in a temporary directory, so the catalog and the
lockfile of this repository do not decide the version. It removes the directory
at the end. To examine a red run, use `--keep`: the directory has each project,
its output and the log of the loaders.

The install refuses a version that is less than three days old, as this
repository does. A dist-tag such as `canary` then gives the newest version that
is old enough.

## Read the result

- `pass` and `FAIL`: the design needs this behaviour. A `FAIL` gives exit code 1.
- `info`: an observation. It has no wrong answer, but a later design decision
  can use it.

The ledger probe measures time. Do not run other heavy work at the same time if
you need these numbers.

## Things that can mislead you

- Next.js changes `turbopackPluginRuntimeStrategy: 'workerThreads'` back to
  `childProcesses` on Node.js 24.13.1 and later. It prints only a warning. The
  probes use `forceWorkerThreads`, and the carrier loader reports the runtime
  that it sees.
- `next dev` writes its disk cache some seconds after the last change. A server
  that stops earlier leaves a cold cache, and the next start then runs each
  loader. The ledger probe waits for the write.
- The feature does not support builds on Windows yet, because no test builds a
  StyleX project there. The nightly job runs the graph probe on Windows. A green
  result shows that Next.js does there what this probe tests, and not that the
  feature works.
- While other programs write many files, `next dev` can lose an update, or show
  it much later. A failed edit check in the ledger probe can have this cause.
  Run the probe again on a quiet machine before you look for a change in
  Next.js.

## Files

| Path                                     | Content                                            |
| ---------------------------------------- | -------------------------------------------------- |
| `run.mjs`                                | The command                                        |
| `graph-probe.mjs`, `graph-fixtures.mjs`  | The graph checks and their projects                |
| `ledger-probe.mjs`, `ledger-fixture.mjs` | The ledger checks and their project                |
| `loaders/`                               | The loaders and the config that run in Next.js     |
| `lib/`                                   | Install, processes, dev server, browser and report |
| `turbopack-probes.test.mjs`              | Tests that need no Next.js, in `pnpm test:scripts` |

The [speed fixture](../speed-fixture/README.md) also uses the helpers in `lib/`.
