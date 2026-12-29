# Speed fixture

This command makes one Next.js application of 5,000 StyleX modules and measures
how fast each way to extract the CSS is:

- `webpack`: the webpack plugin of `@stylexswc/nextjs-plugin`.
- `postcss`: Turbopack with the loader and `@stylexswc/postcss-plugin`.
- `carrier`: Turbopack with `cssExtraction: 'carrier'`. The speed gate is for
  this leg.

The source text is the same for each leg. The environment variable `SPEED_LEG`
selects a leg in the config of the application, and each leg has its own output
directory. The `carrier` leg runs without the PostCSS config, because its setup
does not need one.

## Run

```sh
pnpm build                                         # the packages of this branch
pnpm exec playwright install --only-shell chromium # one time
pnpm speed:fixture measure --next 16.5.3 --output result.json
```

| Option          | Value                                                    | Default |
| --------------- | -------------------------------------------------------- | ------- |
| `--next`        | A version or a dist-tag. Required.                       |         |
| `--leg`         | `webpack`, `postcss` or `carrier`                        | all     |
| `--runs`        | The number of runs of each leg, 2 or more                | 5       |
| `--modules`     | The number of StyleX modules, from 10 to 90,000          | 5000    |
| `--token-files` | The number of them that only have tokens, from 2 to 1000 | 2       |
| `--seed`        | An integer from 0 to 4294967295                          | 1       |
| `--output`      | A file that gets the values of each run, JSON            | no file |
| `--keep`        | Keeps the temporary directory                            | off     |
| `--allow-load`  | Also accepts runs on a busy machine                      | off     |

To measure each leg on each Next.js version of the speed gate, give a directory
for the results. A version that fails does not stop the next one. Other options
go to `measure`, for example `--runs 3`.

```sh
pnpm speed:fixture:all ~/speed-results
```

To read the source of the application, write it to a new directory. The same
seed gives the same files. Only `measure` installs it: to get an application
that you can build, use `measure --keep`. The command removes
`postcss.config.mjs` for the `carrier` leg, and the last leg can leave it like
that.

```sh
pnpm speed:fixture generate --out /tmp/speed-app
```

The command packs the packages of this branch as the publish does. It installs
them with Next.js in a temporary directory, and it removes the directory at the
end. Nothing of the application is in the repository.

To test the command itself, use a small application:

```sh
pnpm speed:fixture measure --next 16.5.3 --modules 60 --runs 2 --allow-load
```

## What is measured

| Measure                        | From                                                           | To                                              |
| ------------------------------ | -------------------------------------------------------------- | ----------------------------------------------- |
| Cold build                     | The start of `next build`, no cache                            | The end of the process                          |
| Warm build                     | The start of a second `next build`, after an edit of one style | The end of the process                          |
| Dev start                      | The start of `next dev`, no cache                              | The first answer, for a static file             |
| First load                     | The request of the first route                                 | Each component of the route has its own style   |
| Style edit                     | The write of the file                                          | The browser shows the new style, with no reload |
| New JavaScript without its CSS | The browser runs the new JavaScript                            | The browser shows the new style                 |
| Edit of code                   | The write of the file, with no change of a style               | The browser runs the new code                   |
| Peak memory                    | All processes of the cold build or dev                         | The largest sum of their resident memory (`ps`) |

- Each module has a rule that no other module has: an `order` with a number, the
  marker. A build fails the measurement if a marker is not in the sheet, because
  a build that loses rules is fast for the wrong reason.
- The edit times are the medians of 7 edits of one client component.
- With `--token-files`, each more token file is in the workspace package, and
  some components import it. The `carrier` leg reads each token file again after
  a style edit, so this option shows the cost of many token files.
- Each component also imports one module that does not use StyleX and has an
  import of its own, because a real application has many of them. `--modules`
  does not count these.
- The type check is off. It takes the same time in each leg.
- The legs take turns, and each run changes their order. The first run of each
  leg is not counted.
- "Ready" of Next.js is not the end of the start, because Next.js writes it
  before it loads the config.

