# Performance Policy

Commands: [Scripts](./SCRIPTS.md).

## What blocks

Only release comparisons block: paired same-runner, same-process
`bench:revisions` + `bench:verdict` on every published target, plus
`bench:budget` on `x86_64-unknown-linux-gnu` once its ceilings are seeded
([Budget](#budget)). PR paired comparisons and the
`github-action-benchmark` history are advisory. Cross-run noise is ~16% on
hosted Linux and ~34% on `x86_64-apple-darwin`, too coarse for a 10-20%
regression.

## The allocator a bench measures

The published addon runs mimalloc on all eight targets. `swc_malloc` selects it
for the six targets that are not musl. The addon names mimalloc directly for
`x86_64-unknown-linux-musl` and `aarch64-unknown-linux-musl`, because
`swc_malloc` declines every musl target.

A criterion bench measures the system allocator unless it links the same crate.
A manifest entry is not enough. Add `use swc_malloc as _;` to the bench file.

Every bench in the workspace has that line.
`every_bench_says_which_allocator_it_measures`, in the addon's own test module,
fails when a new bench has neither that line nor an `ALLOCATOR: system` note
that gives the reason.

A bench built for musl still measures the system allocator. No bench runs on
musl today.

**Numbers taken before this rule do not compare with numbers taken after it.**
Re-baseline first, then compare.

## Subjects

- PR base: merge-base with `origin/develop`, built in an isolated worktree.
- Release base: the exact previous npm package, verified by resolved version
  and a real native load.
- Release candidate: the artifacts being published, never a rebuild.
- Every subject must produce non-zero rules for every fixture before timing, so
  a broken no-op subject cannot look fast. Never register a zero-rule fixture.

Gates read validated `*.v1.json` only, never `output.json`'s `extra` string.
Measurement jobs hold `contents: read`; the PR comment comes from a separate
default-branch `workflow_run` reporter that validates the artifact instead of
running PR code.

The reporter binds an artifact to its source run by run id, PR number and the
head SHA the run merged -- the only fields it can rederive from the
`workflow_run` event. The merge commit and the merge-base are recorded as
provenance, not asserted. Staleness is decided by the head SHA alone: a
comparison against `merge-base(develop, head)` stays valid when the base branch
moves, so dropping the report then would only hide a valid result.

## Verdict

Per fixture: median of per-round `candidate_p50 / base_p50`, bootstrapped with a
deterministic seed. Lower bound >= 1.10 warns; >= 1.20 flags and retries the
flagged fixtures once; a reproduced breach fails. Upper bound <= 0.50 warns (an
impossible improvement means a broken benchmark). Warnings never block.

Testing the lower bound makes the real trigger points ~1.11x (warn) and ~1.21x
(fail); the CI half-width is ~0.5-1% at 10 rounds. This under-reports rather
than blocking on noise. Do not "fix" it by comparing point estimates.

Do not use `p50 +/- tinybench.moe`: it is the standard error of the mean, not a
p50 interval. tinybench 6 has no p95; use the tested quantile helper over
retained samples, never display strings.

## Sampling

10 rounds, 300 ms standard time budget, 100 ms warmup, 2 heavy iterations,
10000 resamples, 95% one-sided, batch size 1. ~5.5 min per leg.

Resolution comes from the round count, which the bootstrap resamples; samples
inside one round only sharpen that round's median. **Buy sensitivity with
rounds, never with per-round time.** Fast fixtures get batching -- 0.10 ms to
0.30 ms must stay detectable -- never an absolute-delta exemption.

Measured on one machine at these values: 0/22 false positives same-vs-same,
18/20 warned on a 1.08-1.19x regression (the 2 misses were truly under 1.10),
20/20 flagged at 1.5-2.3x.

## Writing a bench

**A bench that touches the transform must run inside `GLOBALS.set`.**
`parse_and_normalize_program` and `StyleXTransformBuilder::into_pass` both call
`Mark::new()`, which panics outside a `GLOBALS` scope. The panic does not
surface: the code frame is a diagnostic aid behind a panic boundary, so the
bench still reports a number -- it times a panic and its unwind instead of the
work, and reports a regression in the swallowed path as an improvement. That
mistake inflated one attribution of the debug path by 3.6x before it was
caught. Set it once around the whole benchmark function, as the benches under
`crates/stylex-transform` and `crates/stylex-evaluator` do.

Assert what the bench is measuring, in the bench. A refusal, a deopt, a
swallowed panic and a cache hit are all fast, and a curve that flattens because
the work stopped happening is indistinguishable from a win. Every bench in the
workspace panics unless its subject produced the output it exists to time -- a
fold that reached the expected value, a `dev` transform that resolved one
`file:line` per style, a parser that accepted its input.

`every_bench_asserts_what_it_measures`, beside the allocator check in the
addon's own test module, fails when a bench file carries no check at all. A
bench that times something no check can read writes `ASSERTIONS: none` with the
reason, the way a bench that measures the system allocator writes
`ALLOCATOR: system`. Silence is what both refuse.

**Put the check outside `b.iter`.** A check inside the timed closure adds to
the measurement and starts a new series. Every input in these benches is fixed,
so one answer outside speaks for every iteration; only a result that varies per
iteration needs a check inside. Keep an inside check cheap -- a discriminant or
a length, never a full equality against a built expected value.

**A check that only names a refusal is fine, as long as it names it.** Three
benches in `token_parser_bench.rs` time an error path on purpose and their
names say so. Each states the answer it expects, so a parser that starts
answering `Ok` cannot pass as a win.

The rule earns its place. Six bench files once held 179 measurements and no
check between them, and three of those measurements were already timing
nothing: two built an empty `Transform`, and one was named for right-to-left
flipping it never did. Adding the checks then found nine more -- a percentage
handed to a `<length>` parser, `2π rad` handed to an angle parser, and six
box shadows written without the colour the syntax requires. None was reported
by a bench. A person reading the numbers found the first three, and the checks
found the rest.

Both configurations are worth watching, and they are watched separately. `dev`
implies `debug`, and `debug` turns on the `file:line` annotation on `$$css`,
which costs several times the whole production transform; the two cannot be
compared against each other. `benchmark/lib/config.ts` therefore keeps
`dev: false` as the shared shape, and a fixture opts into the other one with
`"dev": true` in `benchmark/fixtures.v1.json`. Never flip the shared option: it
moves every trend series in the repo at once.

Every other development or compatibility feature is priced the same way, through
an `"options"` map on the fixture that asks for it -- the debug data prop and
dev class names, unminified keys, reading the source off disk, legacy
shorthand expansion, the logical-property polyfill and RTL comments,
`px`-to-`rem`, media query ordering, and the two enum-valued options. The keys
are an allowlist in `benchmark/lib/types.ts`; a manifest naming anything else
fails to load rather than being measured under the shared shape while claiming
otherwise.

**Every key in a fixture's option map must change what the compiler emits.** The
per-entry check below is not enough: an entry passes it as soon as _one_ key
moves the output, which let an entry named for a chained input source map price
`dev: true` while carrying a map that made no difference at all — nor did a
garbage one. `fixtures.test.ts` therefore varies one key at a time.

A boolean key is **flipped**, not dropped, and that is the whole of what the
check asks. Dropping would reject a key that restates a default —
`enableDebugDataProp` is already on under `debug`, `useRealFileForSource` under
`dev` — and an entry is entitled to name the option it exists to measure rather
than leave a reader to know the defaults. What must not pass is an option the
compiler does not react to at all, which is what flipping catches. A key whose
value is not a boolean has no flip and is dropped instead, which is how the
inert input source map was found.

Of `enableLogicalStylesPolyfill`, `enableLegacyValueFlipping` and
`enableLTRRTLComments`, only the middle one changes anything on the RTL fixture,
so it is the only one registered. The chained-input-map path is left unmeasured
rather than faked: a map generated from the fixture itself maps to the same
positions, so the transform emits the same module, and pricing it needs a map
from an earlier tool that really moved the code.

**A fixture's options must change what the compiler emits.** `fixtures.test.ts`
fails an entry whose emitted module, metadata and source map are identical to
its production run, and that test found seven entries measuring nothing:
`enableMediaQueryOrder`, `legacyDisableLayers`, `propertyValidationMode: throw`
and `treeshakeCompensation: false` changed not one byte on any fixture in the
corpus; `sourceMap: True` changed nothing, because this compiler emits a map in
its production shape already; a `(dev)` twin of a token file emitted the same
module as its production run; and `enableFontSizePxToRem` was pointed at a
fixture whose only font size was already in `rem`. Each of them reported a
development feature and measured the production shape. The allowlist in
`benchmark/lib/types.ts` therefore holds only keys a fixture uses, and
`aliases`, `definedStylexCssVariables` and `importSources` are absent for the
same reason — the last one because it made the transform _faster_ by emitting
less, which is the "fast because the work stopped happening" trap this file
opens with.

**The data prop is emitted where styles are read.** `data-style-src` needs a
`stylex.props` or `stylex.attrs` call site; a fixture that only calls `create`
cannot measure it however many debug options it names.
`perf_fixtures/props-and-attrs.js` is that call site, and a test asserts the
entries named for the data prop actually emit one.

**A fixture must compile on the merge base, too.**
`bench:revisions` runs the manifest against two subjects -- this branch's build
and one built from the merge base -- and sanity-checks every fixture on both
before timing anything. A shape that only a fix makes compilable is a
correctness question, so it belongs to `crates/stylex-transform/tests/fixture`
and stays there; `perf_fixtures/dynamic-styles.js` states this rule in its own
header and leaves that shape out while still pricing the inline-style path.
`planFixtures` names the fixture and the subject that refused it.

**Only the release leg allows a base refusal, and it passes a flag to get
it.** The pull-request leg builds the merge base, where the rule above holds
and every refusal stops the run. The release leg installs the _last published
version_, which does not have the features that landed since. A fixture that
prices one of those features then has no base to compare against. One `.trim()`
in `perf_fixtures/engine-fold.js` stopped the whole publish benchmark that way.
That leg passes `--allow-base-refusals`. The run then reports the fixture under
`Not compared` and writes it into the raw stats as `uncompared`, beside the
numbers.

What the fixture loses is the comparison, not the run. The candidate is still
timed for it, because the absolute budget describes the candidate alone and
wants a ceiling for every fixture the run measured. A fixture dropped from the
run reached that check as an entry nothing measured, and failed the release a
second way. The reverse hole is a fixture measured with no ceiling, which is
[Seeding a new ceiling](#seeding-a-new-ceiling). The verdict engine names such a
fixture under its table and takes no ratio for it, because a ratio needs both
sides.

A ceiling that the run measured nothing for is an `extra-entry` failure, and
that failure has two answers. The run may hold no fixture of that name, which
means the entry is stale and `budget.json` must lose it. Or the run holds the
fixture and the budget's own subject has no measurement for it, which means the
fixture is correct and the subject could not compile it. The message says
which, so a reader does not look for a fixture that is still in the manifest.
The raw stats record which subjects measured a fixture, not why the others did
not, so the message names the subject and stops there.

The flag is off by default, and it never lifts the gate on the candidate: a
fixture _it_ refuses, or compiles to no rules, is a regression and fails the
leg. A run where no fixture at all is comparable by every subject also fails,
because a base that refuses everything is a broken subject.

Under the flag the base is asked for its rule counts in a child process. The
compiler draws a code frame on stderr before it refuses, and that stream is the
release log, so a refusal this leg expects made a good run read as a failed
one. Only the sanity check moves; the base is timed in the process that holds
it.

**Register a feature fixture in pairs.** One number for a development shape says
nothing about what the feature costs; the pair does. A `Feature - x` entry and a
`Feature - x (dev)` entry point at the same file and differ only in the option
map, and `fixtures.test.ts` fails a `(dev)` entry with no production twin. Size
is not a feature: `apps/rollup-large-example/lotsOfStyles.js` is one `create`
call repeated thousands of times, so it prices throughput and nothing else. A
new fixture earns its place by exercising a capability none of the others
reach.

Two entries may name the same option and still both earn their place, when the
shape they run it over differs. `Feature - runtime injection` binds its `create`
call to a name, which is the path the insertion walk hashes once and does not
descend. `Feature - runtime injection at scale` writes 100 `create` calls in a
top-level array, which is the path it descends -- a different code path, and the
one that grows with the module. Neither is a size variant of the other, and
deleting either leaves a path unpriced.

## Budget

`benchmark/budget.json` is `enforced`. It holds a ceiling for each of the 66
fixtures: the largest median-of-round p95 that any seeding run gave, times a
headroom of 1.25. Sixty-one come from ten runs on 2026-09-10, four from three
runs on the same date, because the four fold fixtures had no seeding run before
the release leg could measure them, and one from three runs on 2026-09-18. A
breach fails the leg and, through the publish job, blocks the release. While
the file is `pending-calibration` instead, it holds no ceilings, `bench:budget`
reports `unseeded`, and the leg passes.

The headroom of 1.25 is for the machine, not for the noise. GitHub hands out
several CPU models, and the seeding runs show one class about 15% slower than
the other. The gap is not the same for every fixture: the three runs that
seeded `Feature - runtime injection at scale` read 10.04 ms and 10.10 ms on an
EPYC 9V74 and 13.78 ms on an EPYC 7763, which is 36%. So read the spread from
the runs of the fixture you are seeding, never from this figure. Taking the
largest value of every run already puts each ceiling on the slowest class that
appeared, so the run-to-run spread is inside `observedUpperMs` and the headroom
covers a class slower than any seen yet.
Both `observedUpperMs` and `ceilingMs` are rounded for a reader, so a ceiling
can stand a fraction of a percent on either side of `observedUpperMs` times
`headroom`. `parseEntry` permits 1% for that, which still refuses a headroom
that was not applied.

Ceilings are valid only on the canonical environment
(`x86_64-unknown-linux-gnu`, Node 24.18.0, an image family in `runnerImages`).
Drift in any of those three is a recalibration failure rather than a
comparison. The ceilings were seeded on `ubuntu24`. The budget also accepts
`ubuntu26` without new seeding. On the same CPU model, the p95 of each
benchmark on `ubuntu26` is between 0.966 and 1.041 times its p95 on
`ubuntu24`. The `environment` policy in `budget.json` gives the runs. The next
seeding run replaces this exception. Two properties of the machine cannot be
pinned and neither stops a release: the report prints the CPU model in its
environment line, and it reports an image build the ceilings do not name as a
diagnostic. GitHub rebuilds the image
about every week and the project releases less often than that, so a failure
there would stop nearly every release for a cause no change here can answer;
the headroom covers the difference. A run that records no image build at all
stays a failure, because that is a defect in the measurement file.

No task, script, or workflow in this repository may write this file. A seeding
or recalibration change may compute the entries with a one-off script from
archived run reports, because every value stays checkable: `evidence` names the
runs and `parseEntry` re-derives each `ceilingMs` from `observedUpperMs` times
`headroom`. A breach is fixed by optimization or rollback. An increase needs a
reviewed change stating old/new ceilings, repeated measurements, cause and user
impact, alternatives, and why rollback is not appropriate. Decreases may ratchet
in proven improvements.

### Seeding a new ceiling

Adding a fixture is two changes, and the second one cannot be made from a
developer machine. The pull-request leg does not check the budget, so the
fixture lands green; the release leg does, and raises `missing-entry` for a
fixture it measured with no committed ceiling. That stops the release.

The ceilings are valid only on the canonical environment, so a number taken
anywhere else cannot seed one. The route is the one the original seeding took:

1. Dispatch `npm.yml` three times, with `previous-version` set to the last
   published release as usual. Whether that base can compile the new fixture
   does not matter: the leg passes `--allow-base-refusals`, the ceiling is
   taken from the candidate, and a base refusal costs only the comparison.
   Three runs is the minimum the policy states; more is better.
2. Read `median-of-round p95` for the new fixture from each run's budget
   report artifact.
3. Add one entry by hand: `observedUpperMs` is the largest of those values,
   `headroom` is 1.25, `ceilingMs` is their product, `runs` is how many, and
   `evidence` names the run ids.

A re-run of a failed dispatch counts as a run. It gets a fresh runner, so it
measures the fixture again and keeps its own budget report artifact, but it
keeps the run id of the dispatch it repeats. Two attempts of one run are
therefore two readings under one id, and `evidence` names the attempt beside
the id so a reader can find the right artifact. This is how
`Feature - runtime injection at scale` was seeded: one dispatch and the two
attempts of a second one.

Never seed from one run plus a percentage, and never from a local number. A
ceiling that was guessed is worse than no gate: it either never fires or fires
on the machine rather than on the code.
