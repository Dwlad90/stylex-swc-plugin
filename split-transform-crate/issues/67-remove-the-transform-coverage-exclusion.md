# 67 — Put the transform crate on the coverage gate

**What to build:** The removal of `stylex_transform` from every coverage
exclusion list, so the workspace gate measures the crate and fails on the first
region a future change leaves unexercised. Tickets 63 to 66 close the 741
regions; this ticket is what makes closing them permanent.

**Five lists must agree**, and
`scripts/git/coverage-exclusions.test.mjs` compares all five and names the one
that disagrees — so removing four of them fails that test rather than leaving a
crate half-excluded:

- the `test:coverage:workspace` script in the root `package.json`
- `EXCLUDED_CRATES` in `scripts/coverage-missing.sh`
- the `case` in `scripts/packages/test/coverage.sh`
- `EXCLUDED` in `scripts/git/crate-coverage-runner.test.mjs`, which asserts that
  `case`
- the row under "Excluded from Coverage" in `guidelines/STRUCTURE.md`

The list in `scripts/packages/test/coverage.sh` holds crate **directory** names
and the others hold Cargo package names, so `stylex-transform` comes out of that
one and `stylex_transform` out of the rest.

**Two things to settle while the row comes out.** The `Temporary:` heading
[ticket 62](./62-record-the-transform-coverage-baseline.md) adds holds only this
row, so it goes with it, and the prose above the permanent rows — which names
the evaluator as the last crate to have carried a temporary row — has to name
this crate instead. And with the transform measured, the workspace coverage job
in `.github/workflows/pr-validation.yml` grows by the crate's own run; the
uninstrumented suite is 2865 tests in 18 seconds, so record what the job costs
after the change rather than assuming it is free.

**Blocked by:** [63](./63-cover-the-transform-shared-utils.md) and
[64](./64-cover-the-transform-call-handlers.md), which are both part-met.
[73](./73-read-a-variable-reference-key-the-way-the-reference-does.md) is
resolved.
[69](./69-inject-the-rules-an-array-bound-create-declares.md),
[70](./70-read-first-that-works-inside-a-keyframes-step.md),
[71](./71-close-the-guards-over-a-compiler-built-object.md) and
[74](./74-write-the-inline-style-a-props-call-merges.md) are settled: 70 held
no region of its own, and the count is now 36, with no region counted for a
per-instantiation gap. Every region must be closed before the gate can be
turned on, because the gate fails on one.
[65](./65-cover-the-transform-walk.md) and
[66](./66-cover-the-transformers-and-structures.md) are met. Also
[68](./68-stop-the-performance-fixture-timing-the-clock.md): the crate's suite
holds a wall-clock assertion, and instrumentation moves it, so the gate would
stand over a suite that can go red on a busy machine. The measurement is in
the comment below.

**Status:** resolved

- [x] `stylex_transform` is removed from all five lists, and
      `scripts/git/coverage-exclusions.test.mjs` is green.
- [x] `pnpm run test:coverage:workspace` reports zero uncovered lines and zero
      uncovered regions with the transform measured: 28811 regions, 3653
      functions and 28492 lines, all exercised. The 28 that were open are
      closed by [63](./63-cover-the-transform-shared-utils.md) and
      [64](./64-cover-the-transform-call-handlers.md), each of which records
      how.
- [x] `guidelines/STRUCTURE.md` keeps no `Temporary:` heading with no row under
      it, and its prose names this crate as the last temporary row.
- [x] The cost the coverage CI job takes after the change is recorded in this
  ticket. The local run with the gate on is in the comment below; the CI
  figure is in **The CI cost, measured** at the end of this file. The task
  goes from a median of 277 s to 332 s, so the gate costs **+55 s**.
- [x] The full workspace suite stays green, and so is the coverage gate, which
      [77](./77-restore-the-workspace-coverage-gate.md) repaired.

## Comments

### The count after ticket 71

