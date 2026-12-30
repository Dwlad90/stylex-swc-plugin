window.BENCHMARK_DATA = {
  "lastUpdate": 1798641432619,
  "repoUrl": "https://github.com/Dwlad90/stylex-swc-plugin",
  "entries": {
    "Benchmark": [
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "username": "Dwlad90",
            "email": "dwlad90@gmail.com"
          },
          "committer": {
            "name": "Dwlad90",
            "username": "Dwlad90",
            "email": "dwlad90@gmail.com"
          },
          "id": "026965f4168b8f0494af05556d50ba1b06ffba28",
          "message": "ci(benchmarks): store release history outside the Actions cache\n\n`npm.yml` is only ever dispatched with `--ref <version>`, so it runs on a\ntag, and Actions caches are ref-scoped: a tag run can write only into its\nown tag's scope, which no later release can read. Every release restored\nnothing, logged `ENOENT ... cache/benchmark-data.json`, measured, then saved\na ~1.2 KB single data point into a scope nothing would ever open again.\n`gh cache list` still shows one identical key set per tag under\n`refs/heads/refs/tags/0.18.3` and `0.18.3-rc.3`. With an empty dataset there\nwas nothing to compare, so the `fail-on-alert` gate in front of `publish`\npassed silently for six runs.\n\nMove release history to the `benchmarks` branch under\n`dev/bench/releases/<target>/node-<version>`, which is readable and writable\nfrom any ref, so each release appends to one series and is compared against\nprevious releases. The branch must exist before the next release or the step\nfails and blocks `publish`.\n\nKeep PR history in the Actions cache, where ref scoping works, and move it\nbehind a `benchmark-pr-` key namespace. The previous widest fallback,\n`aarch64-unknown-linux-gnu-benchmark-`, would prefix-match a release key of\nthe form `<target>-benchmark-<node>` as soon as that target was added to the\nrelease matrix, mixing the two series. The namespaces can no longer collide.\n\nInclude `run_id` in the PR cache key. Keyed on `run_attempt` alone it\nresolved to `<prefix>-1` on every run, so after the first save every later\none failed with \"Unable to reserve cache\" and the baseline stayed frozen at\nwhatever the first run measured. Every PR since was compared against that one\nstale point.\n\nGrant the PR benchmark job `pull-requests: write`. Alerts post as a PR\nreview, and without it the action 403s with `Resource not accessible by\nintegration`, failing the job on a permissions error that hides the\nregression it just found. `contents` stays `read` because the job runs\nPR-authored code. Comment only on same-repo PRs: outside a PR the action\nposts a commit comment needing `contents: write`, and fork PRs always get a\nread-only token, so both would 403 regardless.\n\nDerive `fail-on-alert` from whether a baseline was actually restored and warn\nwhen none was, so an evicted cache cannot silently disable the PR gate the\nway the release gate was already disabled.",
          "timestamp": "2026-08-05T18:23:47Z",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/026965f4168b8f0494af05556d50ba1b06ffba28"
        },
        "date": 1785964764353,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "button-props",
            "value": 0.186384,
            "range": "±0.35%",
            "unit": "ms",
            "extra": "p95 223.67 µs | 5,182.7 ops/sec | 5128 samples"
          },
          {
            "name": "buttons-demo",
            "value": 0.723685,
            "range": "±0.20%",
            "unit": "ms",
            "extra": "p95 749.95 µs | 1,381.79 ops/sec | 1381 samples"
          },
          {
            "name": "card",
            "value": 0.328393,
            "range": "±0.20%",
            "unit": "ms",
            "extra": "p95 358.95 µs | 2,990.18 ops/sec | 2984 samples"
          },
          {
            "name": "consts",
            "value": 0.12936,
            "range": "±0.27%",
            "unit": "ms",
            "extra": "p95 158.45 µs | 7,461.14 ops/sec | 7391 samples"
          },
          {
            "name": "counter",
            "value": 1.373078,
            "range": "±0.20%",
            "unit": "ms",
            "extra": "p95 1.41 ms | 725.41 ops/sec | 725 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.852712,
            "range": "±0.15%",
            "unit": "ms",
            "extra": "p95 1.9 ms | 538.38 ops/sec | 539 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.560362,
            "range": "±0.26%",
            "unit": "ms",
            "extra": "p95 2.63 ms | 388.59 ops/sec | 389 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.591299,
            "range": "±0.25%",
            "unit": "ms",
            "extra": "p95 623.41 µs | 1,688.37 ops/sec | 1685 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.959881,
            "range": "±0.25%",
            "unit": "ms",
            "extra": "p95 1 ms | 1,035.56 ops/sec | 1035 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.883303,
            "range": "±0.26%",
            "unit": "ms",
            "extra": "p95 913.11 µs | 1,127.14 ops/sec | 1126 samples"
          },
          {
            "name": "page",
            "value": 0.43856,
            "range": "±0.28%",
            "unit": "ms",
            "extra": "p95 466.89 µs | 2,260.74 ops/sec | 2254 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.156877,
            "range": "±0.18%",
            "unit": "ms",
            "extra": "p95 3.22 ms | 315.95 ops/sec | 316 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.077183,
            "range": "±0.16%",
            "unit": "ms",
            "extra": "p95 3.15 ms | 323.96 ops/sec | 324 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.258071,
            "range": "±0.41%",
            "unit": "ms",
            "extra": "p95 1.31 ms | 788.55 ops/sec | 787 samples"
          },
          {
            "name": "typography",
            "value": 1.818686,
            "range": "±0.13%",
            "unit": "ms",
            "extra": "p95 1.86 ms | 548.59 ops/sec | 549 samples"
          },
          {
            "name": "use-memo",
            "value": 0.481198,
            "range": "±0.17%",
            "unit": "ms",
            "extra": "p95 502.47 µs | 2,079.59 ops/sec | 2077 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.381401,
            "range": "±0.20%",
            "unit": "ms",
            "extra": "p95 404.79 µs | 2,602.85 ops/sec | 2598 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.344832,
            "range": "±0.21%",
            "unit": "ms",
            "extra": "p95 372.45 µs | 2,862.4 ops/sec | 2856 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.113121,
            "range": "±0.26%",
            "unit": "ms",
            "extra": "p95 8.28 ms | 122.93 ops/sec | 123 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.425611,
            "range": "±0.19%",
            "unit": "ms",
            "extra": "p95 449.78 µs | 2,333.12 ops/sec | 2330 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.821888,
            "range": "±0.49%",
            "unit": "ms",
            "extra": "p95 5.94 ms | 171.06 ops/sec | 171 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4149.523279,
            "range": "±0.30%",
            "unit": "ms",
            "extra": "p95 4,170.59 ms | 0.24 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 22.661317,
            "range": "±1.91%",
            "unit": "ms",
            "extra": "p95 25.46 ms | 43.59 ops/sec | 22 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "6959d636c3fd1b0baed4637453a16c6dec7d76b4",
          "message": "fix(ci): compare release verdicts against the status the engine emits",
          "timestamp": "2026-08-07T18:31:06+03:00",
          "tree_id": "86236c6b67c240b99812e9dea86e4001bf5f7da9",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/6959d636c3fd1b0baed4637453a16c6dec7d76b4"
        },
        "date": 1786119658803,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.812622,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 858.45 µs | 1,224.75 ops/sec | 1223 samples"
          },
          {
            "name": "card",
            "value": 0.342095,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 361.78 µs | 2,885.33 ops/sec | 2881 samples"
          },
          {
            "name": "consts",
            "value": 0.146588,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 167.73 µs | 6,662.17 ops/sec | 6626 samples"
          },
          {
            "name": "counter",
            "value": 1.470339,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.52 ms | 677.43 ops/sec | 678 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.982161,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 2.07 ms | 502.02 ops/sec | 502 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.919829,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 3.02 ms | 342.29 ops/sec | 343 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.656261,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 679.5 µs | 1,523.86 ops/sec | 1523 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.038237,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.08 ms | 960.29 ops/sec | 960 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.951534,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 979.26 µs | 1,047.03 ops/sec | 1047 samples"
          },
          {
            "name": "page",
            "value": 0.462354,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 481.58 µs | 2,158.96 ops/sec | 2157 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.406686,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 3.53 ms | 292.92 ops/sec | 293 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.279072,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 3.38 ms | 303.79 ops/sec | 304 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.340725,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.38 ms | 742.78 ops/sec | 743 samples"
          },
          {
            "name": "typography",
            "value": 1.964204,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.01 ms | 507.69 ops/sec | 508 samples"
          },
          {
            "name": "use-memo",
            "value": 0.51574,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 542.7 µs | 1,935.35 ops/sec | 1934 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.417843,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 447.27 µs | 2,385.48 ops/sec | 2383 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.367047,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 393.93 µs | 2,696.86 ops/sec | 2692 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.57363,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 9.82 ms | 104.68 ops/sec | 105 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.444451,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 464.61 µs | 2,240.52 ops/sec | 2238 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.085953,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 6.37 ms | 163.3 ops/sec | 164 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4035.898154,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 4.1 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 30.526341,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 31.54 ms | 32.59 ops/sec | 17 samples"
          }
        ],
        "release": {
          "ref": "fix_release-benchmarks",
          "candidateVersion": "0.18.3",
          "previousVersion": "0.18.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "32b6b4f4c1e0b9ca2243b5372447f2730cbd185a6950c35775700e7c83bbb832"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "342673c8212d82324dca2f3df574a79a9c7fcd0a",
          "message": "Bump version to 0.18.4-dev.1",
          "timestamp": "2026-08-07T19:36:31Z",
          "tree_id": "11ea8f94cf9b8fe8a922e34ce6f394ec733914f4",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/342673c8212d82324dca2f3df574a79a9c7fcd0a"
        },
        "date": 1786132959858,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.791754,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 821.89 µs | 1,262.63 ops/sec | 1262 samples"
          },
          {
            "name": "card",
            "value": 0.354973,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 383.31 µs | 2,777.35 ops/sec | 2773 samples"
          },
          {
            "name": "consts",
            "value": 0.164057,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 192.79 µs | 5,919.32 ops/sec | 5878 samples"
          },
          {
            "name": "counter",
            "value": 1.484743,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.52 ms | 672.13 ops/sec | 672 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.99689,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 2.03 ms | 499.58 ops/sec | 500 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.808921,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 2.86 ms | 355.96 ops/sec | 356 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.67217,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 700.05 µs | 1,485.49 ops/sec | 1484 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.068857,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.11 ms | 931.93 ops/sec | 932 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.984378,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.01 ms | 1,013.43 ops/sec | 1014 samples"
          },
          {
            "name": "page",
            "value": 0.451683,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 477.09 µs | 2,195.54 ops/sec | 2193 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.346861,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.41 ms | 298.25 ops/sec | 299 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.266361,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 3.31 ms | 305.74 ops/sec | 306 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.391569,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.43 ms | 716.31 ops/sec | 717 samples"
          },
          {
            "name": "typography",
            "value": 1.966733,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 2.01 ms | 508.95 ops/sec | 509 samples"
          },
          {
            "name": "use-memo",
            "value": 0.50312,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 521.91 µs | 1,997.43 ops/sec | 1993 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.436726,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 467.1 µs | 2,274.55 ops/sec | 2271 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.386867,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 417.33 µs | 2,561.25 ops/sec | 2556 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.218227,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 8.45 ms | 121.24 ops/sec | 122 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.468996,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 495.75 µs | 2,125.95 ops/sec | 2123 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.259101,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 6.4 ms | 159.31 ops/sec | 160 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3995.349644,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 4.02 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.299855,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 24.15 ms | 42.75 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "115ad8d87a9a149741efcf4614d5088bbca607fa40a2d29122886926e8b16ea4"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "9464405cbd7e6a4bcead8d4448dc8ac103ba486f",
          "message": "Bump version to 0.18.4-dev.1",
          "timestamp": "2026-08-07T20:19:58Z",
          "tree_id": "a2dea79e9d90e2735b35fe1f10c7ee8d8de98ecb",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/9464405cbd7e6a4bcead8d4448dc8ac103ba486f"
        },
        "date": 1786135515316,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.80647,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 836.98 µs | 1,239.07 ops/sec | 1239 samples"
          },
          {
            "name": "card",
            "value": 0.342869,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 364 µs | 2,891.03 ops/sec | 2887 samples"
          },
          {
            "name": "consts",
            "value": 0.143471,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 167.78 µs | 6,775.04 ops/sec | 6729 samples"
          },
          {
            "name": "counter",
            "value": 1.464296,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.5 ms | 681.37 ops/sec | 682 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.932276,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.97 ms | 516.32 ops/sec | 517 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.775256,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 2.85 ms | 358.53 ops/sec | 359 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.655386,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 679.1 µs | 1,526.62 ops/sec | 1526 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.048655,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.08 ms | 950.46 ops/sec | 950 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.955118,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 986.77 µs | 1,043.49 ops/sec | 1043 samples"
          },
          {
            "name": "page",
            "value": 0.45961,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 481.79 µs | 2,173.42 ops/sec | 2171 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.292682,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 3.35 ms | 303.15 ops/sec | 304 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.217273,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.27 ms | 310.16 ops/sec | 311 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.362051,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.4 ms | 732.08 ops/sec | 732 samples"
          },
          {
            "name": "typography",
            "value": 1.948075,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 1.98 ms | 512.57 ops/sec | 513 samples"
          },
          {
            "name": "use-memo",
            "value": 0.514362,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 539.96 µs | 1,941.69 ops/sec | 1939 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.422195,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 449.94 µs | 2,361.56 ops/sec | 2359 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.366855,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 387.15 µs | 2,701.16 ops/sec | 2698 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.249788,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 9.61 ms | 107.85 ops/sec | 108 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.44513,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 477.03 µs | 2,227.35 ops/sec | 2215 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.848816,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 5.96 ms | 170.41 ops/sec | 171 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3910.180519,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 3.93 s | 0.26 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 25.54702,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 27.77 ms | 38.87 ops/sec | 20 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "115ad8d87a9a149741efcf4614d5088bbca607fa40a2d29122886926e8b16ea4"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "7f1606d03cd77e8fcb36bcc9f1d10ed3defec2c0",
          "message": "Bump version to 0.18.4-dev.1",
          "timestamp": "2026-08-09T14:41:44Z",
          "tree_id": "5697a039b3018f3a163b16dbd45fe096cdc8e05a",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/7f1606d03cd77e8fcb36bcc9f1d10ed3defec2c0"
        },
        "date": 1786287957693,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.782727,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 815.1 µs | 1,277.23 ops/sec | 1276 samples"
          },
          {
            "name": "card",
            "value": 0.347206,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 380.08 µs | 2,832.79 ops/sec | 2826 samples"
          },
          {
            "name": "consts",
            "value": 0.16019,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 189.75 µs | 6,044.11 ops/sec | 6004 samples"
          },
          {
            "name": "counter",
            "value": 1.474635,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.52 ms | 675.49 ops/sec | 675 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.992846,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 2.05 ms | 500.4 ops/sec | 501 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.857983,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.9 ms | 349.58 ops/sec | 350 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.695795,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 727.47 µs | 1,435.86 ops/sec | 1435 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.048506,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.08 ms | 949.22 ops/sec | 949 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.96564,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 999.39 µs | 1,030.63 ops/sec | 1030 samples"
          },
          {
            "name": "page",
            "value": 0.45873,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 486.57 µs | 2,173.9 ops/sec | 2171 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.375228,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 3.47 ms | 294.06 ops/sec | 294 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.284843,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.34 ms | 303.91 ops/sec | 304 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.371861,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 1.42 ms | 726.08 ops/sec | 726 samples"
          },
          {
            "name": "typography",
            "value": 1.994679,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 2.05 ms | 499.06 ops/sec | 499 samples"
          },
          {
            "name": "use-memo",
            "value": 0.506278,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 529.71 µs | 1,985.12 ops/sec | 1983 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.437521,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 466.71 µs | 2,270.29 ops/sec | 2267 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.396704,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 426.97 µs | 2,500.95 ops/sec | 2495 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.319255,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 8.47 ms | 120.15 ops/sec | 121 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.470647,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 496.83 µs | 2,124.78 ops/sec | 2122 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.308926,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 6.42 ms | 158.19 ops/sec | 159 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3954.457197,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 3.97 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.380772,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 23.86 ms | 42.64 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "ad5f7526ad6fba112b2ba76c7daa32aa615c1af7a7de81716ac06be71efbd099"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "a53185f3c8e9ecbbb31798b1e434a724e2358ef8",
          "message": "Bump version to 0.18.4-dev.1",
          "timestamp": "2026-08-09T15:20:44Z",
          "tree_id": "5697a039b3018f3a163b16dbd45fe096cdc8e05a",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/a53185f3c8e9ecbbb31798b1e434a724e2358ef8"
        },
        "date": 1786290037523,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.803417,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 864.51 µs | 1,239.4 ops/sec | 1238 samples"
          },
          {
            "name": "card",
            "value": 0.353913,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 388.59 µs | 2,780.98 ops/sec | 2774 samples"
          },
          {
            "name": "consts",
            "value": 0.162757,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 195.92 µs | 5,946.51 ops/sec | 5901 samples"
          },
          {
            "name": "counter",
            "value": 1.467162,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.52 ms | 679.69 ops/sec | 680 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.99,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 2.11 ms | 498.82 ops/sec | 499 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.846006,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 3.04 ms | 347.85 ops/sec | 348 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.683462,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 723.65 µs | 1,465.72 ops/sec | 1464 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.078618,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.12 ms | 923.25 ops/sec | 923 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.008404,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.08 ms | 985.32 ops/sec | 985 samples"
          },
          {
            "name": "page",
            "value": 0.473985,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 509.45 µs | 2,110.33 ops/sec | 2106 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.561688,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 3.84 ms | 280.11 ops/sec | 280 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.385926,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 3.64 ms | 293.17 ops/sec | 293 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.441112,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 1.53 ms | 690 ops/sec | 689 samples"
          },
          {
            "name": "typography",
            "value": 2.015758,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 2.12 ms | 493.1 ops/sec | 493 samples"
          },
          {
            "name": "use-memo",
            "value": 0.519171,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 550.91 µs | 1,930.05 ops/sec | 1927 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.45077,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 485.83 µs | 2,212.37 ops/sec | 2208 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.403301,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 437.18 µs | 2,470.65 ops/sec | 2465 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 10.061227,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 10.73 ms | 98.82 ops/sec | 99 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.475728,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 512.44 µs | 2,101.38 ops/sec | 2097 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 7.369848,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 8.07 ms | 136.41 ops/sec | 137 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4197.23524,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 4.32 s | 0.24 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 24.001767,
            "unit": "ms",
            "range": "±2.94%",
            "extra": "p95 27.33 ms | 40.28 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "ad5f7526ad6fba112b2ba76c7daa32aa615c1af7a7de81716ac06be71efbd099"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "1975be5a1f882cb2532a94ce645d59e1d9568a86",
          "message": "Bump version to 0.18.4-rc.1",
          "timestamp": "2026-08-11T22:26:26Z",
          "tree_id": "047e45f845578d3c1d843b5f59ea8bacf5cff39c",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/1975be5a1f882cb2532a94ce645d59e1d9568a86"
        },
        "date": 1786488826044,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.797157,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 851.83 µs | 1,247.34 ops/sec | 1244 samples"
          },
          {
            "name": "card",
            "value": 0.353096,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 386.42 µs | 2,791.31 ops/sec | 2785 samples"
          },
          {
            "name": "consts",
            "value": 0.163083,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 194.25 µs | 5,923.41 ops/sec | 5881 samples"
          },
          {
            "name": "counter",
            "value": 1.478368,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.53 ms | 674.79 ops/sec | 675 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.994838,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 2.08 ms | 498.99 ops/sec | 499 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.835721,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 2.97 ms | 350.35 ops/sec | 351 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.676728,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 714.98 µs | 1,476.85 ops/sec | 1475 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.079226,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.13 ms | 923.86 ops/sec | 924 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.99,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.03 ms | 1,007.2 ops/sec | 1007 samples"
          },
          {
            "name": "page",
            "value": 0.463327,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 492 µs | 2,162.99 ops/sec | 2160 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.363868,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 3.47 ms | 296.08 ops/sec | 296 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.291658,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 3.43 ms | 302.2 ops/sec | 303 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.384859,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.44 ms | 719.71 ops/sec | 720 samples"
          },
          {
            "name": "typography",
            "value": 1.99321,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 2.06 ms | 499.43 ops/sec | 500 samples"
          },
          {
            "name": "use-memo",
            "value": 0.508425,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 538.54 µs | 1,974.43 ops/sec | 1969 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.44589,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 480.5 µs | 2,238.81 ops/sec | 2234 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.394633,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 429.99 µs | 2,506.31 ops/sec | 2501 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.333559,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 9.23 ms | 118.74 ops/sec | 119 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.475033,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 503.36 µs | 2,115.1 ops/sec | 2112 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.34338,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 6.7 ms | 156.68 ops/sec | 157 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4110.029935,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 4.15 s | 0.24 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 24.288657,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 24.84 ms | 41.05 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.1",
          "candidateVersion": "0.18.4-rc.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "918133a64cbbfd4afc8b3c72c2f11553968daae53629264a0474f079062a53e2"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "8724fa7eebebcde4d14f9d658660d28724e24994",
          "message": "Bump version to 0.18.4-rc.2",
          "timestamp": "2026-08-17T16:57:00Z",
          "tree_id": "331d10462e4110beb94192ea71940d4bbb6078a8",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/8724fa7eebebcde4d14f9d658660d28724e24994"
        },
        "date": 1786987572898,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.675079,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 732.01 µs | 1,489.04 ops/sec | 1483 samples"
          },
          {
            "name": "card",
            "value": 0.192001,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 232.76 µs | 5,137.77 ops/sec | 5078 samples"
          },
          {
            "name": "consts",
            "value": 0.090752,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 111.63 µs | 11,002.53 ops/sec | 10882 samples"
          },
          {
            "name": "counter",
            "value": 1.094324,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 1.2 ms | 896.62 ops/sec | 895 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.520494,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 1.64 ms | 644.97 ops/sec | 644 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.367053,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 2.58 ms | 415.01 ops/sec | 415 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.5149,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 574.51 µs | 1,919.08 ops/sec | 1913 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.007786,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.19 ms | 961.58 ops/sec | 955 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.916844,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 1.01 ms | 1,078.05 ops/sec | 1076 samples"
          },
          {
            "name": "page",
            "value": 0.280795,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 326.34 µs | 3,555.71 ops/sec | 3528 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.702881,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 2.93 ms | 362.8 ops/sec | 363 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.684073,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 2.91 ms | 367.18 ops/sec | 367 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.951955,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.05 ms | 1,029.26 ops/sec | 1026 samples"
          },
          {
            "name": "typography",
            "value": 1.496555,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 1.64 ms | 653.48 ops/sec | 653 samples"
          },
          {
            "name": "use-memo",
            "value": 0.377735,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 425.09 µs | 2,646.91 ops/sec | 2634 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.312263,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 348.84 µs | 3,175.08 ops/sec | 3161 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.283557,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 312.1 µs | 3,541.93 ops/sec | 3527 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.13891,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 8.65 ms | 122.23 ops/sec | 123 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.246249,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 291.82 µs | 4,024.27 ops/sec | 3978 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.856024,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 5.13 ms | 206.26 ops/sec | 206 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3679.165427,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 3.73 s | 0.27 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 19.976039,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 20.56 ms | 49.85 ops/sec | 25 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.2",
          "candidateVersion": "0.18.4-rc.2",
          "previousVersion": "0.18.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "dd3bec037bd599727f2c689b117e7ec6344c0342e9c1a528e182292486e21d15"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "a40d7428b39dfd5fa2ddbc773ed4b433da1c046c",
          "message": "Bump version to 0.18.4",
          "timestamp": "2026-08-19T19:08:00Z",
          "tree_id": "e1ee86fc6d193c9f2374200b5a71fcd02d402b47",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/a40d7428b39dfd5fa2ddbc773ed4b433da1c046c"
        },
        "date": 1787168120108,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.591334,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 621.43 µs | 1,688.33 ops/sec | 1687 samples"
          },
          {
            "name": "card",
            "value": 0.263454,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 287.08 µs | 3,729.69 ops/sec | 3720 samples"
          },
          {
            "name": "consts",
            "value": 0.103416,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 123.13 µs | 9,415.27 ops/sec | 9363 samples"
          },
          {
            "name": "counter",
            "value": 1.11401,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.14 ms | 895.25 ops/sec | 896 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.503068,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.55 ms | 663.41 ops/sec | 664 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.131944,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 2.18 ms | 467.93 ops/sec | 468 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.479259,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 500.49 µs | 2,083.32 ops/sec | 2082 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.776234,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 797.55 µs | 1,287.02 ops/sec | 1287 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.712017,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 732.69 µs | 1,404.25 ops/sec | 1404 samples"
          },
          {
            "name": "page",
            "value": 0.347696,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 369.58 µs | 2,838.49 ops/sec | 2835 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.59863,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 2.66 ms | 384.25 ops/sec | 385 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.536611,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 2.61 ms | 393.6 ops/sec | 394 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.020864,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.05 ms | 976.75 ops/sec | 977 samples"
          },
          {
            "name": "typography",
            "value": 1.498496,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.58 ms | 659.09 ops/sec | 657 samples"
          },
          {
            "name": "use-memo",
            "value": 0.378963,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 401.18 µs | 2,612.3 ops/sec | 2609 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.306708,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 329.54 µs | 3,217.47 ops/sec | 3208 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.276127,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 298.16 µs | 3,570.87 ops/sec | 3565 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 6.81185,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 6.96 ms | 146.93 ops/sec | 147 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.339413,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 363.16 µs | 2,908.7 ops/sec | 2905 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.892458,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 5.04 ms | 204.07 ops/sec | 205 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3603.325679,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 3.69 s | 0.28 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 19.842682,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 21.41 ms | 50.35 ops/sec | 26 samples"
          }
        ],
        "release": {
          "ref": "0.18.4",
          "candidateVersion": "0.18.4",
          "previousVersion": "0.18.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "2c62bb3b01736243a63c2c07d021954e3d93a497787d351739e0f1a83aac462d"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "abb0b3e5233399b9ba50ff1be2e8e68656488cfc",
          "message": "Bump version to 0.18.5-rc.1",
          "timestamp": "2026-08-26T22:18:32Z",
          "tree_id": "4f87097fd05a263b722f17299275925428e65f62",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/abb0b3e5233399b9ba50ff1be2e8e68656488cfc"
        },
        "date": 1787784545113,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.799447,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 831.98 µs | 1,248.47 ops/sec | 1246 samples"
          },
          {
            "name": "card",
            "value": 0.349479,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 386.57 µs | 2,804.59 ops/sec | 2780 samples"
          },
          {
            "name": "consts",
            "value": 0.159108,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 187.92 µs | 6,104.85 ops/sec | 6073 samples"
          },
          {
            "name": "counter",
            "value": 1.468177,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.51 ms | 679.3 ops/sec | 679 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.979475,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 2.04 ms | 503.14 ops/sec | 503 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.771306,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.82 ms | 360.21 ops/sec | 361 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.680349,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 702.58 µs | 1,476.89 ops/sec | 1476 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.073308,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.1 ms | 932.69 ops/sec | 933 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.990915,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.01 ms | 1,008.72 ops/sec | 1009 samples"
          },
          {
            "name": "page",
            "value": 0.457777,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 484.47 µs | 2,176.05 ops/sec | 2173 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.33913,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 3.4 ms | 298.99 ops/sec | 299 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.277248,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 3.33 ms | 304.04 ops/sec | 304 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.369979,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.41 ms | 727.95 ops/sec | 728 samples"
          },
          {
            "name": "typography",
            "value": 1.979074,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 2.02 ms | 504.2 ops/sec | 504 samples"
          },
          {
            "name": "use-memo",
            "value": 0.506898,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 529.64 µs | 1,980.29 ops/sec | 1979 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.442383,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 468.97 µs | 2,249.92 ops/sec | 2246 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.389409,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 417.4 µs | 2,555.75 ops/sec | 2551 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.249762,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 8.64 ms | 120.42 ops/sec | 121 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.459064,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 484.5 µs | 2,168.85 ops/sec | 2166 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.167925,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 6.31 ms | 161.35 ops/sec | 162 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4082.702452,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 4.13 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.313089,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 24.8 ms | 42.4 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.5-rc.1",
          "candidateVersion": "0.18.5-rc.1",
          "previousVersion": "0.18.4",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "81dcf158d8b5792d6bcb4414d653f788247b65e5c132b4e0e21c307309cea904"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "7e8a7bcef58ab6ae6dce65faef576e44eb15317d",
          "message": "Bump version to 0.18.5",
          "timestamp": "2026-08-29T11:49:30Z",
          "tree_id": "729c009d17453aa3189c3362fadcfa6d2cf9f019",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/7e8a7bcef58ab6ae6dce65faef576e44eb15317d"
        },
        "date": 1788005791782,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.736483,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 769.99 µs | 1,355.58 ops/sec | 1355 samples"
          },
          {
            "name": "card",
            "value": 0.337946,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 369.11 µs | 2,913.66 ops/sec | 2898 samples"
          },
          {
            "name": "consts",
            "value": 0.132136,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 157.27 µs | 7,346.4 ops/sec | 7302 samples"
          },
          {
            "name": "counter",
            "value": 1.402671,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 1.43 ms | 711.85 ops/sec | 712 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.891627,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.93 ms | 527.36 ops/sec | 528 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.692856,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 2.75 ms | 370.42 ops/sec | 371 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.604106,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 629.49 µs | 1,657.06 ops/sec | 1656 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.972818,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 998.14 µs | 1,024.28 ops/sec | 1024 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.898252,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 921.48 µs | 1,111.17 ops/sec | 1111 samples"
          },
          {
            "name": "page",
            "value": 0.440954,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 464.8 µs | 2,254.89 ops/sec | 2253 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.22175,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 3.27 ms | 309.86 ops/sec | 310 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.151226,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.21 ms | 316.66 ops/sec | 317 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.282093,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.32 ms | 777.15 ops/sec | 777 samples"
          },
          {
            "name": "typography",
            "value": 1.88418,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.93 ms | 529.65 ops/sec | 530 samples"
          },
          {
            "name": "use-memo",
            "value": 0.482756,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 501.44 µs | 2,078.27 ops/sec | 2077 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.393333,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 417.12 µs | 2,527.76 ops/sec | 2524 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.352803,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 378.55 µs | 2,801.65 ops/sec | 2797 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.458371,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 8.59 ms | 118.11 ops/sec | 119 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.428996,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 452.07 µs | 2,312.94 ops/sec | 2311 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.00525,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 6.09 ms | 166.34 ops/sec | 167 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4142.297343,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 4.23 s | 0.24 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 22.810361,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 23.01 ms | 43.72 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.5",
          "candidateVersion": "0.18.5",
          "previousVersion": "0.18.4",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "83b1f5e49c3a7d358177bfb9e56bdf8dae79c46fef61314526fad66e81ac408d"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "930f307e337c7a87e38e70eeef334592ec0fd7ed",
          "message": "Bump version to 0.18.6-rc.1",
          "timestamp": "2026-08-29T20:41:41Z",
          "tree_id": "1660cc3da400d674d292f0be8fa9fc3eefad8eda",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/930f307e337c7a87e38e70eeef334592ec0fd7ed"
        },
        "date": 1788037838041,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.828395,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 871.69 µs | 1,200.8 ops/sec | 1198 samples"
          },
          {
            "name": "card",
            "value": 0.36186,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 396.96 µs | 2,724.37 ops/sec | 2718 samples"
          },
          {
            "name": "consts",
            "value": 0.164798,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 195.13 µs | 5,897.73 ops/sec | 5864 samples"
          },
          {
            "name": "counter",
            "value": 1.510477,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.55 ms | 660.58 ops/sec | 661 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.027998,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 2.09 ms | 491.38 ops/sec | 492 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.869733,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 2.93 ms | 347.97 ops/sec | 348 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.693559,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 720.34 µs | 1,449.38 ops/sec | 1448 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.097817,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.13 ms | 907.24 ops/sec | 907 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.014612,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.05 ms | 979.64 ops/sec | 978 samples"
          },
          {
            "name": "page",
            "value": 0.467738,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 496.82 µs | 2,129.26 ops/sec | 2126 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.383681,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 3.45 ms | 295.02 ops/sec | 295 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.352633,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 3.43 ms | 297.72 ops/sec | 298 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.420143,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.46 ms | 702.17 ops/sec | 702 samples"
          },
          {
            "name": "typography",
            "value": 2.026896,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 2.1 ms | 491.66 ops/sec | 492 samples"
          },
          {
            "name": "use-memo",
            "value": 0.523747,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 550.88 µs | 1,916.36 ops/sec | 1914 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.469556,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 498.5 µs | 2,123.12 ops/sec | 2121 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.411978,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 582.84 µs | 2,351.11 ops/sec | 2310 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.499798,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 8.95 ms | 117.19 ops/sec | 118 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.466771,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 494.05 µs | 2,134.17 ops/sec | 2131 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.334444,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 6.46 ms | 157.63 ops/sec | 158 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4078.929729,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 4.11 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.699481,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 25.08 ms | 41.89 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.6-rc.1",
          "candidateVersion": "0.18.6-rc.1",
          "previousVersion": "0.18.5",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "895facd824a2565eeecff0f503e7e8f8b2dc37a31f93ca8cbd38d0d0dc18f0d1"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "876d0fcba65996edd011f6594c178fdf41fd87d8",
          "message": "Bump version to 0.18.6",
          "timestamp": "2026-08-31T15:10:45Z",
          "tree_id": "7a9705a58eec879f1e1ccc01660f524fe7806bd4",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/876d0fcba65996edd011f6594c178fdf41fd87d8"
        },
        "date": 1788194482996,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.854968,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 923.04 µs | 1,157.14 ops/sec | 1149 samples"
          },
          {
            "name": "card",
            "value": 0.374069,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 409.89 µs | 2,644.67 ops/sec | 2637 samples"
          },
          {
            "name": "consts",
            "value": 0.173664,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 213.47 µs | 5,556.96 ops/sec | 5514 samples"
          },
          {
            "name": "counter",
            "value": 1.564744,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 1.66 ms | 632.41 ops/sec | 629 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.109182,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 2.22 ms | 470.37 ops/sec | 470 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.050497,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 3.2 ms | 325.93 ops/sec | 326 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.726478,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 769.97 µs | 1,375.05 ops/sec | 1374 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.11276,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.17 ms | 894.09 ops/sec | 894 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.029875,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.08 ms | 966.81 ops/sec | 966 samples"
          },
          {
            "name": "page",
            "value": 0.493091,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 529.37 µs | 2,031 ops/sec | 2026 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.578978,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 3.8 ms | 277.78 ops/sec | 278 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.441661,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 3.62 ms | 288.61 ops/sec | 289 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.437095,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.5 ms | 692.25 ops/sec | 692 samples"
          },
          {
            "name": "typography",
            "value": 2.074171,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 2.16 ms | 479.82 ops/sec | 480 samples"
          },
          {
            "name": "use-memo",
            "value": 0.533297,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 563.19 µs | 1,883.87 ops/sec | 1881 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.485412,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 522.61 µs | 2,056.3 ops/sec | 2052 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.424322,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 461.24 µs | 2,342.45 ops/sec | 2337 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.248381,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 9.89 ms | 107.94 ops/sec | 108 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.485221,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 511.31 µs | 2,068.27 ops/sec | 2066 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.655836,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 7.13 ms | 149.03 ops/sec | 149 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4337.759082,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 4.4 s | 0.23 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 27.89078,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 29.78 ms | 35.54 ops/sec | 18 samples"
          }
        ],
        "release": {
          "ref": "0.18.6",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.5",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "c3a4dab99c8f53f9ed835a3b4252272d56b10b6f1d9de4fab08c61df404421de"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "68edbe2b055a843e26e1aa96b99ee7fe779895e0",
          "message": "perf(stylexswc/rs-compiler): give the musl target an allocator too",
          "timestamp": "2026-09-04T19:41:58+03:00",
          "tree_id": "8fa51bfacbe55aeb8d89e89976b99caf97c7dc99",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/68edbe2b055a843e26e1aa96b99ee7fe779895e0"
        },
        "date": 1788542504368,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.460031,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 482.02 µs | 2,169.49 ops/sec | 2151 samples"
          },
          {
            "name": "card",
            "value": 0.213636,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 238.63 µs | 4,574.09 ops/sec | 4557 samples"
          },
          {
            "name": "consts",
            "value": 0.110944,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 195.06 µs | 8,258.96 ops/sec | 7921 samples"
          },
          {
            "name": "counter",
            "value": 0.721082,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 755.55 µs | 1,381.51 ops/sec | 1380 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.916396,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 947.28 µs | 1,087.19 ops/sec | 1087 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.372251,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 3.19 ms | 406.27 ops/sec | 400 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.451468,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 478.24 µs | 2,210.57 ops/sec | 2203 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.74776,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 777.13 µs | 1,335.15 ops/sec | 1334 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.697161,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 724.84 µs | 1,431.95 ops/sec | 1431 samples"
          },
          {
            "name": "page",
            "value": 0.269369,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 294.22 µs | 3,639.2 ops/sec | 3630 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.856815,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.93 ms | 536.31 ops/sec | 537 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.8176,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.89 ms | 547.9 ops/sec | 548 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.645025,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 669.86 µs | 1,550.11 ops/sec | 1549 samples"
          },
          {
            "name": "typography",
            "value": 0.985448,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.02 ms | 1,009.29 ops/sec | 1009 samples"
          },
          {
            "name": "use-memo",
            "value": 0.311781,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 337.18 µs | 3,153.6 ops/sec | 3147 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.283459,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 310.73 µs | 3,472.53 ops/sec | 3461 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.269629,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 294.22 µs | 3,651.44 ops/sec | 3641 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.16541,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 5.32 ms | 193.35 ops/sec | 194 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2234,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 261.1 µs | 4,361.01 ops/sec | 4327 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.972254,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 3.03 ms | 335.59 ops/sec | 336 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.39906,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 14.68 ms | 69.35 ops/sec | 70 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2747.493939,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 2.79 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 12.924929,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 13.45 ms | 77.13 ops/sec | 39 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.212545,
            "unit": "ms",
            "range": "±5.98%",
            "extra": "p95 1.26 ms | 819.24 ops/sec | 795 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.409926,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 1.47 ms | 706.6 ops/sec | 706 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.60453,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 632.09 µs | 1,652.17 ops/sec | 1650 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.768507,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 799.84 µs | 1,296.34 ops/sec | 1295 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.582812,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 616.95 µs | 1,711.73 ops/sec | 1709 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.704433,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 730.26 µs | 1,416.14 ops/sec | 1415 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.603113,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.67 ms | 620.19 ops/sec | 620 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.713737,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 750.2 µs | 1,394.5 ops/sec | 1392 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.429055,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 453.38 µs | 2,319.34 ops/sec | 2315 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.59482,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 618.65 µs | 1,681.99 ops/sec | 1680 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.302488,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 384.14 µs | 3,194.72 ops/sec | 3160 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.444508,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 468.62 µs | 2,239.92 ops/sec | 2236 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.420332,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 448.48 µs | 2,363.96 ops/sec | 2358 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.584876,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 613.59 µs | 1,704.74 ops/sec | 1700 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.473571,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 497.9 µs | 2,106.52 ops/sec | 2101 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.634044,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 658.81 µs | 1,575.82 ops/sec | 1574 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.289809,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 316.18 µs | 3,392.59 ops/sec | 3383 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.437843,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 462.15 µs | 2,272.02 ops/sec | 2268 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.189,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 214.82 µs | 5,163.76 ops/sec | 5143 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.768993,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 796.43 µs | 1,296.19 ops/sec | 1296 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.43974,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 462.9 µs | 2,264.84 ops/sec | 2261 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.632797,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 657.71 µs | 1,576.09 ops/sec | 1571 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.620724,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 642.55 µs | 1,609.32 ops/sec | 1608 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.42583,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 494.28 µs | 2,323.57 ops/sec | 2311 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.472339,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 496.57 µs | 2,114.59 ops/sec | 2111 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.520199,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 540.96 µs | 1,926.4 ops/sec | 1924 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.717582,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 741.08 µs | 1,391.7 ops/sec | 1391 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.717928,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 745.78 µs | 1,389.49 ops/sec | 1388 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.52731,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 550.1 µs | 1,899.69 ops/sec | 1897 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.76339,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 790.92 µs | 1,306.15 ops/sec | 1305 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.517135,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 542.24 µs | 1,935.59 ops/sec | 1933 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.535643,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 555.69 µs | 1,871.15 ops/sec | 1869 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.595711,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 619.88 µs | 1,678.42 ops/sec | 1676 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.303549,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 329.01 µs | 3,238.08 ops/sec | 3230 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.524937,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 546.38 µs | 1,907.44 ops/sec | 1905 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.516179,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 536.47 µs | 1,941.93 ops/sec | 1940 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.513665,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 533.18 µs | 1,952.41 ops/sec | 1950 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.555392,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 586.24 µs | 1,794.1 ops/sec | 1785 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.753185,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 785.12 µs | 1,322.57 ops/sec | 1318 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.330108,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 5.48 ms | 187.28 ops/sec | 188 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.941353,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 6.1 ms | 168.04 ops/sec | 169 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.60111,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 624.64 µs | 1,664.57 ops/sec | 1663 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "5b014e9f2862c167f97defb0ef8591422ecc1d8a6da9d45becd448278048ccff"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "c52ce2e96a5bc20522bbd81706538e015947eb42",
          "message": "fix(stylexswc/rs-compiler): settle a path with one function everywhere",
          "timestamp": "2026-09-04T20:39:39+03:00",
          "tree_id": "8ab6a3c145bb412570c26af04e9e9a62c446fcd5",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/c52ce2e96a5bc20522bbd81706538e015947eb42"
        },
        "date": 1788546046412,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.463336,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 503.65 µs | 2,143.42 ops/sec | 2115 samples"
          },
          {
            "name": "card",
            "value": 0.214061,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 239.31 µs | 4,554.1 ops/sec | 4540 samples"
          },
          {
            "name": "consts",
            "value": 0.129422,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 156.22 µs | 7,493.2 ops/sec | 7443 samples"
          },
          {
            "name": "counter",
            "value": 0.73254,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 776.55 µs | 1,357.38 ops/sec | 1353 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.91407,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 947.3 µs | 1,089.23 ops/sec | 1089 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.246268,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 2.46 ms | 438.93 ops/sec | 436 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.46217,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 493.2 µs | 2,154.6 ops/sec | 2146 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.762897,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 790.01 µs | 1,308.39 ops/sec | 1307 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.707995,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 733.02 µs | 1,413.96 ops/sec | 1413 samples"
          },
          {
            "name": "page",
            "value": 0.262632,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 295.33 µs | 3,691.39 ops/sec | 3664 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.825284,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.9 ms | 545.25 ops/sec | 546 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.774304,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 1.93 ms | 556.33 ops/sec | 554 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.657019,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 693.95 µs | 1,519.66 ops/sec | 1517 samples"
          },
          {
            "name": "typography",
            "value": 0.974534,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 999.3 µs | 1,021.98 ops/sec | 1022 samples"
          },
          {
            "name": "use-memo",
            "value": 0.305661,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 350.21 µs | 3,161.13 ops/sec | 3137 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.286406,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 314.83 µs | 3,411.69 ops/sec | 3402 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.275075,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 305.01 µs | 3,548.51 ops/sec | 3536 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.962717,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 5.17 ms | 200.65 ops/sec | 201 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.228462,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 255.5 µs | 4,273.59 ops/sec | 4258 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.026974,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 3.18 ms | 327.85 ops/sec | 328 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.898037,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 15.96 ms | 66.56 ops/sec | 67 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2752.358798,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 2.79 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 12.962193,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 13.54 ms | 77.03 ops/sec | 39 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.219511,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.28 ms | 814.84 ops/sec | 815 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.405018,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 1.46 ms | 708.74 ops/sec | 708 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.61783,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 649.4 µs | 1,616.72 ops/sec | 1614 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.773698,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 808.35 µs | 1,286.32 ops/sec | 1284 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.592518,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 619.74 µs | 1,689.09 ops/sec | 1685 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.70007,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 741.05 µs | 1,422.08 ops/sec | 1418 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.637444,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.71 ms | 607.83 ops/sec | 608 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.720442,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 754.69 µs | 1,383.75 ops/sec | 1382 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.43356,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 462.33 µs | 2,293.13 ops/sec | 2289 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.586766,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 611.92 µs | 1,707.51 ops/sec | 1705 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.300607,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 332.51 µs | 3,245.38 ops/sec | 3236 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.428281,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 459.31 µs | 2,315.89 ops/sec | 2309 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.424805,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 452.67 µs | 2,329.28 ops/sec | 2325 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.575477,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 598.82 µs | 1,742 ops/sec | 1740 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.482513,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 507.85 µs | 2,077.06 ops/sec | 2073 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.629383,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 652.88 µs | 1,590.96 ops/sec | 1590 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.296565,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 327.13 µs | 3,291.64 ops/sec | 3283 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.426137,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 454.81 µs | 2,324.61 ops/sec | 2321 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.194263,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 220.35 µs | 5,008.83 ops/sec | 4989 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.771363,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 804.45 µs | 1,290.27 ops/sec | 1289 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.420932,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 450.84 µs | 2,350.33 ops/sec | 2346 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.631812,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 657.9 µs | 1,582.31 ops/sec | 1581 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.628697,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 650.24 µs | 1,593.24 ops/sec | 1591 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.42795,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 456.13 µs | 2,313.05 ops/sec | 2309 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.482423,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 503.37 µs | 2,080.12 ops/sec | 2077 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.524341,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 543.4 µs | 1,919.7 ops/sec | 1917 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.708456,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 732.63 µs | 1,410.83 ops/sec | 1410 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.708506,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 735.78 µs | 1,410.25 ops/sec | 1409 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.531925,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 551.37 µs | 1,892.35 ops/sec | 1890 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.753905,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 779.35 µs | 1,323.71 ops/sec | 1322 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.523029,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 543.44 µs | 1,926.81 ops/sec | 1925 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.542084,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 565.26 µs | 1,853.43 ops/sec | 1851 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.605212,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 630.25 µs | 1,654.75 ops/sec | 1653 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.303057,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 344.03 µs | 3,203.29 ops/sec | 3187 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.528935,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 549.13 µs | 1,902.89 ops/sec | 1900 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.523219,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 547.42 µs | 1,916.41 ops/sec | 1911 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.519181,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 539.27 µs | 1,937.89 ops/sec | 1935 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.565879,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 596.83 µs | 1,765.32 ops/sec | 1755 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.755293,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 788.29 µs | 1,318.48 ops/sec | 1314 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.544332,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 5.75 ms | 179.48 ops/sec | 180 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.194604,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 6.37 ms | 161.03 ops/sec | 162 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.623225,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 651.74 µs | 1,603.31 ops/sec | 1601 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "88794e2e40d619d77ce18093cdba3e5ae3198cdeda258288bd82e2ed74320afd"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "9995074fecb81a0b9ca7e7fb86040f9bab301964",
          "message": "docs: shorten the branch guidelines and correct their stale claims",
          "timestamp": "2026-09-05T01:02:16+03:00",
          "tree_id": "c0c225e1ad3092c1c55a32c4e69cabbb1543b920",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/9995074fecb81a0b9ca7e7fb86040f9bab301964"
        },
        "date": 1788562096910,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.464254,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 490.87 µs | 2,144.31 ops/sec | 2127 samples"
          },
          {
            "name": "card",
            "value": 0.214294,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 243.15 µs | 4,536.21 ops/sec | 4520 samples"
          },
          {
            "name": "consts",
            "value": 0.128572,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 154.68 µs | 7,539.1 ops/sec | 7493 samples"
          },
          {
            "name": "counter",
            "value": 0.734749,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 768.26 µs | 1,355.11 ops/sec | 1352 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.928739,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 960.85 µs | 1,071.42 ops/sec | 1071 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.287276,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 2.44 ms | 430.95 ops/sec | 428 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.464936,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 490.54 µs | 2,150.16 ops/sec | 2143 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.767858,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 795.76 µs | 1,299.92 ops/sec | 1299 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.71348,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 736.38 µs | 1,403.01 ops/sec | 1402 samples"
          },
          {
            "name": "page",
            "value": 0.262285,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 288.81 µs | 3,720.48 ops/sec | 3712 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.8503,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.91 ms | 537.92 ops/sec | 538 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.813246,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.88 ms | 549.17 ops/sec | 549 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.660334,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 688.03 µs | 1,515.62 ops/sec | 1514 samples"
          },
          {
            "name": "typography",
            "value": 0.984529,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.02 ms | 1,009.86 ops/sec | 1010 samples"
          },
          {
            "name": "use-memo",
            "value": 0.305185,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 334.1 µs | 3,200.94 ops/sec | 3195 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.290647,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 320.88 µs | 3,359.93 ops/sec | 3348 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.275539,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 304.16 µs | 3,542.3 ops/sec | 3532 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.025816,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 5.2 ms | 198.53 ops/sec | 199 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.230153,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 254.72 µs | 4,242.29 ops/sec | 4229 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.02095,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 3.14 ms | 329.27 ops/sec | 329 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.599873,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 15.39 ms | 68.02 ops/sec | 68 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2721.932846,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 2.78 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.391298,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 13.94 ms | 74.53 ops/sec | 38 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.245195,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.3 ms | 799.34 ops/sec | 799 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.42305,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.48 ms | 700.01 ops/sec | 700 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.609648,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 631.16 µs | 1,646.35 ops/sec | 1645 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.766363,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 797.63 µs | 1,300.62 ops/sec | 1299 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.595852,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 621.26 µs | 1,682.62 ops/sec | 1681 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.70338,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 729.74 µs | 1,420.85 ops/sec | 1420 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.650879,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.7 ms | 603.39 ops/sec | 604 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.71147,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 736.82 µs | 1,404.78 ops/sec | 1404 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.432815,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 459.17 µs | 2,293.03 ops/sec | 2289 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.586315,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 606.58 µs | 1,714.47 ops/sec | 1713 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.303471,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 331.84 µs | 3,217.59 ops/sec | 3211 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.428041,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 457.94 µs | 2,313.46 ops/sec | 2308 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.426358,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 453.68 µs | 2,320.36 ops/sec | 2316 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.576121,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 592.76 µs | 1,748.86 ops/sec | 1748 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.481857,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 500.9 µs | 2,084.24 ops/sec | 2082 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.630607,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 651.37 µs | 1,590.77 ops/sec | 1589 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.29741,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 325.66 µs | 3,283.55 ops/sec | 3277 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.427875,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 453.41 µs | 2,317.58 ops/sec | 2315 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.19628,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 222.1 µs | 4,959.7 ops/sec | 4942 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.761074,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 792.14 µs | 1,310.18 ops/sec | 1309 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.421329,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 450.92 µs | 2,341.8 ops/sec | 2338 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.63183,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 655.43 µs | 1,585.02 ops/sec | 1580 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.630157,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 650.9 µs | 1,590.63 ops/sec | 1589 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.431622,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 458.87 µs | 2,292.19 ops/sec | 2288 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.478721,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 499.82 µs | 2,096.41 ops/sec | 2093 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.531311,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 551.8 µs | 1,895.38 ops/sec | 1893 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.710679,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 734.23 µs | 1,408.36 ops/sec | 1407 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.711641,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 734.84 µs | 1,404.84 ops/sec | 1403 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.538664,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 558.82 µs | 1,870.26 ops/sec | 1868 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.756576,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 788.68 µs | 1,319.77 ops/sec | 1319 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.529918,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 550.05 µs | 1,899.14 ops/sec | 1897 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.548994,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 568.36 µs | 1,833.36 ops/sec | 1831 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.600116,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 625.58 µs | 1,668.24 ops/sec | 1666 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.305656,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 334.78 µs | 3,191.76 ops/sec | 3185 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.53599,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 562.66 µs | 1,869.68 ops/sec | 1863 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.526803,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 547.57 µs | 1,906.96 ops/sec | 1903 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.523396,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 543.1 µs | 1,924.92 ops/sec | 1923 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.565275,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 592.06 µs | 1,770.46 ops/sec | 1760 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.751256,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 782.42 µs | 1,326.3 ops/sec | 1320 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.864593,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 6.09 ms | 170.2 ops/sec | 171 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.362054,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 6.57 ms | 156.83 ops/sec | 157 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.617633,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 640.64 µs | 1,624.94 ops/sec | 1623 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "65cd960eb3da5f7d490b931e8a4bfb343eb4d885a131424db51bddc716a07dbd"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "4eee173e9656c2f66863f89d1633771510640ce1",
          "message": "test(stylexswc/rs-compiler): run a generated child script from a file",
          "timestamp": "2026-09-05T14:51:43+03:00",
          "tree_id": "2160a1c93b6220db8a8676ae8498bfdcd6f81269",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/4eee173e9656c2f66863f89d1633771510640ce1"
        },
        "date": 1788611357250,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.472361,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 500.16 µs | 2,110.93 ops/sec | 2090 samples"
          },
          {
            "name": "card",
            "value": 0.217498,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 246.42 µs | 4,473.15 ops/sec | 4452 samples"
          },
          {
            "name": "consts",
            "value": 0.131106,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 159.65 µs | 7,389.77 ops/sec | 7335 samples"
          },
          {
            "name": "counter",
            "value": 0.740689,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 778.85 µs | 1,346.36 ops/sec | 1345 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.936661,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 978.2 µs | 1,062.51 ops/sec | 1062 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.286487,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 2.53 ms | 429.28 ops/sec | 425 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.471143,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 501.32 µs | 2,124.33 ops/sec | 2117 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.788098,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 823.05 µs | 1,265.73 ops/sec | 1265 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.729468,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 775.8 µs | 1,367.55 ops/sec | 1366 samples"
          },
          {
            "name": "page",
            "value": 0.264797,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 293.53 µs | 3,685.95 ops/sec | 3676 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.851512,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.95 ms | 536.59 ops/sec | 537 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.820333,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.9 ms | 546.78 ops/sec | 547 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.657623,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 700.37 µs | 1,511.25 ops/sec | 1493 samples"
          },
          {
            "name": "typography",
            "value": 0.994795,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.04 ms | 998.4 ops/sec | 998 samples"
          },
          {
            "name": "use-memo",
            "value": 0.307357,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 339.19 µs | 3,178.44 ops/sec | 3170 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.29345,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 324.02 µs | 3,330.84 ops/sec | 3321 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.27697,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 306.2 µs | 3,525.16 ops/sec | 3513 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.054796,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 5.29 ms | 196.49 ops/sec | 197 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.232035,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 261.33 µs | 4,200.35 ops/sec | 4182 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.032004,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 3.19 ms | 327.7 ops/sec | 328 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 15.730689,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 16.9 ms | 63.14 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2774.088368,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 2.81 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.550527,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 13.9 ms | 73.64 ops/sec | 37 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.25108,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.3 ms | 795.68 ops/sec | 796 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.440954,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.51 ms | 690.5 ops/sec | 690 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.621173,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 653.47 µs | 1,609.08 ops/sec | 1607 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.777536,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 799.79 µs | 1,284.97 ops/sec | 1284 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.598331,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 631.48 µs | 1,670.12 ops/sec | 1665 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.708088,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 740.08 µs | 1,410.61 ops/sec | 1409 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.649578,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.73 ms | 602.11 ops/sec | 602 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.716703,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 747.45 µs | 1,393.8 ops/sec | 1392 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.432481,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 462.3 µs | 2,291.03 ops/sec | 2287 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.594163,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 620.85 µs | 1,685.53 ops/sec | 1683 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.305087,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 340.3 µs | 3,198.91 ops/sec | 3190 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.430397,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 459.6 µs | 2,295.52 ops/sec | 2291 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.427912,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 458.65 µs | 2,309.78 ops/sec | 2301 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.578824,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 603.6 µs | 1,731.72 ops/sec | 1729 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.479698,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 504.6 µs | 2,083.13 ops/sec | 2079 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.634648,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 662.4 µs | 1,577.16 ops/sec | 1575 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.300453,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 332.47 µs | 3,250.29 ops/sec | 3241 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.436297,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 464.36 µs | 2,274.21 ops/sec | 2270 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1977,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 226.71 µs | 4,920.29 ops/sec | 4899 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.782918,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 867.67 µs | 1,257.44 ops/sec | 1235 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.427221,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 461.82 µs | 2,319.13 ops/sec | 2312 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.631624,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 656.85 µs | 1,586.06 ops/sec | 1585 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.631465,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 660.91 µs | 1,583.4 ops/sec | 1578 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.429475,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 456.58 µs | 2,310.53 ops/sec | 2306 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.480111,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 507.83 µs | 2,083.6 ops/sec | 2077 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.521708,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 547.53 µs | 1,926.07 ops/sec | 1923 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.710244,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 734.69 µs | 1,408.75 ops/sec | 1408 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.709272,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 733.76 µs | 1,412.26 ops/sec | 1411 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.528082,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 558 µs | 1,899.27 ops/sec | 1896 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.756431,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 783.78 µs | 1,321.2 ops/sec | 1320 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.518995,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 562.33 µs | 1,916.34 ops/sec | 1881 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.539406,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 563.08 µs | 1,866.2 ops/sec | 1864 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.609649,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 634.08 µs | 1,646.01 ops/sec | 1644 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.306385,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 374.36 µs | 3,153.31 ops/sec | 3130 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.525667,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 553.99 µs | 1,906.62 ops/sec | 1898 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.519139,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 546.35 µs | 1,935.94 ops/sec | 1932 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.517346,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 546.8 µs | 1,935.46 ops/sec | 1932 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.566603,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 595.81 µs | 1,763.07 ops/sec | 1751 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.754545,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 788.86 µs | 1,320.26 ops/sec | 1314 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.694158,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 5.83 ms | 175.29 ops/sec | 176 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.259398,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 6.42 ms | 159.52 ops/sec | 160 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.623073,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 650.62 µs | 1,607.91 ops/sec | 1606 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "fdcea2a1deef637896d838d093abd47f1a1359954001710a416071a3a965e23b"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "5903b7cb17f313e1545673ea54ce080feee6819c",
          "message": "test(stylexswc/rs-compiler): guard the parser path without guessing a stack",
          "timestamp": "2026-09-05T16:00:39+03:00",
          "tree_id": "cb8e49b07eae3cbb0d2b0f02f7f3166942099251",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/5903b7cb17f313e1545673ea54ce080feee6819c"
        },
        "date": 1788616038753,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.452307,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 480.67 µs | 2,187.22 ops/sec | 2169 samples"
          },
          {
            "name": "card",
            "value": 0.212057,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 237 µs | 4,596.39 ops/sec | 4579 samples"
          },
          {
            "name": "consts",
            "value": 0.127579,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 153.73 µs | 7,613.07 ops/sec | 7571 samples"
          },
          {
            "name": "counter",
            "value": 0.719847,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 739.72 µs | 1,390.33 ops/sec | 1389 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.906185,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 930.13 µs | 1,100.26 ops/sec | 1100 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.214369,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 2.36 ms | 445.29 ops/sec | 442 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.455562,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 481.4 µs | 2,186.32 ops/sec | 2179 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.764801,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 784.44 µs | 1,307.33 ops/sec | 1307 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.709658,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 731.77 µs | 1,411.59 ops/sec | 1411 samples"
          },
          {
            "name": "page",
            "value": 0.259951,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 284.68 µs | 3,755.66 ops/sec | 3746 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.820897,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.88 ms | 547.16 ops/sec | 547 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.779755,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.84 ms | 559.71 ops/sec | 560 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.647022,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 662.38 µs | 1,553.11 ops/sec | 1552 samples"
          },
          {
            "name": "typography",
            "value": 0.970697,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 996.17 µs | 1,025.86 ops/sec | 1026 samples"
          },
          {
            "name": "use-memo",
            "value": 0.300662,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 334.27 µs | 3,240.35 ops/sec | 3231 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.283932,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 309.94 µs | 3,444.8 ops/sec | 3436 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.270256,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 295.32 µs | 3,619.67 ops/sec | 3610 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.151443,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 5.52 ms | 192.42 ops/sec | 193 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.227386,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 255.46 µs | 4,287.24 ops/sec | 4273 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.979585,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 3.19 ms | 332.49 ops/sec | 333 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.692056,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 15.31 ms | 67.82 ops/sec | 68 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2763.025465,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 2.83 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.265677,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 14.29 ms | 74.92 ops/sec | 38 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.23994,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.29 ms | 802.63 ops/sec | 803 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.411762,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 1.47 ms | 705.57 ops/sec | 705 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.61424,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 634.56 µs | 1,633.1 ops/sec | 1631 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.761936,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 792.82 µs | 1,309 ops/sec | 1308 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.586362,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 610.2 µs | 1,709.81 ops/sec | 1706 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.693141,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 715.31 µs | 1,443.68 ops/sec | 1442 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.62493,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.71 ms | 612.35 ops/sec | 613 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.701092,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 719.73 µs | 1,426.79 ops/sec | 1425 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.422972,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 452.41 µs | 2,330.66 ops/sec | 2326 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.579645,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 597.73 µs | 1,733.01 ops/sec | 1731 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.297186,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 324.7 µs | 3,281.08 ops/sec | 3271 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.419175,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 446.52 µs | 2,346.58 ops/sec | 2343 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.415367,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 441.02 µs | 2,373.41 ops/sec | 2369 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.567156,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 583.42 µs | 1,773.95 ops/sec | 1772 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.466973,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 491.69 µs | 2,128.55 ops/sec | 2125 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.621493,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 641.12 µs | 1,612.74 ops/sec | 1611 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.292948,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 321 µs | 3,334.87 ops/sec | 3327 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.428056,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 457.41 µs | 2,317.7 ops/sec | 2314 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.193241,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 218.9 µs | 5,044.48 ops/sec | 5027 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.760503,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 779.75 µs | 1,313.58 ops/sec | 1313 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.415608,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 441.81 µs | 2,354.2 ops/sec | 2335 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.621388,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 638.32 µs | 1,615.08 ops/sec | 1610 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.621293,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 638.26 µs | 1,615.79 ops/sec | 1614 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.420918,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 452.57 µs | 2,335.54 ops/sec | 2325 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.472614,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 497.97 µs | 2,119.81 ops/sec | 2116 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.519662,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 543.48 µs | 1,933.35 ops/sec | 1931 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.702294,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 732.71 µs | 1,422.36 ops/sec | 1421 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.701823,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 728.82 µs | 1,424.34 ops/sec | 1423 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.525132,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 544.31 µs | 1,915.83 ops/sec | 1913 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.745039,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 762.01 µs | 1,344.93 ops/sec | 1344 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.517413,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 534.53 µs | 1,947.9 ops/sec | 1946 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.535612,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 548.44 µs | 1,883.12 ops/sec | 1881 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.600604,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 619.27 µs | 1,672.85 ops/sec | 1672 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.299059,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 330.25 µs | 3,250.43 ops/sec | 3236 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.521035,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 536 µs | 1,935.53 ops/sec | 1933 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.51322,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 527.47 µs | 1,966.77 ops/sec | 1965 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.509934,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 525.05 µs | 1,979.28 ops/sec | 1977 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.554227,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 580.63 µs | 1,803.83 ops/sec | 1791 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.738912,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 765.31 µs | 1,349.21 ops/sec | 1345 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.566855,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 5.74 ms | 179.24 ops/sec | 180 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.161839,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 6.4 ms | 161.85 ops/sec | 162 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.610689,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 628.82 µs | 1,644.27 ops/sec | 1643 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "3221d5d65e2943cad444ecf32f613462bb5d85567d23efcc2ea9b6c202a6315f"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "0b203aba05058db79e47689141749eb991ff7ae2",
          "message": "Bump version to 0.19.0-rc.1",
          "timestamp": "2026-09-06T16:58:39Z",
          "tree_id": "f09f5f55ebad1b93e68849bc7815d7720b912750",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/0b203aba05058db79e47689141749eb991ff7ae2"
        },
        "date": 1788716250315,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.464645,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 495.54 µs | 2,137.91 ops/sec | 2118 samples"
          },
          {
            "name": "card",
            "value": 0.211786,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 239.55 µs | 4,593.09 ops/sec | 4577 samples"
          },
          {
            "name": "consts",
            "value": 0.129302,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 155.13 µs | 7,505.06 ops/sec | 7461 samples"
          },
          {
            "name": "counter",
            "value": 0.718333,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 748.3 µs | 1,388.61 ops/sec | 1386 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.906967,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 957.48 µs | 1,085.58 ops/sec | 1073 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.231344,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 2.45 ms | 441.07 ops/sec | 437 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.455072,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 483.97 µs | 2,192.14 ops/sec | 2180 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.750484,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 784.39 µs | 1,328.49 ops/sec | 1327 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.707904,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 734.46 µs | 1,410.91 ops/sec | 1409 samples"
          },
          {
            "name": "page",
            "value": 0.262931,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 289.36 µs | 3,709.61 ops/sec | 3699 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.799256,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.88 ms | 552.93 ops/sec | 553 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.752739,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 1.82 ms | 567.1 ops/sec | 567 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.656558,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 680.94 µs | 1,523.17 ops/sec | 1521 samples"
          },
          {
            "name": "typography",
            "value": 0.980795,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 1.02 ms | 1,011.97 ops/sec | 1009 samples"
          },
          {
            "name": "use-memo",
            "value": 0.305302,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 335.64 µs | 3,192.72 ops/sec | 3185 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.282769,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 313.98 µs | 3,452.31 ops/sec | 3440 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.272875,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 301.33 µs | 3,580.36 ops/sec | 3570 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.717576,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 4.91 ms | 210.86 ops/sec | 211 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.229249,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 255.52 µs | 4,248.87 ops/sec | 4233 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.921064,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 3.07 ms | 339.48 ops/sec | 339 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.325758,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 14.98 ms | 68.94 ops/sec | 69 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2684.419831,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 2.72 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.212195,
            "unit": "ms",
            "range": "±7.35%",
            "extra": "p95 14.12 ms | 74.31 ops/sec | 37 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.225953,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 1.29 ms | 809.47 ops/sec | 809 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.404687,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 1.46 ms | 709.26 ops/sec | 709 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.608819,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 630.9 µs | 1,647.25 ops/sec | 1645 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.761013,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 788.89 µs | 1,311.3 ops/sec | 1311 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.591777,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 620.76 µs | 1,691.29 ops/sec | 1688 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.70055,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 728.06 µs | 1,424.86 ops/sec | 1423 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.636551,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.7 ms | 607.94 ops/sec | 608 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.707308,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 731.07 µs | 1,413.26 ops/sec | 1412 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.431788,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 461.9 µs | 2,298.9 ops/sec | 2294 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.581298,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 603.39 µs | 1,724.61 ops/sec | 1723 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.300241,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 331.12 µs | 3,248.67 ops/sec | 3241 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.422135,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 447.4 µs | 2,352.05 ops/sec | 2348 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.425205,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 453.49 µs | 2,327.49 ops/sec | 2319 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.573723,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 595.36 µs | 1,750.19 ops/sec | 1748 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.478961,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 503.48 µs | 2,094.92 ops/sec | 2092 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.627103,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 649.06 µs | 1,597.22 ops/sec | 1596 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.295072,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 326.14 µs | 3,304.41 ops/sec | 3295 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.427895,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 457.16 µs | 2,316.58 ops/sec | 2312 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.194133,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 219.33 µs | 5,012.67 ops/sec | 4994 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.762377,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 789.32 µs | 1,308.14 ops/sec | 1307 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.419741,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 450.43 µs | 2,360.31 ops/sec | 2356 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.625139,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 647.64 µs | 1,601.34 ops/sec | 1597 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.626943,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 648.51 µs | 1,598.83 ops/sec | 1597 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.427199,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 453.87 µs | 2,321.75 ops/sec | 2318 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.477949,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 498.86 µs | 2,101.2 ops/sec | 2098 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.522563,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 543.66 µs | 1,925.43 ops/sec | 1922 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.703416,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 726.49 µs | 1,422.15 ops/sec | 1421 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.703421,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 726.63 µs | 1,422.9 ops/sec | 1422 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.528975,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 550.23 µs | 1,902.93 ops/sec | 1900 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.748395,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 772.82 µs | 1,334.92 ops/sec | 1334 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.520128,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 540 µs | 1,936.39 ops/sec | 1934 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.540781,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 561.41 µs | 1,861.65 ops/sec | 1859 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.59917,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 625 µs | 1,672.83 ops/sec | 1671 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.303388,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 338.35 µs | 3,192.98 ops/sec | 3159 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.526525,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 552.56 µs | 1,902.9 ops/sec | 1896 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.519982,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 544.93 µs | 1,934.53 ops/sec | 1931 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.517002,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 535.64 µs | 1,947.57 ops/sec | 1944 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.563264,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 591.58 µs | 1,773.46 ops/sec | 1765 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.748475,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 781.37 µs | 1,330.33 ops/sec | 1326 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.342063,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 5.49 ms | 186.88 ops/sec | 187 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.957209,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 6.16 ms | 167.26 ops/sec | 168 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.604155,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 625.67 µs | 1,659.47 ops/sec | 1658 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.1",
          "candidateVersion": "0.19.0-rc.1",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "0348bb37e42cf331751966d2f48084de3fc362cebf8da3f40a0ed3f21dfc7b6e"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "540a775cc17766c385c35643972be27d2e91e437",
          "message": "Bump version to 0.19.0-rc.2",
          "timestamp": "2026-09-08T18:50:45Z",
          "tree_id": "6d9101e52c16e158f8249ad15c6b6172009033d4",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/540a775cc17766c385c35643972be27d2e91e437"
        },
        "date": 1788896340456,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.416104,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 478.12 µs | 2,403.81 ops/sec | 2369 samples"
          },
          {
            "name": "card",
            "value": 0.117467,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 146.65 µs | 8,280.77 ops/sec | 8169 samples"
          },
          {
            "name": "consts",
            "value": 0.06387,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 78.83 µs | 15,464.29 ops/sec | 15272 samples"
          },
          {
            "name": "counter",
            "value": 0.64923,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 723.61 µs | 1,544.14 ops/sec | 1536 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7593,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 823.83 µs | 1,324.68 ops/sec | 1320 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.920379,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 2.19 ms | 519.16 ops/sec | 514 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.334787,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 387.53 µs | 2,982.38 ops/sec | 2948 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.64074,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 713.86 µs | 1,567.27 ops/sec | 1559 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.570315,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 719.39 µs | 1,712.95 ops/sec | 1693 samples"
          },
          {
            "name": "page",
            "value": 0.166012,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 205.32 µs | 5,958.95 ops/sec | 5881 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.435891,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.59 ms | 689.74 ops/sec | 688 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.345377,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 1.51 ms | 730.18 ops/sec | 729 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.526752,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 615.64 µs | 1,887.32 ops/sec | 1874 samples"
          },
          {
            "name": "typography",
            "value": 0.785405,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 998.37 µs | 1,238.19 ops/sec | 1225 samples"
          },
          {
            "name": "use-memo",
            "value": 0.224825,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 268.14 µs | 4,417.82 ops/sec | 4374 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.190564,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 235.18 µs | 5,152.02 ops/sec | 5080 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.17949,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 209.09 µs | 5,527.04 ops/sec | 5472 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.488894,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 4.79 ms | 224.97 ops/sec | 225 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.128154,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 150.88 µs | 7,790.06 ops/sec | 7706 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.608585,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.77 ms | 625.99 ops/sec | 624 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.55377,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 13.16 ms | 79.57 ops/sec | 80 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2059.771138,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 2.12 s | 0.48 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.761048,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 8.33 ms | 128.84 ops/sec | 65 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.822903,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 898.12 µs | 1,225.08 ops/sec | 1221 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.083978,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.15 ms | 935.22 ops/sec | 932 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.510461,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 590.89 µs | 1,954.62 ops/sec | 1939 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.677491,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 733.09 µs | 1,489.91 ops/sec | 1485 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.455635,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 515.6 µs | 2,180.38 ops/sec | 2164 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.603783,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 654.74 µs | 1,665.6 ops/sec | 1658 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.314181,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 1.58 ms | 743.21 ops/sec | 738 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.547112,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 678.9 µs | 1,816.11 ops/sec | 1795 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.326026,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 372.5 µs | 3,057.74 ops/sec | 3040 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.50989,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 583.69 µs | 1,942.92 ops/sec | 1932 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.190478,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 231.1 µs | 5,192.78 ops/sec | 5123 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.337702,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 386.52 µs | 2,958.52 ops/sec | 2936 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.280859,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 321.09 µs | 3,542.55 ops/sec | 3510 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.458441,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 516.32 µs | 2,184.61 ops/sec | 2170 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.341008,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 389.85 µs | 2,924.87 ops/sec | 2901 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.531065,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 576.14 µs | 1,888.47 ops/sec | 1881 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.192949,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 228.96 µs | 5,157.56 ops/sec | 5106 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.343416,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 387.68 µs | 2,914.2 ops/sec | 2896 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.104077,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 127.61 µs | 9,518.03 ops/sec | 9397 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.666141,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 727.17 µs | 1,512.95 ops/sec | 1506 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.324307,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 367.23 µs | 3,086.03 ops/sec | 3066 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.509207,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 569.5 µs | 1,955.51 ops/sec | 1945 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.403231,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 452.02 µs | 2,478.56 ops/sec | 2462 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.288168,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 323.47 µs | 3,468.36 ops/sec | 3444 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.34979,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 384.56 µs | 2,865.65 ops/sec | 2849 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.464709,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 505.21 µs | 2,147.56 ops/sec | 2140 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.712693,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 757.04 µs | 1,407.93 ops/sec | 1405 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.67378,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 719.73 µs | 1,487.31 ops/sec | 1484 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.459109,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 503.01 µs | 2,189.37 ops/sec | 2180 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.716515,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 761.16 µs | 1,400.85 ops/sec | 1398 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.455146,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 493.28 µs | 2,208.36 ops/sec | 2199 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.479594,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 518.04 µs | 2,091.89 ops/sec | 2084 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.492612,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 534.78 µs | 2,041.91 ops/sec | 2034 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.197146,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 232.63 µs | 5,033.27 ops/sec | 4984 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.466037,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 505.29 µs | 2,152.88 ops/sec | 2145 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.457192,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 495.39 µs | 2,189.77 ops/sec | 2182 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.449821,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 487.62 µs | 2,232.56 ops/sec | 2224 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.487905,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 538.31 µs | 2,048.85 ops/sec | 2032 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.708418,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 760.51 µs | 1,418.73 ops/sec | 1412 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.168509,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 3.4 ms | 313.32 ops/sec | 313 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.954009,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 4.19 ms | 254.66 ops/sec | 255 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.500477,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 541.77 µs | 2,003.98 ops/sec | 1996 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.2",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "2a5b20c3a055e79d5c1fdae024c65f6f54680ad84b6574e9209c90e2da523e19"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "bcd300ba56c2db6213f13a243b305e1007235d3b",
          "message": "feat(rs-compiler/benchmark): measure each subject in its own process",
          "timestamp": "2026-09-11T01:27:20+03:00",
          "tree_id": "9bacb7c6612c08e161f541e130bb83fddc0f8775",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/bcd300ba56c2db6213f13a243b305e1007235d3b"
        },
        "date": 1789162488843,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.461624,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 491.21 µs | 2,155.08 ops/sec | 2138 samples"
          },
          {
            "name": "card",
            "value": 0.213039,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 239.55 µs | 4,578.84 ops/sec | 4563 samples"
          },
          {
            "name": "consts",
            "value": 0.127939,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 155.37 µs | 7,575.3 ops/sec | 7516 samples"
          },
          {
            "name": "counter",
            "value": 0.69415,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 722.82 µs | 1,439.05 ops/sec | 1437 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.788657,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 827.3 µs | 1,263.65 ops/sec | 1262 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.217982,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 2.49 ms | 443.04 ops/sec | 438 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.460482,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 490.28 µs | 2,167.93 ops/sec | 2157 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.751211,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 789.91 µs | 1,326.34 ops/sec | 1324 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.697325,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 719.74 µs | 1,434.76 ops/sec | 1433 samples"
          },
          {
            "name": "page",
            "value": 0.260458,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 289.72 µs | 3,743.02 ops/sec | 3729 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.654728,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 1.72 ms | 600.04 ops/sec | 600 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.622848,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 1.69 ms | 612.53 ops/sec | 613 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.617136,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 646.87 µs | 1,621.77 ops/sec | 1619 samples"
          },
          {
            "name": "typography",
            "value": 0.912283,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 956.78 µs | 1,088.9 ops/sec | 1088 samples"
          },
          {
            "name": "use-memo",
            "value": 0.305823,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 354.91 µs | 3,171.73 ops/sec | 3151 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.289222,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 320.66 µs | 3,377.09 ops/sec | 3363 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.272731,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 301.81 µs | 3,580.45 ops/sec | 3566 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.344029,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 4.73 ms | 227.97 ops/sec | 228 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.221785,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 249.44 µs | 4,393.54 ops/sec | 4375 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.851757,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.95 ms | 536.56 ops/sec | 537 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.800989,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 17.42 ms | 59.73 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2845.746425,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 2.89 s | 0.35 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.952085,
            "unit": "ms",
            "range": "±8.26%",
            "extra": "p95 9.34 ms | 109.91 ops/sec | 55 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.865505,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 901.17 µs | 1,150.58 ops/sec | 1150 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.108624,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 1.18 ms | 894.32 ops/sec | 894 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.584048,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 609.09 µs | 1,714.18 ops/sec | 1712 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.750665,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 788 µs | 1,328.49 ops/sec | 1327 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.591427,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 639.59 µs | 1,682.13 ops/sec | 1677 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.69972,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 745.13 µs | 1,420.9 ops/sec | 1418 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.605845,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 1.69 ms | 617.47 ops/sec | 616 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.68422,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 712.04 µs | 1,460.51 ops/sec | 1458 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.41663,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 446.6 µs | 2,365.41 ops/sec | 2361 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.582239,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 614.76 µs | 1,717.55 ops/sec | 1715 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.294932,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 326.12 µs | 3,312.27 ops/sec | 3303 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.418678,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 471.54 µs | 2,341.72 ops/sec | 2328 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.383588,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 411.09 µs | 2,558.15 ops/sec | 2551 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.544929,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 571.82 µs | 1,839.03 ops/sec | 1834 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.429805,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 459.83 µs | 2,296.27 ops/sec | 2290 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.591928,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 761.17 µs | 1,671.2 ops/sec | 1659 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.290223,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 331.94 µs | 3,349.37 ops/sec | 3336 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.429314,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 456.93 µs | 2,312.01 ops/sec | 2307 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.188523,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 217.83 µs | 5,142.9 ops/sec | 5109 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.73746,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 781.39 µs | 1,350.98 ops/sec | 1349 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.413253,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 441.6 µs | 2,386.83 ops/sec | 2382 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.592348,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 618.99 µs | 1,690.57 ops/sec | 1684 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.541473,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 564.83 µs | 1,855.19 ops/sec | 1851 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.392454,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 421.15 µs | 2,509.25 ops/sec | 2501 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.433271,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 460.96 µs | 2,284.26 ops/sec | 2279 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.499594,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 523.95 µs | 2,006.46 ops/sec | 2003 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.71664,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 744.13 µs | 1,393.35 ops/sec | 1392 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.677617,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 707.58 µs | 1,474.82 ops/sec | 1473 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.503503,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 518.5 µs | 2,001.77 ops/sec | 1999 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.708847,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 727.46 µs | 1,412.88 ops/sec | 1412 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.498548,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 517.93 µs | 2,016.7 ops/sec | 2012 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.516501,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 532.43 µs | 1,952.49 ops/sec | 1950 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.583682,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 609.43 µs | 1,713.58 ops/sec | 1710 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.297266,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 324.9 µs | 3,284.93 ops/sec | 3276 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.504504,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 524.42 µs | 1,995.72 ops/sec | 1992 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.495968,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 518.21 µs | 2,026.24 ops/sec | 2023 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.492986,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 517.53 µs | 2,035.36 ops/sec | 2032 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.558663,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 597.91 µs | 1,780.84 ops/sec | 1765 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.746777,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 786.97 µs | 1,331.65 ops/sec | 1325 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.705662,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 3.88 ms | 268.52 ops/sec | 269 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.311085,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 4.54 ms | 230.82 ops/sec | 231 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.58765,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 609.53 µs | 1,707.23 ops/sec | 1705 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "c29031232ae0b0dbd2a047e38613c24e84e188389dd4e80f7829b519de4f1e6a"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "253ca79b93331979e0097338ccab0d9a243fb486",
          "message": "fix(rs-compiler/benchmark): import the reader modules by file URL",
          "timestamp": "2026-09-12T00:32:34+03:00",
          "tree_id": "7db27f3563a28b07a9469b1f46e85ecf14bdff93",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/253ca79b93331979e0097338ccab0d9a243fb486"
        },
        "date": 1789206040017,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.455801,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 487.32 µs | 2,176.52 ops/sec | 2163 samples"
          },
          {
            "name": "card",
            "value": 0.211283,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 240.93 µs | 4,599.4 ops/sec | 4577 samples"
          },
          {
            "name": "consts",
            "value": 0.12379,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 149.6 µs | 7,840.94 ops/sec | 7787 samples"
          },
          {
            "name": "counter",
            "value": 0.685242,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 710.82 µs | 1,459.49 ops/sec | 1458 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.777613,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 803.63 µs | 1,281.97 ops/sec | 1281 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.2035,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 2.47 ms | 447.29 ops/sec | 442 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.447465,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 475.46 µs | 2,230.24 ops/sec | 2220 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.750612,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 774.5 µs | 1,332.15 ops/sec | 1331 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.698165,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 721.83 µs | 1,432.73 ops/sec | 1431 samples"
          },
          {
            "name": "page",
            "value": 0.259852,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 288.1 µs | 3,752 ops/sec | 3737 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.63282,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.71 ms | 609.01 ops/sec | 609 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.612202,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.69 ms | 615.42 ops/sec | 615 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.610708,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 634.53 µs | 1,642.37 ops/sec | 1640 samples"
          },
          {
            "name": "typography",
            "value": 0.909768,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 939.51 µs | 1,093.6 ops/sec | 1093 samples"
          },
          {
            "name": "use-memo",
            "value": 0.302481,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 328.75 µs | 3,238.05 ops/sec | 3230 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.286697,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 314.94 µs | 3,414.84 ops/sec | 3402 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.26937,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 297.79 µs | 3,632.55 ops/sec | 3619 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.245497,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 4.43 ms | 234.47 ops/sec | 235 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.217243,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 242.33 µs | 4,500.94 ops/sec | 4485 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.78797,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.85 ms | 556.58 ops/sec | 557 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.660333,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 15.91 ms | 67.44 ops/sec | 68 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2678.984663,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 2.73 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.350323,
            "unit": "ms",
            "range": "±8.90%",
            "extra": "p95 9.89 ms | 105.15 ops/sec | 51 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.884321,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 925.43 µs | 1,122.87 ops/sec | 1121 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.122904,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.16 ms | 885.43 ops/sec | 885 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.589894,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 618.43 µs | 1,697.39 ops/sec | 1695 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.750843,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 782.32 µs | 1,327.12 ops/sec | 1326 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.591738,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 619.96 µs | 1,690.45 ops/sec | 1687 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.703285,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 735.37 µs | 1,418.86 ops/sec | 1417 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.623512,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 1.7 ms | 612.5 ops/sec | 613 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.683884,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 715.36 µs | 1,460.65 ops/sec | 1458 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.423796,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 451.56 µs | 2,336.85 ops/sec | 2332 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.583883,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 605.8 µs | 1,719.52 ops/sec | 1717 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.292954,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 321.39 µs | 3,338.02 ops/sec | 3330 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.418998,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 447.74 µs | 2,357.68 ops/sec | 2353 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.391907,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 422.06 µs | 2,512.95 ops/sec | 2506 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.547651,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 567.97 µs | 1,836.09 ops/sec | 1834 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.438384,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 464.49 µs | 2,263.95 ops/sec | 2259 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.596797,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 620.1 µs | 1,679.55 ops/sec | 1677 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.291395,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 320.89 µs | 3,350.9 ops/sec | 3340 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.42821,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 454.86 µs | 2,312.88 ops/sec | 2308 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.187138,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 212.53 µs | 5,212.55 ops/sec | 5193 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.738735,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 761.04 µs | 1,353.44 ops/sec | 1352 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.414309,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 450.16 µs | 2,356.68 ops/sec | 2325 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.595876,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 620.94 µs | 1,680.7 ops/sec | 1675 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.535043,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 557.63 µs | 1,875.04 ops/sec | 1871 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.390525,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 419.64 µs | 2,517.73 ops/sec | 2511 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.436791,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 466.82 µs | 2,268.51 ops/sec | 2259 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.495139,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 517.25 µs | 2,030.68 ops/sec | 2027 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.707593,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 735.29 µs | 1,411.18 ops/sec | 1410 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.674376,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 699.11 µs | 1,483.66 ops/sec | 1482 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.502648,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 554.73 µs | 1,988.92 ops/sec | 1984 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.710659,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 738.33 µs | 1,406.28 ops/sec | 1405 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.494824,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 513.62 µs | 2,035.03 ops/sec | 2032 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.514786,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 538.74 µs | 1,952.19 ops/sec | 1948 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.584054,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 607.21 µs | 1,715.69 ops/sec | 1713 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.293425,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 321.42 µs | 3,326.95 ops/sec | 3318 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.501085,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 528.19 µs | 1,996.29 ops/sec | 1984 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.493101,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 513.25 µs | 2,039 ops/sec | 2036 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.490431,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 509.72 µs | 2,052.21 ops/sec | 2049 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.55474,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 582.57 µs | 1,802.97 ops/sec | 1790 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.744152,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 774.62 µs | 1,338.89 ops/sec | 1333 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.640063,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 3.73 ms | 273.86 ops/sec | 274 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.418424,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 4.64 ms | 225.08 ops/sec | 225 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.588683,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 611.66 µs | 1,701.88 ops/sec | 1699 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "2d443eb4e113974be6cfff8514dfaf07505bd6418cf50996e12025894aabd2e4"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "f105006b86fbc176f11e4af36f6a904f401738ac",
          "message": "fix(stylexswc/rs-compiler): keep a base refusal out of the comparison only",
          "timestamp": "2026-09-12T23:12:18+03:00",
          "tree_id": "df71ee4e3962ca0e9f9420c68d12b7a6f11e1ec6",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/f105006b86fbc176f11e4af36f6a904f401738ac"
        },
        "date": 1789247450927,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.450512,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 474.02 µs | 2,208.26 ops/sec | 2204 samples"
          },
          {
            "name": "card",
            "value": 0.208512,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 233.25 µs | 4,672.21 ops/sec | 4656 samples"
          },
          {
            "name": "consts",
            "value": 0.125116,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 150.44 µs | 7,748.7 ops/sec | 7691 samples"
          },
          {
            "name": "counter",
            "value": 0.673346,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 694.1 µs | 1,486.77 ops/sec | 1485 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.762253,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 783.4 µs | 1,310.53 ops/sec | 1309 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.121389,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 3.27 ms | 455.33 ops/sec | 445 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.445147,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 471.06 µs | 2,237.27 ops/sec | 2229 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.730889,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 754.88 µs | 1,368.44 ops/sec | 1368 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.67769,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 701.43 µs | 1,476.28 ops/sec | 1474 samples"
          },
          {
            "name": "page",
            "value": 0.255821,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 280.64 µs | 3,812.15 ops/sec | 3802 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.638982,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.7 ms | 609.93 ops/sec | 610 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.574225,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.64 ms | 632.23 ops/sec | 632 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.60067,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 618.48 µs | 1,673.75 ops/sec | 1672 samples"
          },
          {
            "name": "typography",
            "value": 0.88275,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 915.03 µs | 1,127.32 ops/sec | 1127 samples"
          },
          {
            "name": "use-memo",
            "value": 0.294644,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 320.39 µs | 3,312.49 ops/sec | 3304 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.285176,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 313.02 µs | 3,427.27 ops/sec | 3414 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.268856,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 302.11 µs | 3,592.16 ops/sec | 3525 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.224939,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 4.5 ms | 233.07 ops/sec | 232 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.215788,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 240.18 µs | 4,510.39 ops/sec | 4492 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.680067,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 1.77 ms | 589.95 ops/sec | 589 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.009531,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 14.42 ms | 71.27 ops/sec | 72 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2561.254014,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 2.65 s | 0.39 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.755312,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 9.14 ms | 113.68 ops/sec | 57 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.872962,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 922.59 µs | 1,138.23 ops/sec | 1134 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.120498,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 1.17 ms | 887.76 ops/sec | 887 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.576635,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 598.48 µs | 1,738.51 ops/sec | 1736 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.738113,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 763.52 µs | 1,353.2 ops/sec | 1352 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.588076,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 621.25 µs | 1,699.75 ops/sec | 1695 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.695849,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 725.84 µs | 1,435.13 ops/sec | 1433 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.615488,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.67 ms | 617.06 ops/sec | 617 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.668978,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 691.74 µs | 1,495.28 ops/sec | 1493 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.409089,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 440.24 µs | 2,401.93 ops/sec | 2397 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.578338,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 629.85 µs | 1,715.92 ops/sec | 1689 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.284675,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 316.67 µs | 3,398.56 ops/sec | 3353 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.412411,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 440.85 µs | 2,390.86 ops/sec | 2386 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.379734,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 408.38 µs | 2,582.93 ops/sec | 2577 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.534775,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 552.95 µs | 1,878.88 ops/sec | 1873 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.429507,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 456.55 µs | 2,303.3 ops/sec | 2299 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.589679,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 615.01 µs | 1,698.97 ops/sec | 1696 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.28697,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 315.75 µs | 3,400.52 ops/sec | 3393 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.422254,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 449.19 µs | 2,340.8 ops/sec | 2335 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.183586,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 208.83 µs | 5,307.25 ops/sec | 5288 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.728239,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 747.34 µs | 1,374.73 ops/sec | 1374 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.410943,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 437.37 µs | 2,404.81 ops/sec | 2401 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.590871,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 610.16 µs | 1,699.09 ops/sec | 1696 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.532411,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 548.45 µs | 1,888.57 ops/sec | 1885 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.383241,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 408.64 µs | 2,566.01 ops/sec | 2560 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.430319,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 457.44 µs | 2,293.47 ops/sec | 2289 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.491278,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 509 µs | 2,049.48 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.703893,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 723.68 µs | 1,422.21 ops/sec | 1421 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.673651,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 693.99 µs | 1,487.56 ops/sec | 1486 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.498036,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 663.92 µs | 1,990.75 ops/sec | 1956 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.706528,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 729.77 µs | 1,416.37 ops/sec | 1415 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.491334,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 506.72 µs | 2,055.95 ops/sec | 2053 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.509027,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 526.54 µs | 1,979.15 ops/sec | 1974 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.580702,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 600.64 µs | 1,726.38 ops/sec | 1722 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.288913,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 321.74 µs | 3,369.37 ops/sec | 3359 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.499269,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 518.8 µs | 2,018.27 ops/sec | 2016 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.492946,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 511.36 µs | 2,042 ops/sec | 2039 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.489059,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 508.17 µs | 2,059.02 ops/sec | 2057 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.554803,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 585.31 µs | 1,797.29 ops/sec | 1787 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.751388,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 790.31 µs | 1,323.4 ops/sec | 1318 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.603464,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 3.71 ms | 276.67 ops/sec | 277 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.256762,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 4.39 ms | 234.15 ops/sec | 235 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.581533,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 602.75 µs | 1,724.17 ops/sec | 1721 samples"
          }
        ],
        "release": {
          "ref": "fix_sx-prop-is-skipped-for-compiled-jsx-shorthand",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "cbd252c55777feef63c4a0ddbe4a59cb22155fb53bdfbf6f55adda99c602356f"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "a4b520b4552175afe3b80ff6c25ccfa41cb959cd",
          "message": "Bump version to 0.19.0-rc.3",
          "timestamp": "2026-09-12T21:46:06Z",
          "tree_id": "22128e88347270eb711ee3c52e40d190674f7a19",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/a4b520b4552175afe3b80ff6c25ccfa41cb959cd"
        },
        "date": 1789252262389,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.444544,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 479.71 µs | 2,237.24 ops/sec | 2216 samples"
          },
          {
            "name": "card",
            "value": 0.206895,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 231.92 µs | 4,720.77 ops/sec | 4703 samples"
          },
          {
            "name": "consts",
            "value": 0.103492,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 128.07 µs | 9,359.5 ops/sec | 9285 samples"
          },
          {
            "name": "counter",
            "value": 0.666361,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 702.56 µs | 1,495.02 ops/sec | 1492 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.752073,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 789.38 µs | 1,323.38 ops/sec | 1322 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.232008,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 2.52 ms | 442.35 ops/sec | 438 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.437339,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 468.12 µs | 2,274.26 ops/sec | 2262 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.714832,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 738.96 µs | 1,395.98 ops/sec | 1394 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.666622,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 696.13 µs | 1,496.12 ops/sec | 1494 samples"
          },
          {
            "name": "page",
            "value": 0.261996,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 286.5 µs | 3,741.76 ops/sec | 3728 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.587698,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 1.64 ms | 626.07 ops/sec | 626 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.560468,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 1.63 ms | 637.33 ops/sec | 637 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.593984,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 629.89 µs | 1,676.2 ops/sec | 1672 samples"
          },
          {
            "name": "typography",
            "value": 0.892172,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 940.47 µs | 1,111.52 ops/sec | 1109 samples"
          },
          {
            "name": "use-memo",
            "value": 0.302264,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 333.65 µs | 3,244.96 ops/sec | 3235 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.273032,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 301 µs | 3,603.66 ops/sec | 3588 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.26192,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 291.36 µs | 3,750.08 ops/sec | 3734 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.272852,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 4.57 ms | 233.12 ops/sec | 234 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.213013,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 239.12 µs | 4,582.55 ops/sec | 4559 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.773417,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.86 ms | 560.09 ops/sec | 560 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.283327,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 14.69 ms | 69.87 ops/sec | 70 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2877.820469,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 2.9 s | 0.35 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.92857,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 9.21 ms | 111.92 ops/sec | 56 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.844319,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 885.28 µs | 1,177.25 ops/sec | 1176 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.106159,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.16 ms | 897.42 ops/sec | 897 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.567591,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 606.11 µs | 1,752.77 ops/sec | 1748 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.742584,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 783.5 µs | 1,339.17 ops/sec | 1337 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.573545,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 610.43 µs | 1,736.27 ops/sec | 1733 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.696826,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 735.02 µs | 1,427.78 ops/sec | 1426 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.560558,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 1.62 ms | 637 ops/sec | 637 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.670027,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 708.63 µs | 1,484.45 ops/sec | 1482 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.411516,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 440.51 µs | 2,420.35 ops/sec | 2414 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.582117,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 615.45 µs | 1,714.4 ops/sec | 1712 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.285481,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 316.33 µs | 3,427.27 ops/sec | 3415 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.429143,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 456.57 µs | 2,324.27 ops/sec | 2319 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.378718,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 409.25 µs | 2,614.06 ops/sec | 2606 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.545564,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 575.47 µs | 1,828.94 ops/sec | 1825 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.425672,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 452.22 µs | 2,340.74 ops/sec | 2334 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.589328,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 623.83 µs | 1,692.09 ops/sec | 1689 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.279862,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 308.13 µs | 3,502.1 ops/sec | 3489 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.435692,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 461.51 µs | 2,295.41 ops/sec | 2291 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.176509,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 202.58 µs | 5,506.37 ops/sec | 5476 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.754291,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 821.86 µs | 1,313.34 ops/sec | 1307 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.426408,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 456.08 µs | 2,334.2 ops/sec | 2323 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.59069,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 624.57 µs | 1,687.49 ops/sec | 1684 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.529295,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 562.22 µs | 1,882.2 ops/sec | 1878 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3871,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 418.53 µs | 2,567.93 ops/sec | 2559 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.427189,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 459.17 µs | 2,330.78 ops/sec | 2323 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.491264,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 518.87 µs | 2,035.89 ops/sec | 2032 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.722214,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 760.43 µs | 1,377.33 ops/sec | 1375 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.692521,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 725.28 µs | 1,440.37 ops/sec | 1439 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.497544,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 525.79 µs | 2,010.2 ops/sec | 2006 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.723887,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 757.57 µs | 1,375.68 ops/sec | 1374 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.491996,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 518.95 µs | 2,035.39 ops/sec | 2031 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.507118,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 534.15 µs | 1,972.32 ops/sec | 1968 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.567615,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 614.79 µs | 1,745.82 ops/sec | 1737 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.289171,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 320.01 µs | 3,388.54 ops/sec | 3376 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.494748,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 527.54 µs | 2,017.93 ops/sec | 2013 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.487628,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 517.63 µs | 2,049.21 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.485144,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 511.63 µs | 2,062.69 ops/sec | 2059 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.542809,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 580.24 µs | 1,832.29 ops/sec | 1819 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.749278,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 794.8 µs | 1,323.78 ops/sec | 1318 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.878583,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 4.04 ms | 256.93 ops/sec | 257 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.991511,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 5.87 ms | 197.18 ops/sec | 197 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.570382,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 604.67 µs | 1,748.18 ops/sec | 1745 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.3",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "bfc589f7e57f3ebe1c72d9a526d2eea2fac199b4195d07f3f5e7fd8ad8460881"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "dwlad90@gmail.com",
            "username": "Dwlad90"
          },
          "id": "3181717b6dcb2e88f4e9f5983dba7631c6e1888b",
          "message": "test(stylex-styleq): hold the narrow digest to the one xxh3 answers",
          "timestamp": "2026-09-15T01:11:04+03:00",
          "tree_id": "282a8b7f550b5074ffdb0bef433ca0cb0ecbba28",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/3181717b6dcb2e88f4e9f5983dba7631c6e1888b"
        },
        "date": 1789425892864,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.453409,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 484.7 µs | 2,193.23 ops/sec | 2186 samples"
          },
          {
            "name": "card",
            "value": 0.206597,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 232.91 µs | 4,705.88 ops/sec | 4688 samples"
          },
          {
            "name": "consts",
            "value": 0.123461,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 149.72 µs | 7,845.22 ops/sec | 7791 samples"
          },
          {
            "name": "counter",
            "value": 0.67279,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 700.57 µs | 1,488.3 ops/sec | 1487 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.76315,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 795.97 µs | 1,307.85 ops/sec | 1306 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.068513,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 2.26 ms | 477.59 ops/sec | 475 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.442298,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 471.37 µs | 2,250.36 ops/sec | 2241 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.735868,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 767.44 µs | 1,356.35 ops/sec | 1355 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.684252,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 711.74 µs | 1,462.89 ops/sec | 1461 samples"
          },
          {
            "name": "page",
            "value": 0.255799,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 285.4 µs | 3,802.83 ops/sec | 3790 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.6013,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.67 ms | 621.11 ops/sec | 621 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.574121,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.64 ms | 632.29 ops/sec | 632 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.606475,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 632.69 µs | 1,653.17 ops/sec | 1651 samples"
          },
          {
            "name": "typography",
            "value": 0.885979,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 921.94 µs | 1,123.09 ops/sec | 1122 samples"
          },
          {
            "name": "use-memo",
            "value": 0.298769,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 327.71 µs | 3,265.83 ops/sec | 3258 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.277495,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 307.48 µs | 3,515.35 ops/sec | 3504 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.241106,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 267.3 µs | 4,043.44 ops/sec | 4030 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.750334,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 3.91 ms | 265.29 ops/sec | 266 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.218499,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 245.83 µs | 4,450.15 ops/sec | 4433 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.673435,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.75 ms | 594.54 ops/sec | 595 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.241535,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 14.97 ms | 69.89 ops/sec | 70 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2595.898299,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 2.6 s | 0.39 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.668903,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 8.94 ms | 115.03 ops/sec | 58 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.853429,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 908.44 µs | 1,162.6 ops/sec | 1161 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.088776,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.13 ms | 912.49 ops/sec | 912 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.574973,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 596.7 µs | 1,748.26 ops/sec | 1746 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.731763,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 757.13 µs | 1,366.5 ops/sec | 1366 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.584712,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 617.14 µs | 1,714.41 ops/sec | 1712 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.693466,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 721.32 µs | 1,442.61 ops/sec | 1442 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.606089,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 1.67 ms | 619.33 ops/sec | 619 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.65645,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 684.01 µs | 1,524.25 ops/sec | 1522 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.407684,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 442.56 µs | 2,406.59 ops/sec | 2402 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.573233,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 596.47 µs | 1,754.02 ops/sec | 1752 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.284914,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 313.34 µs | 3,420.71 ops/sec | 3411 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.4089,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 441.23 µs | 2,396.14 ops/sec | 2392 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.381554,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 414.06 µs | 2,568.13 ops/sec | 2561 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.539369,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 559.96 µs | 1,865.28 ops/sec | 1863 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.426589,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 456.46 µs | 2,316.61 ops/sec | 2310 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.5871,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 610.79 µs | 1,711.88 ops/sec | 1709 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.283897,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 315.42 µs | 3,431.85 ops/sec | 3422 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.416405,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 446.84 µs | 2,359.81 ops/sec | 2356 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.185127,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 210.8 µs | 5,253.02 ops/sec | 5231 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.719658,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 746.51 µs | 1,389.87 ops/sec | 1389 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.406812,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 439.7 µs | 2,416.24 ops/sec | 2412 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.586574,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 614.45 µs | 1,711.03 ops/sec | 1708 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.53374,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 560.18 µs | 1,883.55 ops/sec | 1879 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.385387,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 418.5 µs | 2,544.76 ops/sec | 2538 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.426564,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 461.47 µs | 2,311.23 ops/sec | 2306 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.481672,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 503.08 µs | 2,091.46 ops/sec | 2088 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.693779,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 722.43 µs | 1,441.55 ops/sec | 1440 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.664164,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 688.42 µs | 1,510.28 ops/sec | 1509 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.489101,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 510 µs | 2,060.43 ops/sec | 2056 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.697226,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 725.55 µs | 1,434.6 ops/sec | 1433 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.484147,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 503.42 µs | 2,082.53 ops/sec | 2079 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.500207,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 520.11 µs | 2,019.69 ops/sec | 2017 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.570619,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 593.31 µs | 1,762.9 ops/sec | 1760 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.286857,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 315.54 µs | 3,399.02 ops/sec | 3391 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.48562,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 508.38 µs | 2,074.18 ops/sec | 2070 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.479158,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 503.42 µs | 2,095.58 ops/sec | 2088 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.473443,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 497.49 µs | 2,115.49 ops/sec | 2112 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.544821,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 571.14 µs | 1,838.33 ops/sec | 1829 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.737832,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 772.02 µs | 1,350.31 ops/sec | 1345 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.610651,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 3.73 ms | 275.8 ops/sec | 276 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.286428,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 4.54 ms | 231.65 ops/sec | 232 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.576811,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 600.83 µs | 1,742.08 ops/sec | 1739 samples"
          }
        ],
        "release": {
          "ref": "fix_benchmarks",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.19.0-rc.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "80c406eb352c74fb1ea045649952a3d1ce6d67a1a7a5dcb3fab38ae54bae5157"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "c41a556b2f83997ea0e6feea4dff644770112766",
          "message": "Bump version to 0.19.0-rc.4",
          "timestamp": "2026-09-18T21:03:07Z",
          "tree_id": "3ca149dff6df0da283bcb387f0ec6b62aa9dd7a2",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/c41a556b2f83997ea0e6feea4dff644770112766"
        },
        "date": 1789768064362,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.443948,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 475.36 µs | 2,243.57 ops/sec | 2239 samples"
          },
          {
            "name": "card",
            "value": 0.206335,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 233.11 µs | 4,720.99 ops/sec | 4704 samples"
          },
          {
            "name": "consts",
            "value": 0.126105,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 152.83 µs | 7,690.76 ops/sec | 7643 samples"
          },
          {
            "name": "counter",
            "value": 0.651807,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 671.31 µs | 1,538.97 ops/sec | 1537 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.736119,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 755.52 µs | 1,360.45 ops/sec | 1360 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.935803,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 2.07 ms | 509.96 ops/sec | 507 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.399962,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 429.86 µs | 2,465.4 ops/sec | 2456 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.741684,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 762.16 µs | 1,348.29 ops/sec | 1347 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.689692,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 712.9 µs | 1,453.24 ops/sec | 1452 samples"
          },
          {
            "name": "page",
            "value": 0.252867,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 278.86 µs | 3,856.66 ops/sec | 3846 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.553931,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.6 ms | 641.7 ops/sec | 642 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.5166,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.57 ms | 657.16 ops/sec | 657 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.584461,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 600.71 µs | 1,722.56 ops/sec | 1721 samples"
          },
          {
            "name": "typography",
            "value": 0.882227,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 906.13 µs | 1,130.75 ops/sec | 1131 samples"
          },
          {
            "name": "use-memo",
            "value": 0.293016,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 321.76 µs | 3,328.18 ops/sec | 3321 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.263863,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 289.03 µs | 3,707.94 ops/sec | 3696 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.236331,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 270.41 µs | 4,102.65 ops/sec | 4078 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.795093,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 3.96 ms | 262.18 ops/sec | 263 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.218648,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 244.02 µs | 4,458.7 ops/sec | 4443 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.565121,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.65 ms | 636.53 ops/sec | 636 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.317497,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 13.66 ms | 74.99 ops/sec | 75 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2358.829,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 2.39 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.824787,
            "unit": "ms",
            "range": "±6.19%",
            "extra": "p95 8.27 ms | 125.99 ops/sec | 62 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.839242,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 857.17 µs | 1,190.25 ops/sec | 1190 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.065579,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.1 ms | 935.47 ops/sec | 935 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.57295,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 597.32 µs | 1,751.83 ops/sec | 1749 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.719183,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 737.35 µs | 1,392.56 ops/sec | 1392 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.621765,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 660.28 µs | 1,606.35 ops/sec | 1604 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.728781,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 759.78 µs | 1,370.65 ops/sec | 1369 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.70923,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 1.76 ms | 582.85 ops/sec | 583 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.633733,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 659.11 µs | 1,582.58 ops/sec | 1581 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.383536,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 411.16 µs | 2,553.03 ops/sec | 2549 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.547929,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 562.67 µs | 1,843.62 ops/sec | 1842 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.284882,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 313.48 µs | 3,422.91 ops/sec | 3414 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.407611,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 438.21 µs | 2,408.69 ops/sec | 2403 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.376282,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 405.13 µs | 2,611.77 ops/sec | 2607 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.535649,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 553.74 µs | 1,882.7 ops/sec | 1881 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.419468,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 445.41 µs | 2,361.31 ops/sec | 2358 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.582827,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 602.09 µs | 1,725.61 ops/sec | 1724 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.264524,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 292.24 µs | 3,686.48 ops/sec | 3676 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.397377,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 425.84 µs | 2,476.82 ops/sec | 2474 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.182295,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 208.44 µs | 5,335.62 ops/sec | 5316 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.710075,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 732.69 µs | 1,409.35 ops/sec | 1409 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.404064,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 435.45 µs | 2,430.55 ops/sec | 2426 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.58352,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 605.25 µs | 1,722.91 ops/sec | 1721 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.516183,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 534.47 µs | 1,950.97 ops/sec | 1948 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.380149,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 411.07 µs | 2,578.47 ops/sec | 2573 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.418802,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 446.05 µs | 2,356.62 ops/sec | 2353 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.473965,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 497.7 µs | 2,117 ops/sec | 2113 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.670151,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 689.68 µs | 1,498.15 ops/sec | 1497 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.649272,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 667.3 µs | 1,544.61 ops/sec | 1542 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.474034,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 496.08 µs | 2,107.36 ops/sec | 2105 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.683866,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 708.76 µs | 1,464.7 ops/sec | 1464 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.465429,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 489.73 µs | 2,138.92 ops/sec | 2135 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.494102,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 510.66 µs | 2,043.43 ops/sec | 2041 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.498942,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 10.84 ms | 94.93 ops/sec | 95 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.561018,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 578.61 µs | 1,794.03 ops/sec | 1792 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.287186,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 316.64 µs | 3,393.5 ops/sec | 3386 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.46888,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 491.02 µs | 2,125.69 ops/sec | 2120 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.457324,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 483.4 µs | 2,167.79 ops/sec | 2164 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.455119,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 479.55 µs | 2,184.32 ops/sec | 2181 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.529178,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 555.53 µs | 1,893.04 ops/sec | 1883 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.717069,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 756.24 µs | 1,387.2 ops/sec | 1381 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.446897,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 3.57 ms | 289.57 ops/sec | 290 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.040475,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 4.15 ms | 247.15 ops/sec | 248 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.566006,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 587.98 µs | 1,776.03 ops/sec | 1774 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.4",
          "candidateVersion": "0.19.0-rc.4",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "ef307fbc528ee23ac7535e801592a01e38c272590edd98457fcf02d45d3029a3"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "2b844691a48457f5cf343b20d2abf0d999a0cf57",
          "message": "Bump version to 0.19.0-rc.5",
          "timestamp": "2026-09-21T18:25:30Z",
          "tree_id": "609dafa9de463750823ca7090252f9062db3dfce",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/2b844691a48457f5cf343b20d2abf0d999a0cf57"
        },
        "date": 1790017430910,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.424999,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 453.97 µs | 2,335.9 ops/sec | 2318 samples"
          },
          {
            "name": "card",
            "value": 0.196247,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 221.86 µs | 4,972.08 ops/sec | 4953 samples"
          },
          {
            "name": "consts",
            "value": 0.099621,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 123.26 µs | 9,723.76 ops/sec | 9647 samples"
          },
          {
            "name": "counter",
            "value": 0.619108,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 647.7 µs | 1,611.91 ops/sec | 1610 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.690967,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 948.09 µs | 1,409.95 ops/sec | 1393 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.917965,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 2.1 ms | 512.3 ops/sec | 507 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.371103,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 402.15 µs | 2,669.99 ops/sec | 2657 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.679394,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 706.8 µs | 1,469.52 ops/sec | 1468 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.634156,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 664.57 µs | 1,573.75 ops/sec | 1572 samples"
          },
          {
            "name": "page",
            "value": 0.250018,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 274.95 µs | 3,917.92 ops/sec | 3907 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.418999,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.47 ms | 702.11 ops/sec | 702 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.391177,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.45 ms | 714.96 ops/sec | 715 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.543684,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 577.75 µs | 1,832.64 ops/sec | 1827 samples"
          },
          {
            "name": "typography",
            "value": 0.833637,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 888.73 µs | 1,189.5 ops/sec | 1188 samples"
          },
          {
            "name": "use-memo",
            "value": 0.293514,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 324.25 µs | 3,334.16 ops/sec | 3321 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.234955,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 259.85 µs | 4,186.67 ops/sec | 4169 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.21171,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 235.89 µs | 4,634.28 ops/sec | 4613 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.653082,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 3.83 ms | 272.44 ops/sec | 273 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.199833,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 225.72 µs | 4,896.71 ops/sec | 4866 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.454147,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.57 ms | 682.38 ops/sec | 682 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.545327,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 13.04 ms | 79.29 ops/sec | 80 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2399.007329,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 2.42 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.375812,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 7.64 ms | 135.13 ops/sec | 68 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.784538,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 814.77 µs | 1,270.91 ops/sec | 1270 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.021417,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.06 ms | 977.1 ops/sec | 977 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.527889,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 560.15 µs | 1,887.16 ops/sec | 1884 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.683965,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 708.33 µs | 1,459.92 ops/sec | 1459 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.553248,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 580.23 µs | 1,802.19 ops/sec | 1799 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.671707,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 698.73 µs | 1,484.32 ops/sec | 1483 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.497236,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.54 ms | 665.34 ops/sec | 665 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.588376,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 615.71 µs | 1,694.55 ops/sec | 1692 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.364953,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 390.33 µs | 2,710.73 ops/sec | 2705 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.536563,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 559.02 µs | 1,867 ops/sec | 1865 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.270575,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 301.45 µs | 3,605.75 ops/sec | 3582 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.408834,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 435.21 µs | 2,420.49 ops/sec | 2414 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.351082,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 375.27 µs | 2,819.51 ops/sec | 2813 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.514214,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 533.98 µs | 1,943.51 ops/sec | 1938 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.390246,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 413.32 µs | 2,538.96 ops/sec | 2534 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.556969,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 577.69 µs | 1,796.09 ops/sec | 1794 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.246989,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 272.88 µs | 3,977.11 ops/sec | 3966 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.393646,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 417.54 µs | 2,515.2 ops/sec | 2511 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.165095,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 190.72 µs | 5,897.52 ops/sec | 5872 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.677827,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 703.94 µs | 1,471.68 ops/sec | 1471 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.404953,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 429.56 µs | 2,443.49 ops/sec | 2441 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.556999,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 578.41 µs | 1,795.77 ops/sec | 1794 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.474399,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 497.19 µs | 2,106.11 ops/sec | 2102 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.354426,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 381.65 µs | 2,785.69 ops/sec | 2779 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.391237,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 416.93 µs | 2,533.86 ops/sec | 2528 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.454638,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 493.01 µs | 2,183.59 ops/sec | 2171 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.670526,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 695.55 µs | 1,490.45 ops/sec | 1490 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.644481,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 667.73 µs | 1,551.06 ops/sec | 1550 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.459065,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 482.93 µs | 2,178.12 ops/sec | 2173 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.671833,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 697.28 µs | 1,487.21 ops/sec | 1486 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.452786,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 486.62 µs | 2,195.99 ops/sec | 2185 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.473437,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 536.18 µs | 2,094.29 ops/sec | 2085 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.265797,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 11.4 ms | 96.66 ops/sec | 97 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.518875,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 544.83 µs | 1,924.03 ops/sec | 1921 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.27465,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 301.34 µs | 3,570.83 ops/sec | 3558 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.458733,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 482.24 µs | 2,176.42 ops/sec | 2173 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.453256,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 479.34 µs | 2,200.67 ops/sec | 2197 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.444823,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 469.17 µs | 2,232.42 ops/sec | 2211 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.510443,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 540.62 µs | 1,951.91 ops/sec | 1938 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.708393,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 743.04 µs | 1,406.03 ops/sec | 1400 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.545412,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 3.86 ms | 280.15 ops/sec | 280 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.320564,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 4.76 ms | 229.77 ops/sec | 230 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.522711,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 549.77 µs | 1,909.85 ops/sec | 1907 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.5",
          "candidateVersion": "0.19.0-rc.5",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "c0dacddfaa430142c4ee4ed29d03ddbb13328a967d170cb566437b2a3f8ef099"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "cfbd7ce95dcf8327df5af8f737c44d28b42894d8",
          "message": "Bump version to 0.19.0",
          "timestamp": "2026-09-23T17:09:10Z",
          "tree_id": "8f66c10b9a8bee838f484aa03ea54ff25c30f7f4",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/cfbd7ce95dcf8327df5af8f737c44d28b42894d8"
        },
        "date": 1790185958989,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.210467,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 233.46 µs | 4,706.51 ops/sec | 4662 samples"
          },
          {
            "name": "card",
            "value": 0.063596,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 77.28 µs | 15,330.48 ops/sec | 15182 samples"
          },
          {
            "name": "consts",
            "value": 0.037737,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 44.48 µs | 25,971.02 ops/sec | 25745 samples"
          },
          {
            "name": "counter",
            "value": 0.344065,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 364.84 µs | 2,872.84 ops/sec | 2864 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.409248,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 490.44 µs | 2,391.37 ops/sec | 2336 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.195869,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 1.41 ms | 822.46 ops/sec | 802 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.15898,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 186.99 µs | 6,133.36 ops/sec | 6017 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.352723,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 374.97 µs | 2,819.13 ops/sec | 2811 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.332972,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 358.35 µs | 2,992.42 ops/sec | 2979 samples"
          },
          {
            "name": "page",
            "value": 0.097487,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 116.23 µs | 10,034.39 ops/sec | 9948 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.766162,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 816.62 µs | 1,292.93 ops/sec | 1290 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.74884,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 790.79 µs | 1,322.97 ops/sec | 1321 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.268284,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 293.73 µs | 3,685.94 ops/sec | 3658 samples"
          },
          {
            "name": "typography",
            "value": 0.438491,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 463.45 µs | 2,270.43 ops/sec | 2265 samples"
          },
          {
            "name": "use-memo",
            "value": 0.131284,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 152.37 µs | 7,448.37 ops/sec | 7394 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.108914,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 118.14 µs | 9,032.03 ops/sec | 8910 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.094803,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 103.79 µs | 10,396.65 ops/sec | 10316 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.343813,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 2.55 ms | 423.85 ops/sec | 424 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.080071,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 90.42 µs | 12,293.95 ops/sec | 12195 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.850244,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 906.87 µs | 1,173.48 ops/sec | 1168 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 7.752961,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 8.07 ms | 128.95 ops/sec | 129 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1693.940717,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 1.77 s | 0.59 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.677481,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 5.01 ms | 212.61 ops/sec | 107 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.418757,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 438.01 µs | 2,378.65 ops/sec | 2372 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.575629,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 600.18 µs | 1,732.4 ops/sec | 1731 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.237283,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 255.45 µs | 4,161.62 ops/sec | 4154 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.365401,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 422.97 µs | 2,676.12 ops/sec | 2627 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.253432,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 277.33 µs | 3,880.81 ops/sec | 3861 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.353223,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 380.02 µs | 2,806.54 ops/sec | 2784 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.756221,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 781.14 µs | 1,323.39 ops/sec | 1323 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.277124,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 294.32 µs | 3,576.86 ops/sec | 3566 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.161679,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 192.39 µs | 5,982.9 ops/sec | 5812 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.29132,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 313.59 µs | 3,403.84 ops/sec | 3393 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.104758,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 120.8 µs | 9,344.75 ops/sec | 9275 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.202446,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 237.85 µs | 4,784.61 ops/sec | 4672 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.15887,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 171.61 µs | 6,217 ops/sec | 6192 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.256928,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 277.4 µs | 3,843.93 ops/sec | 3810 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.17876,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 221.5 µs | 5,418.71 ops/sec | 5303 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.29047,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 308.52 µs | 3,415.43 ops/sec | 3403 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.096555,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 110.19 µs | 10,211.53 ops/sec | 10110 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.187493,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 209.5 µs | 5,251.14 ops/sec | 5223 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.058088,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 66.91 µs | 17,090.64 ops/sec | 16986 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.362788,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 384.18 µs | 2,743.83 ops/sec | 2738 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.201414,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 223.25 µs | 4,900.98 ops/sec | 4882 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.285581,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 308.35 µs | 3,477.62 ops/sec | 3467 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.224138,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 238.8 µs | 4,460.72 ops/sec | 4453 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.161484,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 174.5 µs | 6,104.37 ops/sec | 6078 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.184548,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 198.41 µs | 5,357.22 ops/sec | 5342 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.251419,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 274.18 µs | 3,926.32 ops/sec | 3916 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.422327,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 444.76 µs | 2,348.3 ops/sec | 2337 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.402267,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 421.88 µs | 2,472.7 ops/sec | 2468 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.250408,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 273.53 µs | 3,939.94 ops/sec | 3925 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.426579,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 446.35 µs | 2,335.36 ops/sec | 2332 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.24532,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 267.05 µs | 4,029.23 ops/sec | 4015 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.262747,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 283.76 µs | 3,763.23 ops/sec | 3753 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.999082,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 6.37 ms | 165.76 ops/sec | 166 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.247564,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 266.97 µs | 3,990.73 ops/sec | 3976 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.108709,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 124.63 µs | 9,057.17 ops/sec | 9008 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.25161,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 272.76 µs | 3,926.79 ops/sec | 3917 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.239151,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 262.72 µs | 4,127.11 ops/sec | 4114 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.243217,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 290.64 µs | 4,025.44 ops/sec | 3943 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.254464,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 287.8 µs | 3,876.01 ops/sec | 3839 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.409347,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 437.35 µs | 2,426.12 ops/sec | 2415 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.279961,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 3.27 ms | 425.77 ops/sec | 419 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.689268,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 2.84 ms | 374.63 ops/sec | 374 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.248164,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 267.53 µs | 3,973.98 ops/sec | 3961 samples"
          }
        ],
        "release": {
          "ref": "0.19.0",
          "candidateVersion": "0.19.0",
          "previousVersion": "0.18.6",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "43d41ffb2b0ecd65ec123c01bf603157a44f434b2e5912e0b9fe124418e8ebde"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "63079b4525064c053d0bf28dd29d9d51d36b822e",
          "message": "Bump version to 0.19.1-rc.1",
          "timestamp": "2026-10-05T22:52:33Z",
          "tree_id": "6a740fecc4c425e7baa7f5bfd2cbb3a1bb12d6bd",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/63079b4525064c053d0bf28dd29d9d51d36b822e"
        },
        "date": 1791244503162,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.429777,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 457.48 µs | 2,313.98 ops/sec | 2298 samples"
          },
          {
            "name": "card",
            "value": 0.201348,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 227.5 µs | 4,835.89 ops/sec | 4819 samples"
          },
          {
            "name": "consts",
            "value": 0.122189,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 148.63 µs | 7,902.33 ops/sec | 7836 samples"
          },
          {
            "name": "counter",
            "value": 0.622599,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 645.81 µs | 1,611.47 ops/sec | 1611 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.698271,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 722.95 µs | 1,432.75 ops/sec | 1432 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.906472,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 2.16 ms | 515.75 ops/sec | 512 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.384286,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 416.5 µs | 2,567.61 ops/sec | 2558 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.699222,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 725.02 µs | 1,430.64 ops/sec | 1430 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.651984,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 678 µs | 1,533.65 ops/sec | 1531 samples"
          },
          {
            "name": "page",
            "value": 0.247574,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 276.94 µs | 3,936.63 ops/sec | 3927 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.4547,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.51 ms | 684.45 ops/sec | 685 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.435483,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.48 ms | 694.66 ops/sec | 695 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.552327,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 576.84 µs | 1,818.66 ops/sec | 1817 samples"
          },
          {
            "name": "typography",
            "value": 0.829497,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 857.95 µs | 1,202.88 ops/sec | 1203 samples"
          },
          {
            "name": "use-memo",
            "value": 0.290976,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 322.16 µs | 3,350.09 ops/sec | 3343 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.248837,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 278.68 µs | 3,916.36 ops/sec | 3903 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.225203,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 251.05 µs | 4,333.11 ops/sec | 4319 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.686438,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 3.87 ms | 270.64 ops/sec | 271 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.209123,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 236.86 µs | 4,654.93 ops/sec | 4639 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.455772,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.52 ms | 684.73 ops/sec | 685 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.706725,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 13.09 ms | 78.59 ops/sec | 79 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2225.081891,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 2.23 s | 0.45 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.399336,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 7.68 ms | 134.13 ops/sec | 67 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.790824,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 830.16 µs | 1,254.48 ops/sec | 1249 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.008262,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.04 ms | 990.48 ops/sec | 991 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.531478,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 557.64 µs | 1,876.93 ops/sec | 1875 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.679029,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 718.72 µs | 1,463.25 ops/sec | 1456 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.563473,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 582.45 µs | 1,787.17 ops/sec | 1786 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.668725,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 693.62 µs | 1,497.87 ops/sec | 1497 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.518991,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 1.57 ms | 655.24 ops/sec | 655 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.597972,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 622.41 µs | 1,673.4 ops/sec | 1669 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.365706,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 398.11 µs | 2,686.65 ops/sec | 2682 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.526242,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 549.47 µs | 1,913.76 ops/sec | 1912 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.274673,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 306.92 µs | 3,552.38 ops/sec | 3542 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.400131,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 430.95 µs | 2,470.77 ops/sec | 2468 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.360206,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 391.6 µs | 2,725.65 ops/sec | 2721 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.513644,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 735.02 µs | 1,924.49 ops/sec | 1907 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.398518,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 429.38 µs | 2,477.87 ops/sec | 2475 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.557917,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 585.5 µs | 1,795.51 ops/sec | 1791 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.252724,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 279.24 µs | 3,858.33 ops/sec | 3850 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.382878,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 414.7 µs | 2,568.4 ops/sec | 2565 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.178014,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 204.07 µs | 5,458.62 ops/sec | 5439 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.670579,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 694.75 µs | 1,492.38 ops/sec | 1491 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.391194,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 421.38 µs | 2,515.12 ops/sec | 2511 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.557707,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 596.3 µs | 1,788.46 ops/sec | 1780 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.487595,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 511.4 µs | 2,062.42 ops/sec | 2060 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.360236,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 392.78 µs | 2,716.63 ops/sec | 2713 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.39958,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 429.61 µs | 2,474.49 ops/sec | 2471 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.454674,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 483.2 µs | 2,189.64 ops/sec | 2187 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.660855,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 685.64 µs | 1,515.35 ops/sec | 1514 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.632396,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 652.41 µs | 1,589.23 ops/sec | 1588 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.458124,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 485.27 µs | 2,172.57 ops/sec | 2170 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.661751,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 686.32 µs | 1,515.64 ops/sec | 1515 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.45291,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 481.68 µs | 2,196.18 ops/sec | 2193 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.467908,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 499.07 µs | 2,126.58 ops/sec | 2121 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.964918,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 10.18 ms | 100.07 ops/sec | 101 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.524854,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 547.81 µs | 1,917.32 ops/sec | 1915 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.274235,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 310.97 µs | 3,534.66 ops/sec | 3516 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.457919,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 483.79 µs | 2,175.4 ops/sec | 2173 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.445982,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 478.18 µs | 2,221.74 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.445797,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 470.57 µs | 2,229.01 ops/sec | 2227 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.520537,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 548.41 µs | 1,922.75 ops/sec | 1915 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.703786,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 746.86 µs | 1,408.62 ops/sec | 1402 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.422547,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 3.55 ms | 291.52 ops/sec | 292 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.97853,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 4.13 ms | 251.49 ops/sec | 252 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.528798,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 550.27 µs | 1,905.49 ops/sec | 1904 samples"
          }
        ],
        "release": {
          "ref": "0.19.1-rc.1",
          "candidateVersion": "0.19.1-rc.1",
          "previousVersion": "0.19.0",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "9d67397bc4dc81459d42a2241bdddca0ce95503427cba51291b1be0f22adc9cb"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "03ad760ecff56dd43b773e01d858e8e93c2324a9",
          "message": "Bump version to 0.19.1",
          "timestamp": "2026-10-09T10:10:45Z",
          "tree_id": "7f5c2940b74108c4505c324514ca16d78b535f6f",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/03ad760ecff56dd43b773e01d858e8e93c2324a9"
        },
        "date": 1791544507634,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.419399,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 472.13 µs | 2,369.08 ops/sec | 2339 samples"
          },
          {
            "name": "card",
            "value": 0.115617,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 145.44 µs | 8,360.83 ops/sec | 8238 samples"
          },
          {
            "name": "consts",
            "value": 0.066454,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 86.22 µs | 14,576.64 ops/sec | 14339 samples"
          },
          {
            "name": "counter",
            "value": 0.658665,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 717.6 µs | 1,509.04 ops/sec | 1505 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.755797,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 837.98 µs | 1,312.4 ops/sec | 1307 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.863084,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 2.19 ms | 525.35 ops/sec | 519 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.307453,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 349.07 µs | 3,227.94 ops/sec | 3202 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.648084,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 713.36 µs | 1,532.5 ops/sec | 1527 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.598261,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 648.55 µs | 1,663.46 ops/sec | 1660 samples"
          },
          {
            "name": "page",
            "value": 0.174652,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 212.35 µs | 5,595.52 ops/sec | 5539 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.473941,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.57 ms | 675.29 ops/sec | 675 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.445858,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.52 ms | 689.1 ops/sec | 689 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.523146,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 568.87 µs | 1,903.66 ops/sec | 1899 samples"
          },
          {
            "name": "typography",
            "value": 0.828015,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 878.4 µs | 1,201.1 ops/sec | 1200 samples"
          },
          {
            "name": "use-memo",
            "value": 0.243651,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 283.61 µs | 4,055.41 ops/sec | 4025 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.186113,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 208.57 µs | 5,300.09 ops/sec | 5272 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.163352,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 187.14 µs | 6,000.78 ops/sec | 5962 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.703443,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 3.9 ms | 269.47 ops/sec | 270 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.132212,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 155.66 µs | 7,385.73 ops/sec | 7330 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.48956,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 1.59 ms | 667.49 ops/sec | 667 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.200435,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 12.59 ms | 81.83 ops/sec | 82 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1991.446107,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 2 s | 0.5 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.965935,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 7.26 ms | 143.03 ops/sec | 72 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.812925,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 869.6 µs | 1,225.53 ops/sec | 1224 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.079432,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 1.14 ms | 922.5 ops/sec | 922 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.489096,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 537.33 µs | 2,037.73 ops/sec | 2030 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.684971,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 748 µs | 1,450.46 ops/sec | 1448 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.487715,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 541.4 µs | 2,031.03 ops/sec | 2016 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.626565,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 674.18 µs | 1,589.87 ops/sec | 1586 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.386159,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 1.59 ms | 711.68 ops/sec | 709 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.515473,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 559.31 µs | 1,928.84 ops/sec | 1924 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.312365,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 350.77 µs | 3,189.75 ops/sec | 3174 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.512791,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 557.4 µs | 1,944.85 ops/sec | 1939 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.193121,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 227.15 µs | 5,084.46 ops/sec | 5050 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.343211,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 384.75 µs | 2,898.07 ops/sec | 2882 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.276508,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 308.14 µs | 3,593.46 ops/sec | 3577 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.45582,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 500.26 µs | 2,186.39 ops/sec | 2179 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.339369,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 384.85 µs | 2,923.87 ops/sec | 2907 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.521559,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 572.33 µs | 1,906.95 ops/sec | 1901 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.173794,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 204.67 µs | 5,639.43 ops/sec | 5597 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.325368,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 368.33 µs | 3,060.56 ops/sec | 3045 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.102209,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 126.22 µs | 9,513.84 ops/sec | 9430 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.667542,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 715.7 µs | 1,493.33 ops/sec | 1491 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.333888,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 371.83 µs | 2,983.07 ops/sec | 2970 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.528345,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 573.86 µs | 1,884.9 ops/sec | 1879 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.394188,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 438.55 µs | 2,515.83 ops/sec | 2504 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.284596,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 318.74 µs | 3,485.96 ops/sec | 3467 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.341383,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 378.04 µs | 2,921.56 ops/sec | 2910 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.441579,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 478.08 µs | 2,263.91 ops/sec | 2258 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.695363,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 736.83 µs | 1,433.93 ops/sec | 1432 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.663024,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 708.1 µs | 1,506.32 ops/sec | 1504 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.448005,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 486.1 µs | 2,227.74 ops/sec | 2221 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.69884,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 741.93 µs | 1,428.1 ops/sec | 1426 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.439788,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 482.34 µs | 2,263.83 ops/sec | 2256 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.470335,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 512.28 µs | 2,118.08 ops/sec | 2112 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.621989,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 10.1 ms | 103.48 ops/sec | 104 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.478709,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 518.37 µs | 2,083.57 ops/sec | 2078 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.19517,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 227.78 µs | 5,034.03 ops/sec | 5000 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.451391,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 489.63 µs | 2,211.71 ops/sec | 2206 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.43666,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 477.93 µs | 2,284.57 ops/sec | 2277 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.429732,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 467.25 µs | 2,325.68 ops/sec | 2319 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.484607,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 537.94 µs | 2,049.73 ops/sec | 2034 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.721152,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 775 µs | 1,380.15 ops/sec | 1374 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.230236,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 3.38 ms | 308.59 ops/sec | 309 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.952628,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 4.17 ms | 250.29 ops/sec | 248 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.479665,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 526 µs | 2,075.6 ops/sec | 2069 samples"
          }
        ],
        "release": {
          "ref": "0.19.1",
          "candidateVersion": "0.19.1",
          "previousVersion": "0.19.0",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "2ae52d15060c789fd97582ceb1259e9cabd489f2d9866654517e33d8ef29da30"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "1afa31eacf55c70d6be9a7f646612a64ed8dd996",
          "message": "Bump version to 0.19.2-rc.1",
          "timestamp": "2026-10-13T19:06:59Z",
          "tree_id": "c2dc1b442636a3a597a99ff707777e42149a8c5e",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/1afa31eacf55c70d6be9a7f646612a64ed8dd996"
        },
        "date": 1791924378409,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.326356,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 347.86 µs | 3,037.92 ops/sec | 3015 samples"
          },
          {
            "name": "card",
            "value": 0.155872,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 175.33 µs | 6,276.77 ops/sec | 6250 samples"
          },
          {
            "name": "consts",
            "value": 0.077996,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 94.58 µs | 12,515.66 ops/sec | 12432 samples"
          },
          {
            "name": "counter",
            "value": 0.482547,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 502.37 µs | 2,069.86 ops/sec | 2067 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.539171,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 559.57 µs | 1,852.55 ops/sec | 1851 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.594461,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 1.77 ms | 618.89 ops/sec | 613 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.29237,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 315.99 µs | 3,376.21 ops/sec | 3360 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.520805,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 543.32 µs | 1,916.45 ops/sec | 1913 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.488997,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 559.8 µs | 2,018.03 ops/sec | 2003 samples"
          },
          {
            "name": "page",
            "value": 0.196137,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 215.15 µs | 5,009.32 ops/sec | 4996 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.144602,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 1.21 ms | 875.8 ops/sec | 875 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.082389,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.13 ms | 916.18 ops/sec | 915 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.421296,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 442.48 µs | 2,362.01 ops/sec | 2358 samples"
          },
          {
            "name": "typography",
            "value": 0.646115,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 672.75 µs | 1,543.01 ops/sec | 1542 samples"
          },
          {
            "name": "use-memo",
            "value": 0.229231,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 248.26 µs | 4,294.24 ops/sec | 4284 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.184605,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 205.7 µs | 5,319.78 ops/sec | 5296 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.167759,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 186.95 µs | 5,845.38 ops/sec | 5823 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.897027,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 3.01 ms | 344.21 ops/sec | 345 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.155982,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 175.11 µs | 6,283.38 ops/sec | 6261 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.184941,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.23 ms | 845.11 ops/sec | 845 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.008604,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 10.28 ms | 99.62 ops/sec | 100 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2015.842237,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 2.05 s | 0.5 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.967918,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 6.23 ms | 167.05 ops/sec | 84 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.59821,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 623.34 µs | 1,669.61 ops/sec | 1667 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.789524,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 815.8 µs | 1,263.29 ops/sec | 1263 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.400871,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 423.06 µs | 2,481.94 ops/sec | 2478 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.539763,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 692.18 µs | 1,811.11 ops/sec | 1796 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.424681,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 448.38 µs | 2,345.85 ops/sec | 2340 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.518171,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 542.85 µs | 1,925.46 ops/sec | 1923 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.138187,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 1.18 ms | 872.82 ops/sec | 872 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.452844,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 474.11 µs | 2,202.6 ops/sec | 2199 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.281308,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 303.7 µs | 3,498.7 ops/sec | 3491 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.411422,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 430.3 µs | 2,419.63 ops/sec | 2417 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.212286,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 231.55 µs | 4,632.14 ops/sec | 4619 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.317326,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 337.71 µs | 3,110.72 ops/sec | 3106 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.272425,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 292.99 µs | 3,622.52 ops/sec | 3615 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.39702,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 417.3 µs | 2,501.44 ops/sec | 2497 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.307828,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 329.49 µs | 3,210.17 ops/sec | 3203 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.435848,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 452.92 µs | 2,290 ops/sec | 2287 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.193107,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 212.36 µs | 5,094.12 ops/sec | 5081 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.305213,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 324.89 µs | 3,235.25 ops/sec | 3230 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.129052,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 148.3 µs | 7,583.95 ops/sec | 7558 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.526473,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 543.02 µs | 1,899.75 ops/sec | 1898 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.315218,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 335.26 µs | 3,133.87 ops/sec | 3129 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.435933,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 455.18 µs | 2,285.53 ops/sec | 2282 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.366845,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 386.15 µs | 2,707.71 ops/sec | 2704 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.276671,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 296.29 µs | 3,570.43 ops/sec | 3564 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.30933,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 329.54 µs | 3,200.27 ops/sec | 3194 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.347361,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 368.54 µs | 2,847.04 ops/sec | 2842 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.51822,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 535.15 µs | 1,930.49 ops/sec | 1929 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.497414,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 513.21 µs | 2,011.37 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.351152,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 369.09 µs | 2,824.04 ops/sec | 2820 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.51768,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 532.11 µs | 1,933.72 ops/sec | 1933 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.346044,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 368.09 µs | 2,857.62 ops/sec | 2854 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.360697,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 379.95 µs | 2,746.37 ops/sec | 2743 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 7.880655,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 8.11 ms | 126.51 ops/sec | 127 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.401437,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 422.39 µs | 2,477.34 ops/sec | 2473 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.215209,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 235.41 µs | 4,570.63 ops/sec | 4561 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.351087,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 369.84 µs | 2,823.53 ops/sec | 2820 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.345203,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 364.89 µs | 2,868.68 ops/sec | 2865 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.347787,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 405.68 µs | 2,829.24 ops/sec | 2809 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.404196,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 447.52 µs | 2,442.66 ops/sec | 2422 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.555947,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 582.6 µs | 1,790.49 ops/sec | 1782 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.829236,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 2.97 ms | 351.24 ops/sec | 352 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.353811,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 3.53 ms | 296.05 ops/sec | 296 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.403004,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 422.66 µs | 2,471.24 ops/sec | 2468 samples"
          }
        ],
        "release": {
          "ref": "0.19.2-rc.1",
          "candidateVersion": "0.19.2-rc.1",
          "previousVersion": "0.19.1",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "c8124a2ff4b4aeda150a10809c02ce17ef08bfd6c64385fbb3fb2ef0e426b15f"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "6e7d3983c0c711953692ce53beded05ea11ef031",
          "message": "Bump version to 0.19.2",
          "timestamp": "2026-10-17T11:40:08Z",
          "tree_id": "ee2d0b91d4fd3f3d92a13087786ebee1a043b656",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/6e7d3983c0c711953692ce53beded05ea11ef031"
        },
        "date": 1792244549032,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.422208,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 472.47 µs | 2,312.55 ops/sec | 2278 samples"
          },
          {
            "name": "card",
            "value": 0.200687,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 224.93 µs | 4,855.57 ops/sec | 4839 samples"
          },
          {
            "name": "consts",
            "value": 0.12244,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 148.43 µs | 7,920.58 ops/sec | 7870 samples"
          },
          {
            "name": "counter",
            "value": 0.623972,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 649.22 µs | 1,606.75 ops/sec | 1605 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.697991,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 718.69 µs | 1,434.12 ops/sec | 1433 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.902894,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 2.11 ms | 517.02 ops/sec | 512 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.38371,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 416.43 µs | 2,568.18 ops/sec | 2557 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.696638,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 720.26 µs | 1,436.87 ops/sec | 1436 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.650211,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 670.96 µs | 1,543.47 ops/sec | 1542 samples"
          },
          {
            "name": "page",
            "value": 0.246583,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 280.91 µs | 3,931.59 ops/sec | 3918 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.444439,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.5 ms | 689.58 ops/sec | 690 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.422062,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.46 ms | 701.23 ops/sec | 701 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.555003,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 578.99 µs | 1,807.58 ops/sec | 1805 samples"
          },
          {
            "name": "typography",
            "value": 0.834738,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 863.77 µs | 1,190.88 ops/sec | 1187 samples"
          },
          {
            "name": "use-memo",
            "value": 0.29316,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 324.81 µs | 3,323.1 ops/sec | 3313 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.249008,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 275.15 µs | 3,921.16 ops/sec | 3907 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.227292,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 254.88 µs | 4,283.88 ops/sec | 4266 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.581813,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 3.73 ms | 278 ops/sec | 278 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.209023,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 233.66 µs | 4,668.37 ops/sec | 4653 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.46444,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.51 ms | 680.06 ops/sec | 680 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.762805,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 13.34 ms | 78.02 ops/sec | 78 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2275.745912,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 2.32 s | 0.44 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.430398,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 7.71 ms | 134.13 ops/sec | 68 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.790234,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 814.75 µs | 1,262.33 ops/sec | 1261 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.008234,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.04 ms | 989.69 ops/sec | 990 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.528463,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 557.53 µs | 1,884.32 ops/sec | 1881 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.678554,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 701.36 µs | 1,477.15 ops/sec | 1476 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.56416,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 590.19 µs | 1,774.26 ops/sec | 1766 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.669758,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 726.86 µs | 1,476.4 ops/sec | 1457 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.525436,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.58 ms | 653.3 ops/sec | 654 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.594857,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 620.97 µs | 1,687.32 ops/sec | 1685 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.363813,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 395.1 µs | 2,679.89 ops/sec | 2667 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.525892,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 542.92 µs | 1,919.88 ops/sec | 1918 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2767,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 302.79 µs | 3,527.05 ops/sec | 3519 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.398173,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 429.79 µs | 2,468.3 ops/sec | 2464 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.355908,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 389.68 µs | 2,743.53 ops/sec | 2735 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.513225,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 531.77 µs | 1,963.45 ops/sec | 1960 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.401083,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 429.16 µs | 2,451.92 ops/sec | 2448 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.563138,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 581.73 µs | 1,786.19 ops/sec | 1784 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.258044,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 284.47 µs | 3,781.63 ops/sec | 3772 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.38828,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 418.43 µs | 2,528.94 ops/sec | 2524 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.177503,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 202.88 µs | 5,487.09 ops/sec | 5469 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.670534,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 691 µs | 1,494.59 ops/sec | 1494 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.395398,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 422.66 µs | 2,491.98 ops/sec | 2488 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.562346,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 584.53 µs | 1,784.87 ops/sec | 1782 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.489253,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 508.17 µs | 2,057.38 ops/sec | 2054 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.361493,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 390.05 µs | 2,713.07 ops/sec | 2708 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.40273,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 432.09 µs | 2,442.5 ops/sec | 2438 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.450956,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 477.29 µs | 2,199.64 ops/sec | 2197 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.663015,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 690.47 µs | 1,510.53 ops/sec | 1509 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.634962,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 651.6 µs | 1,583.18 ops/sec | 1582 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.451307,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 476.8 µs | 2,198.45 ops/sec | 2196 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.663486,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 692.02 µs | 1,508.86 ops/sec | 1507 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.445647,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 472.36 µs | 2,222.04 ops/sec | 2219 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.467949,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 492.13 µs | 2,127.77 ops/sec | 2124 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.146051,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 10.52 ms | 97.84 ops/sec | 98 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.524014,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 543.21 µs | 1,921.78 ops/sec | 1919 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.278002,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 305.84 µs | 3,512.41 ops/sec | 3505 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.453171,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 480.43 µs | 2,192.73 ops/sec | 2189 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.442781,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 468.33 µs | 2,241.45 ops/sec | 2239 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.437111,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 464.97 µs | 2,260.07 ops/sec | 2257 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.514526,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 550.16 µs | 1,936.33 ops/sec | 1921 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.694188,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 727.08 µs | 1,435.96 ops/sec | 1430 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.285105,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 3.4 ms | 303.66 ops/sec | 304 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.9026,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 3.98 ms | 256.12 ops/sec | 257 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.528918,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 544.24 µs | 1,907.25 ops/sec | 1906 samples"
          }
        ],
        "release": {
          "ref": "0.19.2",
          "candidateVersion": "0.19.2",
          "previousVersion": "0.19.1",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "bba04a12f2b047ef76399a1235a49952fd920df9890a1eb2d77746285e9965de"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "b6569ead03cf2a04193d19c35af839a22e66cd5f",
          "message": "Bump version to 0.20.0-rc.1",
          "timestamp": "2026-10-21T15:19:56Z",
          "tree_id": "1ca4b047b4f6c3c1e4f30944cd997053f621e7eb",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/b6569ead03cf2a04193d19c35af839a22e66cd5f"
        },
        "date": 1792601995427,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.223209,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 250.63 µs | 4,449.63 ops/sec | 4397 samples"
          },
          {
            "name": "card",
            "value": 0.067252,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 81.11 µs | 14,541.67 ops/sec | 14416 samples"
          },
          {
            "name": "consts",
            "value": 0.0392,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 111.82 µs | 23,984.32 ops/sec | 21236 samples"
          },
          {
            "name": "counter",
            "value": 0.37806,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 401.48 µs | 2,627.41 ops/sec | 2620 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.44055,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 505.01 µs | 2,222.45 ops/sec | 2177 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.29031,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 1.58 ms | 757.84 ops/sec | 737 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.173494,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 198.85 µs | 5,652.81 ops/sec | 5578 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.381459,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 411.31 µs | 2,593.28 ops/sec | 2575 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.358823,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 384.74 µs | 2,765.39 ops/sec | 2754 samples"
          },
          {
            "name": "page",
            "value": 0.103167,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 125.35 µs | 9,409.92 ops/sec | 9308 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.829316,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 880.11 µs | 1,196.53 ops/sec | 1195 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.809376,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 869.96 µs | 1,224.02 ops/sec | 1221 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.28329,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 336.41 µs | 3,442.97 ops/sec | 3356 samples"
          },
          {
            "name": "typography",
            "value": 0.466803,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 495.38 µs | 2,134.91 ops/sec | 2128 samples"
          },
          {
            "name": "use-memo",
            "value": 0.133984,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 159.83 µs | 7,272.3 ops/sec | 7177 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.115525,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 126.44 µs | 8,553.81 ops/sec | 8496 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.101304,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 115.98 µs | 9,597.73 ops/sec | 9331 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.553852,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 2.77 ms | 389.66 ops/sec | 390 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.080702,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 92.09 µs | 12,130.51 ops/sec | 11971 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.941209,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 1.02 ms | 1,061.63 ops/sec | 1059 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 9.976702,
            "unit": "ms",
            "range": "±3.55%",
            "extra": "p95 11.74 ms | 99.55 ops/sec | 98 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1941.136231,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 2.07 s | 0.51 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.263354,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 6.24 ms | 188.23 ops/sec | 94 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.450279,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 492.33 µs | 2,202.09 ops/sec | 2152 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.618674,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 743.66 µs | 1,575.21 ops/sec | 1536 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.253054,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 278.97 µs | 3,901.86 ops/sec | 3881 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.387989,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 416.59 µs | 2,559.34 ops/sec | 2552 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.271852,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 334.31 µs | 3,571.25 ops/sec | 3473 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.361488,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 387.11 µs | 2,741.39 ops/sec | 2727 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.768586,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 805.31 µs | 1,293.83 ops/sec | 1291 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.282569,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 305.26 µs | 3,487.85 ops/sec | 3472 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.165901,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 189.08 µs | 5,893.54 ops/sec | 5858 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.301347,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 339.68 µs | 3,244.74 ops/sec | 3180 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.111479,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 128.12 µs | 8,792.22 ops/sec | 8736 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.211722,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 240.6 µs | 4,595.22 ops/sec | 4505 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.16146,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 176.02 µs | 6,086.64 ops/sec | 6022 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.256169,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 278.08 µs | 3,855.97 ops/sec | 3837 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.185522,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 201.08 µs | 5,289.61 ops/sec | 5233 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.290125,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 314.44 µs | 3,410.77 ops/sec | 3396 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.098559,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 112.3 µs | 9,972.49 ops/sec | 9903 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.186808,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 208.57 µs | 5,248.11 ops/sec | 5222 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.05937,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 69.79 µs | 16,587.67 ops/sec | 16486 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.374968,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 573.52 µs | 2,592.47 ops/sec | 2517 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.205381,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 228.45 µs | 4,780.09 ops/sec | 4758 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.284882,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 304.39 µs | 3,477.14 ops/sec | 3465 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.218861,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 237.88 µs | 4,514.86 ops/sec | 4486 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.161134,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 175.55 µs | 6,127.16 ops/sec | 6085 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.186413,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 202.7 µs | 5,290.39 ops/sec | 5259 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.2504,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 273.51 µs | 3,949.45 ops/sec | 3933 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.421114,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 442.9 µs | 2,367.86 ops/sec | 2364 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.403773,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 426.35 µs | 2,464.08 ops/sec | 2460 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.249929,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 277.57 µs | 3,936.56 ops/sec | 3919 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.412511,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 439.25 µs | 2,413.06 ops/sec | 2408 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.244611,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 320.54 µs | 3,949.7 ops/sec | 3811 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.273324,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 299.39 µs | 3,636 ops/sec | 3622 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 6.129594,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 6.6 ms | 161.56 ops/sec | 162 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.249994,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 272.64 µs | 3,937.91 ops/sec | 3918 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.112481,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 129 µs | 8,714.99 ops/sec | 8664 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.256018,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 282.14 µs | 3,869.84 ops/sec | 3855 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.255327,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 288.22 µs | 3,877.05 ops/sec | 3853 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.255207,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 293.67 µs | 3,843.33 ops/sec | 3760 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.266292,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 304.36 µs | 3,707.57 ops/sec | 3644 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.414125,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 475.12 µs | 2,362.57 ops/sec | 2295 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.665083,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 2.97 ms | 375.58 ops/sec | 375 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.90379,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 3.57 ms | 337.9 ops/sec | 336 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.251692,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 331.17 µs | 3,854.65 ops/sec | 3725 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.1",
          "candidateVersion": "0.20.0-rc.1",
          "previousVersion": "0.19.2",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "8866c313508c09de26381b22d3eb9dedd7f94ca6316a0446d528c843620c8dc3"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "cfc72b306bc7fd34f1e3c12ddd579d18356b9f6d",
          "message": "Bump version to 0.20.0-rc.2",
          "timestamp": "2026-10-24T17:06:02Z",
          "tree_id": "b912715daa4331b69b460c84602cfcc0c50403ee",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/cfc72b306bc7fd34f1e3c12ddd579d18356b9f6d"
        },
        "date": 1792865053967,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.417622,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 449.59 µs | 2,363.94 ops/sec | 2341 samples"
          },
          {
            "name": "card",
            "value": 0.196578,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 225.31 µs | 4,934.09 ops/sec | 4910 samples"
          },
          {
            "name": "consts",
            "value": 0.118562,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 146.89 µs | 8,151.97 ops/sec | 8097 samples"
          },
          {
            "name": "counter",
            "value": 0.61946,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 651.12 µs | 1,618.35 ops/sec | 1617 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.692932,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 723.83 µs | 1,445.03 ops/sec | 1444 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.876904,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 2.03 ms | 525.99 ops/sec | 523 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.379961,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 413.45 µs | 2,593.83 ops/sec | 2585 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.697063,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 732.45 µs | 1,433.87 ops/sec | 1433 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.646308,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 679.66 µs | 1,550.2 ops/sec | 1549 samples"
          },
          {
            "name": "page",
            "value": 0.242734,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 276.36 µs | 3,997.66 ops/sec | 3984 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.452199,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.51 ms | 686.56 ops/sec | 687 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.430107,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.5 ms | 694.88 ops/sec | 694 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.552754,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 580.3 µs | 1,817.79 ops/sec | 1815 samples"
          },
          {
            "name": "typography",
            "value": 0.832798,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 877.56 µs | 1,194.16 ops/sec | 1193 samples"
          },
          {
            "name": "use-memo",
            "value": 0.284663,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 317.32 µs | 3,416.69 ops/sec | 3408 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.246566,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 279.89 µs | 3,948.24 ops/sec | 3934 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.223649,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 251.4 µs | 4,352.82 ops/sec | 4338 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.567521,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 3.67 ms | 279.4 ops/sec | 280 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.205104,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 232.51 µs | 4,736.47 ops/sec | 4720 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.48531,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 1.59 ms | 669.01 ops/sec | 669 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.552215,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 13.01 ms | 79.32 ops/sec | 80 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2207.681663,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 2.29 s | 0.45 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.32056,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 7.44 ms | 136.55 ops/sec | 69 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.787715,
            "unit": "ms",
            "range": "±2.43%",
            "extra": "p95 827.02 µs | 1,263.07 ops/sec | 1247 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.000593,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.04 ms | 997.09 ops/sec | 997 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.527692,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 554.19 µs | 1,894.19 ops/sec | 1892 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.67357,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 697.06 µs | 1,487.3 ops/sec | 1487 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.562708,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 585.16 µs | 1,788.01 ops/sec | 1786 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.664814,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 690.01 µs | 1,508.58 ops/sec | 1508 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.51803,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.57 ms | 656.69 ops/sec | 657 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.59296,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 617.67 µs | 1,694.41 ops/sec | 1693 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.362568,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 402.29 µs | 2,695.82 ops/sec | 2687 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.517759,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 539.12 µs | 1,948.78 ops/sec | 1947 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.273957,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 307.13 µs | 3,553.17 ops/sec | 3544 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.393366,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 424.3 µs | 2,511.86 ops/sec | 2508 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.353932,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 385.62 µs | 2,773.37 ops/sec | 2769 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.504424,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 530.5 µs | 1,997.22 ops/sec | 1994 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.394544,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 429.82 µs | 2,496.35 ops/sec | 2492 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.548647,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 574.49 µs | 1,833.48 ops/sec | 1831 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.250379,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 282.6 µs | 3,884.67 ops/sec | 3874 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.3768,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 413.61 µs | 2,611.1 ops/sec | 2604 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.174166,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 201.22 µs | 5,568.26 ops/sec | 5542 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.66294,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 699.2 µs | 1,508.02 ops/sec | 1507 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.388517,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 421.54 µs | 2,531.09 ops/sec | 2527 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.547935,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 568.6 µs | 1,837.43 ops/sec | 1836 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.482784,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 504.42 µs | 2,084.49 ops/sec | 2082 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.355986,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 388.9 µs | 2,747.61 ops/sec | 2743 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.396422,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 430.11 µs | 2,487.39 ops/sec | 2483 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.442382,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 470.6 µs | 2,239.42 ops/sec | 2236 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.64378,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 673.85 µs | 1,555.3 ops/sec | 1554 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.615703,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 639.62 µs | 1,631.65 ops/sec | 1631 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.446621,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 475.95 µs | 2,218.49 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.644135,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 670.22 µs | 1,555.86 ops/sec | 1555 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.443004,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 469.81 µs | 2,242.43 ops/sec | 2240 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.465511,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 491.99 µs | 2,145.01 ops/sec | 2142 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.987262,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 10.31 ms | 99.63 ops/sec | 100 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.521061,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 547.07 µs | 1,929.37 ops/sec | 1926 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.275907,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 308.85 µs | 3,527.94 ops/sec | 3518 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.449482,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 476.95 µs | 2,216.38 ops/sec | 2213 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.442307,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 469.49 µs | 2,247.87 ops/sec | 2245 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.436507,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 467.47 µs | 2,264.98 ops/sec | 2261 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.511938,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 540.22 µs | 1,958.3 ops/sec | 1952 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.687758,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 719.07 µs | 1,446.58 ops/sec | 1432 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.288917,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 3.41 ms | 302.73 ops/sec | 303 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.819531,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 3.97 ms | 261.27 ops/sec | 262 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.525855,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 552.11 µs | 1,913.67 ops/sec | 1911 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.2",
          "candidateVersion": "0.20.0-rc.2",
          "previousVersion": "0.19.2",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "759bf80b6ca67eb7dd6f4b5453f19c4f2fceacf76eed4d754d3ef185eab33e42"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "144e97b4ea38f0682f0e6f1ffc621b528de25352",
          "message": "Bump version to 0.20.0",
          "timestamp": "2026-10-24T19:13:13Z",
          "tree_id": "cce2147a96afdc9d1cd73a75fa7650d51419a326",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/144e97b4ea38f0682f0e6f1ffc621b528de25352"
        },
        "date": 1792872492704,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.402825,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 436.28 µs | 2,460.94 ops/sec | 2434 samples"
          },
          {
            "name": "card",
            "value": 0.176249,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 196.03 µs | 5,559.9 ops/sec | 5527 samples"
          },
          {
            "name": "consts",
            "value": 0.095519,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 112.49 µs | 10,228.43 ops/sec | 10164 samples"
          },
          {
            "name": "counter",
            "value": 0.609626,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 649.54 µs | 1,631.79 ops/sec | 1629 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.681023,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 715.09 µs | 1,463.05 ops/sec | 1462 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.869451,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 2.04 ms | 526.51 ops/sec | 521 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.359418,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 390.92 µs | 2,763.66 ops/sec | 2752 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.635998,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 674.51 µs | 1,564.28 ops/sec | 1563 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.595623,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 633.74 µs | 1,671.41 ops/sec | 1669 samples"
          },
          {
            "name": "page",
            "value": 0.219393,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 240.51 µs | 4,488.23 ops/sec | 4475 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.421407,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.5 ms | 698.69 ops/sec | 698 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.398871,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.46 ms | 711.21 ops/sec | 711 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.519206,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 547.5 µs | 1,920.28 ops/sec | 1918 samples"
          },
          {
            "name": "typography",
            "value": 0.820464,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 856.92 µs | 1,214.24 ops/sec | 1214 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2635,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 284.49 µs | 3,740.07 ops/sec | 3732 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.233704,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 253.89 µs | 4,210.06 ops/sec | 4197 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.218515,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 257.9 µs | 4,470.56 ops/sec | 4446 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.849793,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 4.04 ms | 259.03 ops/sec | 259 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.197171,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 219.12 µs | 5,005.05 ops/sec | 4986 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.463076,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 1.54 ms | 680.6 ops/sec | 680 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.312105,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 14.43 ms | 74.5 ops/sec | 75 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1928.501262,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.96 s | 0.52 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.632622,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 8.03 ms | 130.68 ops/sec | 66 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.767511,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 806.3 µs | 1,296.18 ops/sec | 1280 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.996738,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.04 ms | 1,000.43 ops/sec | 1000 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.513795,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 553.57 µs | 1,932.89 ops/sec | 1928 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.659492,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 690.44 µs | 1,511.82 ops/sec | 1511 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.534712,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 568.36 µs | 1,860.98 ops/sec | 1857 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.632571,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 665.37 µs | 1,574.73 ops/sec | 1573 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.401725,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.46 ms | 710.31 ops/sec | 710 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.575408,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 603.06 µs | 1,731.62 ops/sec | 1730 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.342473,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 367.65 µs | 2,890.48 ops/sec | 2887 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.50436,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 542.88 µs | 1,974.21 ops/sec | 1971 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.251006,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 272.48 µs | 3,939.53 ops/sec | 3932 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.354649,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 380.36 µs | 2,802.43 ops/sec | 2798 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.343096,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 368.71 µs | 2,901.71 ops/sec | 2897 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.479788,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 512.42 µs | 2,075.86 ops/sec | 2073 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.403736,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 436.54 µs | 2,466.94 ops/sec | 2462 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.565711,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 616.79 µs | 1,757.66 ops/sec | 1753 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.231894,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 255.13 µs | 4,257.1 ops/sec | 4246 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.344455,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 369.55 µs | 2,881.3 ops/sec | 2877 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.152453,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 171.86 µs | 6,434.06 ops/sec | 6410 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.658676,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 694.01 µs | 1,513.14 ops/sec | 1512 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.360812,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 386.79 µs | 2,758.7 ops/sec | 2755 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.540064,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 579 µs | 1,842.58 ops/sec | 1840 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.465723,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 495.87 µs | 2,138.24 ops/sec | 2135 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.35337,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 379.54 µs | 2,814.77 ops/sec | 2809 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.404776,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 472.46 µs | 2,432.91 ops/sec | 2422 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4385,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 469.34 µs | 2,272.63 ops/sec | 2269 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.638703,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 680.57 µs | 1,560.33 ops/sec | 1558 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.602397,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 638.63 µs | 1,654.44 ops/sec | 1653 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.435248,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 461.01 µs | 2,290.76 ops/sec | 2288 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.643177,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 697.65 µs | 1,543.43 ops/sec | 1540 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4411,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 477.05 µs | 2,254.52 ops/sec | 2251 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.454424,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 486.02 µs | 2,192.18 ops/sec | 2190 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.780034,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 11.43 ms | 93 ops/sec | 93 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.51655,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 548.17 µs | 1,927.61 ops/sec | 1925 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.261903,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 284.03 µs | 3,782.89 ops/sec | 3773 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.446234,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 481.01 µs | 2,231.32 ops/sec | 2227 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.425459,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 453.28 µs | 2,341.91 ops/sec | 2338 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.425332,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 454.07 µs | 2,343.13 ops/sec | 2340 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.516521,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 562.18 µs | 1,921.66 ops/sec | 1910 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.694617,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 744.52 µs | 1,432.07 ops/sec | 1426 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.283814,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 3.5 ms | 303.73 ops/sec | 304 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.068821,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 4.34 ms | 245.58 ops/sec | 246 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.518151,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 563.49 µs | 1,908.92 ops/sec | 1897 samples"
          }
        ],
        "release": {
          "ref": "0.20.0",
          "candidateVersion": "0.20.0",
          "previousVersion": "0.19.2",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "37b4238ac02583b530743b7173a90c05e30fc52ec052d78f7105f7bc5c40d0ff"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "1e12749e46cc785bb9256ab6e703d1faf7e938e6",
          "message": "Bump version to 0.20.1-rc.1",
          "timestamp": "2026-11-14T10:55:06Z",
          "tree_id": "f42d185b5213031c034c1ab07fa7d474576c4ac8",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/1e12749e46cc785bb9256ab6e703d1faf7e938e6"
        },
        "date": 1794656902003,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.42527,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 455.54 µs | 2,329.5 ops/sec | 2321 samples"
          },
          {
            "name": "card",
            "value": 0.200347,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 230.34 µs | 4,848.91 ops/sec | 4825 samples"
          },
          {
            "name": "consts",
            "value": 0.120647,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 141.6 µs | 8,060.43 ops/sec | 8021 samples"
          },
          {
            "name": "counter",
            "value": 0.624545,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 653.45 µs | 1,596.65 ops/sec | 1595 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.696069,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 719.45 µs | 1,434.18 ops/sec | 1433 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.893682,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 2.14 ms | 519.1 ops/sec | 515 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.386061,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 411.7 µs | 2,570.22 ops/sec | 2560 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.697642,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 722.92 µs | 1,430.45 ops/sec | 1429 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.651565,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 681.29 µs | 1,532.18 ops/sec | 1531 samples"
          },
          {
            "name": "page",
            "value": 0.247165,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 274.65 µs | 3,950.55 ops/sec | 3941 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.449442,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.5 ms | 686.34 ops/sec | 686 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.421154,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.47 ms | 700.72 ops/sec | 701 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.550706,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 573.53 µs | 1,820.43 ops/sec | 1819 samples"
          },
          {
            "name": "typography",
            "value": 0.833152,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 867.25 µs | 1,194.17 ops/sec | 1194 samples"
          },
          {
            "name": "use-memo",
            "value": 0.288774,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 317.05 µs | 3,385 ops/sec | 3378 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.251037,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 278.52 µs | 3,901.79 ops/sec | 3890 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.224863,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 251.29 µs | 4,338.58 ops/sec | 4323 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.557508,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 3.73 ms | 278.97 ops/sec | 279 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.209564,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 236.85 µs | 4,653.29 ops/sec | 4635 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.451148,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 1.53 ms | 684.93 ops/sec | 685 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.046097,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 13.94 ms | 75.76 ops/sec | 76 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2286.626184,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 2.32 s | 0.44 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.326136,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 7.53 ms | 135.44 ops/sec | 68 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.793059,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 831.04 µs | 1,253.1 ops/sec | 1244 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.011374,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.04 ms | 984.57 ops/sec | 984 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.529656,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 560.05 µs | 1,876.71 ops/sec | 1873 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.676562,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 702.02 µs | 1,475.57 ops/sec | 1475 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.562697,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 587.54 µs | 1,777.57 ops/sec | 1776 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.667219,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 697.86 µs | 1,493.82 ops/sec | 1492 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.512432,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.57 ms | 658.47 ops/sec | 659 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.593826,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 623.94 µs | 1,680.78 ops/sec | 1679 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.36676,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 394.27 µs | 2,685.89 ops/sec | 2682 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.520153,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 539.41 µs | 1,929.04 ops/sec | 1928 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.278033,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 307.63 µs | 3,512.44 ops/sec | 3503 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.401562,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 425.33 µs | 2,477.91 ops/sec | 2475 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.360916,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 387.61 µs | 2,738.4 ops/sec | 2732 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.507403,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 529.34 µs | 1,974.94 ops/sec | 1973 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.399591,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 426.35 µs | 2,481.3 ops/sec | 2477 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.551947,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 573.05 µs | 1,813.96 ops/sec | 1812 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.254699,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 281.36 µs | 3,837.89 ops/sec | 3829 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.386191,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 411.19 µs | 2,570.78 ops/sec | 2567 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.176843,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 207.98 µs | 5,478.49 ops/sec | 5446 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.668701,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 698.91 µs | 1,487.24 ops/sec | 1484 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.396275,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 423.11 µs | 2,500.3 ops/sec | 2495 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.552688,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 575.86 µs | 1,809.39 ops/sec | 1807 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.485892,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 508.52 µs | 2,062.52 ops/sec | 2060 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.363963,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 388.4 µs | 2,719.9 ops/sec | 2715 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.405395,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 435.26 µs | 2,452.69 ops/sec | 2448 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.450946,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 472.14 µs | 2,215.99 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.648247,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 684.54 µs | 1,532.53 ops/sec | 1529 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.620435,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 648.13 µs | 1,607.37 ops/sec | 1605 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.456402,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 478.63 µs | 2,194.91 ops/sec | 2192 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.649574,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 683.27 µs | 1,532.41 ops/sec | 1530 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.449514,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 472.86 µs | 2,221.85 ops/sec | 2219 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.472847,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 495.4 µs | 2,118.73 ops/sec | 2116 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.159037,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 10.52 ms | 98 ops/sec | 98 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.521925,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 543.04 µs | 1,919.89 ops/sec | 1918 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.280136,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 310.28 µs | 3,473.56 ops/sec | 3457 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.454433,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 477.67 µs | 2,198 ops/sec | 2196 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.448958,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 471.89 µs | 2,225.82 ops/sec | 2224 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.445216,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 468.17 µs | 2,244.75 ops/sec | 2242 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.516635,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 554.57 µs | 1,917.06 ops/sec | 1900 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.695937,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 728.94 µs | 1,430.25 ops/sec | 1425 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.324557,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 3.47 ms | 299.66 ops/sec | 300 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.025533,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 4.22 ms | 247.63 ops/sec | 248 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.530115,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 555.02 µs | 1,887.51 ops/sec | 1885 samples"
          }
        ],
        "release": {
          "ref": "0.20.1-rc.1",
          "candidateVersion": "0.20.1-rc.1",
          "previousVersion": "0.20.0",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "6c4b35292885074e2c955301d0b2566b4bf553c54941d8b2ceb151bfe02f85f0"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "d9147894556a3c861a2ca48b2ffd0f819c65ac1a",
          "message": "Bump version to 0.20.1",
          "timestamp": "2026-11-21T21:30:39Z",
          "tree_id": "3f828f3e64f9236ea11ddc2c7e21df4d35e6240a",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/d9147894556a3c861a2ca48b2ffd0f819c65ac1a"
        },
        "date": 1795301203726,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.43823,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 471.27 µs | 2,264.02 ops/sec | 2255 samples"
          },
          {
            "name": "card",
            "value": 0.201737,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 223.66 µs | 4,847.43 ops/sec | 4832 samples"
          },
          {
            "name": "consts",
            "value": 0.124864,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 149.43 µs | 7,754.68 ops/sec | 7679 samples"
          },
          {
            "name": "counter",
            "value": 0.627214,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 656.19 µs | 1,591.64 ops/sec | 1589 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.700962,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 734.16 µs | 1,418.38 ops/sec | 1415 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.985131,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 2.18 ms | 495.05 ops/sec | 490 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.403225,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 439.68 µs | 2,457.08 ops/sec | 2442 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.707083,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 747.88 µs | 1,405.87 ops/sec | 1402 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.65198,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 686.88 µs | 1,530.16 ops/sec | 1529 samples"
          },
          {
            "name": "page",
            "value": 0.250678,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 275.03 µs | 3,904.14 ops/sec | 3895 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.446972,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.5 ms | 687.53 ops/sec | 688 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.442328,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 1.52 ms | 689.07 ops/sec | 689 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.564305,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 599.98 µs | 1,763.3 ops/sec | 1759 samples"
          },
          {
            "name": "typography",
            "value": 0.839882,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 894.47 µs | 1,178.85 ops/sec | 1177 samples"
          },
          {
            "name": "use-memo",
            "value": 0.297046,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 328.42 µs | 3,301.51 ops/sec | 3293 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.260577,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 288.09 µs | 3,770.43 ops/sec | 3759 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.227896,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 252.66 µs | 4,298.1 ops/sec | 4284 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.624388,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 3.83 ms | 274.27 ops/sec | 275 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.211125,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 235.92 µs | 4,631.39 ops/sec | 4617 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.509583,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.65 ms | 656.13 ops/sec | 655 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.952313,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 16.24 ms | 66.87 ops/sec | 67 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2381.195349,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 2.44 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.363446,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 9.15 ms | 119.82 ops/sec | 60 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.796149,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 838.09 µs | 1,248.92 ops/sec | 1247 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.028498,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.06 ms | 968.23 ops/sec | 968 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.54021,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 569.37 µs | 1,843.06 ops/sec | 1841 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.686598,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 715.08 µs | 1,451.73 ops/sec | 1450 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.563854,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 590.47 µs | 1,771.85 ops/sec | 1769 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.674025,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 704.02 µs | 1,479.09 ops/sec | 1478 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.532013,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.6 ms | 648.86 ops/sec | 649 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.600372,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 630.52 µs | 1,662.38 ops/sec | 1660 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.377441,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 410.59 µs | 2,610.06 ops/sec | 2602 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.532927,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 563.1 µs | 1,872.95 ops/sec | 1870 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.282037,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 311.85 µs | 3,460.75 ops/sec | 3450 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.408794,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 441.28 µs | 2,423.01 ops/sec | 2417 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.363399,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 391.39 µs | 2,709.26 ops/sec | 2704 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.514241,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 540.4 µs | 1,943.13 ops/sec | 1939 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.404946,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 430.52 µs | 2,448.71 ops/sec | 2443 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.559255,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 579.77 µs | 1,792.42 ops/sec | 1791 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.254747,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 284.16 µs | 3,825.37 ops/sec | 3810 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.383927,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 413.53 µs | 2,561.02 ops/sec | 2556 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.179205,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 204.63 µs | 5,432.43 ops/sec | 5414 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.674816,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 705.6 µs | 1,476.01 ops/sec | 1474 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.400313,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 424.22 µs | 2,478.2 ops/sec | 2474 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.559496,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 589.67 µs | 1,781.07 ops/sec | 1775 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.491548,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 515.26 µs | 2,039.96 ops/sec | 2039 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.369471,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 397.5 µs | 2,677.9 ops/sec | 2673 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.401781,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 426.62 µs | 2,475.1 ops/sec | 2472 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.458432,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 480.9 µs | 2,186.9 ops/sec | 2184 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.659738,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 684.47 µs | 1,514.7 ops/sec | 1514 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.630268,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 655.66 µs | 1,583.72 ops/sec | 1581 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.461392,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 499.05 µs | 2,160.07 ops/sec | 2151 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.656392,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 684.41 µs | 1,520.77 ops/sec | 1520 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.451375,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 474.53 µs | 2,210.97 ops/sec | 2209 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.475133,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 499.57 µs | 2,108.92 ops/sec | 2106 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.048236,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 10.4 ms | 99.01 ops/sec | 99 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.52944,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 553.56 µs | 1,892.22 ops/sec | 1891 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.282408,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 310.24 µs | 3,465.89 ops/sec | 3459 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.457596,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 479.48 µs | 2,185.22 ops/sec | 2182 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.449551,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 494.58 µs | 2,200.18 ops/sec | 2187 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.446967,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 474.53 µs | 2,221.41 ops/sec | 2201 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.515304,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 541.49 µs | 1,937.11 ops/sec | 1927 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.698065,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 728.8 µs | 1,425.46 ops/sec | 1420 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.372485,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 3.5 ms | 295.72 ops/sec | 296 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.95292,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 4.13 ms | 253.59 ops/sec | 254 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.52643,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 550.38 µs | 1,904.08 ops/sec | 1902 samples"
          }
        ],
        "release": {
          "ref": "0.20.1",
          "candidateVersion": "0.20.1",
          "previousVersion": "0.20.0",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "1955534a61620fe0315e3dc8efb6bed8617ce1659603afa04e0b5e540eb4a311"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "7f4daae3d2b3150bb8ca1ef14380f4a8e5f54015",
          "message": "Bump version to 0.20.2-rc.1",
          "timestamp": "2026-11-24T20:25:52Z",
          "tree_id": "46e0a23d76ce98361d3d6d662f9cd1a6990a9318",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/7f4daae3d2b3150bb8ca1ef14380f4a8e5f54015"
        },
        "date": 1795555890401,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.429545,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 456.98 µs | 2,305.43 ops/sec | 2299 samples"
          },
          {
            "name": "card",
            "value": 0.211106,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 236.17 µs | 4,647.72 ops/sec | 4629 samples"
          },
          {
            "name": "consts",
            "value": 0.124412,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 145.57 µs | 7,814.11 ops/sec | 7772 samples"
          },
          {
            "name": "counter",
            "value": 0.628184,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 649.11 µs | 1,595.12 ops/sec | 1594 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.700198,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 723.75 µs | 1,428.05 ops/sec | 1427 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.93122,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 2.11 ms | 511.72 ops/sec | 509 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.389158,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 415.81 µs | 2,536.84 ops/sec | 2531 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.720146,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 748.79 µs | 1,385.43 ops/sec | 1384 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.671375,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 699.35 µs | 1,487.56 ops/sec | 1486 samples"
          },
          {
            "name": "page",
            "value": 0.251591,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 275.27 µs | 3,888.79 ops/sec | 3880 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.491107,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.54 ms | 668.59 ops/sec | 669 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.453748,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.51 ms | 685.13 ops/sec | 685 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.554557,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 577.62 µs | 1,810 ops/sec | 1809 samples"
          },
          {
            "name": "typography",
            "value": 0.840741,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 874.28 µs | 1,185.18 ops/sec | 1185 samples"
          },
          {
            "name": "use-memo",
            "value": 0.296595,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 323.37 µs | 3,298.73 ops/sec | 3292 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.255187,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 286.28 µs | 3,824.23 ops/sec | 3810 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.230501,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 257.5 µs | 4,241.79 ops/sec | 4229 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.681797,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 3.9 ms | 270.17 ops/sec | 270 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.211326,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 237.15 µs | 4,616.22 ops/sec | 4600 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.476479,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.54 ms | 674.43 ops/sec | 674 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.859405,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 13.44 ms | 77.26 ops/sec | 78 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2475.93299,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 2.51 s | 0.4 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.321244,
            "unit": "ms",
            "range": "±6.04%",
            "extra": "p95 8.73 ms | 118.21 ops/sec | 58 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.794285,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 822.87 µs | 1,254.27 ops/sec | 1253 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.028707,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.06 ms | 966.03 ops/sec | 966 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.528637,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 550.7 µs | 1,897.78 ops/sec | 1896 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.6799,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 709.24 µs | 1,465.14 ops/sec | 1463 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.610501,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 637.8 µs | 1,639.53 ops/sec | 1638 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.712842,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 740.58 µs | 1,400.89 ops/sec | 1401 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.587522,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 1.66 ms | 626.06 ops/sec | 626 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.589502,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 616.46 µs | 1,688.52 ops/sec | 1675 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.369826,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 396.32 µs | 2,653.46 ops/sec | 2650 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.525963,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 547.8 µs | 1,908.08 ops/sec | 1906 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.280079,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 309.01 µs | 3,490.05 ops/sec | 3482 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.397022,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 424.09 µs | 2,477.79 ops/sec | 2475 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.358208,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 385.05 µs | 2,746.95 ops/sec | 2743 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.507266,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 525.62 µs | 1,981.37 ops/sec | 1979 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.410891,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 435.23 µs | 2,409.96 ops/sec | 2406 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.551621,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 574.46 µs | 1,814.96 ops/sec | 1814 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.264314,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 288.04 µs | 3,727.76 ops/sec | 3719 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.381603,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 410.27 µs | 2,571.25 ops/sec | 2566 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.180357,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 203.83 µs | 5,399.35 ops/sec | 5378 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.669732,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 698.72 µs | 1,491.86 ops/sec | 1491 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.392699,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 422.98 µs | 2,496.7 ops/sec | 2492 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.55136,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 569.97 µs | 1,822.24 ops/sec | 1821 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.485858,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 515.75 µs | 2,059.1 ops/sec | 2053 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.363288,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 396.6 µs | 2,691.26 ops/sec | 2676 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.401461,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 431.64 µs | 2,448.59 ops/sec | 2441 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.456312,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 479.71 µs | 2,174.25 ops/sec | 2169 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.658381,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 684.96 µs | 1,517.25 ops/sec | 1515 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.63115,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 653.83 µs | 1,586.68 ops/sec | 1586 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.462033,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 483.37 µs | 2,157.64 ops/sec | 2154 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.6584,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 681.18 µs | 1,516.2 ops/sec | 1513 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.453297,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 478.3 µs | 2,188.08 ops/sec | 2185 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.480092,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 498.07 µs | 2,091.05 ops/sec | 2088 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.580229,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 10.82 ms | 94.31 ops/sec | 95 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.528346,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 551.35 µs | 1,893.82 ops/sec | 1889 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.283309,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 305.23 µs | 3,459.69 ops/sec | 3454 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.463074,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 486.53 µs | 2,155.87 ops/sec | 2153 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.458016,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 492.16 µs | 2,170.92 ops/sec | 2162 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.451002,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 473.25 µs | 2,206.41 ops/sec | 2205 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.514401,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 538.14 µs | 1,942.49 ops/sec | 1935 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.691932,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 721.91 µs | 1,439.76 ops/sec | 1435 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.530145,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 3.66 ms | 282.38 ops/sec | 283 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.128468,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 4.24 ms | 241.59 ops/sec | 242 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.531172,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 552.9 µs | 1,891.7 ops/sec | 1890 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "6f7db447add4c18a5bc66d539c6b952dee77ba5b859d578b2e4d78ab03eca3ed"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "2991e8593b3701026083db44b8a3d67e2fc3e583",
          "message": "Bump version to 0.20.2-rc.1",
          "timestamp": "2026-11-24T22:00:14Z",
          "tree_id": "98ea2b2cf2876b0e406d976534a014aac3aa308a",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/2991e8593b3701026083db44b8a3d67e2fc3e583"
        },
        "date": 1795561868779,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.431058,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 462.43 µs | 2,308.6 ops/sec | 2301 samples"
          },
          {
            "name": "card",
            "value": 0.213741,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 242.69 µs | 4,599.7 ops/sec | 4581 samples"
          },
          {
            "name": "consts",
            "value": 0.125265,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 148.16 µs | 7,732.96 ops/sec | 7681 samples"
          },
          {
            "name": "counter",
            "value": 0.632331,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 670.12 µs | 1,574.22 ops/sec | 1572 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.708338,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 754.63 µs | 1,399.13 ops/sec | 1395 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.932624,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 2.18 ms | 508.04 ops/sec | 502 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.395913,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 430.07 µs | 2,508.04 ops/sec | 2496 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.727234,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 775.99 µs | 1,366.4 ops/sec | 1365 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.673583,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 703.97 µs | 1,481.64 ops/sec | 1481 samples"
          },
          {
            "name": "page",
            "value": 0.254116,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 282.65 µs | 3,843.54 ops/sec | 3833 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.513789,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 1.61 ms | 658.41 ops/sec | 658 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.464631,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.54 ms | 678.39 ops/sec | 678 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.557416,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 597.9 µs | 1,787.87 ops/sec | 1785 samples"
          },
          {
            "name": "typography",
            "value": 0.842725,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 906.34 µs | 1,175.79 ops/sec | 1174 samples"
          },
          {
            "name": "use-memo",
            "value": 0.302116,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 332.61 µs | 3,248.82 ops/sec | 3241 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.253726,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 277.43 µs | 3,867.33 ops/sec | 3857 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.228819,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 253.32 µs | 4,278.68 ops/sec | 4267 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.567629,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 3.74 ms | 278.87 ops/sec | 279 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.211261,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 237.01 µs | 4,626.43 ops/sec | 4612 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.481593,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.56 ms | 670.63 ops/sec | 670 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.939607,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 15.71 ms | 70.97 ops/sec | 71 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2538.822576,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 2.6 s | 0.39 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.818985,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 9.33 ms | 112.61 ops/sec | 57 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.789621,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 821.8 µs | 1,261.13 ops/sec | 1259 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.023634,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.07 ms | 969.97 ops/sec | 970 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.531992,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 557.81 µs | 1,879.14 ops/sec | 1876 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.686337,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 727.85 µs | 1,447.01 ops/sec | 1444 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.613269,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 649.04 µs | 1,622.79 ops/sec | 1620 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.717134,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 764.9 µs | 1,384.38 ops/sec | 1383 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.602214,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 1.71 ms | 618.66 ops/sec | 618 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.593523,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 640.62 µs | 1,671.07 ops/sec | 1667 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.383119,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 414.38 µs | 2,591.59 ops/sec | 2587 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.532559,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 573.9 µs | 1,866.99 ops/sec | 1863 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.284583,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 317.62 µs | 3,439.91 ops/sec | 3431 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.412238,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 443.5 µs | 2,416.69 ops/sec | 2412 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.360967,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 395.92 µs | 2,732.1 ops/sec | 2725 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.508793,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 545.5 µs | 1,960.18 ops/sec | 1957 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.404037,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 441.92 µs | 2,461.92 ops/sec | 2456 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.552617,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 591.65 µs | 1,800.29 ops/sec | 1797 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.259777,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 288.7 µs | 3,775.12 ops/sec | 3764 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.392686,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 423.15 µs | 2,533.56 ops/sec | 2529 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.182923,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 209.62 µs | 5,329.53 ops/sec | 5309 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.68205,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 727.06 µs | 1,457.91 ops/sec | 1457 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.405495,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 437.72 µs | 2,454.99 ops/sec | 2450 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.554009,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 595.43 µs | 1,799.09 ops/sec | 1796 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.483256,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 511.72 µs | 2,067.93 ops/sec | 2064 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.364774,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 398.12 µs | 2,709.01 ops/sec | 2703 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.405921,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 440.96 µs | 2,447.26 ops/sec | 2441 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.470602,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 501.51 µs | 2,120.81 ops/sec | 2117 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.671043,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 729.98 µs | 1,470.79 ops/sec | 1462 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.667542,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 716.19 µs | 1,492.82 ops/sec | 1489 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.472917,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 504.93 µs | 2,115.7 ops/sec | 2113 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.668288,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 717.84 µs | 1,483.66 ops/sec | 1480 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.465689,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 499.02 µs | 2,145.52 ops/sec | 2142 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.487614,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 523.63 µs | 2,048.37 ops/sec | 2045 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.105358,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 12.17 ms | 89.34 ops/sec | 90 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.53325,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 586.26 µs | 1,860.77 ops/sec | 1855 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.288265,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 320.23 µs | 3,400.49 ops/sec | 3392 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.47175,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 503.91 µs | 2,117.19 ops/sec | 2112 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.468243,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 500.31 µs | 2,133.23 ops/sec | 2130 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.463379,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 493.97 µs | 2,158.02 ops/sec | 2155 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.519504,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 565.16 µs | 1,910.19 ops/sec | 1897 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.705603,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 753.94 µs | 1,405.76 ops/sec | 1398 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.665623,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 3.87 ms | 271.34 ops/sec | 271 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.365576,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 4.73 ms | 227.8 ops/sec | 228 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.537984,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 569.19 µs | 1,856.22 ops/sec | 1854 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "9757db22ec114eddfd4af353b37c83ecf332bde3928e8a15dddfe1bb168c9626"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "b17c7dd758fc0ff018c49fccccf432969bc385f9",
          "message": "Bump version to 0.20.2",
          "timestamp": "2026-11-30T18:55:50Z",
          "tree_id": "037a56ab19da07df2d747b8a8e5260247c772be4",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/b17c7dd758fc0ff018c49fccccf432969bc385f9"
        },
        "date": 1796073189636,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.329909,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 362.17 µs | 3,024.45 ops/sec | 3002 samples"
          },
          {
            "name": "card",
            "value": 0.091773,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 121.04 µs | 10,481.3 ops/sec | 10323 samples"
          },
          {
            "name": "consts",
            "value": 0.051286,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 67.14 µs | 18,946.46 ops/sec | 18751 samples"
          },
          {
            "name": "counter",
            "value": 0.509048,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 535.16 µs | 1,968.25 ops/sec | 1964 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.579944,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 608.02 µs | 1,721.11 ops/sec | 1718 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.525917,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.68 ms | 646.33 ops/sec | 638 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.25281,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 282.88 µs | 3,948.18 ops/sec | 3908 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.530328,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 558 µs | 1,886.5 ops/sec | 1882 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.490502,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 517.11 µs | 2,040.5 ops/sec | 2035 samples"
          },
          {
            "name": "page",
            "value": 0.137292,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 170.85 µs | 7,023.43 ops/sec | 6951 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.148823,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.18 ms | 867.11 ops/sec | 867 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.129569,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.16 ms | 881.49 ops/sec | 881 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.404777,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 431.32 µs | 2,478.33 ops/sec | 2470 samples"
          },
          {
            "name": "typography",
            "value": 0.649531,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 676.83 µs | 1,536.51 ops/sec | 1535 samples"
          },
          {
            "name": "use-memo",
            "value": 0.185843,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 223.72 µs | 5,212.56 ops/sec | 5166 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.14206,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 165.7 µs | 6,834.67 ops/sec | 6781 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.122777,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 147.32 µs | 7,862.55 ops/sec | 7755 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.873979,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 3.06 ms | 346.6 ops/sec | 347 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.101357,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 125.93 µs | 9,546.34 ops/sec | 9452 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.164178,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.22 ms | 855.21 ops/sec | 855 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.04846,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 10.32 ms | 99.17 ops/sec | 100 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1707.261296,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 1.75 s | 0.59 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.645864,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 6.83 ms | 150.62 ops/sec | 76 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.621005,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 651.78 µs | 1,601.16 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.842498,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 868.74 µs | 1,183.25 ops/sec | 1182 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.361997,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 389.97 µs | 2,769 ops/sec | 2753 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.523759,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 554.87 µs | 1,907.78 ops/sec | 1903 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.42107,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 449.82 µs | 2,377.81 ops/sec | 2365 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.543191,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 570.95 µs | 1,845.51 ops/sec | 1839 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.113306,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.15 ms | 893.08 ops/sec | 892 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.393927,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 421 µs | 2,539.9 ops/sec | 2530 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.243908,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 275.98 µs | 4,073.59 ops/sec | 4047 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.40792,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 437.96 µs | 2,456.53 ops/sec | 2450 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.153113,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 187.83 µs | 6,302.49 ops/sec | 6242 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.267294,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 299.62 µs | 3,737.7 ops/sec | 3713 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.215724,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 241.2 µs | 4,590.87 ops/sec | 4558 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.348924,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 379.53 µs | 2,874.93 ops/sec | 2861 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.255974,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 280.94 µs | 3,900.16 ops/sec | 3878 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.402869,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 435.67 µs | 2,482.29 ops/sec | 2473 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.136263,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 167.44 µs | 7,091.05 ops/sec | 7026 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.244202,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 278.32 µs | 4,062.23 ops/sec | 4034 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.080863,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 104.96 µs | 11,954.58 ops/sec | 11826 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.510422,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 539.79 µs | 1,962.66 ops/sec | 1958 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.260468,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 292.85 µs | 3,830.23 ops/sec | 3808 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.402208,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 432.9 µs | 2,491.29 ops/sec | 2482 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.30637,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 329.03 µs | 3,274.6 ops/sec | 3259 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.219486,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 244.71 µs | 4,523.2 ops/sec | 4494 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.25531,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 280.74 µs | 3,907.96 ops/sec | 3887 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.346735,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 374.94 µs | 2,890.43 ops/sec | 2881 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.557055,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 584.94 µs | 1,794.36 ops/sec | 1792 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.528565,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 554.09 µs | 1,894.22 ops/sec | 1892 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.353649,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 381.25 µs | 2,833.72 ops/sec | 2824 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.556258,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 582.44 µs | 1,797.18 ops/sec | 1795 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.345038,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 373.63 µs | 2,902.7 ops/sec | 2892 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.367734,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 396.92 µs | 2,720.12 ops/sec | 2711 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.188648,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 8.47 ms | 121.99 ops/sec | 122 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.358931,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 384.88 µs | 2,797.63 ops/sec | 2786 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.154737,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 189.12 µs | 6,231.75 ops/sec | 6173 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.352155,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 381.09 µs | 2,846.81 ops/sec | 2837 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.343313,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 370.95 µs | 2,919.23 ops/sec | 2909 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.339253,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 368.12 µs | 2,951.37 ops/sec | 2939 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.371787,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 408.02 µs | 2,684.99 ops/sec | 2660 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.564093,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 593.93 µs | 1,772.23 ops/sec | 1763 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.795857,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 2.91 ms | 358.18 ops/sec | 358 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.384847,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 3.56 ms | 295.4 ops/sec | 296 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.364574,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 391.03 µs | 2,755.56 ops/sec | 2746 samples"
          }
        ],
        "release": {
          "ref": "0.20.2",
          "candidateVersion": "0.20.2",
          "previousVersion": "0.20.1",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "805967e1d27b7313b97a60260b805643f48a74a96e16c2529b07b9811531fd77"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "2ae0a9d6847e4f4563dbf48b430c77bc127fd9f3",
          "message": "Bump version to 0.20.3-rc.1",
          "timestamp": "2026-12-19T18:35:13Z",
          "tree_id": "9e2ab4c0e0ab50cc85eb14b691ae8ff48884f5b1",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/2ae0a9d6847e4f4563dbf48b430c77bc127fd9f3"
        },
        "date": 1797710315266,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.437558,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 460.5 µs | 2,276.19 ops/sec | 2263 samples"
          },
          {
            "name": "card",
            "value": 0.209902,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 235.06 µs | 4,681.74 ops/sec | 4656 samples"
          },
          {
            "name": "consts",
            "value": 0.123712,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 144.43 µs | 7,880.96 ops/sec | 7839 samples"
          },
          {
            "name": "counter",
            "value": 0.619571,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 641.8 µs | 1,614.43 ops/sec | 1613 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.698409,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 723.76 µs | 1,430.34 ops/sec | 1429 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.940177,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 2.15 ms | 506.84 ops/sec | 501 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.393337,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 421.63 µs | 2,522.09 ops/sec | 2512 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.718888,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 754.41 µs | 1,384.58 ops/sec | 1382 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.669833,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 695.92 µs | 1,490.18 ops/sec | 1489 samples"
          },
          {
            "name": "page",
            "value": 0.248711,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 274.91 µs | 3,930.72 ops/sec | 3920 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.465747,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.53 ms | 678.08 ops/sec | 678 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.443742,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.5 ms | 689.31 ops/sec | 689 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.556201,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 578.11 µs | 1,803.92 ops/sec | 1802 samples"
          },
          {
            "name": "typography",
            "value": 0.834151,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 865.11 µs | 1,193.84 ops/sec | 1193 samples"
          },
          {
            "name": "use-memo",
            "value": 0.295718,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 321.78 µs | 3,312.33 ops/sec | 3306 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.250379,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 276.98 µs | 3,907.45 ops/sec | 3894 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.225993,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 248.57 µs | 4,329.1 ops/sec | 4316 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.606623,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 3.83 ms | 274.98 ops/sec | 275 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.210554,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 235.09 µs | 4,644.29 ops/sec | 4630 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.499518,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.58 ms | 663.16 ops/sec | 663 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.563174,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 15.01 ms | 73.02 ops/sec | 73 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2596.012325,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 2.67 s | 0.38 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.619907,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 9.36 ms | 114.87 ops/sec | 58 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.789628,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 817.03 µs | 1,261.1 ops/sec | 1260 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.020084,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.06 ms | 973.57 ops/sec | 973 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.526563,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 552.94 µs | 1,897.3 ops/sec | 1890 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.673192,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 700.44 µs | 1,480.88 ops/sec | 1478 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.607795,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 641.75 µs | 1,638.29 ops/sec | 1633 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.711914,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 743.82 µs | 1,398.32 ops/sec | 1396 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.583541,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.63 ms | 628.82 ops/sec | 629 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.58313,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 603.71 µs | 1,718.22 ops/sec | 1716 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.371024,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 397.53 µs | 2,647.81 ops/sec | 2643 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.524751,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 543.76 µs | 1,913.46 ops/sec | 1912 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.283479,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 312.43 µs | 3,447.66 ops/sec | 3433 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.396,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 424.6 µs | 2,480.2 ops/sec | 2477 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.356416,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 384.95 µs | 2,757.59 ops/sec | 2752 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.503756,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 523.74 µs | 1,992.6 ops/sec | 1990 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.395724,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 423.1 µs | 2,489.81 ops/sec | 2486 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.547933,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 570.89 µs | 1,827.65 ops/sec | 1825 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.257421,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 279.73 µs | 3,804.53 ops/sec | 3795 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.38006,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 408.23 µs | 2,581.06 ops/sec | 2577 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.178814,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 200.65 µs | 5,456.57 ops/sec | 5435 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.663935,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 701.26 µs | 1,500.82 ops/sec | 1498 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.393804,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 420.62 µs | 2,500.64 ops/sec | 2498 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.547867,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 570.13 µs | 1,829.15 ops/sec | 1827 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.479548,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 501.62 µs | 2,085.92 ops/sec | 2082 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.360316,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 391.56 µs | 2,718.61 ops/sec | 2710 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.397275,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 423.85 µs | 2,479.69 ops/sec | 2473 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.462012,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 486.1 µs | 2,150.84 ops/sec | 2147 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.666244,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 689.14 µs | 1,500.82 ops/sec | 1500 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.639194,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 662.76 µs | 1,565.01 ops/sec | 1564 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.46766,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 493.09 µs | 2,132.45 ops/sec | 2123 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.67945,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 707.03 µs | 1,472.32 ops/sec | 1471 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.465971,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 487.55 µs | 2,147.47 ops/sec | 2143 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.489269,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 514.41 µs | 2,033.49 ops/sec | 2031 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.630857,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 11.02 ms | 93.65 ops/sec | 94 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.52215,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 542.43 µs | 1,922.89 ops/sec | 1921 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.282269,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 309.75 µs | 3,462.58 ops/sec | 3453 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.46864,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 496.14 µs | 2,128.22 ops/sec | 2119 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.460435,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 481.09 µs | 2,168.9 ops/sec | 2166 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.454891,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 479.42 µs | 2,187.46 ops/sec | 2185 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.514857,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 543.92 µs | 1,932.57 ops/sec | 1922 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.694107,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 724.44 µs | 1,433.8 ops/sec | 1428 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.432976,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 3.54 ms | 290.84 ops/sec | 291 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.04988,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 4.19 ms | 246.05 ops/sec | 246 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.525662,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 555.35 µs | 1,903.99 ops/sec | 1901 samples"
          }
        ],
        "release": {
          "ref": "0.20.3-rc.1",
          "candidateVersion": "0.20.3-rc.1",
          "previousVersion": "0.20.2",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "db733339ba694cbceb7986280125938530a45dd311d22f62eda6a15753496392"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "66c67430c6cd3057e89140a1dd6384681ffb56f7",
          "message": "Bump version to 0.20.3",
          "timestamp": "2026-12-25T08:42:46Z",
          "tree_id": "8bc9745637d686d5b41db8f5ff185230ed5068e1",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/66c67430c6cd3057e89140a1dd6384681ffb56f7"
        },
        "date": 1798206014148,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.424313,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 452.98 µs | 2,337.05 ops/sec | 2332 samples"
          },
          {
            "name": "card",
            "value": 0.206886,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 230.63 µs | 4,750.18 ops/sec | 4735 samples"
          },
          {
            "name": "consts",
            "value": 0.122168,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 143.04 µs | 7,985.79 ops/sec | 7949 samples"
          },
          {
            "name": "counter",
            "value": 0.619555,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 641.55 µs | 1,616.57 ops/sec | 1615 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.69203,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 719.13 µs | 1,441.56 ops/sec | 1439 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.94944,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 2.36 ms | 502.68 ops/sec | 496 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.388004,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 415.49 µs | 2,546.56 ops/sec | 2534 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.723364,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 772.81 µs | 1,367.56 ops/sec | 1364 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.669117,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 723.12 µs | 1,476.06 ops/sec | 1473 samples"
          },
          {
            "name": "page",
            "value": 0.247071,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 267.89 µs | 3,961.61 ops/sec | 3953 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.479979,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.55 ms | 671.5 ops/sec | 671 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.457337,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.52 ms | 682.76 ops/sec | 683 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.550878,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 576.3 µs | 1,815.99 ops/sec | 1811 samples"
          },
          {
            "name": "typography",
            "value": 0.830443,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 860.9 µs | 1,197.64 ops/sec | 1196 samples"
          },
          {
            "name": "use-memo",
            "value": 0.29007,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 317.67 µs | 3,372.67 ops/sec | 3366 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.250137,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 277.6 µs | 3,911.64 ops/sec | 3899 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.224969,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 249.7 µs | 4,343 ops/sec | 4329 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.598699,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 3.76 ms | 276.33 ops/sec | 277 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.207489,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 231.74 µs | 4,705.09 ops/sec | 4690 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.465901,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.52 ms | 679.06 ops/sec | 679 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.555662,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 14.25 ms | 73.46 ops/sec | 74 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2503.221395,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 2.52 s | 0.4 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.406101,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 8.72 ms | 118.4 ops/sec | 60 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.800622,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 833.93 µs | 1,241.22 ops/sec | 1239 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.033355,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 1.1 ms | 956.7 ops/sec | 955 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.529306,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 552.24 µs | 1,889.95 ops/sec | 1886 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.677222,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 708.46 µs | 1,473.65 ops/sec | 1472 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.608384,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 633.96 µs | 1,643.86 ops/sec | 1641 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.710073,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 734.11 µs | 1,404.92 ops/sec | 1403 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.590228,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.66 ms | 623.58 ops/sec | 622 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.592554,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 619.66 µs | 1,685.09 ops/sec | 1681 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.366433,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 394.8 µs | 2,680.34 ops/sec | 2676 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.521211,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 540.65 µs | 1,923.35 ops/sec | 1920 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.278649,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 311.88 µs | 3,492.14 ops/sec | 3476 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.391019,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 419.2 µs | 2,514.84 ops/sec | 2511 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.354917,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 381.11 µs | 2,768.37 ops/sec | 2762 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.501275,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 518.75 µs | 2,003.83 ops/sec | 2002 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.396379,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 421.71 µs | 2,482.29 ops/sec | 2473 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.546739,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 566.86 µs | 1,832.15 ops/sec | 1830 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.254404,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 278.56 µs | 3,850.2 ops/sec | 3841 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.377012,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 403.94 µs | 2,609.21 ops/sec | 2605 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.17716,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 198.12 µs | 5,518.54 ops/sec | 5501 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.666958,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 699.58 µs | 1,494.45 ops/sec | 1492 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.388168,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 413 µs | 2,537.26 ops/sec | 2534 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.54775,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 573.62 µs | 1,827.14 ops/sec | 1825 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.481016,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 507.18 µs | 2,079.75 ops/sec | 2075 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.359562,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 385.69 µs | 2,734.71 ops/sec | 2730 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.397568,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 422.92 µs | 2,479.13 ops/sec | 2475 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4484,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 475.35 µs | 2,209.35 ops/sec | 2206 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.652105,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 675.7 µs | 1,531.53 ops/sec | 1529 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.623773,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 645.6 µs | 1,605.56 ops/sec | 1605 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.453034,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 475.55 µs | 2,193.84 ops/sec | 2192 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.652586,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 677.41 µs | 1,531.81 ops/sec | 1531 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.447503,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 475.67 µs | 2,211.62 ops/sec | 2208 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.470301,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 491.05 µs | 2,125.98 ops/sec | 2124 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.77192,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 11.15 ms | 92.38 ops/sec | 93 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.524658,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 545.45 µs | 1,911.02 ops/sec | 1909 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.27951,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 306.77 µs | 3,495.63 ops/sec | 3486 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.452273,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 475.87 µs | 2,197.97 ops/sec | 2195 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.446743,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 476.19 µs | 2,217.69 ops/sec | 2211 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.442023,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 465.05 µs | 2,243.91 ops/sec | 2241 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.510221,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 538.99 µs | 1,953.5 ops/sec | 1939 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.686339,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 717.12 µs | 1,450.95 ops/sec | 1443 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.47253,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 3.59 ms | 286.96 ops/sec | 287 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.103436,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 4.22 ms | 242.96 ops/sec | 243 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.528576,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 549.84 µs | 1,896.82 ops/sec | 1894 samples"
          }
        ],
        "release": {
          "ref": "0.20.3",
          "candidateVersion": "0.20.3",
          "previousVersion": "0.20.2",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "f5f8950109c56d780fbdffd31327343146bf999112f67fa7400e7e0e8bc7847f"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "d961cd86931b3a0fbd984f753aa028cff65295c4",
          "message": "Bump version to 0.20.4-rc.1",
          "timestamp": "2026-12-27T08:22:26Z",
          "tree_id": "b3bb8dba2de83f7f54f42294018e812a2fde640f",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/d961cd86931b3a0fbd984f753aa028cff65295c4"
        },
        "date": 1798364782393,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.2584,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 298.97 µs | 3,801.62 ops/sec | 3759 samples"
          },
          {
            "name": "card",
            "value": 0.073711,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 92.04 µs | 13,198.36 ops/sec | 13050 samples"
          },
          {
            "name": "consts",
            "value": 0.041442,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 50.45 µs | 23,718.18 ops/sec | 23484 samples"
          },
          {
            "name": "counter",
            "value": 0.40428,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 455.47 µs | 2,444.62 ops/sec | 2433 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.464311,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 506.62 µs | 2,137.44 ops/sec | 2131 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.307051,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 1.61 ms | 750.49 ops/sec | 737 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.181754,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 217.57 µs | 5,362.81 ops/sec | 5301 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.423819,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 473.04 µs | 2,335.18 ops/sec | 2326 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.393113,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 439.99 µs | 2,516.39 ops/sec | 2507 samples"
          },
          {
            "name": "page",
            "value": 0.113722,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 139.24 µs | 8,529.37 ops/sec | 8438 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.885265,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 949.29 µs | 1,118.03 ops/sec | 1116 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.876261,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 928.36 µs | 1,130.8 ops/sec | 1129 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.310238,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 371.03 µs | 3,154.81 ops/sec | 3123 samples"
          },
          {
            "name": "typography",
            "value": 0.517131,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 569.44 µs | 1,914.37 ops/sec | 1905 samples"
          },
          {
            "name": "use-memo",
            "value": 0.161864,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 203.97 µs | 5,960.49 ops/sec | 5870 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.124307,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 146.33 µs | 7,881.87 ops/sec | 7795 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.107282,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 130.88 µs | 9,085.8 ops/sec | 8955 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.607574,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 2.82 ms | 381.41 ops/sec | 381 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.085129,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 99.99 µs | 11,467.08 ops/sec | 11329 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.94771,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 1.02 ms | 1,066.79 ops/sec | 1063 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 8.345171,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 10.31 ms | 117.44 ops/sec | 117 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2020.497249,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 2.05 s | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.48175,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 5.75 ms | 181.28 ops/sec | 91 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.456799,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 522.17 µs | 2,153.88 ops/sec | 2137 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.630086,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 666.13 µs | 1,576.41 ops/sec | 1570 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.26534,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 348.6 µs | 3,674.35 ops/sec | 3613 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.403629,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 454.75 µs | 2,452.82 ops/sec | 2441 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.311936,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 363.99 µs | 3,142.06 ops/sec | 3108 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.409578,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 457.43 µs | 2,415.54 ops/sec | 2404 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.852372,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 909.62 µs | 1,164.23 ops/sec | 1162 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.292491,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 328.11 µs | 3,371.65 ops/sec | 3358 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.179551,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 227.07 µs | 5,391.59 ops/sec | 5313 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.316897,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 355.59 µs | 3,118.6 ops/sec | 3105 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.117547,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 158.71 µs | 8,175.66 ops/sec | 8023 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.223622,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 257.37 µs | 4,383.76 ops/sec | 4358 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.16587,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 188.82 µs | 5,907.83 ops/sec | 5869 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.26518,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 298.31 µs | 3,719.48 ops/sec | 3701 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.196947,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 228.15 µs | 4,976.21 ops/sec | 4932 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.305129,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 411.99 µs | 3,188.54 ops/sec | 3136 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.102935,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 120.36 µs | 9,491.11 ops/sec | 9421 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.1992,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 238.57 µs | 4,894.08 ops/sec | 4849 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.063716,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 83.16 µs | 15,148.91 ops/sec | 14786 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.391551,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 430.86 µs | 2,529.99 ops/sec | 2520 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.221288,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 254.48 µs | 4,433.47 ops/sec | 4410 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.307428,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 348.63 µs | 3,212.9 ops/sec | 3194 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.234118,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 268.47 µs | 4,190.11 ops/sec | 4160 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.168935,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 193.14 µs | 5,794.94 ops/sec | 5755 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.193962,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 224.38 µs | 5,056.13 ops/sec | 5024 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.27876,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 322.33 µs | 3,520.58 ops/sec | 3489 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.459633,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 496.33 µs | 2,159.82 ops/sec | 2153 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.439518,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 470.89 µs | 2,262.34 ops/sec | 2258 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.291715,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 335.94 µs | 3,368.61 ops/sec | 3344 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.461526,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 493.82 µs | 2,157.5 ops/sec | 2154 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.273237,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 314.16 µs | 3,602.86 ops/sec | 3584 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.289302,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 326.08 µs | 3,404.96 ops/sec | 3386 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 6.691005,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 7.53 ms | 147.66 ops/sec | 148 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.263538,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 304.07 µs | 3,731.7 ops/sec | 3710 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.122945,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 148.38 µs | 7,902.96 ops/sec | 7830 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.277548,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 309.52 µs | 3,553.84 ops/sec | 3540 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.272241,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 315.18 µs | 3,604.28 ops/sec | 3575 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.267022,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 295.77 µs | 3,691.71 ops/sec | 3678 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.274914,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 324.24 µs | 3,574.44 ops/sec | 3516 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.42784,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 468.37 µs | 2,315.6 ops/sec | 2296 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.514834,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 2.66 ms | 397.03 ops/sec | 397 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.039015,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 3.41 ms | 322.16 ops/sec | 322 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.260695,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 296.28 µs | 3,773.94 ops/sec | 3754 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.1",
          "candidateVersion": "0.20.4-rc.1",
          "previousVersion": "0.20.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "83312c558b00d31d8b1cfd6d274ef7a42bef87b083687f3dd5fc5c54d12749f2"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "edf7a034a28d1ecc7c72f07f28d5e992734de112",
          "message": "Bump version to 0.20.4-rc.2",
          "timestamp": "2026-12-27T20:21:52Z",
          "tree_id": "bd97f416307527a3b69f56b4eeeace645b5c9d67",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/edf7a034a28d1ecc7c72f07f28d5e992734de112"
        },
        "date": 1798410275969,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.342842,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 367.31 µs | 2,890.89 ops/sec | 2868 samples"
          },
          {
            "name": "card",
            "value": 0.165214,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 188.78 µs | 5,945.57 ops/sec | 5919 samples"
          },
          {
            "name": "consts",
            "value": 0.084444,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 103.45 µs | 11,567.84 ops/sec | 11482 samples"
          },
          {
            "name": "counter",
            "value": 0.496964,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 524.44 µs | 2,005.52 ops/sec | 2002 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.563517,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 589.75 µs | 1,770.49 ops/sec | 1768 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.67858,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 1.87 ms | 588.37 ops/sec | 583 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.316773,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 343.22 µs | 3,121.62 ops/sec | 3108 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.564054,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 589.78 µs | 1,767.68 ops/sec | 1765 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.53151,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 560.05 µs | 1,872.82 ops/sec | 1868 samples"
          },
          {
            "name": "page",
            "value": 0.211653,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 234.41 µs | 4,638.8 ops/sec | 4622 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.192031,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 1.25 ms | 833.88 ops/sec | 833 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.164515,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.22 ms | 854.53 ops/sec | 854 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.456975,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 482.67 µs | 2,175.89 ops/sec | 2169 samples"
          },
          {
            "name": "typography",
            "value": 0.704832,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 738.76 µs | 1,412.75 ops/sec | 1411 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2572,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 282.14 µs | 3,830.15 ops/sec | 3817 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.207817,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 230.28 µs | 4,740.78 ops/sec | 4721 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.184343,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 209.28 µs | 5,308.96 ops/sec | 5277 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.123334,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 3.3 ms | 318.51 ops/sec | 318 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.167538,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 188.46 µs | 5,854.73 ops/sec | 5829 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.226783,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 1.3 ms | 810.87 ops/sec | 810 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.766497,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 11.12 ms | 92.75 ops/sec | 93 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2340.687117,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 2.36 s | 0.43 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.918002,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 7.15 ms | 144.08 ops/sec | 73 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.617663,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 650.66 µs | 1,610.44 ops/sec | 1607 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.824819,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 858.22 µs | 1,208.19 ops/sec | 1207 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.41265,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 436.44 µs | 2,413.17 ops/sec | 2408 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.543033,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 568.6 µs | 1,837.33 ops/sec | 1835 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.474231,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 500.53 µs | 2,101.97 ops/sec | 2099 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.569341,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 606.04 µs | 1,743.87 ops/sec | 1739 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.22527,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.27 ms | 812.7 ops/sec | 813 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.467221,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 492.09 µs | 2,131.63 ops/sec | 2128 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.296603,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 319.29 µs | 3,348.29 ops/sec | 3340 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.423716,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 446.41 µs | 2,349.05 ops/sec | 2345 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.225213,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 249.36 µs | 4,362.86 ops/sec | 4345 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.33144,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 353.59 µs | 2,996.8 ops/sec | 2991 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.283629,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 307.37 µs | 3,486.9 ops/sec | 3477 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.406782,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 430.07 µs | 2,445.27 ops/sec | 2440 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.318716,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 342.56 µs | 3,107.89 ops/sec | 3100 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.44628,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 468.22 µs | 2,234.3 ops/sec | 2231 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.204473,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 226.39 µs | 4,820.31 ops/sec | 4805 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.318281,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 340.07 µs | 3,112.5 ops/sec | 3106 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.140127,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 160.52 µs | 6,997.53 ops/sec | 6968 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.540949,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 566.02 µs | 1,843.76 ops/sec | 1841 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.332782,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 354.35 µs | 2,989 ops/sec | 2983 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.464006,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 487.13 µs | 2,149.24 ops/sec | 2145 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.388174,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 418.95 µs | 2,557.92 ops/sec | 2551 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.294265,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 316.61 µs | 3,363.25 ops/sec | 3354 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.332471,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 358.18 µs | 2,981.17 ops/sec | 2974 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.385865,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 410.75 µs | 2,576.14 ops/sec | 2570 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.5476,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 572.33 µs | 1,821.42 ops/sec | 1819 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.537735,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 567.39 µs | 1,855.01 ops/sec | 1852 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.384939,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 409.67 µs | 2,586.73 ops/sec | 2582 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.551615,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 576.6 µs | 1,807.61 ops/sec | 1805 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.373783,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 398.41 µs | 2,647.13 ops/sec | 2640 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.385715,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 408.88 µs | 2,574.03 ops/sec | 2568 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.5732,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 8.88 ms | 116.2 ops/sec | 117 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.414373,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 436.97 µs | 2,401.52 ops/sec | 2397 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.226761,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 247.61 µs | 4,349.99 ops/sec | 4338 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.369546,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 391.96 µs | 2,692.93 ops/sec | 2688 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.366001,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 390.87 µs | 2,717.47 ops/sec | 2711 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.362642,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 389.11 µs | 2,734.44 ops/sec | 2728 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.411369,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 446.17 µs | 2,407 ops/sec | 2373 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.564356,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 598.26 µs | 1,763.06 ops/sec | 1755 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.082464,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 3.2 ms | 324.04 ops/sec | 324 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.694984,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 3.89 ms | 270 ops/sec | 270 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.409085,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 436.68 µs | 2,431.26 ops/sec | 2426 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.2",
          "candidateVersion": "0.20.4-rc.2",
          "previousVersion": "0.20.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "61d33476105c9571b8bc1184b39e91a4feea03dbf73d3dd6576fe774bb84d821"
        }
      },
      {
        "commit": {
          "author": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "committer": {
            "name": "Dwlad90",
            "email": "22377836+Dwlad90@users.noreply.github.com",
            "username": "Dwlad90"
          },
          "id": "47820d89998be637284f393673b7029356cd3ca1",
          "message": "Bump version to 0.20.4-rc.3",
          "timestamp": "2026-12-30T12:06:41Z",
          "tree_id": "ec2391ae1d6b2f883be7b024f60f95da11d78548",
          "url": "https://github.com/Dwlad90/stylex-swc-plugin/commit/47820d89998be637284f393673b7029356cd3ca1"
        },
        "date": 1798641432619,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "buttons-demo",
            "value": 0.428499,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 470.71 µs | 2,320.53 ops/sec | 2305 samples"
          },
          {
            "name": "card",
            "value": 0.175398,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 197.31 µs | 5,629.42 ops/sec | 5610 samples"
          },
          {
            "name": "consts",
            "value": 0.084915,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 103.3 µs | 11,515.22 ops/sec | 11427 samples"
          },
          {
            "name": "counter",
            "value": 0.572576,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 622.64 µs | 1,737.11 ops/sec | 1733 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.656686,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 705.69 µs | 1,517.89 ops/sec | 1516 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.205213,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 2.41 ms | 449.39 ops/sec | 444 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.38506,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 423.41 µs | 2,578.56 ops/sec | 2563 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.501886,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 539.36 µs | 1,981.62 ops/sec | 1976 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.460811,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 499.37 µs | 2,160.45 ops/sec | 2157 samples"
          },
          {
            "name": "page",
            "value": 0.223964,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 249.41 µs | 4,416.02 ops/sec | 4402 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.129448,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.19 ms | 883.15 ops/sec | 883 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.112793,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.18 ms | 896.99 ops/sec | 896 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.513287,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 553.42 µs | 1,940.48 ops/sec | 1938 samples"
          },
          {
            "name": "typography",
            "value": 0.818631,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 870.46 µs | 1,217.09 ops/sec | 1216 samples"
          },
          {
            "name": "use-memo",
            "value": 0.28273,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 313.73 µs | 3,503.07 ops/sec | 3490 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.236245,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 257.53 µs | 4,178.68 ops/sec | 4168 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.218144,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 244.13 µs | 4,505.7 ops/sec | 4486 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.063577,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 5.05 ms | 240.56 ops/sec | 237 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.174248,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 195.54 µs | 5,651.12 ops/sec | 5628 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.302761,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.38 ms | 763.08 ops/sec | 762 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.85093,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 15.59 ms | 75.96 ops/sec | 76 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1753.827507,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 1.8 s | 0.57 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.326762,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 8.73 ms | 120.23 ops/sec | 61 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.714982,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 764.69 µs | 1,392.24 ops/sec | 1390 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.963375,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.02 ms | 1,038 ops/sec | 1037 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.425174,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 455.55 µs | 2,342.22 ops/sec | 2338 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.573371,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 605.26 µs | 1,740.72 ops/sec | 1739 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.243412,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 265.94 µs | 4,057.22 ops/sec | 4048 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.338232,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 366.25 µs | 2,941 ops/sec | 2934 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.549451,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 581.05 µs | 1,814.91 ops/sec | 1813 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.516383,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 563.64 µs | 1,918.86 ops/sec | 1911 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.306663,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 329.83 µs | 3,241.73 ops/sec | 3237 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.454971,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 488.26 µs | 2,191.14 ops/sec | 2188 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.243664,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 265.65 µs | 4,064.9 ops/sec | 4056 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.342286,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 368.48 µs | 2,897.43 ops/sec | 2892 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.302256,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 327.99 µs | 3,280.2 ops/sec | 3274 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.451223,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 487.83 µs | 2,210.25 ops/sec | 2205 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.366838,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 402.18 µs | 2,730.7 ops/sec | 2722 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.515355,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 555.76 µs | 1,936.99 ops/sec | 1931 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.221944,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 245.9 µs | 4,442.48 ops/sec | 4424 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.334067,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 374.53 µs | 2,960.2 ops/sec | 2948 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.146553,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 168.14 µs | 6,707.24 ops/sec | 6676 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.561912,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 602.13 µs | 1,771.25 ops/sec | 1767 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.343642,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 371.53 µs | 2,889.56 ops/sec | 2882 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.516559,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 556.17 µs | 1,932.02 ops/sec | 1927 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.396093,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 422.51 µs | 2,516.87 ops/sec | 2514 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.300616,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 324.92 µs | 3,289.73 ops/sec | 3277 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.369223,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 407.05 µs | 2,708.82 ops/sec | 2700 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.43088,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 457.62 µs | 2,313.94 ops/sec | 2311 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.648033,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 686.59 µs | 1,540.23 ops/sec | 1538 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.614524,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 647.44 µs | 1,624.51 ops/sec | 1623 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.438123,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 464.25 µs | 2,275.69 ops/sec | 2272 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.652837,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 691.91 µs | 1,529.6 ops/sec | 1528 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.442543,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 481.29 µs | 2,251.12 ops/sec | 2245 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.475282,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 507.76 µs | 2,099.47 ops/sec | 2096 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.828361,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 12.34 ms | 84.52 ops/sec | 85 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.433147,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 462.42 µs | 2,299.77 ops/sec | 2296 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.260683,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 288.97 µs | 3,808.94 ops/sec | 3798 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.449701,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 482.47 µs | 2,218.68 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.437597,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 467.3 µs | 2,277.89 ops/sec | 2275 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.445055,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 475.33 µs | 2,240.99 ops/sec | 2238 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.496555,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 542.57 µs | 1,999.38 ops/sec | 1983 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.68688,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 730.51 µs | 1,449.36 ops/sec | 1442 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.718124,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 3.93 ms | 267.95 ops/sec | 268 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.596112,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 4.8 ms | 217.41 ops/sec | 218 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.43955,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 469.6 µs | 2,267.07 ops/sec | 2263 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.3",
          "candidateVersion": "0.20.4-rc.3",
          "previousVersion": "0.20.3",
          "target": "x86_64-unknown-linux-gnu",
          "nativeSha256": "9bc6bc6d2b21785da971120d9579644871942f185c38b71e839b59acf78bc919"
        }
      }
    ]
  }
};