The edit times and the memory of dev are measured two times: after one route
is open, and again after the server compiled each route. The second time, the
page must have the rule of each module, so the sheet of dev has its full size.
The `webpack` leg does not do the second part, because its dev server takes too
long for 50 routes.

## The speed gate

If all three legs are measured on a quiet machine, the command prints a verdict.
It is green if the `carrier` leg is faster than each other leg in the cold
build, in the warm build and in the style edit, with one exception below. After
each route is compiled, the edit must be faster than with the `postcss` leg. A
leg is faster only if its slowest run is faster than the fastest run of the
other leg.

The exception: in a cold build, the median of the `carrier` leg can be at most
10% above the median of the `postcss` leg. Both legs compile each module there,
so a clear difference is not expected.

## Results

The median of 5 runs, with 5,000 StyleX modules and Next.js 16.5.3. The README of
`@stylexswc/nextjs-plugin` links to this table.

| Measure                                 | webpack plugin | PostCSS setup | Carrier setup |
| --------------------------------------- | -------------- | ------------- | ------------- |
| Cold build                              | 54.48 s        | 9.45 s        | 9.60 s        |
| Warm build after one style edit         | 36.48 s        | 3.94 s        | 3.29 s        |
| First load of a route in dev            | 3.19 s         | 3.80 s        | 1.36 s        |
| Style edit to the browser               | 679 ms         | 178 ms        | 79 ms         |
| Style edit, all routes compiled         | not measured   | 192 ms        | 154 ms        |
| New JavaScript without its CSS          | 74 ms          | 2 ms          | 22 ms         |
| The same, all routes compiled           | not measured   | 2 ms          | 100 ms        |
| Dev start                               | 0.99 s         | 0.69 s        | 0.71 s        |
| Peak memory of dev, all routes compiled | not measured   | 3.71 GiB      | 3.66 GiB      |

The cold builds of the `postcss` and `carrier` legs are equal here, because their
ranges overlap. On Next.js 16.4.6, a cold build of the `carrier` leg was 6%
slower than one of the `postcss` leg, at commit `982025dd5`: 12.33 s and 11.67 s.

Measured on 2026-12-24, at commit `510bfe917`, with an Apple M1 Max (10 cores, 64
GiB), Node.js 24.22.1 and React 19.3.1.

## A quiet machine

Before each run, the command reads the process table for 5 seconds. It waits
while other programs use more than 20% of all CPU cores. It also reads the table
during the run, and it discards a run that had more load than that in one of its
phases, for example in the warm build. An open desktop uses about 10%.

Memory pages that two processes share count two times, so the peak memory is
useful to compare the legs, and not as an absolute number.

The command needs `ps`, so it does not run on Windows. On Linux, `ps` gives the
CPU time in full seconds, so the check of the load is less exact there.

## Files

| Path                                   | Content                                            |
| -------------------------------------- | -------------------------------------------------- |
| `run.mjs`                              | The command                                        |
| `measure-all.sh`                       | All legs on each version of the speed gate         |
| `application.mjs`                      | The source text of the application, from a seed    |
| `setup.mjs`                            | The legs and the config files of the application   |
| `lib/install.mjs`                      | Packs our packages and installs the application    |
| `lib/measure.mjs`                      | The order of the runs, and the wait for idle       |
| `lib/build.mjs`                        | The build times                                    |
| `lib/dev.mjs`                          | The dev server times                               |
| `lib/monitor.mjs`                      | Memory, and the load of other programs             |
| `lib/prepare.mjs`                      | Clears the caches, and sets the PostCSS config     |
| `lib/statistics.mjs`, `lib/report.mjs` | The median, the range, the table and the verdict   |
| `speed-fixture.test.mjs`               | Tests that need no Next.js, in `pnpm test:scripts` |

To add a leg, add it to `LEGS` and to the config files in `setup.mjs`. If it
needs one more of our packages, add that to `lib/install.mjs`. The processes,
the dev server and the command line helpers come from `scripts/lib`.