**36 unexercised regions over fourteen files**, from the 84 measured below, and
none counted for a per-instantiation gap. `scripts/coverage-missing.sh -p
stylex_transform` on 2026-09-16:

| Where                                                  | Regions | Held by |
| ------------------------------------------------------ | ------- | ------- |
| `src/transform/stylex/create_call/helpers.rs`          | 7       | 64      |
| `src/transform/stylex/transform_stylex_atoms.rs`       | 5       | 64      |
| `src/transform/stylex/create_call/mod.rs`              | 3       | 64      |
| `src/transform/stylex/create_theme_nested_call.rs`     | 3       | 64      |
| `src/transform/stylex/transform_define_marker_call.rs` | 3       | 64      |
| the other seven files under `src/transform/stylex/`    | 6       | 64      |
| `src/shared/utils/core/`                               | 6       | 63, 73  |

### The gate was turned on, measured, and turned off again

The five lists were edited and the gate was run. It fails: the transform holds
**84 unexercised regions over twenty files**, and two more counted against the
gate for a per-instantiation gap. `scripts/coverage-missing.sh` on
2026-09-16, `rustc 1.100.0-nightly`:

| Where                                                         | Regions | Held by    |
| ------------------------------------------------------------- | ------- | ---------- |
| `src/transform/stylex/create_call/dynamic_style_functions.rs` | 19      | 71         |
| `src/transform/stylex/define_vars_call/helpers.rs`            | 15      | 71         |
| the other fourteen files under `src/transform/stylex/`        | 41      | 64, 69, 70 |
| `src/shared/utils/core/`                                      | 8       | 63, 73, 74 |
| `visit_mut_var_declarator.rs`, per-instantiation              | 2       | 71         |

Tickets 63 and 64 record this themselves -- both acceptance criteria are `[~]`,
not `[x]` -- and ticket 66 states that 83 regions remain. This ticket's
`Blocked by` line named neither, which is the correction above. The edit to the
five lists was reverted; it is four one-line deletions and is cheap to redo
when the regions are closed.

### The gate was already red before the change

Measured on the way in, and filed as
[77](./77-restore-the-workspace-coverage-gate.md): with `stylex_transform`
still excluded, `pnpm run test:coverage:workspace` failed on seventeen regions
in `stylex_state`, `stylex_structures` and `stylex_diagnostics`. Sixteen of
them are API the transform alone calls, which the per-crate reading the batch
used counts and the gate does not. They are closed, and the gate is green at
100.00% of regions, functions and lines over 6189 tests.

### What the coverage job costs

Not yet measured with the transform on the gate, because the gate cannot be
turned on. What is known: the workspace run without the transform takes 36
seconds locally, 6189 tests; with the transform it takes 62 seconds, 9455
tests. Record the CI figure when the gate is turned on.

### The count on 2026-09-17

**28 unexercised regions over eight files**, from the 36 above, and none
counted for a per-instantiation gap. The crate reads 99.54% of regions, 100.00%
of functions and 99.67% of lines over 3399 tests.
`scripts/coverage-missing.sh -p stylex_transform`:

| Where                                                  | Regions | Held by |
| ------------------------------------------------------ | ------- | ------- |
| `src/transform/stylex/create_call/helpers.rs`          | 8       | 64      |
| `src/transform/stylex/transform_stylex_atoms.rs`       | 5       | 64      |
| `src/shared/utils/core/evaluate_stylex_create_arg.rs`  | 4       | 63      |
| `src/transform/stylex/create_call/mod.rs`              | 3       | 64      |
| `src/transform/stylex/create_theme_nested_call.rs`     | 3       | 64      |
| `src/transform/stylex/transform_define_marker_call.rs` | 3       | 64      |
| `src/transform/stylex/create_theme_call.rs`            | 1       | 64      |
| `src/transform/stylex/visitor_utils.rs`                | 1       | 64      |

Three files left the list since the 36: `flatten_raw_style_object.rs`, closed
by 73, and `transform_stylex_call.rs` and the four `export_variable_not_found`
guards, closed by the batch recorded in 64.

## The gate is on

`pnpm run test:coverage:workspace` on 2026-09-18, `rustc 1.100.0-nightly
(923c95cdf 2026-09-16)`:

| Figure    | Without the transform | With it       |
| --------- | --------------------- | ------------- |
| Regions   | 100.00%               | 100.00%       |
| Functions | 100.00%               | 100.00%       |
| Lines     | 100.00%               | 100.00%       |
| Tests     | 6189                  | 9668          |
| Wall time | 36 s                  | 56 s          |

28811 regions, 3653 functions and 28492 lines are measured, none of them
unexercised, and no function counts against the gate for a per-instantiation
gap.

The five lists were edited together and
`scripts/git/coverage-exclusions.test.mjs` is green over all five. One more
edit went with them: `crate-coverage-runner.test.mjs` proves that a crate whose
name only *begins* with an excluded one stays on the gate, and it made that
point with `stylex-transform-index`. That name is on no list now, so the case
proved nothing; it reads `stylex-logs-index`.

The CI figure is not here yet. The job runs the same command, so the local
delta -- 20 seconds and 3479 tests -- is what to expect, on a machine that is
slower than this one.


## Re-measured at the end of the branch

`pnpm run test:coverage:workspace` after a `cargo +nightly llvm-cov clean
--workspace`, which is the gate itself rather than a per-crate run:

| | Regions | Functions | Lines |
| --- | --- | --- | --- |
| Workspace | 28,858 / 0 missed | 3,657 / 0 missed | 28,529 / 0 missed |
| `stylex-transform` | 6,096 / 0 missed | | |

The excluded surface is three permanent crates and 2,093 lines --
`stylex_logs` 136, `stylex_compiler_rs` 1,660, `stylex_test_parser` 297. None of
them is compiler behaviour. `spec.md` user story 5 carries the same figures
against the baseline.

Two things moved the numbers after this ticket was first closed, and both are on
this branch:

- The 42 legacy-polyfill cases were registered. They had never compiled, so the
  surface they cover was reaching the gate through other cases only.
- `keep_module_source_copy` moved the debug-versus-release choice out of the
  walk and into the state. Written at the walk it was one region no debug test
  could take; written in the state, `debug_build` is a parameter and both sides
  have a case.


## The CI cost, measured

The job is `Tests Rust coverage` in `pr-validation.yml`, which runs
`turbo run test:coverage:workspace --filter="//"`.

**Read only the runs that did the work.** Three of the first runs looked at
report 75-79 s, which reads as the gate being almost free. They are turbo cache
hits -- `1 cached, 1 total` and `>>> FULL TURBO`, 39-44 ms of task time -- so
they measure the cache and not the coverage run. Only a run with `0 cached`
says anything.

| Run | Date | Transform on the gate | Task time |
| --- | --- | --- | --- |
| 34496947051 | 2026-09-10 | no | 4m38.1s |
| 34688569190 | 2026-09-12 | no | 4m29.0s |
| 34719395984 | 2026-09-12 | no | 4m36.9s |
| 34929406011 | 2026-09-15 | no | 4m38.0s |
| 35378532949 | 2026-09-18 | yes | 5m32.1s |
| 35394134497 | 2026-09-18 | yes | 5m28.2s |
| 35429695329 | 2026-09-19 | yes | 5m53.5s |

Median task time goes from **277 s to 332 s**, so the gate costs **+55 s**, or
about +20%. Job wall time, which carries the checkout and the toolchain
install, goes from a median of 351 s to 412 s -- the same +60 s.

That agrees with what the local run predicted. The local delta was 20 s on a
faster machine, and the comment above says to expect more on a runner.

The slowest of the three post-gate runs, 35429695329 at 5m53.5s, is still
a job wall time of 7.3 min against the job's 25-minute limit, so no timeout wants
re-pricing.