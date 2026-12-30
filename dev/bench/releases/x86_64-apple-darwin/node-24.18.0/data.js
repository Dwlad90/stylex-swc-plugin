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
        "date": 1785964934662,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "button-props",
            "value": 0.339896,
            "range": "±3.58%",
            "unit": "ms",
            "extra": "p95 1.36 ms | 2,574 ops/sec | 1780 samples"
          },
          {
            "name": "buttons-demo",
            "value": 1.813875,
            "range": "±3.99%",
            "unit": "ms",
            "extra": "p95 3.71 ms | 565.03 ops/sec | 473 samples"
          },
          {
            "name": "card",
            "value": 0.543541,
            "range": "±4.30%",
            "unit": "ms",
            "extra": "p95 2.05 ms | 1,662.52 ops/sec | 1171 samples"
          },
          {
            "name": "consts",
            "value": 0.246583,
            "range": "±4.37%",
            "unit": "ms",
            "extra": "p95 1.11 ms | 3,518.6 ops/sec | 2346 samples"
          },
          {
            "name": "counter",
            "value": 3.113708,
            "range": "±9.31%",
            "unit": "ms",
            "extra": "p95 6.64 ms | 318.82 ops/sec | 263 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 3.926521,
            "range": "±7.55%",
            "unit": "ms",
            "extra": "p95 8.06 ms | 246.21 ops/sec | 208 samples"
          },
          {
            "name": "global-tokens",
            "value": 5.255584,
            "range": "±4.69%",
            "unit": "ms",
            "extra": "p95 9.56 ms | 181.99 ops/sec | 168 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 1.290313,
            "range": "±8.49%",
            "unit": "ms",
            "extra": "p95 3.98 ms | 754.44 ops/sec | 544 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 2.242916,
            "range": "±5.74%",
            "unit": "ms",
            "extra": "p95 5.18 ms | 445.63 ops/sec | 360 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 2.073979,
            "range": "±6.73%",
            "unit": "ms",
            "extra": "p95 5.37 ms | 488.99 ops/sec | 382 samples"
          },
          {
            "name": "page",
            "value": 0.78825,
            "range": "±6.90%",
            "unit": "ms",
            "extra": "p95 2.64 ms | 1,226.73 ops/sec | 863 samples"
          },
          {
            "name": "page-tsx",
            "value": 6.592792,
            "range": "±5.33%",
            "unit": "ms",
            "extra": "p95 12.03 ms | 149.81 ops/sec | 139 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 5.8005,
            "range": "±15.17%",
            "unit": "ms",
            "extra": "p95 11.53 ms | 167.31 ops/sec | 138 samples"
          },
          {
            "name": "spot-loader",
            "value": 3.218166,
            "range": "±20.11%",
            "unit": "ms",
            "extra": "p95 9.58 ms | 320.04 ops/sec | 208 samples"
          },
          {
            "name": "typography",
            "value": 5.003709,
            "range": "±20.95%",
            "unit": "ms",
            "extra": "p95 22.09 ms | 196.3 ops/sec | 133 samples"
          },
          {
            "name": "use-memo",
            "value": 0.877126,
            "range": "±8.27%",
            "unit": "ms",
            "extra": "p95 2.86 ms | 1,104.4 ops/sec | 810 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.882312,
            "range": "±10.87%",
            "unit": "ms",
            "extra": "p95 2.42 ms | 1,082.35 ops/sec | 790 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.769083,
            "range": "±3.02%",
            "unit": "ms",
            "extra": "p95 1.91 ms | 1,236.75 ops/sec | 1067 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 20.704749,
            "range": "±6.66%",
            "unit": "ms",
            "extra": "p95 32.16 ms | 47.23 ops/sec | 64 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.794167,
            "range": "±6.60%",
            "unit": "ms",
            "extra": "p95 2.86 ms | 1,206.21 ops/sec | 875 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 9.252875,
            "range": "±4.40%",
            "unit": "ms",
            "extra": "p95 14.67 ms | 102.44 ops/sec | 99 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 7956.305001,
            "range": "±7.80%",
            "unit": "ms",
            "extra": "p95 9,064.87 ms | 0.13 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 35.075875,
            "range": "±24.16%",
            "unit": "ms",
            "extra": "p95 87.24 ms | 27.61 ops/sec | 13 samples"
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
            "value": 0.837146,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 1.45 ms | 1,120.21 ops/sec | 1062 samples"
          },
          {
            "name": "card",
            "value": 0.355958,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 719.67 µs | 2,591.89 ops/sec | 2341 samples"
          },
          {
            "name": "consts",
            "value": 0.203667,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 390.92 µs | 4,610.45 ops/sec | 4265 samples"
          },
          {
            "name": "counter",
            "value": 1.954584,
            "unit": "ms",
            "range": "±3.32%",
            "extra": "p95 3.87 ms | 497.19 ops/sec | 453 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.164438,
            "unit": "ms",
            "range": "±3.48%",
            "extra": "p95 4.49 ms | 427.14 ops/sec | 398 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.067291,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 4.5 ms | 315.99 ops/sec | 309 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.745437,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 959.5 µs | 1,293.81 ops/sec | 1276 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.2435,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 1.84 ms | 767.26 ops/sec | 746 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.054416,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 1.19 ms | 936.47 ops/sec | 932 samples"
          },
          {
            "name": "page",
            "value": 0.462333,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 684.83 µs | 2,063.02 ops/sec | 2017 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.814209,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 4.65 ms | 257.39 ops/sec | 255 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.499042,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 3.87 ms | 282.96 ops/sec | 283 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.686375,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 2.36 ms | 591 ops/sec | 573 samples"
          },
          {
            "name": "typography",
            "value": 2.112,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 2.67 ms | 462.98 ops/sec | 459 samples"
          },
          {
            "name": "use-memo",
            "value": 0.527605,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 743.33 µs | 1,841.74 ops/sec | 1802 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.52327,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 670.63 µs | 1,855.11 ops/sec | 1838 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.537,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 813.25 µs | 1,763.66 ops/sec | 1711 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 13.973042,
            "unit": "ms",
            "range": "±1.91%",
            "extra": "p95 15.66 ms | 72.19 ops/sec | 72 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.49725,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 679.62 µs | 1,932.77 ops/sec | 1903 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 7.080417,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 8.87 ms | 142 ops/sec | 141 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5577.100229,
            "unit": "ms",
            "range": "±7.92%",
            "extra": "p95 6.64 s | 0.18 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 41.654479,
            "unit": "ms",
            "range": "±6.38%",
            "extra": "p95 51.34 ms | 23.61 ops/sec | 12 samples"
          }
        ],
        "release": {
          "ref": "fix_release-benchmarks",
          "candidateVersion": "0.18.3",
          "previousVersion": "0.18.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "f22b2cae0db8de4040c9002b050bbcdebb49c2e1f50a39f4b6ff2cf75152aae8"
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
            "value": 1.09925,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 2.74 ms | 865.67 ops/sec | 771 samples"
          },
          {
            "name": "card",
            "value": 0.410333,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 870.79 µs | 2,322.4 ops/sec | 2047 samples"
          },
          {
            "name": "consts",
            "value": 0.199875,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 569.12 µs | 4,589.03 ops/sec | 3979 samples"
          },
          {
            "name": "counter",
            "value": 1.657042,
            "unit": "ms",
            "range": "±1.87%",
            "extra": "p95 2.49 ms | 582.65 ops/sec | 565 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.159125,
            "unit": "ms",
            "range": "±2.16%",
            "extra": "p95 2.97 ms | 466.47 ops/sec | 451 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.371208,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 4.1 ms | 301.7 ops/sec | 297 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.834125,
            "unit": "ms",
            "range": "±3.16%",
            "extra": "p95 1.63 ms | 1,131.47 ops/sec | 1035 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.344125,
            "unit": "ms",
            "range": "±5.76%",
            "extra": "p95 4.3 ms | 664.45 ops/sec | 541 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 2.557895,
            "unit": "ms",
            "range": "±7.74%",
            "extra": "p95 7.02 ms | 395.64 ops/sec | 298 samples"
          },
          {
            "name": "page",
            "value": 0.476145,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 822.08 µs | 2,004.51 ops/sec | 1850 samples"
          },
          {
            "name": "page-tsx",
            "value": 4.472354,
            "unit": "ms",
            "range": "±4.32%",
            "extra": "p95 7.93 ms | 229.92 ops/sec | 212 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.547625,
            "unit": "ms",
            "range": "±4.82%",
            "extra": "p95 6.86 ms | 265.63 ops/sec | 248 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.414604,
            "unit": "ms",
            "range": "±3.36%",
            "extra": "p95 3.16 ms | 635.3 ops/sec | 576 samples"
          },
          {
            "name": "typography",
            "value": 2.011792,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 3.21 ms | 467.08 ops/sec | 448 samples"
          },
          {
            "name": "use-memo",
            "value": 0.442229,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 661.04 µs | 2,130.95 ops/sec | 2070 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.495167,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 777.42 µs | 1,894.08 ops/sec | 1819 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.548,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 1 ms | 1,707.39 ops/sec | 1595 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 17.365167,
            "unit": "ms",
            "range": "±5.10%",
            "extra": "p95 25.31 ms | 57.23 ops/sec | 64 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.512813,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 942.33 µs | 1,799.43 ops/sec | 1696 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.894062,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 8.17 ms | 144.89 ops/sec | 144 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4625.22125,
            "unit": "ms",
            "range": "±2.70%",
            "extra": "p95 4.91 s | 0.22 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 21.604729,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 22.46 ms | 45.79 ops/sec | 24 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "6ac977c5363abdb812775c1a91139f71e24557b7932fd878c4e6ab04f27d1791"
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
            "value": 0.85225,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.09 ms | 1,143.97 ops/sec | 1127 samples"
          },
          {
            "name": "card",
            "value": 0.470688,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 706.46 µs | 2,158.55 ops/sec | 2036 samples"
          },
          {
            "name": "consts",
            "value": 0.181333,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 213.29 µs | 5,384.03 ops/sec | 5325 samples"
          },
          {
            "name": "counter",
            "value": 1.470917,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.65 ms | 671.65 ops/sec | 670 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.993083,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 2.17 ms | 496.47 ops/sec | 495 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.977125,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 3.18 ms | 333.3 ops/sec | 333 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.732,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 911.96 µs | 1,330.9 ops/sec | 1316 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.159,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 1.49 ms | 833.6 ops/sec | 826 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.053666,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 1.26 ms | 929.24 ops/sec | 921 samples"
          },
          {
            "name": "page",
            "value": 0.447541,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 597.58 µs | 2,155.15 ops/sec | 2102 samples"
          },
          {
            "name": "page-tsx",
            "value": 4.208834,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 4.64 ms | 250.22 ops/sec | 247 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.546584,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 5.24 ms | 270.24 ops/sec | 265 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.443875,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.73 ms | 674.36 ops/sec | 671 samples"
          },
          {
            "name": "typography",
            "value": 2.071792,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 2.25 ms | 479.04 ops/sec | 479 samples"
          },
          {
            "name": "use-memo",
            "value": 0.484063,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 554.5 µs | 2,031.03 ops/sec | 2020 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.5165,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 580.62 µs | 1,908.15 ops/sec | 1903 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.532709,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 681.33 µs | 1,811.96 ops/sec | 1795 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 12.870812,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 13.64 ms | 77.69 ops/sec | 78 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.499791,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 639.58 µs | 1,927.3 ops/sec | 1908 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.27725,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 6.68 ms | 158.77 ops/sec | 159 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4437.210896,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 4.64 s | 0.22 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.92325,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 25.15 ms | 41.66 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "6ac977c5363abdb812775c1a91139f71e24557b7932fd878c4e6ab04f27d1791"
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
            "value": 0.891687,
            "unit": "ms",
            "range": "±2.76%",
            "extra": "p95 1.71 ms | 1,079.75 ops/sec | 990 samples"
          },
          {
            "name": "card",
            "value": 0.370938,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 512.75 µs | 2,628.62 ops/sec | 2552 samples"
          },
          {
            "name": "consts",
            "value": 0.178917,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 258.42 µs | 5,353.37 ops/sec | 5146 samples"
          },
          {
            "name": "counter",
            "value": 1.356708,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 1.95 ms | 697.71 ops/sec | 674 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.813438,
            "unit": "ms",
            "range": "±3.18%",
            "extra": "p95 3.44 ms | 506.96 ops/sec | 478 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.396541,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 5.03 ms | 299.42 ops/sec | 289 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.670333,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 720.79 µs | 1,466.77 ops/sec | 1464 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.045625,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.1 ms | 948.05 ops/sec | 947 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.948291,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 981.58 µs | 1,045.91 ops/sec | 1046 samples"
          },
          {
            "name": "page",
            "value": 0.404083,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 473.87 µs | 2,408.14 ops/sec | 2398 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.163771,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 3.29 ms | 313.87 ops/sec | 314 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.069375,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 3.25 ms | 322.92 ops/sec | 323 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.440708,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 1.65 ms | 698.13 ops/sec | 693 samples"
          },
          {
            "name": "typography",
            "value": 1.8695,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 2.46 ms | 509.58 ops/sec | 505 samples"
          },
          {
            "name": "use-memo",
            "value": 0.439604,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 548.25 µs | 2,205.76 ops/sec | 2192 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.473,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 522.67 µs | 2,075.14 ops/sec | 2068 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.4725,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 491.13 µs | 2,097.31 ops/sec | 2095 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 11.799792,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 16.59 ms | 81.1 ops/sec | 81 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.438333,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 456.33 µs | 2,265.21 ops/sec | 2264 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.596229,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 6.36 ms | 176.1 ops/sec | 176 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4039.128313,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 4.25 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 21.237375,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 21.96 ms | 46.82 ops/sec | 24 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "7a83e6742bf37d4e6bdff959f6d99f9516bd296275eca4d1322ff2f0369ae9ed"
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
            "value": 0.923105,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 1.4 ms | 1,030.22 ops/sec | 994 samples"
          },
          {
            "name": "card",
            "value": 0.359333,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 508.79 µs | 2,687.16 ops/sec | 2626 samples"
          },
          {
            "name": "consts",
            "value": 0.195333,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 309.87 µs | 4,891.99 ops/sec | 4702 samples"
          },
          {
            "name": "counter",
            "value": 1.8095,
            "unit": "ms",
            "range": "±3.09%",
            "extra": "p95 3.34 ms | 513.09 ops/sec | 471 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.235792,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 2.79 ms | 447.73 ops/sec | 441 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.036625,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 4.16 ms | 318.09 ops/sec | 314 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.745833,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 872.37 µs | 1,315.26 ops/sec | 1300 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.178375,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 2.41 ms | 773.56 ops/sec | 721 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 2.175875,
            "unit": "ms",
            "range": "±4.57%",
            "extra": "p95 4.68 ms | 472.18 ops/sec | 403 samples"
          },
          {
            "name": "page",
            "value": 0.622583,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 1 ms | 1,575.28 ops/sec | 1487 samples"
          },
          {
            "name": "page-tsx",
            "value": 4.849042,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 6.1 ms | 212.15 ops/sec | 207 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 4.862167,
            "unit": "ms",
            "range": "±3.22%",
            "extra": "p95 7.11 ms | 202.59 ops/sec | 197 samples"
          },
          {
            "name": "spot-loader",
            "value": 2.047875,
            "unit": "ms",
            "range": "±5.41%",
            "extra": "p95 4.03 ms | 492.4 ops/sec | 431 samples"
          },
          {
            "name": "typography",
            "value": 2.882666,
            "unit": "ms",
            "range": "±2.83%",
            "extra": "p95 4.03 ms | 367.98 ops/sec | 347 samples"
          },
          {
            "name": "use-memo",
            "value": 0.684334,
            "unit": "ms",
            "range": "±3.30%",
            "extra": "p95 1.12 ms | 1,478.78 ops/sec | 1345 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.683313,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 1.02 ms | 1,492.31 ops/sec | 1394 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.623313,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 933.79 µs | 1,578.18 ops/sec | 1520 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 18.758395,
            "unit": "ms",
            "range": "±3.26%",
            "extra": "p95 23.83 ms | 53.36 ops/sec | 64 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.493896,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 967.04 µs | 1,882.77 ops/sec | 1774 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 7.594625,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 9.48 ms | 134.31 ops/sec | 132 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5121.752875,
            "unit": "ms",
            "range": "±5.81%",
            "extra": "p95 5.59 s | 0.2 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.965187,
            "unit": "ms",
            "range": "±4.37%",
            "extra": "p95 29.33 ms | 39.51 ops/sec | 20 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "7a83e6742bf37d4e6bdff959f6d99f9516bd296275eca4d1322ff2f0369ae9ed"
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
            "value": 0.729708,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 942.08 µs | 1,329.96 ops/sec | 1301 samples"
          },
          {
            "name": "card",
            "value": 0.302792,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 324.83 µs | 3,251.57 ops/sec | 3230 samples"
          },
          {
            "name": "consts",
            "value": 0.163334,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 214.63 µs | 5,925.32 ops/sec | 5857 samples"
          },
          {
            "name": "counter",
            "value": 1.3625,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 1.95 ms | 678.59 ops/sec | 667 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.792355,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 2.05 ms | 550.31 ops/sec | 550 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.704563,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 2.8 ms | 367.43 ops/sec | 368 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.666042,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 689.75 µs | 1,491.03 ops/sec | 1490 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.034626,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 1.09 ms | 958.43 ops/sec | 958 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.946458,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 976.71 µs | 1,050.39 ops/sec | 1050 samples"
          },
          {
            "name": "page",
            "value": 0.401583,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 419.83 µs | 2,473.75 ops/sec | 2471 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.482709,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 3.92 ms | 290.33 ops/sec | 289 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.65925,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 4.1 ms | 286.16 ops/sec | 283 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.328895,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 1.55 ms | 723.57 ops/sec | 720 samples"
          },
          {
            "name": "typography",
            "value": 1.862562,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 1.93 ms | 533.98 ops/sec | 534 samples"
          },
          {
            "name": "use-memo",
            "value": 0.435958,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 457.62 µs | 2,274.58 ops/sec | 2271 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.476834,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 503.92 µs | 2,071.16 ops/sec | 2067 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.473833,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 495.92 µs | 2,088.3 ops/sec | 2084 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 11.498625,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 11.77 ms | 86.61 ops/sec | 87 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.43675,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 458.04 µs | 2,267.63 ops/sec | 2265 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.690042,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 6.98 ms | 170.64 ops/sec | 170 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3955.288333,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 4.26 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 21.44552,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 21.7 ms | 46.53 ops/sec | 24 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.1",
          "candidateVersion": "0.18.4-rc.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "2f7c1b36fd95efb198bfdbede09a74d1b29f9283498037b7fe53eb62b9c8b7ea"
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
            "value": 0.718375,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 922.75 µs | 1,356.11 ops/sec | 1335 samples"
          },
          {
            "name": "card",
            "value": 0.302792,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 418.58 µs | 3,221.84 ops/sec | 3137 samples"
          },
          {
            "name": "consts",
            "value": 0.183708,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 225.37 µs | 5,370.16 ops/sec | 5269 samples"
          },
          {
            "name": "counter",
            "value": 1.241292,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 1.61 ms | 796.3 ops/sec | 786 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.799813,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 2.57 ms | 546.11 ops/sec | 530 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.941959,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 5.23 ms | 252.42 ops/sec | 247 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.809792,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 1.1 ms | 1,214.28 ops/sec | 1187 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.497584,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 1.89 ms | 661.92 ops/sec | 653 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.330083,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 1.7 ms | 733.66 ops/sec | 724 samples"
          },
          {
            "name": "page",
            "value": 0.329,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 390.75 µs | 2,941.82 ops/sec | 2919 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.275875,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 3.86 ms | 299.2 ops/sec | 298 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.19825,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 3.74 ms | 306.04 ops/sec | 305 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.20575,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 1.48 ms | 825.83 ops/sec | 815 samples"
          },
          {
            "name": "typography",
            "value": 1.913208,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 2.46 ms | 517.81 ops/sec | 507 samples"
          },
          {
            "name": "use-memo",
            "value": 0.541313,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 912.79 µs | 1,786.19 ops/sec | 1678 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.539166,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 640.67 µs | 1,838.51 ops/sec | 1817 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.536833,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 705.04 µs | 1,823.56 ops/sec | 1778 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 13.195625,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 15.35 ms | 75.35 ops/sec | 75 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.386292,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 591.83 µs | 2,503.47 ops/sec | 2405 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.125104,
            "unit": "ms",
            "range": "±2.63%",
            "extra": "p95 7.96 ms | 160.18 ops/sec | 158 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4399.536938,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 4.64 s | 0.23 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 22.075459,
            "unit": "ms",
            "range": "±2.15%",
            "extra": "p95 23.94 ms | 44.89 ops/sec | 23 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.2",
          "candidateVersion": "0.18.4-rc.2",
          "previousVersion": "0.18.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "78c8d1320227dee16e044a3db13fb4ad892cd26f319da9659d10b977a47fa2d3"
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
            "value": 0.908666,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 2.33 ms | 1,018.46 ops/sec | 901 samples"
          },
          {
            "name": "card",
            "value": 0.362459,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 833.38 µs | 2,549.84 ops/sec | 2289 samples"
          },
          {
            "name": "consts",
            "value": 0.198417,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 496.12 µs | 4,623.56 ops/sec | 4093 samples"
          },
          {
            "name": "counter",
            "value": 2.164125,
            "unit": "ms",
            "range": "±4.15%",
            "extra": "p95 4.64 ms | 474.16 ops/sec | 419 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.560125,
            "unit": "ms",
            "range": "±3.42%",
            "extra": "p95 4.45 ms | 373.79 ops/sec | 355 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.222271,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 4.12 ms | 308.79 ops/sec | 304 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.76025,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 1.06 ms | 1,290.23 ops/sec | 1234 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.28425,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 1.73 ms | 763.95 ops/sec | 749 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.512333,
            "unit": "ms",
            "range": "±4.43%",
            "extra": "p95 3.98 ms | 596.42 ops/sec | 510 samples"
          },
          {
            "name": "page",
            "value": 0.572042,
            "unit": "ms",
            "range": "±2.96%",
            "extra": "p95 1.67 ms | 1,584.54 ops/sec | 1358 samples"
          },
          {
            "name": "page-tsx",
            "value": 4.609417,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 7.81 ms | 211.7 ops/sec | 205 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 4.156958,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 5.05 ms | 239.29 ops/sec | 235 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.638896,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 2.33 ms | 588.27 ops/sec | 572 samples"
          },
          {
            "name": "typography",
            "value": 2.374875,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 2.99 ms | 416.11 ops/sec | 410 samples"
          },
          {
            "name": "use-memo",
            "value": 0.536833,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 896.87 µs | 1,783.72 ops/sec | 1705 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.570667,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 821.21 µs | 1,690.98 ops/sec | 1638 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.618583,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 837.5 µs | 1,597.39 ops/sec | 1548 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 16.907666,
            "unit": "ms",
            "range": "±4.21%",
            "extra": "p95 23.69 ms | 58.37 ops/sec | 64 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.572167,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 806.92 µs | 1,687.57 ops/sec | 1648 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 7.250958,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 7.86 ms | 137.66 ops/sec | 138 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5221.586687,
            "unit": "ms",
            "range": "±4.45%",
            "extra": "p95 5.91 s | 0.19 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 35.287625,
            "unit": "ms",
            "range": "±4.83%",
            "extra": "p95 39.64 ms | 28.09 ops/sec | 14 samples"
          }
        ],
        "release": {
          "ref": "0.18.4",
          "candidateVersion": "0.18.4",
          "previousVersion": "0.18.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "1a8605fb2b11df2848d32f568d464c9433bf995d1db0d0f30451d7a320c5c82b"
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
            "value": 1.353833,
            "unit": "ms",
            "range": "±4.35%",
            "extra": "p95 3.58 ms | 706.44 ops/sec | 597 samples"
          },
          {
            "name": "card",
            "value": 0.528688,
            "unit": "ms",
            "range": "±3.55%",
            "extra": "p95 1.76 ms | 1,730.44 ops/sec | 1380 samples"
          },
          {
            "name": "consts",
            "value": 0.208541,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 407.79 µs | 4,480.28 ops/sec | 4087 samples"
          },
          {
            "name": "counter",
            "value": 2.154938,
            "unit": "ms",
            "range": "±4.45%",
            "extra": "p95 4.91 ms | 452.6 ops/sec | 404 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.696917,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 3.42 ms | 368.25 ops/sec | 361 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.635667,
            "unit": "ms",
            "range": "±2.21%",
            "extra": "p95 4.74 ms | 270.15 ops/sec | 265 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.881042,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 1.21 ms | 1,125.51 ops/sec | 1083 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.121458,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 1.65 ms | 845.53 ops/sec | 827 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.108958,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 1.83 ms | 856.61 ops/sec | 809 samples"
          },
          {
            "name": "page",
            "value": 0.48025,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 751.63 µs | 2,003.44 ops/sec | 1913 samples"
          },
          {
            "name": "page-tsx",
            "value": 4.032084,
            "unit": "ms",
            "range": "±3.40%",
            "extra": "p95 5.86 ms | 249.58 ops/sec | 238 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.600333,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 4.59 ms | 273.86 ops/sec | 270 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.658375,
            "unit": "ms",
            "range": "±1.87%",
            "extra": "p95 2.27 ms | 606.31 ops/sec | 586 samples"
          },
          {
            "name": "typography",
            "value": 2.370958,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 3.41 ms | 419.11 ops/sec | 408 samples"
          },
          {
            "name": "use-memo",
            "value": 0.497292,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 629.21 µs | 1,972.93 ops/sec | 1933 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.546709,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 790.96 µs | 1,771.37 ops/sec | 1708 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.521104,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 923.71 µs | 1,786.69 ops/sec | 1684 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 13.321916,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 15.77 ms | 74.92 ops/sec | 75 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.69898,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.69 ms | 1,433.32 ops/sec | 1244 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 7.302625,
            "unit": "ms",
            "range": "±3.96%",
            "extra": "p95 10.84 ms | 134.04 ops/sec | 129 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5094.01702,
            "unit": "ms",
            "range": "±4.83%",
            "extra": "p95 5.73 s | 0.2 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 25.835125,
            "unit": "ms",
            "range": "±3.92%",
            "extra": "p95 29.37 ms | 38.56 ops/sec | 20 samples"
          }
        ],
        "release": {
          "ref": "0.18.5-rc.1",
          "candidateVersion": "0.18.5-rc.1",
          "previousVersion": "0.18.4",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "62e871ae0d0a97234da298e52544726350ddea426b8ea29cee2c895b390344bf"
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
            "value": 1.608542,
            "unit": "ms",
            "range": "±3.10%",
            "extra": "p95 3.23 ms | 613.03 ops/sec | 555 samples"
          },
          {
            "name": "card",
            "value": 0.37625,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 549.38 µs | 2,572.44 ops/sec | 2480 samples"
          },
          {
            "name": "consts",
            "value": 0.190833,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 306 µs | 4,978.4 ops/sec | 4785 samples"
          },
          {
            "name": "counter",
            "value": 2.862791,
            "unit": "ms",
            "range": "±2.11%",
            "extra": "p95 4.04 ms | 352.08 ops/sec | 340 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 3.881104,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 5.1 ms | 255.9 ops/sec | 252 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.870042,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 5.46 ms | 253.82 ops/sec | 249 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.895313,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 1.71 ms | 1,054.18 ops/sec | 984 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.510041,
            "unit": "ms",
            "range": "±2.37%",
            "extra": "p95 2.53 ms | 631.18 ops/sec | 599 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.327125,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 2.05 ms | 744.1 ops/sec | 715 samples"
          },
          {
            "name": "page",
            "value": 0.670958,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 1.22 ms | 1,450.06 ops/sec | 1344 samples"
          },
          {
            "name": "page-tsx",
            "value": 4.278666,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 5.4 ms | 232.28 ops/sec | 229 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 4.392792,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 5.5 ms | 228.53 ops/sec | 225 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.985562,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 2.66 ms | 503.85 ops/sec | 492 samples"
          },
          {
            "name": "typography",
            "value": 3.019292,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 4.35 ms | 322.64 ops/sec | 315 samples"
          },
          {
            "name": "use-memo",
            "value": 0.621541,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 997.92 µs | 1,556.82 ops/sec | 1477 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.642667,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 1.13 ms | 1,477.15 ops/sec | 1387 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.618041,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 865.83 µs | 1,585.1 ops/sec | 1546 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 15.944875,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 20.04 ms | 61.44 ops/sec | 64 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.757021,
            "unit": "ms",
            "range": "±2.80%",
            "extra": "p95 1.93 ms | 1,269.73 ops/sec | 1100 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 8.269583,
            "unit": "ms",
            "range": "±2.16%",
            "extra": "p95 10.43 ms | 119.77 ops/sec | 119 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 6798.083501,
            "unit": "ms",
            "range": "±11.82%",
            "extra": "p95 8.59 s | 0.15 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 28.115604,
            "unit": "ms",
            "range": "±12.92%",
            "extra": "p95 49.66 ms | 33.34 ops/sec | 16 samples"
          }
        ],
        "release": {
          "ref": "0.18.5",
          "candidateVersion": "0.18.5",
          "previousVersion": "0.18.4",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "9b0a9f9735ad139d286d4dfb70cf71d9bac2f537bc3c5be06e5de05630dd202b"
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
            "value": 0.726708,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 776.04 µs | 1,362.82 ops/sec | 1359 samples"
          },
          {
            "name": "card",
            "value": 0.308291,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 351.58 µs | 3,198.01 ops/sec | 3186 samples"
          },
          {
            "name": "consts",
            "value": 0.166125,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 193.12 µs | 5,875.86 ops/sec | 5827 samples"
          },
          {
            "name": "counter",
            "value": 1.339834,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.43 ms | 740.86 ops/sec | 741 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.788584,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.83 ms | 557.55 ops/sec | 558 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.744917,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 2.79 ms | 364.64 ops/sec | 365 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.711708,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 914.5 µs | 1,364.16 ops/sec | 1336 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.03925,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.08 ms | 955.23 ops/sec | 955 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.952292,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 984.92 µs | 1,043.41 ops/sec | 1043 samples"
          },
          {
            "name": "page",
            "value": 0.401667,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 420.71 µs | 2,471.65 ops/sec | 2470 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.263062,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 4 ms | 291.9 ops/sec | 290 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.079437,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 3.31 ms | 321.78 ops/sec | 322 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.29275,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.33 ms | 770.68 ops/sec | 771 samples"
          },
          {
            "name": "typography",
            "value": 1.866229,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.9 ms | 535.31 ops/sec | 536 samples"
          },
          {
            "name": "use-memo",
            "value": 0.439417,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 461.21 µs | 2,255.99 ops/sec | 2254 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.475167,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 501.08 µs | 2,083.3 ops/sec | 2081 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.474292,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 492.17 µs | 2,092.48 ops/sec | 2091 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 11.9225,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 12.09 ms | 84.26 ops/sec | 85 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.453583,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 525.79 µs | 2,148.43 ops/sec | 2136 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.554687,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 5.66 ms | 179.59 ops/sec | 180 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4050.245792,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 4.12 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.116375,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 23.58 ms | 43.6 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.6-rc.1",
          "candidateVersion": "0.18.6-rc.1",
          "previousVersion": "0.18.5",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "046d14cb7ff4003ed0a2cbddbcfa9d01053e35dee2659dadc0528fea0c4950eb"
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
            "value": 0.882896,
            "unit": "ms",
            "range": "±3.43%",
            "extra": "p95 2.08 ms | 1,037.82 ops/sec | 920 samples"
          },
          {
            "name": "card",
            "value": 0.352458,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 556.71 µs | 2,685.47 ops/sec | 2593 samples"
          },
          {
            "name": "consts",
            "value": 0.220583,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 823.75 µs | 3,994.26 ops/sec | 3112 samples"
          },
          {
            "name": "counter",
            "value": 2.51975,
            "unit": "ms",
            "range": "±3.03%",
            "extra": "p95 4.46 ms | 390.69 ops/sec | 367 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 3.470854,
            "unit": "ms",
            "range": "±4.76%",
            "extra": "p95 7.38 ms | 269.63 ops/sec | 242 samples"
          },
          {
            "name": "global-tokens",
            "value": 7.254875,
            "unit": "ms",
            "range": "±6.11%",
            "extra": "p95 12.05 ms | 153.69 ops/sec | 136 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.976417,
            "unit": "ms",
            "range": "±3.21%",
            "extra": "p95 2.65 ms | 950.6 ops/sec | 841 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.916458,
            "unit": "ms",
            "range": "±3.89%",
            "extra": "p95 4.31 ms | 507.23 ops/sec | 448 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.783083,
            "unit": "ms",
            "range": "±3.82%",
            "extra": "p95 3.91 ms | 548.86 ops/sec | 485 samples"
          },
          {
            "name": "page",
            "value": 0.613022,
            "unit": "ms",
            "range": "±3.23%",
            "extra": "p95 1.57 ms | 1,550.17 ops/sec | 1342 samples"
          },
          {
            "name": "page-tsx",
            "value": 5.045896,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 7.78 ms | 193.35 ops/sec | 188 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 5.212291,
            "unit": "ms",
            "range": "±4.49%",
            "extra": "p95 10.29 ms | 181.01 ops/sec | 170 samples"
          },
          {
            "name": "spot-loader",
            "value": 2.084583,
            "unit": "ms",
            "range": "±2.73%",
            "extra": "p95 3.16 ms | 472.86 ops/sec | 450 samples"
          },
          {
            "name": "typography",
            "value": 2.978292,
            "unit": "ms",
            "range": "±3.16%",
            "extra": "p95 5.33 ms | 324.32 ops/sec | 312 samples"
          },
          {
            "name": "use-memo",
            "value": 0.899917,
            "unit": "ms",
            "range": "±3.34%",
            "extra": "p95 2.37 ms | 1,065.92 ops/sec | 883 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.610958,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 944.71 µs | 1,602.27 ops/sec | 1541 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.559437,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 871.88 µs | 1,708.58 ops/sec | 1656 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 16.974354,
            "unit": "ms",
            "range": "±6.67%",
            "extra": "p95 28.42 ms | 57.07 ops/sec | 64 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.672104,
            "unit": "ms",
            "range": "±4.03%",
            "extra": "p95 2.21 ms | 1,369.2 ops/sec | 1122 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 8.493,
            "unit": "ms",
            "range": "±3.73%",
            "extra": "p95 12.5 ms | 111.78 ops/sec | 109 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 6109.605729,
            "unit": "ms",
            "range": "±6.41%",
            "extra": "p95 7.41 s | 0.16 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 33.68225,
            "unit": "ms",
            "range": "±11.56%",
            "extra": "p95 61.12 ms | 29.09 ops/sec | 15 samples"
          }
        ],
        "release": {
          "ref": "0.18.6",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.5",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "4e3d7143825f800c5483c8104b777d2f8ba6d0585865b2924b6242926bb76768"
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
            "value": 0.506146,
            "unit": "ms",
            "range": "±2.05%",
            "extra": "p95 756.21 µs | 1,894.4 ops/sec | 1816 samples"
          },
          {
            "name": "card",
            "value": 0.222334,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 312.54 µs | 4,408.66 ops/sec | 4273 samples"
          },
          {
            "name": "consts",
            "value": 0.161875,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 228 µs | 6,063.47 ops/sec | 5807 samples"
          },
          {
            "name": "counter",
            "value": 0.790042,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 1.24 ms | 1,258.29 ops/sec | 1187 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.014188,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 1.39 ms | 1,006.25 ops/sec | 974 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.430729,
            "unit": "ms",
            "range": "±3.09%",
            "extra": "p95 3.64 ms | 409.08 ops/sec | 390 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.554084,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 1.46 ms | 1,705.6 ops/sec | 1481 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.721542,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 1.27 ms | 1,332.06 ops/sec | 1215 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.680458,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 1.11 ms | 1,448.87 ops/sec | 1355 samples"
          },
          {
            "name": "page",
            "value": 0.221833,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 411.5 µs | 4,364.51 ops/sec | 3989 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.010083,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 2.63 ms | 485.54 ops/sec | 478 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.938625,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 2.49 ms | 505.76 ops/sec | 491 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.650875,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 855 µs | 1,497.16 ops/sec | 1455 samples"
          },
          {
            "name": "typography",
            "value": 1.030667,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 1.28 ms | 948.95 ops/sec | 934 samples"
          },
          {
            "name": "use-memo",
            "value": 0.265542,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 338.5 µs | 3,715.12 ops/sec | 3602 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.355208,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 1.1 ms | 2,649.93 ops/sec | 2251 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.316375,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 599.75 µs | 3,044.35 ops/sec | 2740 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.292271,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 6.76 ms | 185.71 ops/sec | 184 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2345,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 271.58 µs | 4,230.45 ops/sec | 4177 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.684167,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 4.26 ms | 270.35 ops/sec | 267 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 19.871875,
            "unit": "ms",
            "range": "±3.25%",
            "extra": "p95 27.14 ms | 48.77 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2587.114958,
            "unit": "ms",
            "range": "±5.76%",
            "extra": "p95 2.8 s | 0.4 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 11.049,
            "unit": "ms",
            "range": "±2.92%",
            "extra": "p95 12.37 ms | 88.84 ops/sec | 45 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.040021,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 1.32 ms | 934.88 ops/sec | 926 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.473895,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 1.78 ms | 660.82 ops/sec | 656 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.502771,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 887.88 µs | 1,808.61 ops/sec | 1700 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.013041,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 1.31 ms | 964.86 ops/sec | 945 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.664208,
            "unit": "ms",
            "range": "±2.96%",
            "extra": "p95 1.57 ms | 1,422.37 ops/sec | 1276 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.957354,
            "unit": "ms",
            "range": "±3.22%",
            "extra": "p95 2.69 ms | 990.41 ops/sec | 890 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.900625,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 2.35 ms | 523.49 ops/sec | 517 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.77702,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 1.09 ms | 1,255.24 ops/sec | 1206 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.394542,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 528.75 µs | 2,471.08 ops/sec | 2397 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.785084,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 1.14 ms | 1,241.96 ops/sec | 1197 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.276334,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 495.17 µs | 3,433.35 ops/sec | 3184 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.629604,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 987.79 µs | 1,520.1 ops/sec | 1438 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.454999,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 574.71 µs | 2,169.06 ops/sec | 2126 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.90425,
            "unit": "ms",
            "range": "±3.64%",
            "extra": "p95 2.28 ms | 1,042.42 ops/sec | 922 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.545125,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 1.08 ms | 1,749.71 ops/sec | 1601 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.91325,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 1.15 ms | 1,080.34 ops/sec | 1065 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.298292,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 394.33 µs | 3,291.77 ops/sec | 3197 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.632104,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 976.71 µs | 1,531.73 ops/sec | 1470 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.187667,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 226.37 µs | 5,215.79 ops/sec | 5116 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.023333,
            "unit": "ms",
            "range": "±2.02%",
            "extra": "p95 1.62 ms | 943.36 ops/sec | 901 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.577021,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 732.75 µs | 1,705.03 ops/sec | 1678 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.868,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 1.2 ms | 1,118.37 ops/sec | 1083 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.739083,
            "unit": "ms",
            "range": "±3.54%",
            "extra": "p95 2.34 ms | 1,234.04 ops/sec | 1055 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.475792,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 1.15 ms | 1,974.05 ops/sec | 1767 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.503604,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 697 µs | 1,921.54 ops/sec | 1876 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.45225,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 566.21 µs | 2,166.21 ops/sec | 2118 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.844625,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 1.21 ms | 1,138.42 ops/sec | 1112 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.859917,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 1.34 ms | 1,123.54 ops/sec | 1087 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.44025,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 575.92 µs | 2,221.23 ops/sec | 2171 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.911,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 1.46 ms | 1,052.22 ops/sec | 1017 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.462667,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 781.63 µs | 2,076.03 ops/sec | 1921 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.615146,
            "unit": "ms",
            "range": "±3.98%",
            "extra": "p95 1.75 ms | 1,568.1 ops/sec | 1278 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.60725,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 988.13 µs | 1,558.22 ops/sec | 1490 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.284021,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 388.96 µs | 3,418.99 ops/sec | 3346 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.466709,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 689.46 µs | 2,073.8 ops/sec | 2009 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.501645,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 805.12 µs | 1,927.11 ops/sec | 1830 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.503584,
            "unit": "ms",
            "range": "±4.64%",
            "extra": "p95 1.04 ms | 1,882.16 ops/sec | 1635 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.528417,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 758.21 µs | 1,821.72 ops/sec | 1771 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.022521,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 1.43 ms | 954.09 ops/sec | 924 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 6.985709,
            "unit": "ms",
            "range": "±4.46%",
            "extra": "p95 12.35 ms | 138.96 ops/sec | 133 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 7.977729,
            "unit": "ms",
            "range": "±3.01%",
            "extra": "p95 10.24 ms | 126.7 ops/sec | 124 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.63625,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 860.42 µs | 1,525.43 ops/sec | 1493 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "4b655752fc9cbfc8410abf8f746f4392dbf406a371b6f8a1a14683c1fae5d79d"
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
            "value": 0.549104,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 839.71 µs | 1,785.36 ops/sec | 1686 samples"
          },
          {
            "name": "card",
            "value": 0.20875,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 286.08 µs | 4,645.79 ops/sec | 4434 samples"
          },
          {
            "name": "consts",
            "value": 0.147583,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 234.54 µs | 6,462.46 ops/sec | 5977 samples"
          },
          {
            "name": "counter",
            "value": 0.961167,
            "unit": "ms",
            "range": "±3.76%",
            "extra": "p95 2.89 ms | 973.48 ops/sec | 836 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.115583,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 1.58 ms | 877.79 ops/sec | 851 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.642541,
            "unit": "ms",
            "range": "±1.94%",
            "extra": "p95 3.74 ms | 368.88 ops/sec | 361 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.476542,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 713.79 µs | 2,039.73 ops/sec | 1925 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.755749,
            "unit": "ms",
            "range": "±4.57%",
            "extra": "p95 2.26 ms | 1,224.84 ops/sec | 1046 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.710708,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 977.58 µs | 1,377.59 ops/sec | 1344 samples"
          },
          {
            "name": "page",
            "value": 0.23875,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 301.21 µs | 4,098.09 ops/sec | 4003 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.209166,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 2.76 ms | 451.73 ops/sec | 441 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.176417,
            "unit": "ms",
            "range": "±2.23%",
            "extra": "p95 2.7 ms | 457.26 ops/sec | 444 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.865541,
            "unit": "ms",
            "range": "±4.77%",
            "extra": "p95 3.23 ms | 1,034.98 ops/sec | 796 samples"
          },
          {
            "name": "typography",
            "value": 1.197416,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 2.49 ms | 798.3 ops/sec | 743 samples"
          },
          {
            "name": "use-memo",
            "value": 0.276,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 377.92 µs | 3,537.88 ops/sec | 3419 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.318604,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 380.58 µs | 3,096.79 ops/sec | 3044 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.294792,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 375.46 µs | 3,295.24 ops/sec | 3203 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.828001,
            "unit": "ms",
            "range": "±2.40%",
            "extra": "p95 7.9 ms | 168.94 ops/sec | 166 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.225084,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 275.96 µs | 4,342.61 ops/sec | 4220 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.910126,
            "unit": "ms",
            "range": "±5.66%",
            "extra": "p95 7.2 ms | 242.36 ops/sec | 228 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 20.669292,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 26.57 ms | 47.25 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2493.695729,
            "unit": "ms",
            "range": "±30.92%",
            "extra": "p95 6.41 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 12.259937,
            "unit": "ms",
            "range": "±4.37%",
            "extra": "p95 15.81 ms | 79.81 ops/sec | 40 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.2785,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 1.47 ms | 786.59 ops/sec | 780 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.703666,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 2.43 ms | 575.38 ops/sec | 564 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.755021,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 1.07 ms | 1,321.84 ops/sec | 1268 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.13198,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.48 ms | 886.02 ops/sec | 864 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.689167,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 980.54 µs | 1,434.36 ops/sec | 1374 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.987042,
            "unit": "ms",
            "range": "±2.58%",
            "extra": "p95 2.33 ms | 976.27 ops/sec | 897 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.55675,
            "unit": "ms",
            "range": "±4.07%",
            "extra": "p95 5.37 ms | 376.38 ops/sec | 343 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.889708,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 1.33 ms | 1,114.31 ops/sec | 1073 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.448667,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 749.04 µs | 2,129.47 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 1.111875,
            "unit": "ms",
            "range": "±2.58%",
            "extra": "p95 2.22 ms | 877.49 ops/sec | 802 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.334438,
            "unit": "ms",
            "range": "±2.14%",
            "extra": "p95 921.88 µs | 2,810.64 ops/sec | 2436 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.855062,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 1.91 ms | 1,130.67 ops/sec | 1002 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.617083,
            "unit": "ms",
            "range": "±2.97%",
            "extra": "p95 1.52 ms | 1,557.57 ops/sec | 1371 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 1.213333,
            "unit": "ms",
            "range": "±5.12%",
            "extra": "p95 3.35 ms | 763.89 ops/sec | 617 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.613417,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 876.25 µs | 1,582.34 ops/sec | 1521 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 1.228791,
            "unit": "ms",
            "range": "±3.31%",
            "extra": "p95 3.02 ms | 773.37 ops/sec | 681 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.332167,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 692.33 µs | 2,863.62 ops/sec | 2585 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.801875,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 1.25 ms | 1,248.23 ops/sec | 1171 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.207375,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 346.29 µs | 4,645.11 ops/sec | 4420 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.100584,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 2.03 ms | 874.54 ops/sec | 817 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.635333,
            "unit": "ms",
            "range": "±3.09%",
            "extra": "p95 1.6 ms | 1,466.77 ops/sec | 1298 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 1.221958,
            "unit": "ms",
            "range": "±2.96%",
            "extra": "p95 2.77 ms | 788.92 ops/sec | 709 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.880105,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 1.96 ms | 1,087 ops/sec | 980 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.544167,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 1.41 ms | 1,716.68 ops/sec | 1512 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.891417,
            "unit": "ms",
            "range": "±3.95%",
            "extra": "p95 2.44 ms | 1,090.66 ops/sec | 859 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.638917,
            "unit": "ms",
            "range": "±2.72%",
            "extra": "p95 1.71 ms | 1,476.19 ops/sec | 1263 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.3335,
            "unit": "ms",
            "range": "±4.54%",
            "extra": "p95 2.71 ms | 733.51 ops/sec | 655 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.97975,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 1.41 ms | 1,012.42 ops/sec | 973 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.523333,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 827.25 µs | 1,875.89 ops/sec | 1774 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.973292,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 1.42 ms | 1,023.29 ops/sec | 987 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.412583,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 642.21 µs | 2,349.97 ops/sec | 2277 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.382333,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 601.29 µs | 2,421.95 ops/sec | 2343 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.482375,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 878.33 µs | 1,905 ops/sec | 1821 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.317625,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 772.71 µs | 2,985.12 ops/sec | 2635 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.444459,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 680.12 µs | 2,209.73 ops/sec | 2127 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.414834,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 533.54 µs | 2,381.49 ops/sec | 2335 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.445416,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 612 µs | 2,276.14 ops/sec | 2203 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.538541,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 770.58 µs | 1,856.41 ops/sec | 1754 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.996416,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 1.32 ms | 996.45 ops/sec | 973 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.694917,
            "unit": "ms",
            "range": "±1.94%",
            "extra": "p95 7.01 ms | 176.85 ops/sec | 175 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.664291,
            "unit": "ms",
            "range": "±5.18%",
            "extra": "p95 7.73 ms | 167.34 ops/sec | 160 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.614625,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 958.88 µs | 1,587.17 ops/sec | 1511 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "905d00d49cbb1319cd5853338a1ad2c63b6ed850c20c40f25607eec428b1778c"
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
            "value": 0.5875,
            "unit": "ms",
            "range": "±2.83%",
            "extra": "p95 1.16 ms | 1,647.37 ops/sec | 1484 samples"
          },
          {
            "name": "card",
            "value": 0.221458,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 512.29 µs | 4,179.76 ops/sec | 3717 samples"
          },
          {
            "name": "consts",
            "value": 0.151396,
            "unit": "ms",
            "range": "±2.59%",
            "extra": "p95 290.25 µs | 6,220.55 ops/sec | 5662 samples"
          },
          {
            "name": "counter",
            "value": 0.972396,
            "unit": "ms",
            "range": "±1.84%",
            "extra": "p95 1.57 ms | 1,007.65 ops/sec | 950 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.020479,
            "unit": "ms",
            "range": "±3.60%",
            "extra": "p95 4.06 ms | 492.17 ops/sec | 442 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.098084,
            "unit": "ms",
            "range": "±2.77%",
            "extra": "p95 4.71 ms | 321.04 ops/sec | 308 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.518041,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 842.21 µs | 1,843.69 ops/sec | 1748 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.861646,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 1.44 ms | 1,109.25 ops/sec | 1050 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.978417,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 1.64 ms | 1,027.06 ops/sec | 955 samples"
          },
          {
            "name": "page",
            "value": 0.28275,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 521.33 µs | 3,395.04 ops/sec | 3178 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.50725,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 3.23 ms | 393.89 ops/sec | 387 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.399354,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 3.85 ms | 400.09 ops/sec | 384 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.807583,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 1.41 ms | 1,186.65 ops/sec | 1112 samples"
          },
          {
            "name": "typography",
            "value": 1.72925,
            "unit": "ms",
            "range": "±2.96%",
            "extra": "p95 3.29 ms | 571.12 ops/sec | 523 samples"
          },
          {
            "name": "use-memo",
            "value": 0.332834,
            "unit": "ms",
            "range": "±2.25%",
            "extra": "p95 781.04 µs | 2,843.16 ops/sec | 2473 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.358042,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 580.29 µs | 2,663.79 ops/sec | 2543 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.330334,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 542.33 µs | 2,883.44 ops/sec | 2749 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 6.592917,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 8.23 ms | 149.44 ops/sec | 148 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2875,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 493.04 µs | 3,349.92 ops/sec | 3149 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.089583,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 4.84 ms | 242.24 ops/sec | 241 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 22.194896,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 25 ms | 44.85 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2689.415396,
            "unit": "ms",
            "range": "±6.16%",
            "extra": "p95 3.02 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 14.471833,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 17.06 ms | 68.5 ops/sec | 35 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.348937,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 1.93 ms | 712.67 ops/sec | 698 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.738395,
            "unit": "ms",
            "range": "±5.19%",
            "extra": "p95 5.79 ms | 359.25 ops/sec | 320 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.787646,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 1.5 ms | 1,226.91 ops/sec | 1124 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.301563,
            "unit": "ms",
            "range": "±3.26%",
            "extra": "p95 2.44 ms | 741.59 ops/sec | 676 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.7385,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 1.24 ms | 1,327.31 ops/sec | 1244 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.208687,
            "unit": "ms",
            "range": "±2.14%",
            "extra": "p95 1.99 ms | 813.43 ops/sec | 764 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.355541,
            "unit": "ms",
            "range": "±2.14%",
            "extra": "p95 3.33 ms | 424.56 ops/sec | 409 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 1.042292,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 2.07 ms | 931.92 ops/sec | 843 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.396209,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 821 µs | 2,313.48 ops/sec | 2089 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.920333,
            "unit": "ms",
            "range": "±2.69%",
            "extra": "p95 1.91 ms | 1,061.6 ops/sec | 961 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.368146,
            "unit": "ms",
            "range": "±3.51%",
            "extra": "p95 1.5 ms | 2,504.94 ops/sec | 1906 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.837229,
            "unit": "ms",
            "range": "±3.36%",
            "extra": "p95 2.01 ms | 1,171.26 ops/sec | 1018 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.581792,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 1.03 ms | 1,691.08 ops/sec | 1570 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.919542,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 1.67 ms | 1,052.39 ops/sec | 964 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.471708,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 896.33 µs | 1,952.51 ops/sec | 1841 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.847187,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 1.51 ms | 1,117.51 ops/sec | 1062 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.285875,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 524.96 µs | 3,313.92 ops/sec | 3103 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.584291,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 1.06 ms | 1,562.26 ops/sec | 1469 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.187584,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 355.13 µs | 4,957.88 ops/sec | 4654 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.259083,
            "unit": "ms",
            "range": "±3.03%",
            "extra": "p95 2.57 ms | 789.31 ops/sec | 708 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.703208,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 1.75 ms | 1,372.54 ops/sec | 1155 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.88825,
            "unit": "ms",
            "range": "±61.31%",
            "extra": "p95 2.37 ms | 1,028.49 ops/sec | 593 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.834625,
            "unit": "ms",
            "range": "±2.86%",
            "extra": "p95 1.85 ms | 1,161.25 ops/sec | 1023 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.43952,
            "unit": "ms",
            "range": "±2.06%",
            "extra": "p95 631.67 µs | 2,198.68 ops/sec | 2102 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.458292,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 589.08 µs | 2,127.48 ops/sec | 2105 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.473375,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 706.17 µs | 2,061.23 ops/sec | 1994 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.930854,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 1.28 ms | 1,056.91 ops/sec | 1030 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.896042,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 1.15 ms | 1,098.43 ops/sec | 1083 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.741958,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 1.7 ms | 1,417.63 ops/sec | 1201 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.637625,
            "unit": "ms",
            "range": "±3.81%",
            "extra": "p95 3.31 ms | 605.86 ops/sec | 537 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.661125,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 1.07 ms | 1,539.94 ops/sec | 1431 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.758583,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 1.88 ms | 1,341.83 ops/sec | 1138 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.891333,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 1.63 ms | 1,132.08 ops/sec | 1028 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.362541,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 774.54 µs | 2,626.37 ops/sec | 2337 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.762208,
            "unit": "ms",
            "range": "±3.03%",
            "extra": "p95 1.88 ms | 1,304.89 ops/sec | 1103 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.718417,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 1.31 ms | 1,406.48 ops/sec | 1269 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.8185,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 1.9 ms | 1,232.69 ops/sec | 1051 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 1.008333,
            "unit": "ms",
            "range": "±3.84%",
            "extra": "p95 2.74 ms | 991.72 ops/sec | 801 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 2.231667,
            "unit": "ms",
            "range": "±4.42%",
            "extra": "p95 4.8 ms | 452.58 ops/sec | 386 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 8.400625,
            "unit": "ms",
            "range": "±3.59%",
            "extra": "p95 12.27 ms | 117.22 ops/sec | 114 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 8.749333,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 11.11 ms | 112.96 ops/sec | 111 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.967229,
            "unit": "ms",
            "range": "±3.47%",
            "extra": "p95 2.62 ms | 1,022.79 ops/sec | 864 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "3f398770d5f0b72f70c122afa4cae25f45afc384cf4b066a7ef3b12ee75553a2"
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
            "value": 0.960333,
            "unit": "ms",
            "range": "±3.98%",
            "extra": "p95 2.46 ms | 1,041.43 ops/sec | 843 samples"
          },
          {
            "name": "card",
            "value": 0.244062,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 466.17 µs | 3,919.48 ops/sec | 3608 samples"
          },
          {
            "name": "consts",
            "value": 0.154792,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 325.62 µs | 6,029.84 ops/sec | 5498 samples"
          },
          {
            "name": "counter",
            "value": 1.044563,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 2.14 ms | 957.07 ops/sec | 850 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.569229,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 3.18 ms | 651.41 ops/sec | 574 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.434084,
            "unit": "ms",
            "range": "±4.30%",
            "extra": "p95 6.76 ms | 275.72 ops/sec | 254 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.592271,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 1.49 ms | 1,607.23 ops/sec | 1400 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.046209,
            "unit": "ms",
            "range": "±4.58%",
            "extra": "p95 3.21 ms | 907.39 ops/sec | 734 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.826375,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 2.18 ms | 1,166.03 ops/sec | 981 samples"
          },
          {
            "name": "page",
            "value": 0.360249,
            "unit": "ms",
            "range": "±4.00%",
            "extra": "p95 1.59 ms | 2,581.14 ops/sec | 1752 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.463979,
            "unit": "ms",
            "range": "±9.39%",
            "extra": "p95 9.67 ms | 275.81 ops/sec | 216 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.373563,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 3.73 ms | 409.23 ops/sec | 390 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.721542,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 1.79 ms | 1,269.21 ops/sec | 1101 samples"
          },
          {
            "name": "typography",
            "value": 1.0865,
            "unit": "ms",
            "range": "±4.36%",
            "extra": "p95 3.33 ms | 834.97 ops/sec | 702 samples"
          },
          {
            "name": "use-memo",
            "value": 0.252855,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 355.25 µs | 3,802.25 ops/sec | 3714 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.326458,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 445.21 µs | 2,980.94 ops/sec | 2901 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.308021,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 423.71 µs | 3,177.13 ops/sec | 3116 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.674042,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 6.22 ms | 175.83 ops/sec | 176 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.322625,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 976 µs | 2,911.37 ops/sec | 2415 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.263271,
            "unit": "ms",
            "range": "±3.67%",
            "extra": "p95 8.21 ms | 187.79 ops/sec | 180 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 24.700709,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 27.42 ms | 41.27 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3376.949562,
            "unit": "ms",
            "range": "±11.77%",
            "extra": "p95 4.36 s | 0.3 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.281563,
            "unit": "ms",
            "range": "±9.56%",
            "extra": "p95 25.11 ms | 66.39 ops/sec | 32 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.571791,
            "unit": "ms",
            "range": "±3.24%",
            "extra": "p95 2.89 ms | 628.83 ops/sec | 571 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.35375,
            "unit": "ms",
            "range": "±3.65%",
            "extra": "p95 4.65 ms | 427.84 ops/sec | 389 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.704104,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 1.3 ms | 1,363.74 ops/sec | 1262 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.162958,
            "unit": "ms",
            "range": "±3.89%",
            "extra": "p95 2.16 ms | 839.61 ops/sec | 769 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.689459,
            "unit": "ms",
            "range": "±1.87%",
            "extra": "p95 1.12 ms | 1,416.59 ops/sec | 1329 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.936875,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 1.43 ms | 1,040.72 ops/sec | 1001 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.891729,
            "unit": "ms",
            "range": "±3.56%",
            "extra": "p95 3.78 ms | 494.11 ops/sec | 448 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.732292,
            "unit": "ms",
            "range": "±2.02%",
            "extra": "p95 1.44 ms | 1,257.64 ops/sec | 1168 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.449437,
            "unit": "ms",
            "range": "±1.87%",
            "extra": "p95 889.54 µs | 2,147.5 ops/sec | 1922 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 1.039292,
            "unit": "ms",
            "range": "±4.07%",
            "extra": "p95 3.04 ms | 954.96 ops/sec | 773 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.327396,
            "unit": "ms",
            "range": "±2.72%",
            "extra": "p95 854.33 µs | 2,894.41 ops/sec | 2426 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.726042,
            "unit": "ms",
            "range": "±4.87%",
            "extra": "p95 2.12 ms | 1,316.66 ops/sec | 1055 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.650958,
            "unit": "ms",
            "range": "±3.84%",
            "extra": "p95 1.54 ms | 1,566.3 ops/sec | 1287 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7975,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 1.13 ms | 1,213.38 ops/sec | 1183 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.481854,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 669.08 µs | 2,025.42 ops/sec | 1990 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.988188,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 1.48 ms | 997.03 ops/sec | 960 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.267541,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 360.12 µs | 3,631.94 ops/sec | 3556 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.597667,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 1.04 ms | 1,572.56 ops/sec | 1501 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.191625,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 394.83 µs | 4,844.41 ops/sec | 4371 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.494541,
            "unit": "ms",
            "range": "±4.02%",
            "extra": "p95 3.52 ms | 681.74 ops/sec | 579 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.554854,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 867.5 µs | 1,731.74 ops/sec | 1668 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.871041,
            "unit": "ms",
            "range": "±4.60%",
            "extra": "p95 1.29 ms | 1,103.27 ops/sec | 1045 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.647959,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 869.71 µs | 1,494.52 ops/sec | 1467 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.432042,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 572.08 µs | 2,245.12 ops/sec | 2210 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.495229,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 779.21 µs | 1,921.19 ops/sec | 1822 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.409417,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 550.96 µs | 2,366.59 ops/sec | 2330 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.797562,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 1.19 ms | 1,208.71 ops/sec | 1170 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.811938,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 1.59 ms | 1,120.31 ops/sec | 1056 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.777917,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 1.56 ms | 1,308.8 ops/sec | 1159 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.864583,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 1.36 ms | 1,101.83 ops/sec | 1073 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.49125,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 864.46 µs | 1,959.59 ops/sec | 1821 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.495375,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 934.96 µs | 1,904.83 ops/sec | 1754 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.54825,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 1.01 ms | 1,678.77 ops/sec | 1597 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.283625,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 557.08 µs | 3,274.16 ops/sec | 3041 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.535042,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 943.46 µs | 1,859.92 ops/sec | 1716 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.634458,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 1.27 ms | 1,588.34 ops/sec | 1403 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.637937,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 1.49 ms | 1,591.88 ops/sec | 1328 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.767042,
            "unit": "ms",
            "range": "±3.72%",
            "extra": "p95 2.27 ms | 1,309.69 ops/sec | 1039 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.085166,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 1.75 ms | 907.83 ops/sec | 861 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 7.348187,
            "unit": "ms",
            "range": "±2.65%",
            "extra": "p95 8.56 ms | 145.98 ops/sec | 142 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 8.342,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 10.22 ms | 123.66 ops/sec | 121 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.827459,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 1.3 ms | 1,208.24 ops/sec | 1137 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "1fadc683c449256ef5fb9cacc2a4eb88ab9d76f3e5547d018adfbb86a2a006d3"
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
            "value": 0.521313,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 1.03 ms | 1,792.93 ops/sec | 1608 samples"
          },
          {
            "name": "card",
            "value": 0.215166,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 550.83 µs | 4,278.36 ops/sec | 3761 samples"
          },
          {
            "name": "consts",
            "value": 0.150084,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 406.96 µs | 6,242.95 ops/sec | 5306 samples"
          },
          {
            "name": "counter",
            "value": 0.864334,
            "unit": "ms",
            "range": "±3.71%",
            "extra": "p95 2.63 ms | 1,060.7 ops/sec | 910 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.033771,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 1.27 ms | 955.77 ops/sec | 940 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.565833,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 3.93 ms | 378.34 ops/sec | 369 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.498833,
            "unit": "ms",
            "range": "±4.16%",
            "extra": "p95 2.3 ms | 1,826.64 ops/sec | 1437 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.876084,
            "unit": "ms",
            "range": "±5.04%",
            "extra": "p95 3.39 ms | 1,037.6 ops/sec | 835 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.710542,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 836.17 µs | 1,389.48 ops/sec | 1353 samples"
          },
          {
            "name": "page",
            "value": 0.237459,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 282.25 µs | 4,126.53 ops/sec | 4001 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.244062,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 2.68 ms | 438.27 ops/sec | 436 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.263771,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 2.68 ms | 435.16 ops/sec | 432 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.695667,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 900.5 µs | 1,406.85 ops/sec | 1381 samples"
          },
          {
            "name": "typography",
            "value": 1.117,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 2.39 ms | 846.97 ops/sec | 775 samples"
          },
          {
            "name": "use-memo",
            "value": 0.310812,
            "unit": "ms",
            "range": "±3.54%",
            "extra": "p95 1.03 ms | 2,990.07 ops/sec | 2434 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.340375,
            "unit": "ms",
            "range": "±2.98%",
            "extra": "p95 954.33 µs | 2,778.08 ops/sec | 2396 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.349959,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 1.41 ms | 2,595.73 ops/sec | 2046 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 6.303458,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 6.99 ms | 157.33 ops/sec | 157 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.236583,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 282.79 µs | 4,135.05 ops/sec | 4058 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.861458,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 4.26 ms | 256.03 ops/sec | 256 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 21.11875,
            "unit": "ms",
            "range": "±3.25%",
            "extra": "p95 24.62 ms | 46.5 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2594.518083,
            "unit": "ms",
            "range": "±5.12%",
            "extra": "p95 2.98 s | 0.38 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 14.807979,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 15.65 ms | 67.22 ops/sec | 34 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.457875,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 1.79 ms | 674.15 ops/sec | 669 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.044,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 2.3 ms | 482.52 ops/sec | 480 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.637958,
            "unit": "ms",
            "range": "±3.20%",
            "extra": "p95 1.65 ms | 1,460.79 ops/sec | 1292 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.035979,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 1.16 ms | 953.57 ops/sec | 948 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.71175,
            "unit": "ms",
            "range": "±3.59%",
            "extra": "p95 2.43 ms | 1,296.18 ops/sec | 1105 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.970041,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 1.23 ms | 1,008.91 ops/sec | 990 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.989292,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 2.23 ms | 499.06 ops/sec | 498 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.78227,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 895.79 µs | 1,258.94 ops/sec | 1240 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.394125,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 464.79 µs | 2,487.48 ops/sec | 2409 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.818938,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 1.02 ms | 1,198.83 ops/sec | 1172 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.282437,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 344.5 µs | 3,470.03 ops/sec | 3386 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.588459,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 674.79 µs | 1,679.07 ops/sec | 1664 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.449583,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 522.75 µs | 2,186.46 ops/sec | 2156 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.969375,
            "unit": "ms",
            "range": "±3.72%",
            "extra": "p95 3 ms | 928.7 ops/sec | 796 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.504333,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 698.17 µs | 1,916.52 ops/sec | 1815 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.889959,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 991.46 µs | 1,113.19 ops/sec | 1100 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.277667,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 317.88 µs | 3,551.76 ops/sec | 3498 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.614917,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 703.79 µs | 1,601.63 ops/sec | 1586 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.191542,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 220.71 µs | 5,134.03 ops/sec | 5053 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.071646,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 1.29 ms | 922.58 ops/sec | 910 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.58775,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 711.21 µs | 1,670.51 ops/sec | 1627 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.945208,
            "unit": "ms",
            "range": "±5.30%",
            "extra": "p95 1.35 ms | 1,028.12 ops/sec | 952 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.909583,
            "unit": "ms",
            "range": "±7.34%",
            "extra": "p95 3.95 ms | 981.24 ops/sec | 670 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.488916,
            "unit": "ms",
            "range": "±4.78%",
            "extra": "p95 1.68 ms | 1,881.53 ops/sec | 1525 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.501396,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 599.87 µs | 1,960.12 ops/sec | 1934 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.461667,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 532.79 µs | 2,138.02 ops/sec | 2099 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9435,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 1.12 ms | 1,044.12 ops/sec | 1015 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.983708,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 1.22 ms | 999.55 ops/sec | 980 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.480833,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 703.5 µs | 2,017.99 ops/sec | 1903 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.025083,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 1.31 ms | 956.86 ops/sec | 942 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.494583,
            "unit": "ms",
            "range": "±2.11%",
            "extra": "p95 866.67 µs | 1,919.1 ops/sec | 1771 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.638208,
            "unit": "ms",
            "range": "±4.47%",
            "extra": "p95 2.63 ms | 1,448.41 ops/sec | 1097 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.666667,
            "unit": "ms",
            "range": "±3.32%",
            "extra": "p95 1.72 ms | 1,398.44 ops/sec | 1220 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.281959,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 352.42 µs | 3,458.97 ops/sec | 3388 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.474,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 661.79 µs | 2,049.13 ops/sec | 1965 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.452083,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 693.04 µs | 2,120.39 ops/sec | 1968 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.460416,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 533.42 µs | 2,150.21 ops/sec | 2127 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.541958,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 727.46 µs | 1,801.68 ops/sec | 1744 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.001812,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 1.48 ms | 966.68 ops/sec | 926 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 6.021105,
            "unit": "ms",
            "range": "±3.25%",
            "extra": "p95 9.74 ms | 161.37 ops/sec | 158 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 7.249208,
            "unit": "ms",
            "range": "±6.29%",
            "extra": "p95 14.54 ms | 122.25 ops/sec | 114 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.9905,
            "unit": "ms",
            "range": "±4.74%",
            "extra": "p95 3.23 ms | 930.83 ops/sec | 705 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "4fbb674d89d8d185a69b2181cd52e65ef70cf1a0440f08392febcaeafa6fcac6"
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
            "value": 0.356354,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 453.96 µs | 2,758.52 ops/sec | 2690 samples"
          },
          {
            "name": "card",
            "value": 0.164208,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 208.92 µs | 5,797.37 ops/sec | 5714 samples"
          },
          {
            "name": "consts",
            "value": 0.197875,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 381.83 µs | 4,960.63 ops/sec | 4376 samples"
          },
          {
            "name": "counter",
            "value": 0.571,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 605.96 µs | 1,731.83 ops/sec | 1728 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.749563,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 841.37 µs | 1,310.03 ops/sec | 1306 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.75525,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 2.47 ms | 547.51 ops/sec | 540 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.355375,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 377 µs | 2,783.7 ops/sec | 2773 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.572666,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 601 µs | 1,728.07 ops/sec | 1723 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.527416,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 599.04 µs | 1,854.34 ops/sec | 1833 samples"
          },
          {
            "name": "page",
            "value": 0.208708,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 250.12 µs | 4,710.96 ops/sec | 4660 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.504958,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 2.28 ms | 632.98 ops/sec | 618 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.51725,
            "unit": "ms",
            "range": "±2.93%",
            "extra": "p95 2.9 ms | 578.73 ops/sec | 539 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.527416,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 578.25 µs | 1,862.28 ops/sec | 1854 samples"
          },
          {
            "name": "typography",
            "value": 0.969833,
            "unit": "ms",
            "range": "±2.97%",
            "extra": "p95 1.69 ms | 1,007.89 ops/sec | 929 samples"
          },
          {
            "name": "use-memo",
            "value": 0.286416,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 465.75 µs | 3,377.08 ops/sec | 3199 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.351375,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 541.29 µs | 2,749.6 ops/sec | 2623 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.27525,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 334.37 µs | 3,577.16 ops/sec | 3503 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 6.267042,
            "unit": "ms",
            "range": "±3.65%",
            "extra": "p95 9.14 ms | 160.6 ops/sec | 155 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.247375,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 426.54 µs | 3,938.31 ops/sec | 3649 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.261375,
            "unit": "ms",
            "range": "±4.50%",
            "extra": "p95 8.27 ms | 216.39 ops/sec | 203 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 19.227146,
            "unit": "ms",
            "range": "±4.61%",
            "extra": "p95 26.1 ms | 50.62 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2691.349396,
            "unit": "ms",
            "range": "±11.54%",
            "extra": "p95 3.71 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 15.627812,
            "unit": "ms",
            "range": "±6.98%",
            "extra": "p95 23.87 ms | 61.34 ops/sec | 30 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.793105,
            "unit": "ms",
            "range": "±3.12%",
            "extra": "p95 3.66 ms | 540.81 ops/sec | 502 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.8065,
            "unit": "ms",
            "range": "±3.76%",
            "extra": "p95 5.8 ms | 342.07 ops/sec | 315 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.835792,
            "unit": "ms",
            "range": "±3.99%",
            "extra": "p95 2.69 ms | 1,110.57 ops/sec | 906 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.41025,
            "unit": "ms",
            "range": "±4.00%",
            "extra": "p95 3.57 ms | 680.16 ops/sec | 583 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.809209,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 1.79 ms | 1,196.31 ops/sec | 1064 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.234375,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 2.67 ms | 772.36 ops/sec | 691 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.547084,
            "unit": "ms",
            "range": "±4.42%",
            "extra": "p95 6.11 ms | 367.62 ops/sec | 327 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 1.132625,
            "unit": "ms",
            "range": "±4.60%",
            "extra": "p95 3.43 ms | 812.3 ops/sec | 655 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.447584,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 830.21 µs | 2,101.12 ops/sec | 1921 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.862125,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 1.19 ms | 1,130.23 ops/sec | 1097 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3555,
            "unit": "ms",
            "range": "±3.77%",
            "extra": "p95 1.07 ms | 2,628.33 ops/sec | 2129 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.591875,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 816.88 µs | 1,641.79 ops/sec | 1592 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.469917,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 645.88 µs | 2,128.79 ops/sec | 2071 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.789208,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 1.07 ms | 1,259.03 ops/sec | 1231 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.490145,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 764.5 µs | 2,008.8 ops/sec | 1906 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.861542,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 1.3 ms | 1,144.28 ops/sec | 1097 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.357542,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 933.71 µs | 2,663.34 ops/sec | 2269 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.63025,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 925.29 µs | 1,547.79 ops/sec | 1495 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.182375,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 294.46 µs | 5,284.85 ops/sec | 5067 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.929834,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 1.59 ms | 1,027.6 ops/sec | 969 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.565563,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 1.1 ms | 1,701.57 ops/sec | 1556 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.882042,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 1.16 ms | 1,122.09 ops/sec | 1090 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.707104,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 932.37 µs | 1,408.99 ops/sec | 1368 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.401021,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 583.5 µs | 2,392.3 ops/sec | 2334 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.483375,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 953.83 µs | 1,956.95 ops/sec | 1789 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.644667,
            "unit": "ms",
            "range": "±3.69%",
            "extra": "p95 2.09 ms | 1,462.92 ops/sec | 1194 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.934376,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 1.39 ms | 1,038.8 ops/sec | 1000 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.833625,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 1.3 ms | 1,169.62 ops/sec | 1123 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.436417,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 680.58 µs | 2,188.16 ops/sec | 2083 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.021167,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 1.67 ms | 961.47 ops/sec | 899 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.462875,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 799.42 µs | 2,060.6 ops/sec | 1938 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.497459,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 1.01 ms | 1,949.2 ops/sec | 1763 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.666333,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 1.38 ms | 1,449.36 ops/sec | 1313 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.266708,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 386.33 µs | 3,652.12 ops/sec | 3535 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.5585,
            "unit": "ms",
            "range": "±72.50%",
            "extra": "p95 1.46 ms | 1,650.63 ops/sec | 1003 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.493625,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 1.15 ms | 1,898.28 ops/sec | 1686 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.448792,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 699.37 µs | 2,123.72 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.52075,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 814.17 µs | 1,832.36 ops/sec | 1758 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.876166,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 1.17 ms | 1,110.63 ops/sec | 1089 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.6305,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 7.18 ms | 177.73 ops/sec | 175 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.315271,
            "unit": "ms",
            "range": "±3.87%",
            "extra": "p95 8.94 ms | 154.7 ops/sec | 150 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.624125,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 977.38 µs | 1,528.77 ops/sec | 1446 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.1",
          "candidateVersion": "0.19.0-rc.1",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "f00b84e781b0d4a781792a29459610f08984e2f7237a7500705b7e94f06202c6"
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
            "value": 0.467708,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 720.42 µs | 2,071.95 ops/sec | 1965 samples"
          },
          {
            "name": "card",
            "value": 0.248334,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 675.29 µs | 3,755.51 ops/sec | 3020 samples"
          },
          {
            "name": "consts",
            "value": 0.162166,
            "unit": "ms",
            "range": "±3.47%",
            "extra": "p95 837.04 µs | 5,503.14 ops/sec | 3889 samples"
          },
          {
            "name": "counter",
            "value": 0.950583,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 1.79 ms | 1,050.09 ops/sec | 950 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.194416,
            "unit": "ms",
            "range": "±3.47%",
            "extra": "p95 2.81 ms | 851.68 ops/sec | 729 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.312917,
            "unit": "ms",
            "range": "±4.68%",
            "extra": "p95 7.02 ms | 300.07 ops/sec | 269 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.627125,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 1.46 ms | 1,581.5 ops/sec | 1348 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.00702,
            "unit": "ms",
            "range": "±4.94%",
            "extra": "p95 1.94 ms | 984.76 ops/sec | 864 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.010521,
            "unit": "ms",
            "range": "±4.81%",
            "extra": "p95 2.84 ms | 974.83 ops/sec | 794 samples"
          },
          {
            "name": "page",
            "value": 0.430563,
            "unit": "ms",
            "range": "±3.69%",
            "extra": "p95 1.33 ms | 2,450.97 ops/sec | 1750 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.949812,
            "unit": "ms",
            "range": "±4.37%",
            "extra": "p95 5.99 ms | 338.1 ops/sec | 302 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 4.806729,
            "unit": "ms",
            "range": "±5.96%",
            "extra": "p95 8.73 ms | 238.14 ops/sec | 200 samples"
          },
          {
            "name": "spot-loader",
            "value": 3.524104,
            "unit": "ms",
            "range": "±3.36%",
            "extra": "p95 5.55 ms | 299.36 ops/sec | 276 samples"
          },
          {
            "name": "typography",
            "value": 4.702791,
            "unit": "ms",
            "range": "±3.16%",
            "extra": "p95 7.07 ms | 220.16 ops/sec | 209 samples"
          },
          {
            "name": "use-memo",
            "value": 1.592458,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 2.59 ms | 715.73 ops/sec | 623 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 1.2345,
            "unit": "ms",
            "range": "±2.94%",
            "extra": "p95 2.29 ms | 906.26 ops/sec | 763 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 1.140917,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 2.06 ms | 1,005.58 ops/sec | 849 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 17.373605,
            "unit": "ms",
            "range": "±8.47%",
            "extra": "p95 24.76 ms | 56.33 ops/sec | 64 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 1.104625,
            "unit": "ms",
            "range": "±2.69%",
            "extra": "p95 1.91 ms | 1,097.32 ops/sec | 891 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 7.457188,
            "unit": "ms",
            "range": "±3.48%",
            "extra": "p95 10.08 ms | 137.04 ops/sec | 132 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 72.898021,
            "unit": "ms",
            "range": "±5.14%",
            "extra": "p95 99.94 ms | 13.99 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 7891.016145,
            "unit": "ms",
            "range": "±17.74%",
            "extra": "p95 8.99 s | 0.15 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 53.670021,
            "unit": "ms",
            "range": "±16.58%",
            "extra": "p95 76.43 ms | 19.09 ops/sec | 10 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 5.744084,
            "unit": "ms",
            "range": "±9.50%",
            "extra": "p95 12.31 ms | 170.58 ops/sec | 144 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 9.482542,
            "unit": "ms",
            "range": "±12.53%",
            "extra": "p95 21.54 ms | 107.72 ops/sec | 90 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 2.670792,
            "unit": "ms",
            "range": "±2.87%",
            "extra": "p95 4.25 ms | 386.92 ops/sec | 359 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 4.131958,
            "unit": "ms",
            "range": "±3.91%",
            "extra": "p95 6.57 ms | 253.66 ops/sec | 232 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 2.82425,
            "unit": "ms",
            "range": "±3.87%",
            "extra": "p95 4.81 ms | 411.31 ops/sec | 353 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 4.245479,
            "unit": "ms",
            "range": "±4.91%",
            "extra": "p95 7.79 ms | 235.55 ops/sec | 214 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 6.887166,
            "unit": "ms",
            "range": "±3.57%",
            "extra": "p95 9.14 ms | 148.93 ops/sec | 143 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 2.578271,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 4.08 ms | 404.11 ops/sec | 370 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 2.199541,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 3.56 ms | 529.85 ops/sec | 455 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 4.095,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 5.65 ms | 253.24 ops/sec | 245 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 2.267834,
            "unit": "ms",
            "range": "±4.44%",
            "extra": "p95 4.5 ms | 483.64 ops/sec | 408 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 3.784792,
            "unit": "ms",
            "range": "±3.75%",
            "extra": "p95 6.42 ms | 273.75 ops/sec | 253 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 2.769209,
            "unit": "ms",
            "range": "±4.16%",
            "extra": "p95 4.82 ms | 452.27 ops/sec | 358 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 4.435896,
            "unit": "ms",
            "range": "±4.26%",
            "extra": "p95 7.57 ms | 231.69 ops/sec | 212 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 2.768646,
            "unit": "ms",
            "range": "±3.57%",
            "extra": "p95 4.56 ms | 380.9 ops/sec | 344 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 4.634333,
            "unit": "ms",
            "range": "±4.34%",
            "extra": "p95 7.88 ms | 221.36 ops/sec | 203 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 1.458583,
            "unit": "ms",
            "range": "±3.42%",
            "extra": "p95 2.61 ms | 868.74 ops/sec | 667 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 3.223875,
            "unit": "ms",
            "range": "±6.61%",
            "extra": "p95 6.42 ms | 318.65 ops/sec | 277 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 1.060541,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 1.86 ms | 1,134.96 ops/sec | 917 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 4.704875,
            "unit": "ms",
            "range": "±4.00%",
            "extra": "p95 7.39 ms | 217.04 ops/sec | 202 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 2.916354,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 4.65 ms | 367.02 ops/sec | 338 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 4.775271,
            "unit": "ms",
            "range": "±4.93%",
            "extra": "p95 9.4 ms | 208.78 ops/sec | 190 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 3.8555,
            "unit": "ms",
            "range": "±4.55%",
            "extra": "p95 6.9 ms | 266.71 ops/sec | 240 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 2.088354,
            "unit": "ms",
            "range": "±3.94%",
            "extra": "p95 3.99 ms | 534.74 ops/sec | 448 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 1.711959,
            "unit": "ms",
            "range": "±3.52%",
            "extra": "p95 3.17 ms | 659.15 ops/sec | 547 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 2.55375,
            "unit": "ms",
            "range": "±3.51%",
            "extra": "p95 4.33 ms | 417.41 ops/sec | 375 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 4.947834,
            "unit": "ms",
            "range": "±4.38%",
            "extra": "p95 8.05 ms | 208.15 ops/sec | 193 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 4.952042,
            "unit": "ms",
            "range": "±4.76%",
            "extra": "p95 8.27 ms | 214.42 ops/sec | 194 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 2.262104,
            "unit": "ms",
            "range": "±3.48%",
            "extra": "p95 3.9 ms | 480.37 ops/sec | 418 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 4.263125,
            "unit": "ms",
            "range": "±5.24%",
            "extra": "p95 6.94 ms | 247.18 ops/sec | 223 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 2.4915,
            "unit": "ms",
            "range": "±3.83%",
            "extra": "p95 4.23 ms | 457.82 ops/sec | 386 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 2.816583,
            "unit": "ms",
            "range": "±6.16%",
            "extra": "p95 4.95 ms | 694.89 ops/sec | 377 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 3.413666,
            "unit": "ms",
            "range": "±3.64%",
            "extra": "p95 5.65 ms | 307.04 ops/sec | 281 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 1.088666,
            "unit": "ms",
            "range": "±3.68%",
            "extra": "p95 2.35 ms | 1,067.72 ops/sec | 828 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 1.691854,
            "unit": "ms",
            "range": "±5.46%",
            "extra": "p95 3.53 ms | 696.88 ops/sec | 540 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 1.895958,
            "unit": "ms",
            "range": "±3.94%",
            "extra": "p95 3.99 ms | 583.41 ops/sec | 484 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 1.641333,
            "unit": "ms",
            "range": "±3.76%",
            "extra": "p95 3.34 ms | 676.04 ops/sec | 555 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 2.176125,
            "unit": "ms",
            "range": "±4.07%",
            "extra": "p95 4.3 ms | 500.09 ops/sec | 421 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 3.881479,
            "unit": "ms",
            "range": "±4.78%",
            "extra": "p95 6.4 ms | 277.6 ops/sec | 246 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 11.948749,
            "unit": "ms",
            "range": "±5.98%",
            "extra": "p95 18.91 ms | 85 ops/sec | 80 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 14.393521,
            "unit": "ms",
            "range": "±4.77%",
            "extra": "p95 18.29 ms | 75.26 ops/sec | 72 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 2.154791,
            "unit": "ms",
            "range": "±5.07%",
            "extra": "p95 4.47 ms | 522.94 ops/sec | 417 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.2",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "fffe145b5a14736ff4eb252c0f867a879da6d16e20a9b8ca601d32da81e9a100"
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
            "value": 0.377708,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 551.33 µs | 2,566.64 ops/sec | 2500 samples"
          },
          {
            "name": "card",
            "value": 0.1675,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 202.54 µs | 5,763.41 ops/sec | 5702 samples"
          },
          {
            "name": "consts",
            "value": 0.125291,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 173.38 µs | 7,593.82 ops/sec | 7425 samples"
          },
          {
            "name": "counter",
            "value": 0.563041,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 736.04 µs | 1,710.93 ops/sec | 1684 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7145,
            "unit": "ms",
            "range": "±3.15%",
            "extra": "p95 1.73 ms | 1,272.77 ops/sec | 1115 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.798916,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 2.45 ms | 535.61 ops/sec | 528 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.377584,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 562.21 µs | 2,500.59 ops/sec | 2433 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.641625,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 830.25 µs | 1,526.04 ops/sec | 1499 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.532,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 660.96 µs | 1,824.54 ops/sec | 1809 samples"
          },
          {
            "name": "page",
            "value": 0.203625,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 292.04 µs | 4,654.58 ops/sec | 4533 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.386542,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 1.69 ms | 703.19 ops/sec | 699 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.363063,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 1.71 ms | 710.18 ops/sec | 704 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.50902,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 662 µs | 1,897.19 ops/sec | 1868 samples"
          },
          {
            "name": "typography",
            "value": 0.817583,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 1.07 ms | 1,186.49 ops/sec | 1153 samples"
          },
          {
            "name": "use-memo",
            "value": 0.23025,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 303.08 µs | 4,258.13 ops/sec | 4200 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.389417,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 1.08 ms | 2,388.78 ops/sec | 2028 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.25,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 294.13 µs | 3,910.98 ops/sec | 3871 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.294792,
            "unit": "ms",
            "range": "±5.24%",
            "extra": "p95 9.43 ms | 202.68 ops/sec | 186 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.257563,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 386.71 µs | 3,793.67 ops/sec | 3630 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.914896,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 2.72 ms | 504.29 ops/sec | 488 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 18.506521,
            "unit": "ms",
            "range": "±3.01%",
            "extra": "p95 23.58 ms | 52.36 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2177.911938,
            "unit": "ms",
            "range": "±13.29%",
            "extra": "p95 3.08 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.049062,
            "unit": "ms",
            "range": "±3.45%",
            "extra": "p95 7.87 ms | 139.64 ops/sec | 70 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.727958,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 979.38 µs | 1,336.22 ops/sec | 1319 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.15825,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 1.25 ms | 857.13 ops/sec | 855 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.502417,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 536.37 µs | 2,008.93 ops/sec | 2001 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.781375,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 868 µs | 1,263.54 ops/sec | 1261 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.465084,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 496.37 µs | 2,123.81 ops/sec | 2120 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.696041,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 735.71 µs | 1,422.76 ops/sec | 1421 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.329813,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.38 ms | 747.97 ops/sec | 748 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.743292,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 921.04 µs | 1,392.64 ops/sec | 1349 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.313667,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 334.04 µs | 3,160.68 ops/sec | 3152 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.601875,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 687.17 µs | 1,635.99 ops/sec | 1632 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.245417,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 458.83 µs | 3,822.98 ops/sec | 3561 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.514729,
            "unit": "ms",
            "range": "±3.03%",
            "extra": "p95 805.5 µs | 1,821.97 ops/sec | 1696 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.357625,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 514.96 µs | 2,669.98 ops/sec | 2613 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.653708,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 746.83 µs | 1,510.18 ops/sec | 1501 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.388709,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 462.96 µs | 2,524.83 ops/sec | 2499 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.757459,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 1.06 ms | 1,294.89 ops/sec | 1264 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.275,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 413.83 µs | 3,591.2 ops/sec | 3412 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.541479,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 718.83 µs | 1,787.64 ops/sec | 1756 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.174375,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 271.17 µs | 5,472.57 ops/sec | 5174 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.802167,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.03 ms | 1,209.32 ops/sec | 1193 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.476417,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 523.04 µs | 2,083.88 ops/sec | 2076 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.692437,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 761.71 µs | 1,436.16 ops/sec | 1432 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.49025,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 557.08 µs | 2,009.24 ops/sec | 1994 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.345209,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 417.29 µs | 2,798.32 ops/sec | 2775 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.427458,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 584.37 µs | 2,299.88 ops/sec | 2235 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.3595,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 451.04 µs | 2,726.56 ops/sec | 2699 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.743917,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 975.33 µs | 1,292.09 ops/sec | 1275 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.773375,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 994.04 µs | 1,276.12 ops/sec | 1259 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.424209,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 593.17 µs | 2,331.9 ops/sec | 2264 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.011666,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 1.52 ms | 958.68 ops/sec | 926 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.504084,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 801.5 µs | 1,928.11 ops/sec | 1832 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.477584,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 723.38 µs | 2,011.03 ops/sec | 1915 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.657542,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 1.08 ms | 1,463.26 ops/sec | 1372 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.302084,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 1.13 ms | 2,979.03 ops/sec | 2415 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4875,
            "unit": "ms",
            "range": "±1.85%",
            "extra": "p95 816.92 µs | 1,951.94 ops/sec | 1811 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.510292,
            "unit": "ms",
            "range": "±2.79%",
            "extra": "p95 1 ms | 1,862.87 ops/sec | 1652 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.529438,
            "unit": "ms",
            "range": "±3.38%",
            "extra": "p95 1.79 ms | 1,715.68 ops/sec | 1370 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.676374,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 1.21 ms | 1,462.89 ops/sec | 1338 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.174354,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 1.85 ms | 832.13 ops/sec | 790 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.779792,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 7.41 ms | 204.13 ops/sec | 197 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.65175,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 7.71 ms | 173.64 ops/sec | 171 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.759375,
            "unit": "ms",
            "range": "±3.62%",
            "extra": "p95 2 ms | 1,234.63 ops/sec | 1082 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "d23f32450b9c3f2a883ba985cfac025b4657eeb18f31666dcfbef19b4c56a226"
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
            "value": 0.375562,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 423.92 µs | 2,661.02 ops/sec | 2622 samples"
          },
          {
            "name": "card",
            "value": 0.176416,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 204.17 µs | 5,571.01 ops/sec | 5517 samples"
          },
          {
            "name": "consts",
            "value": 0.130875,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 150.08 µs | 7,531.32 ops/sec | 7484 samples"
          },
          {
            "name": "counter",
            "value": 0.591583,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 771.75 µs | 1,615.97 ops/sec | 1593 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.657875,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 831.37 µs | 1,480.44 ops/sec | 1467 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.886375,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 2.29 ms | 518.51 ops/sec | 513 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.390042,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 449.29 µs | 2,527.21 ops/sec | 2513 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.615084,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 724.08 µs | 1,602.95 ops/sec | 1597 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.571312,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 674.13 µs | 1,728.34 ops/sec | 1718 samples"
          },
          {
            "name": "page",
            "value": 0.210709,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 237.46 µs | 4,687.42 ops/sec | 4658 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.455938,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.61 ms | 683.68 ops/sec | 682 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.6735,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 1.95 ms | 618.8 ops/sec | 610 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.516167,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 589.58 µs | 1,916.93 ops/sec | 1909 samples"
          },
          {
            "name": "typography",
            "value": 0.792584,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 892.12 µs | 1,251.92 ops/sec | 1249 samples"
          },
          {
            "name": "use-memo",
            "value": 0.234125,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 264.5 µs | 4,226.47 ops/sec | 4200 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.287458,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 315.46 µs | 3,443.35 ops/sec | 3431 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.267625,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 297.58 µs | 3,681.03 ops/sec | 3665 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.91825,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 4.23 ms | 253.91 ops/sec | 254 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.208167,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 230.5 µs | 4,744.47 ops/sec | 4725 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.585875,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 1.89 ms | 620.73 ops/sec | 619 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.522563,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 19.32 ms | 59.41 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1938.419458,
            "unit": "ms",
            "range": "±2.42%",
            "extra": "p95 2.14 s | 0.51 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.677771,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 8.2 ms | 128.97 ops/sec | 64 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.799521,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 914 µs | 1,235.96 ops/sec | 1232 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.276396,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.44 ms | 780.57 ops/sec | 778 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.547521,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 612.54 µs | 1,815.17 ops/sec | 1810 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.855979,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 955.42 µs | 1,160.39 ops/sec | 1158 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.525667,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 596.08 µs | 1,877.56 ops/sec | 1870 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.804375,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 1.12 ms | 1,181.17 ops/sec | 1161 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.499833,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.64 ms | 662.24 ops/sec | 661 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.649209,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 768.29 µs | 1,511.96 ops/sec | 1505 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.343917,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 383.67 µs | 2,869.75 ops/sec | 2859 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.676917,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 792.63 µs | 1,455.17 ops/sec | 1449 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.247959,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 301.96 µs | 3,924.82 ops/sec | 3888 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.50775,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 569.79 µs | 1,948.49 ops/sec | 1943 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.368833,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 418.37 µs | 2,676.25 ops/sec | 2665 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.757375,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 933 µs | 1,323.37 ops/sec | 1307 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.403,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 454.42 µs | 2,454.57 ops/sec | 2446 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.735958,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 831.75 µs | 1,348.6 ops/sec | 1345 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2495,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 278.25 µs | 3,963.77 ops/sec | 3946 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.545,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 632.75 µs | 1,812.35 ops/sec | 1804 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.169625,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 188.5 µs | 5,835.93 ops/sec | 5813 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.851709,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 947.33 µs | 1,163.99 ops/sec | 1161 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.504042,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 569.58 µs | 1,960.22 ops/sec | 1954 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.740979,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 878.42 µs | 1,326.54 ops/sec | 1320 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.519667,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 639.08 µs | 1,864.94 ops/sec | 1850 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.37125,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 415.63 µs | 2,661.11 ops/sec | 2650 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.405209,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 454.04 µs | 2,443.69 ops/sec | 2435 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.379667,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 445.42 µs | 2,600.41 ops/sec | 2579 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.791917,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 920.67 µs | 1,250.1 ops/sec | 1243 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.759208,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 874.17 µs | 1,306.54 ops/sec | 1301 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.380917,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 427.29 µs | 2,599.8 ops/sec | 2589 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.797334,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 914.67 µs | 1,244.64 ops/sec | 1239 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.411959,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 547.21 µs | 2,378.3 ops/sec | 2337 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.392271,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 444.29 µs | 2,512.83 ops/sec | 2502 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5175,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 601 µs | 1,903.07 ops/sec | 1896 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.247542,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 277.17 µs | 3,981.28 ops/sec | 3963 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.380666,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 433.42 µs | 2,591.54 ops/sec | 2579 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.371896,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 423.5 µs | 2,658.07 ops/sec | 2646 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.370084,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 421 µs | 2,668.84 ops/sec | 2657 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.460625,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 526.38 µs | 2,148.36 ops/sec | 2129 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.840084,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.08 ms | 1,148.89 ops/sec | 1133 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.927042,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 3.67 ms | 336.13 ops/sec | 335 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.867688,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 4.18 ms | 257.59 ops/sec | 258 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.520104,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 588.17 µs | 1,904.21 ops/sec | 1898 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "5f39df75b1bbd0007426122ac8651a77bfd98863ac157720e755556d53dfc5c9"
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
            "value": 0.365417,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 450.58 µs | 2,692.11 ops/sec | 2635 samples"
          },
          {
            "name": "card",
            "value": 0.158,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 186.04 µs | 6,122.6 ops/sec | 6035 samples"
          },
          {
            "name": "consts",
            "value": 0.118625,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 135.87 µs | 8,241.32 ops/sec | 8119 samples"
          },
          {
            "name": "counter",
            "value": 0.51575,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 563.75 µs | 1,915.62 ops/sec | 1911 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.579916,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 668.88 µs | 1,685.01 ops/sec | 1679 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.693167,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 2.38 ms | 567.58 ops/sec | 561 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.355875,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 434.21 µs | 2,707.97 ops/sec | 2685 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.543958,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 583.75 µs | 1,817.68 ops/sec | 1816 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.504208,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 626 µs | 1,892.32 ops/sec | 1877 samples"
          },
          {
            "name": "page",
            "value": 0.18925,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 207.63 µs | 5,212.81 ops/sec | 5198 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.279105,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 1.41 ms | 773.16 ops/sec | 772 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.254458,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 1.41 ms | 784.38 ops/sec | 779 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.466229,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 513.58 µs | 2,109.46 ops/sec | 2104 samples"
          },
          {
            "name": "typography",
            "value": 0.710542,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 779.92 µs | 1,388.75 ops/sec | 1386 samples"
          },
          {
            "name": "use-memo",
            "value": 0.225834,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 274.62 µs | 4,353.19 ops/sec | 4297 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.260583,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 281.75 µs | 3,788.55 ops/sec | 3780 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.240209,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 258.38 µs | 4,114.39 ops/sec | 4105 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.147,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 4.56 ms | 244.94 ops/sec | 244 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.185333,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 208.08 µs | 5,306.17 ops/sec | 5290 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.392229,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.55 ms | 709.61 ops/sec | 708 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.475083,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 15.92 ms | 68.12 ops/sec | 69 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1795.1665,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 1.86 s | 0.55 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.933875,
            "unit": "ms",
            "range": "±2.94%",
            "extra": "p95 8.27 ms | 140.94 ops/sec | 70 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.739167,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 1 ms | 1,286.82 ops/sec | 1268 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.142709,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.25 ms | 873.16 ops/sec | 871 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.489167,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 535.62 µs | 2,040.92 ops/sec | 2034 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.828626,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 984.79 µs | 1,200.43 ops/sec | 1188 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.459084,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 497.13 µs | 2,149.59 ops/sec | 2145 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.686667,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 752.67 µs | 1,435.96 ops/sec | 1433 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.307,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 1.44 ms | 755.89 ops/sec | 755 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.571417,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 614.54 µs | 1,727.82 ops/sec | 1725 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.308,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 340.08 µs | 3,190.06 ops/sec | 3182 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.6105,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 757.75 µs | 1,556.98 ops/sec | 1541 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.221458,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 255.88 µs | 4,398.49 ops/sec | 4377 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.457,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 555.58 µs | 2,113.61 ops/sec | 2095 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.331666,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 392.25 µs | 2,943.08 ops/sec | 2932 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.619542,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 705.79 µs | 1,582.52 ops/sec | 1578 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.363667,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 401.79 µs | 2,704.9 ops/sec | 2697 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.65775,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 743.71 µs | 1,490.26 ops/sec | 1485 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.225583,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 248.37 µs | 4,366.67 ops/sec | 4355 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.515959,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 673.54 µs | 1,878.4 ops/sec | 1853 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.153292,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 168.33 µs | 6,454.97 ops/sec | 6440 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.755583,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 822.96 µs | 1,305.96 ops/sec | 1303 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.485167,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 572.71 µs | 2,041.29 ops/sec | 2025 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.651896,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 721.12 µs | 1,515.21 ops/sec | 1512 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.45675,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 498.33 µs | 2,157.51 ops/sec | 2153 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3315,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 364.38 µs | 2,969.91 ops/sec | 2964 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.363125,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 390.87 µs | 2,720.68 ops/sec | 2715 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.343166,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 418.92 µs | 2,818.59 ops/sec | 2802 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.703187,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 859.17 µs | 1,381.9 ops/sec | 1374 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.673896,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 734.79 µs | 1,464.77 ops/sec | 1462 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.349625,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 447.92 µs | 2,702.92 ops/sec | 2673 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.708146,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 771.79 µs | 1,394.76 ops/sec | 1392 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.340917,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 369.37 µs | 2,896.98 ops/sec | 2892 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.356375,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 397.46 µs | 2,757.37 ops/sec | 2750 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.459916,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 501.04 µs | 2,149.47 ops/sec | 2145 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.221792,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 242.46 µs | 4,444.06 ops/sec | 4434 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.367188,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 477.25 µs | 2,650.97 ops/sec | 2606 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.3715,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 447.75 µs | 2,660.04 ops/sec | 2631 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.33675,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 374.21 µs | 2,921.4 ops/sec | 2909 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.418458,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 521.25 µs | 2,279.15 ops/sec | 2247 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.732687,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 817 µs | 1,343.93 ops/sec | 1336 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.606541,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 2.89 ms | 378.78 ops/sec | 379 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.402083,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 3.91 ms | 289.22 ops/sec | 289 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.4655,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 525.62 µs | 2,109.2 ops/sec | 2083 samples"
          }
        ],
        "release": {
          "ref": "fix_sx-prop-is-skipped-for-compiled-jsx-shorthand",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "443461ac45d67ef91a5d07fa8de79578385f04c12ba2445067f6ac0c5e94dfcb"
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
            "value": 0.459584,
            "unit": "ms",
            "range": "±2.11%",
            "extra": "p95 672.63 µs | 2,129.72 ops/sec | 2027 samples"
          },
          {
            "name": "card",
            "value": 0.200292,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 312.71 µs | 4,837.34 ops/sec | 4659 samples"
          },
          {
            "name": "consts",
            "value": 0.137708,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 176.63 µs | 7,048.65 ops/sec | 6881 samples"
          },
          {
            "name": "counter",
            "value": 0.68975,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 1.02 ms | 1,413.46 ops/sec | 1368 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.925791,
            "unit": "ms",
            "range": "±2.51%",
            "extra": "p95 1.84 ms | 1,037.74 ops/sec | 949 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.65752,
            "unit": "ms",
            "range": "±7.09%",
            "extra": "p95 7.42 ms | 272.3 ops/sec | 240 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.527917,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 844.21 µs | 1,823.8 ops/sec | 1746 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.758583,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 1.09 ms | 1,285.91 ops/sec | 1245 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.671834,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 958.25 µs | 1,458.49 ops/sec | 1417 samples"
          },
          {
            "name": "page",
            "value": 0.2355,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 337.37 µs | 4,118.69 ops/sec | 3983 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.749396,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 2.29 ms | 560.34 ops/sec | 552 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.707875,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 2.24 ms | 575.05 ops/sec | 567 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.631751,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 909.33 µs | 1,540.08 ops/sec | 1500 samples"
          },
          {
            "name": "typography",
            "value": 0.939604,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 1.35 ms | 1,035.01 ops/sec | 1014 samples"
          },
          {
            "name": "use-memo",
            "value": 0.33425,
            "unit": "ms",
            "range": "±2.27%",
            "extra": "p95 750.71 µs | 2,802.14 ops/sec | 2454 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.37975,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 693.25 µs | 2,513.73 ops/sec | 2339 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.31275,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 522.79 µs | 3,050.83 ops/sec | 2798 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.864271,
            "unit": "ms",
            "range": "±3.75%",
            "extra": "p95 6.81 ms | 198.27 ops/sec | 192 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.225375,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 305.71 µs | 4,312.42 ops/sec | 4220 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.91125,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 2.4 ms | 515.08 ops/sec | 509 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 19.6735,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 22 ms | 50.23 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2203.585104,
            "unit": "ms",
            "range": "±9.11%",
            "extra": "p95 3.11 s | 0.44 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.194687,
            "unit": "ms",
            "range": "±3.43%",
            "extra": "p95 11.22 ms | 107.43 ops/sec | 54 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.9235,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 1.25 ms | 1,055.86 ops/sec | 1033 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.540208,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 2.26 ms | 633.17 ops/sec | 615 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.65075,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 858.75 µs | 1,501.51 ops/sec | 1475 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.086333,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 1.48 ms | 907.05 ops/sec | 887 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.596396,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 815.29 µs | 1,635.11 ops/sec | 1596 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.928854,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 1.27 ms | 1,049.43 ops/sec | 1024 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.657542,
            "unit": "ms",
            "range": "±2.97%",
            "extra": "p95 4.51 ms | 377.23 ops/sec | 353 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.7775,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 1.43 ms | 1,223.75 ops/sec | 1146 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.387708,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 672.96 µs | 2,494.95 ops/sec | 2352 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.831792,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 1.44 ms | 1,156.51 ops/sec | 1097 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.294042,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 467.96 µs | 3,298.79 ops/sec | 3157 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.624417,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 854.92 µs | 1,574.37 ops/sec | 1532 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.4195,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 594.08 µs | 2,308.26 ops/sec | 2245 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.817875,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 1.09 ms | 1,199.72 ops/sec | 1175 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.505416,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 771.92 µs | 1,926.79 ops/sec | 1853 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 1.20525,
            "unit": "ms",
            "range": "±2.48%",
            "extra": "p95 2.34 ms | 839.98 ops/sec | 765 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2905,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 548.67 µs | 3,231.09 ops/sec | 2989 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.660459,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 856.58 µs | 1,492.19 ops/sec | 1463 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.204187,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 261.92 µs | 4,858.8 ops/sec | 4748 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.0115,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 1.38 ms | 972.57 ops/sec | 955 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.591167,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 834.21 µs | 1,661.83 ops/sec | 1619 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.855541,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 1.1 ms | 1,149.96 ops/sec | 1127 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.592395,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 796.25 µs | 1,651.99 ops/sec | 1616 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.414084,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 572.17 µs | 2,348.01 ops/sec | 2299 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.623667,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 1.5 ms | 1,557.73 ops/sec | 1347 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.493917,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 926.04 µs | 1,931.44 ops/sec | 1793 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.972917,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.26 ms | 1,009.01 ops/sec | 993 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.911229,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.2 ms | 1,080.12 ops/sec | 1060 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.461958,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 713.5 µs | 2,090.59 ops/sec | 1999 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.294271,
            "unit": "ms",
            "range": "±3.73%",
            "extra": "p95 2.29 ms | 769.17 ops/sec | 704 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.469333,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 686.67 µs | 2,091.87 ops/sec | 2027 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.484083,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 809.75 µs | 1,999.62 ops/sec | 1850 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.632125,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 845.42 µs | 1,569.41 ops/sec | 1535 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.365,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 799.58 µs | 2,618.52 ops/sec | 2280 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.578,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 1.11 ms | 1,662.69 ops/sec | 1529 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.498479,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 680 µs | 2,001.69 ops/sec | 1948 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.468251,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 686.92 µs | 2,074.87 ops/sec | 2004 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.535979,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 872.21 µs | 1,791.37 ops/sec | 1716 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.954917,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 1.56 ms | 1,013.25 ops/sec | 979 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.431896,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 4.49 ms | 288.94 ops/sec | 284 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.203646,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 5.47 ms | 233.7 ops/sec | 232 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.543917,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 690.42 µs | 1,797.3 ops/sec | 1775 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.3",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "febb4405e7c0eecd6a7766f33122973549e8e8d58d30048ecc5ec44b4cba2de3"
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
            "value": 1.011979,
            "unit": "ms",
            "range": "±5.69%",
            "extra": "p95 3.13 ms | 1,031.78 ops/sec | 702 samples"
          },
          {
            "name": "card",
            "value": 0.303563,
            "unit": "ms",
            "range": "±6.57%",
            "extra": "p95 2.27 ms | 2,804.23 ops/sec | 1404 samples"
          },
          {
            "name": "consts",
            "value": 0.185625,
            "unit": "ms",
            "range": "±3.96%",
            "extra": "p95 868.71 µs | 4,726.67 ops/sec | 3239 samples"
          },
          {
            "name": "counter",
            "value": 1.346459,
            "unit": "ms",
            "range": "±4.03%",
            "extra": "p95 3.37 ms | 735.92 ops/sec | 614 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.786355,
            "unit": "ms",
            "range": "±2.96%",
            "extra": "p95 3.3 ms | 564.52 ops/sec | 508 samples"
          },
          {
            "name": "global-tokens",
            "value": 4.109229,
            "unit": "ms",
            "range": "±4.21%",
            "extra": "p95 6.95 ms | 240.88 ops/sec | 222 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.719333,
            "unit": "ms",
            "range": "±3.46%",
            "extra": "p95 2.09 ms | 1,354.07 ops/sec | 1095 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.307458,
            "unit": "ms",
            "range": "±3.83%",
            "extra": "p95 3.11 ms | 764.95 ops/sec | 645 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.125729,
            "unit": "ms",
            "range": "±3.35%",
            "extra": "p95 2.59 ms | 898.58 ops/sec | 776 samples"
          },
          {
            "name": "page",
            "value": 0.312521,
            "unit": "ms",
            "range": "±3.27%",
            "extra": "p95 1.35 ms | 2,930.31 ops/sec | 2226 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.208584,
            "unit": "ms",
            "range": "±4.08%",
            "extra": "p95 6.38 ms | 304.82 ops/sec | 278 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.802083,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 3.94 ms | 359.82 ops/sec | 347 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.899063,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 1.61 ms | 1,128.74 ops/sec | 1024 samples"
          },
          {
            "name": "typography",
            "value": 1.103,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 1.74 ms | 906.23 ops/sec | 861 samples"
          },
          {
            "name": "use-memo",
            "value": 0.287791,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 645.67 µs | 3,253.37 ops/sec | 2871 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.360104,
            "unit": "ms",
            "range": "±2.93%",
            "extra": "p95 786.17 µs | 2,640.41 ops/sec | 2298 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.252667,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 402.46 µs | 3,711.41 ops/sec | 3542 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.442021,
            "unit": "ms",
            "range": "±3.66%",
            "extra": "p95 7.27 ms | 220.12 ops/sec | 208 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.233417,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 451.33 µs | 4,060.28 ops/sec | 3746 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.169458,
            "unit": "ms",
            "range": "±3.21%",
            "extra": "p95 4.16 ms | 433.59 ops/sec | 403 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 20.568124,
            "unit": "ms",
            "range": "±4.23%",
            "extra": "p95 28.24 ms | 46.9 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2721.103542,
            "unit": "ms",
            "range": "±8.70%",
            "extra": "p95 3.58 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.958958,
            "unit": "ms",
            "range": "±6.04%",
            "extra": "p95 15.91 ms | 96.67 ops/sec | 48 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.013708,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 1.65 ms | 947.62 ops/sec | 897 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.673,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 2.34 ms | 592.1 ops/sec | 571 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.765958,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 1.33 ms | 1,331.65 ops/sec | 1219 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.402188,
            "unit": "ms",
            "range": "±4.21%",
            "extra": "p95 2.65 ms | 698.74 ops/sec | 626 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.622667,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 874.25 µs | 1,566.17 ops/sec | 1524 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9985,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 1.75 ms | 962.33 ops/sec | 893 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.018458,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 2.78 ms | 493.37 ops/sec | 477 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.759542,
            "unit": "ms",
            "range": "±2.51%",
            "extra": "p95 1.35 ms | 1,249.01 ops/sec | 1161 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.461374,
            "unit": "ms",
            "range": "±4.33%",
            "extra": "p95 1.59 ms | 2,025.46 ops/sec | 1620 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 1.094834,
            "unit": "ms",
            "range": "±4.28%",
            "extra": "p95 3.33 ms | 852.92 ops/sec | 721 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.301188,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 542.67 µs | 3,172.12 ops/sec | 2944 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.631958,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 1.14 ms | 1,525.1 ops/sec | 1396 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.388667,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 813.96 µs | 2,374.06 ops/sec | 2163 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 1.041604,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 2.24 ms | 918.98 ops/sec | 832 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.620104,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 1.41 ms | 1,523.12 ops/sec | 1374 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 1.140584,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 2.28 ms | 833.17 ops/sec | 764 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.438563,
            "unit": "ms",
            "range": "±2.51%",
            "extra": "p95 1.16 ms | 2,213.46 ops/sec | 1860 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.91325,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 2.1 ms | 1,095.57 ops/sec | 953 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.232459,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 684.33 µs | 4,129.84 ops/sec | 3385 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 2.102209,
            "unit": "ms",
            "range": "±3.91%",
            "extra": "p95 4.29 ms | 478.8 ops/sec | 418 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 1.043334,
            "unit": "ms",
            "range": "±3.80%",
            "extra": "p95 2.65 ms | 1,006.45 ops/sec | 813 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 1.140792,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 2.58 ms | 874.64 ops/sec | 775 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.678042,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 887.54 µs | 1,440.37 ops/sec | 1418 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.564041,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 1.02 ms | 1,694.42 ops/sec | 1582 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.499604,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 649.17 µs | 2,011.45 ops/sec | 1976 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.387521,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 764.88 µs | 2,415.75 ops/sec | 2280 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9105,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 1.91 ms | 1,016.24 ops/sec | 928 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.920063,
            "unit": "ms",
            "range": "±2.48%",
            "extra": "p95 1.91 ms | 1,039.86 ops/sec | 940 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.540791,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 1.28 ms | 1,817.83 ops/sec | 1535 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.341188,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 2.25 ms | 777.51 ops/sec | 710 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.510875,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 1.06 ms | 1,905.6 ops/sec | 1683 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.574959,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.27 ms | 1,705.01 ops/sec | 1486 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.742042,
            "unit": "ms",
            "range": "±4.75%",
            "extra": "p95 2.46 ms | 1,277.29 ops/sec | 1020 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.325333,
            "unit": "ms",
            "range": "±3.35%",
            "extra": "p95 826.21 µs | 2,952.02 ops/sec | 2486 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.528333,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 1.34 ms | 1,850.77 ops/sec | 1583 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.616959,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 1.48 ms | 1,568.08 ops/sec | 1349 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.55098,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 1.22 ms | 1,802.64 ops/sec | 1568 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.769875,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 1.52 ms | 1,288.81 ops/sec | 1155 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.368333,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 3.2 ms | 720.86 ops/sec | 625 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.43225,
            "unit": "ms",
            "range": "±4.63%",
            "extra": "p95 9.39 ms | 190.82 ops/sec | 176 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.546958,
            "unit": "ms",
            "range": "±3.62%",
            "extra": "p95 10.12 ms | 149.18 ops/sec | 144 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.719666,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 1.22 ms | 1,374.93 ops/sec | 1289 samples"
          }
        ],
        "release": {
          "ref": "fix_benchmarks",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.19.0-rc.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "c8cce3e9a2fd67334926ae14cd58a1dae653af3e3997f999a04099afda29d46c"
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
            "value": 0.364208,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 471.29 µs | 2,686.43 ops/sec | 2625 samples"
          },
          {
            "name": "card",
            "value": 0.179375,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 245.92 µs | 5,397.69 ops/sec | 5237 samples"
          },
          {
            "name": "consts",
            "value": 0.137875,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 260.71 µs | 6,823.75 ops/sec | 6342 samples"
          },
          {
            "name": "counter",
            "value": 0.51975,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 655.54 µs | 1,878.04 ops/sec | 1853 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.698979,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 1.15 ms | 1,382.26 ops/sec | 1296 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.811917,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 2.58 ms | 532.61 ops/sec | 519 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.3555,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 506.83 µs | 2,663.34 ops/sec | 2596 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.619041,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 828.87 µs | 1,582.2 ops/sec | 1555 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.623417,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 800.08 µs | 1,581.25 ops/sec | 1553 samples"
          },
          {
            "name": "page",
            "value": 0.225584,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 449.25 µs | 4,121.48 ops/sec | 3823 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.241187,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 3.72 ms | 442.97 ops/sec | 414 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.404542,
            "unit": "ms",
            "range": "±3.90%",
            "extra": "p95 4.68 ms | 433.26 ops/sec | 383 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.869833,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 1.4 ms | 1,165.48 ops/sec | 1091 samples"
          },
          {
            "name": "typography",
            "value": 1.131417,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 2.22 ms | 882.15 ops/sec | 789 samples"
          },
          {
            "name": "use-memo",
            "value": 0.338687,
            "unit": "ms",
            "range": "±2.73%",
            "extra": "p95 974.83 µs | 2,800.25 ops/sec | 2308 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.381541,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 1.19 ms | 2,502.11 ops/sec | 2061 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.309291,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 621.87 µs | 3,096.18 ops/sec | 2803 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.184749,
            "unit": "ms",
            "range": "±3.84%",
            "extra": "p95 8.57 ms | 184.67 ops/sec | 176 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.289563,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 874.5 µs | 3,184.69 ops/sec | 2648 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.402833,
            "unit": "ms",
            "range": "±2.69%",
            "extra": "p95 4.06 ms | 413.78 ops/sec | 393 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 34.616,
            "unit": "ms",
            "range": "±4.30%",
            "extra": "p95 43.8 ms | 29.88 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2952.686854,
            "unit": "ms",
            "range": "±15.63%",
            "extra": "p95 4.3 s | 0.35 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.923938,
            "unit": "ms",
            "range": "±3.74%",
            "extra": "p95 11.58 ms | 112.37 ops/sec | 56 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.895459,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 1.76 ms | 1,055.02 ops/sec | 970 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.494833,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 2.53 ms | 655.55 ops/sec | 613 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.602084,
            "unit": "ms",
            "range": "±3.12%",
            "extra": "p95 1.68 ms | 1,535.53 ops/sec | 1313 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.01127,
            "unit": "ms",
            "range": "±2.65%",
            "extra": "p95 1.98 ms | 938.6 ops/sec | 862 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.799334,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 1.92 ms | 1,212.26 ops/sec | 1051 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.920146,
            "unit": "ms",
            "range": "±2.85%",
            "extra": "p95 1.98 ms | 1,024.13 ops/sec | 922 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.027792,
            "unit": "ms",
            "range": "±3.98%",
            "extra": "p95 4.21 ms | 486.17 ops/sec | 433 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 1.217584,
            "unit": "ms",
            "range": "±4.83%",
            "extra": "p95 3.47 ms | 825.59 ops/sec | 625 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.423625,
            "unit": "ms",
            "range": "±3.28%",
            "extra": "p95 1.25 ms | 2,205.18 ops/sec | 1794 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.859479,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 1.75 ms | 1,130.57 ops/sec | 1028 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.273084,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 569.08 µs | 3,409.49 ops/sec | 3095 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.65023,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 1.23 ms | 1,475.25 ops/sec | 1356 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.401771,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 545 µs | 2,434.51 ops/sec | 2374 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.732228,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 918.79 µs | 1,356.64 ops/sec | 1334 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.412208,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 564.21 µs | 2,352.85 ops/sec | 2300 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.767854,
            "unit": "ms",
            "range": "±2.10%",
            "extra": "p95 1.32 ms | 1,234.91 ops/sec | 1166 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.278291,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 733.75 µs | 3,339.19 ops/sec | 2862 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.625,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 1.08 ms | 1,543.35 ops/sec | 1447 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.173167,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 284.5 µs | 5,501.06 ops/sec | 5277 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.933,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 1.44 ms | 1,032.99 ops/sec | 996 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.52475,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 1.01 ms | 1,775.63 ops/sec | 1643 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.997812,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 1.76 ms | 980.34 ops/sec | 908 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.514375,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 720.71 µs | 1,881.92 ops/sec | 1833 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.377896,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 721.12 µs | 2,457.07 ops/sec | 2276 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.493708,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 974.92 µs | 1,990.21 ops/sec | 1791 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.49425,
            "unit": "ms",
            "range": "±5.46%",
            "extra": "p95 1.13 ms | 1,981.25 ops/sec | 1631 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.4055,
            "unit": "ms",
            "range": "±4.91%",
            "extra": "p95 3.42 ms | 693.68 ops/sec | 591 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.040187,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 2.42 ms | 914.47 ops/sec | 806 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.514167,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 1.31 ms | 1,850.1 ops/sec | 1564 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.116375,
            "unit": "ms",
            "range": "±3.07%",
            "extra": "p95 2.36 ms | 892.24 ops/sec | 785 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.541604,
            "unit": "ms",
            "range": "±2.65%",
            "extra": "p95 1.31 ms | 1,778.41 ops/sec | 1532 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.533417,
            "unit": "ms",
            "range": "±2.27%",
            "extra": "p95 1.21 ms | 1,840.87 ops/sec | 1626 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 12.575583,
            "unit": "ms",
            "range": "±4.84%",
            "extra": "p95 19.32 ms | 76.73 ops/sec | 75 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.586708,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 1.39 ms | 1,608.12 ops/sec | 1431 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.326583,
            "unit": "ms",
            "range": "±2.52%",
            "extra": "p95 984.38 µs | 2,842.46 ops/sec | 2375 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.649416,
            "unit": "ms",
            "range": "±3.30%",
            "extra": "p95 1.75 ms | 1,529.1 ops/sec | 1252 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.553167,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 1.49 ms | 1,799.55 ops/sec | 1487 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.52675,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 1.26 ms | 1,843.14 ops/sec | 1598 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.650125,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 1.44 ms | 1,473.94 ops/sec | 1305 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.327812,
            "unit": "ms",
            "range": "±3.79%",
            "extra": "p95 3.1 ms | 772.01 ops/sec | 656 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.253709,
            "unit": "ms",
            "range": "±2.87%",
            "extra": "p95 5.97 ms | 243.14 ops/sec | 233 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.676541,
            "unit": "ms",
            "range": "±3.19%",
            "extra": "p95 8.12 ms | 177.71 ops/sec | 171 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.6745,
            "unit": "ms",
            "range": "±3.54%",
            "extra": "p95 1.77 ms | 1,467.99 ops/sec | 1186 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.4",
          "candidateVersion": "0.19.0-rc.4",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "46a8ab7d5c15baf875e09a97d4bacf3230dba23e85102f7ebd7e63dc09fae164"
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
            "value": 0.347333,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 418.42 µs | 2,835.5 ops/sec | 2792 samples"
          },
          {
            "name": "card",
            "value": 0.175312,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 244.21 µs | 5,495.63 ops/sec | 5348 samples"
          },
          {
            "name": "consts",
            "value": 0.125167,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 159.83 µs | 7,747.6 ops/sec | 7648 samples"
          },
          {
            "name": "counter",
            "value": 0.505812,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 646.62 µs | 1,912.4 ops/sec | 1896 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.576479,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 741.5 µs | 1,675.9 ops/sec | 1660 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.653521,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 2.3 ms | 575.21 ops/sec | 564 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.350666,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 428.83 µs | 2,810.85 ops/sec | 2777 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.562333,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 741.25 µs | 1,709.22 ops/sec | 1693 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.519708,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 641.92 µs | 1,865.23 ops/sec | 1851 samples"
          },
          {
            "name": "page",
            "value": 0.200416,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 239.67 µs | 4,851.77 ops/sec | 4813 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.786917,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 2.49 ms | 550.17 ops/sec | 533 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.223959,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 1.73 ms | 779.84 ops/sec | 766 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.460959,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 581.21 µs | 2,098.85 ops/sec | 2079 samples"
          },
          {
            "name": "typography",
            "value": 0.71325,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 933.33 µs | 1,352.15 ops/sec | 1338 samples"
          },
          {
            "name": "use-memo",
            "value": 0.225334,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 285.25 µs | 4,282.4 ops/sec | 4223 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2575,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 309.54 µs | 3,761.89 ops/sec | 3735 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.230625,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 277.67 µs | 4,214.01 ops/sec | 4161 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.576584,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 4.4 ms | 271.74 ops/sec | 271 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.194167,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 225.54 µs | 5,042.12 ops/sec | 5017 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.604584,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 2.11 ms | 637.22 ops/sec | 619 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.867459,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 17.68 ms | 65.57 ops/sec | 66 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1839.568292,
            "unit": "ms",
            "range": "±3.52%",
            "extra": "p95 2 s | 0.54 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.586729,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 7.97 ms | 148.17 ops/sec | 74 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.693791,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 886 µs | 1,394.09 ops/sec | 1380 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.165645,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 1.74 ms | 799.82 ops/sec | 768 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.516209,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 616.71 µs | 1,935.24 ops/sec | 1918 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.782438,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 1.01 ms | 1,239.96 ops/sec | 1226 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.4985,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 627.17 µs | 1,940.42 ops/sec | 1924 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.729437,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 1.14 ms | 1,265.52 ops/sec | 1228 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.404854,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 2 ms | 662.32 ops/sec | 648 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.561333,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 744.5 µs | 1,703.09 ops/sec | 1679 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.29823,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 364.17 µs | 3,247.46 ops/sec | 3228 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.643312,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 818.21 µs | 1,552.81 ops/sec | 1530 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.231292,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 278.5 µs | 4,203.82 ops/sec | 4168 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.4525,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 590.79 µs | 2,113.55 ops/sec | 2089 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.330708,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 399.29 µs | 2,937.77 ops/sec | 2916 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.605417,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 741.92 µs | 1,604.65 ops/sec | 1596 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.446416,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 586 µs | 2,302.26 ops/sec | 2235 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.643479,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 799.38 µs | 1,507.52 ops/sec | 1498 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.219166,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 256.75 µs | 4,469.55 ops/sec | 4449 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.470355,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 595.21 µs | 2,036.83 ops/sec | 2020 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.160041,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 194.63 µs | 6,034.84 ops/sec | 5976 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.73077,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 906.46 µs | 1,324.62 ops/sec | 1314 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.445625,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 540.5 µs | 2,183.55 ops/sec | 2172 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.641833,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 791.21 µs | 1,513.12 ops/sec | 1504 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.44375,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 610.38 µs | 2,141.1 ops/sec | 2110 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.345583,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 578.5 µs | 2,630.57 ops/sec | 2522 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.365438,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 444.46 µs | 2,662.69 ops/sec | 2648 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.342709,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 434.12 µs | 2,818.24 ops/sec | 2781 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.790375,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 1.03 ms | 1,272.17 ops/sec | 1247 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.66975,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 893.37 µs | 1,433.86 ops/sec | 1418 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.3485,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 436 µs | 2,774.37 ops/sec | 2748 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.695084,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 899 µs | 1,387.24 ops/sec | 1372 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.34125,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 418.71 µs | 2,848.06 ops/sec | 2826 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4325,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 592.17 µs | 2,356.59 ops/sec | 2280 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.729834,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 10.64 ms | 111.28 ops/sec | 111 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.451042,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 545.46 µs | 2,157 ops/sec | 2145 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.241959,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 314.33 µs | 4,002.8 ops/sec | 3925 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.349938,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 464.88 µs | 2,734.29 ops/sec | 2692 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.340708,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 442.58 µs | 2,820.82 ops/sec | 2786 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.338167,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 422.92 µs | 2,859.25 ops/sec | 2833 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.425792,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 545.54 µs | 2,269.38 ops/sec | 2235 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.732375,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 1 ms | 1,303.04 ops/sec | 1282 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.835,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 4.07 ms | 336.6 ops/sec | 328 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.405125,
            "unit": "ms",
            "range": "±3.40%",
            "extra": "p95 4.63 ms | 278.76 ops/sec | 271 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.457334,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 554.79 µs | 2,125.05 ops/sec | 2114 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.5",
          "candidateVersion": "0.19.0-rc.5",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "14f2b3d907cd9aa76aef4a0cab98db79f07eac3a940024675654204200cd3d53"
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
            "value": 0.875333,
            "unit": "ms",
            "range": "±5.58%",
            "extra": "p95 2.83 ms | 1,177.61 ops/sec | 803 samples"
          },
          {
            "name": "card",
            "value": 0.249667,
            "unit": "ms",
            "range": "±4.75%",
            "extra": "p95 1.42 ms | 3,630.9 ops/sec | 2377 samples"
          },
          {
            "name": "consts",
            "value": 0.140583,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 327 µs | 6,565.8 ops/sec | 5704 samples"
          },
          {
            "name": "counter",
            "value": 0.68425,
            "unit": "ms",
            "range": "±3.50%",
            "extra": "p95 1.77 ms | 1,395.96 ops/sec | 1185 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.635084,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 1.13 ms | 1,476.27 ops/sec | 1403 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.900584,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 3.13 ms | 496.71 ops/sec | 480 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.369438,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 565.08 µs | 2,616.89 ops/sec | 2532 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.66375,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 1.35 ms | 1,406.46 ops/sec | 1287 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.741687,
            "unit": "ms",
            "range": "±3.49%",
            "extra": "p95 1.89 ms | 1,301.95 ops/sec | 1096 samples"
          },
          {
            "name": "page",
            "value": 0.275166,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 833.88 µs | 3,404.68 ops/sec | 2759 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.146834,
            "unit": "ms",
            "range": "±4.86%",
            "extra": "p95 6.38 ms | 330.45 ops/sec | 283 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.839749,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 3.23 ms | 530.81 ops/sec | 492 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.57425,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 940.62 µs | 1,679.67 ops/sec | 1603 samples"
          },
          {
            "name": "typography",
            "value": 0.859834,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 1.19 ms | 1,127.13 ops/sec | 1105 samples"
          },
          {
            "name": "use-memo",
            "value": 0.232875,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 300.08 µs | 4,151.99 ops/sec | 4089 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.264146,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 337.21 µs | 3,673.94 ops/sec | 3618 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.234791,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 293.5 µs | 4,140.44 ops/sec | 4088 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.806083,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 5.06 ms | 257.24 ops/sec | 254 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.205625,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 312.29 µs | 4,652.83 ops/sec | 4477 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.769562,
            "unit": "ms",
            "range": "±3.47%",
            "extra": "p95 5.12 ms | 363.65 ops/sec | 334 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.6015,
            "unit": "ms",
            "range": "±3.29%",
            "extra": "p95 23.93 ms | 56.37 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2287.480146,
            "unit": "ms",
            "range": "±6.54%",
            "extra": "p95 2.83 s | 0.43 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.558708,
            "unit": "ms",
            "range": "±3.91%",
            "extra": "p95 9.29 ms | 130.05 ops/sec | 65 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.817792,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 1.2 ms | 1,188.1 ops/sec | 1148 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.848,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 3.42 ms | 538.51 ops/sec | 499 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.764896,
            "unit": "ms",
            "range": "±3.38%",
            "extra": "p95 2.11 ms | 1,264.51 ops/sec | 1066 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.168375,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 2.17 ms | 855.65 ops/sec | 784 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.632416,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 1.02 ms | 1,542.59 ops/sec | 1439 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.842146,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 1.45 ms | 1,147.89 ops/sec | 1082 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.982271,
            "unit": "ms",
            "range": "±3.82%",
            "extra": "p95 3.59 ms | 508.37 ops/sec | 460 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.745542,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 1.41 ms | 1,279.08 ops/sec | 1176 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.342292,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 581.92 µs | 2,772.02 ops/sec | 2600 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.756959,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 1.24 ms | 1,282.71 ops/sec | 1212 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.273209,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 480.87 µs | 3,488.32 ops/sec | 3299 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.568417,
            "unit": "ms",
            "range": "±2.79%",
            "extra": "p95 1.34 ms | 1,633.02 ops/sec | 1439 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.565375,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 1.64 ms | 1,667.54 ops/sec | 1397 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.803791,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 1.15 ms | 1,221.05 ops/sec | 1187 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.46875,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 724.12 µs | 2,093.59 ops/sec | 2001 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.947458,
            "unit": "ms",
            "range": "±4.02%",
            "extra": "p95 2.38 ms | 990.19 ops/sec | 869 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.274563,
            "unit": "ms",
            "range": "±3.62%",
            "extra": "p95 951.08 µs | 3,312.73 ops/sec | 2672 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.652292,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 1.12 ms | 1,467.35 ops/sec | 1386 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.17425,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 245.29 µs | 5,527.44 ops/sec | 5330 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.888167,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 1.15 ms | 1,100 ops/sec | 1086 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.553438,
            "unit": "ms",
            "range": "±2.73%",
            "extra": "p95 1.3 ms | 1,715.96 ops/sec | 1520 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 1.098604,
            "unit": "ms",
            "range": "±4.46%",
            "extra": "p95 3.33 ms | 844.12 ops/sec | 688 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.539959,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 835.33 µs | 1,780.89 ops/sec | 1715 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.371521,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 715.04 µs | 2,484.01 ops/sec | 2314 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.388104,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 654.87 µs | 2,436.86 ops/sec | 2328 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.380542,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 794.17 µs | 2,386.18 ops/sec | 2167 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.812812,
            "unit": "ms",
            "range": "±3.79%",
            "extra": "p95 2.38 ms | 1,113.82 ops/sec | 958 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.865125,
            "unit": "ms",
            "range": "±3.10%",
            "extra": "p95 2.16 ms | 1,052.77 ops/sec | 915 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.439,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 803.04 µs | 2,184.73 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.859625,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 1.1 ms | 1,141.85 ops/sec | 1127 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.494,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 751.42 µs | 1,995.65 ops/sec | 1908 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.432772,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 659.08 µs | 2,275.09 ops/sec | 2176 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.992167,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 12.17 ms | 91.27 ops/sec | 91 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.773791,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 1.57 ms | 1,283 ops/sec | 1141 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.290125,
            "unit": "ms",
            "range": "±3.44%",
            "extra": "p95 1.08 ms | 3,112 ops/sec | 2485 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.462,
            "unit": "ms",
            "range": "±2.05%",
            "extra": "p95 1.01 ms | 2,042.63 ops/sec | 1843 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.557041,
            "unit": "ms",
            "range": "±3.07%",
            "extra": "p95 1.54 ms | 1,727.67 ops/sec | 1441 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.471813,
            "unit": "ms",
            "range": "±4.12%",
            "extra": "p95 1.58 ms | 1,962.75 ops/sec | 1554 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.78425,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 1.96 ms | 1,240.99 ops/sec | 1054 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.56625,
            "unit": "ms",
            "range": "±4.45%",
            "extra": "p95 3.99 ms | 630.72 ops/sec | 515 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.373959,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 6.44 ms | 225.2 ops/sec | 219 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.066792,
            "unit": "ms",
            "range": "±4.76%",
            "extra": "p95 10.61 ms | 158.65 ops/sec | 149 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.643938,
            "unit": "ms",
            "range": "±4.99%",
            "extra": "p95 1.52 ms | 1,443.4 ops/sec | 1226 samples"
          }
        ],
        "release": {
          "ref": "0.19.0",
          "candidateVersion": "0.19.0",
          "previousVersion": "0.18.6",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "553b22f0a10602f98ad4674b4534545669c473d8a30941bd07e187a06540c4d2"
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
            "value": 0.426,
            "unit": "ms",
            "range": "±3.40%",
            "extra": "p95 1.19 ms | 2,174.42 ops/sec | 1862 samples"
          },
          {
            "name": "card",
            "value": 0.188667,
            "unit": "ms",
            "range": "±3.71%",
            "extra": "p95 704.37 µs | 4,709.65 ops/sec | 3686 samples"
          },
          {
            "name": "consts",
            "value": 0.141291,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 576.79 µs | 6,108.38 ops/sec | 4631 samples"
          },
          {
            "name": "counter",
            "value": 0.627854,
            "unit": "ms",
            "range": "±3.15%",
            "extra": "p95 1.84 ms | 1,471.7 ops/sec | 1280 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.735292,
            "unit": "ms",
            "range": "±3.96%",
            "extra": "p95 2.54 ms | 1,218.65 ops/sec | 1002 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.244125,
            "unit": "ms",
            "range": "±4.57%",
            "extra": "p95 5.59 ms | 416.45 ops/sec | 375 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.380584,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 460.58 µs | 2,593.59 ops/sec | 2549 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.663979,
            "unit": "ms",
            "range": "±4.03%",
            "extra": "p95 1.18 ms | 1,434.08 ops/sec | 1284 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.636916,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 1.61 ms | 1,477.24 ops/sec | 1315 samples"
          },
          {
            "name": "page",
            "value": 0.234666,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 782.29 µs | 3,860 ops/sec | 3157 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.39775,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.7 ms | 703.51 ops/sec | 697 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.498583,
            "unit": "ms",
            "range": "±3.40%",
            "extra": "p95 3.31 ms | 622.68 ops/sec | 573 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.512812,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 653.92 µs | 1,897.98 ops/sec | 1858 samples"
          },
          {
            "name": "typography",
            "value": 0.835562,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 1.2 ms | 1,158.09 ops/sec | 1112 samples"
          },
          {
            "name": "use-memo",
            "value": 0.241833,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 323.21 µs | 3,987.81 ops/sec | 3846 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.287062,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 674.83 µs | 3,301 ops/sec | 2914 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.249417,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 447.71 µs | 3,783.32 ops/sec | 3462 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.272062,
            "unit": "ms",
            "range": "±2.60%",
            "extra": "p95 6.04 ms | 226.55 ops/sec | 222 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.216271,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 268.63 µs | 4,493.3 ops/sec | 4410 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.464875,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 2.06 ms | 659.79 ops/sec | 631 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 19.412645,
            "unit": "ms",
            "range": "±5.15%",
            "extra": "p95 26.74 ms | 50.23 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2325.154104,
            "unit": "ms",
            "range": "±9.31%",
            "extra": "p95 3.05 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.686167,
            "unit": "ms",
            "range": "±4.31%",
            "extra": "p95 9.94 ms | 125.38 ops/sec | 62 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.854187,
            "unit": "ms",
            "range": "±4.06%",
            "extra": "p95 2.04 ms | 1,097.09 ops/sec | 970 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.49275,
            "unit": "ms",
            "range": "±3.21%",
            "extra": "p95 3.56 ms | 636.56 ops/sec | 584 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.603792,
            "unit": "ms",
            "range": "±4.03%",
            "extra": "p95 2.38 ms | 1,429.15 ops/sec | 1116 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.145291,
            "unit": "ms",
            "range": "±4.76%",
            "extra": "p95 3.69 ms | 791.13 ops/sec | 634 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.587146,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 798 µs | 1,663.52 ops/sec | 1594 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.827541,
            "unit": "ms",
            "range": "±2.27%",
            "extra": "p95 1.3 ms | 1,164.97 ops/sec | 1102 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.685021,
            "unit": "ms",
            "range": "±3.03%",
            "extra": "p95 2.66 ms | 570.65 ops/sec | 540 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.657541,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 1.38 ms | 1,451.15 ops/sec | 1347 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.360188,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 553.46 µs | 2,707.65 ops/sec | 2548 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.806,
            "unit": "ms",
            "range": "±3.19%",
            "extra": "p95 2.13 ms | 1,151.83 ops/sec | 1007 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.251917,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 415.29 µs | 3,767.3 ops/sec | 3501 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.503854,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 611.13 µs | 1,952.84 ops/sec | 1930 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.417938,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 1.27 ms | 2,182.92 ops/sec | 1854 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.724584,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 867.13 µs | 1,355.86 ops/sec | 1327 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.41702,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 546.58 µs | 2,335.33 ops/sec | 2286 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.72875,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.03 ms | 1,321.96 ops/sec | 1289 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.238292,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 296.29 µs | 4,087.06 ops/sec | 4022 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.521,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 711.96 µs | 1,857.18 ops/sec | 1805 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.173958,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 317.25 µs | 5,470.11 ops/sec | 5033 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.863708,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 1.11 ms | 1,128.22 ops/sec | 1087 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.517771,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 742.58 µs | 1,858.05 ops/sec | 1772 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.906125,
            "unit": "ms",
            "range": "±2.60%",
            "extra": "p95 2.08 ms | 1,046.13 ops/sec | 965 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.532875,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 633.08 µs | 1,857.54 ops/sec | 1829 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.388083,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 449.79 µs | 2,549.11 ops/sec | 2522 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.419375,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 682.87 µs | 2,298.12 ops/sec | 2171 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.465083,
            "unit": "ms",
            "range": "±2.16%",
            "extra": "p95 746.12 µs | 2,051.64 ops/sec | 1929 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.881376,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 1.33 ms | 1,086.64 ops/sec | 1042 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.949604,
            "unit": "ms",
            "range": "±4.32%",
            "extra": "p95 3.03 ms | 958.51 ops/sec | 806 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.428416,
            "unit": "ms",
            "range": "±2.48%",
            "extra": "p95 1 ms | 2,225.49 ops/sec | 2001 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.88775,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 2.09 ms | 1,051.93 ops/sec | 969 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.454312,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.15 ms | 2,066.79 ops/sec | 1828 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.420333,
            "unit": "ms",
            "range": "±1.59%",
            "extra": "p95 639.21 µs | 2,282.1 ops/sec | 2170 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.866666,
            "unit": "ms",
            "range": "±5.65%",
            "extra": "p95 21.52 ms | 77.26 ops/sec | 74 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.602708,
            "unit": "ms",
            "range": "±4.11%",
            "extra": "p95 1.84 ms | 1,539.8 ops/sec | 1308 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.288917,
            "unit": "ms",
            "range": "±3.20%",
            "extra": "p95 603.79 µs | 3,296.17 ops/sec | 2857 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.460208,
            "unit": "ms",
            "range": "±3.99%",
            "extra": "p95 2.2 ms | 1,915.27 ops/sec | 1459 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.464605,
            "unit": "ms",
            "range": "±3.68%",
            "extra": "p95 2.02 ms | 1,978.89 ops/sec | 1596 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.427125,
            "unit": "ms",
            "range": "±3.08%",
            "extra": "p95 1.31 ms | 2,144.69 ops/sec | 1816 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.540375,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 923.67 µs | 1,789.85 ops/sec | 1682 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.487,
            "unit": "ms",
            "range": "±5.01%",
            "extra": "p95 4.34 ms | 625.47 ops/sec | 499 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.991875,
            "unit": "ms",
            "range": "±4.09%",
            "extra": "p95 8.27 ms | 231.37 ops/sec | 217 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.912979,
            "unit": "ms",
            "range": "±5.26%",
            "extra": "p95 10.86 ms | 180.55 ops/sec | 166 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.581375,
            "unit": "ms",
            "range": "±3.24%",
            "extra": "p95 1.69 ms | 1,581.32 ops/sec | 1371 samples"
          }
        ],
        "release": {
          "ref": "0.19.1-rc.1",
          "candidateVersion": "0.19.1-rc.1",
          "previousVersion": "0.19.0",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "859ec9d0635855ac2ece0b55ede7e50db25162f74a9f643cc6b32c451e3e8f6c"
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
            "value": 0.453354,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 682.33 µs | 2,146.6 ops/sec | 2036 samples"
          },
          {
            "name": "card",
            "value": 0.18425,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 228.67 µs | 5,274.92 ops/sec | 5103 samples"
          },
          {
            "name": "consts",
            "value": 0.130833,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 170.96 µs | 7,324.37 ops/sec | 6924 samples"
          },
          {
            "name": "counter",
            "value": 0.622542,
            "unit": "ms",
            "range": "±3.73%",
            "extra": "p95 1.96 ms | 1,476.22 ops/sec | 1259 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.779917,
            "unit": "ms",
            "range": "±1.85%",
            "extra": "p95 1.22 ms | 1,262.4 ops/sec | 1189 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.046042,
            "unit": "ms",
            "range": "±3.54%",
            "extra": "p95 3.67 ms | 465.97 ops/sec | 439 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.378333,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 516.25 µs | 2,562.03 ops/sec | 2455 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.646333,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 750.75 µs | 1,529.98 ops/sec | 1518 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.619125,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 759.5 µs | 1,590.71 ops/sec | 1559 samples"
          },
          {
            "name": "page",
            "value": 0.23475,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 279.5 µs | 4,202.67 ops/sec | 4111 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.646,
            "unit": "ms",
            "range": "±3.64%",
            "extra": "p95 3.8 ms | 568.58 ops/sec | 525 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.600812,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 1.87 ms | 619.82 ops/sec | 610 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.595625,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 1.57 ms | 1,596.17 ops/sec | 1456 samples"
          },
          {
            "name": "typography",
            "value": 0.924042,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 1.22 ms | 1,067.13 ops/sec | 1031 samples"
          },
          {
            "name": "use-memo",
            "value": 0.255375,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 306.58 µs | 3,834.12 ops/sec | 3783 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.272667,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 364.46 µs | 3,541.44 ops/sec | 3414 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.24525,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 301.75 µs | 3,969.73 ops/sec | 3920 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.934417,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 4.29 ms | 252.15 ops/sec | 252 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.214458,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 246.87 µs | 4,587.57 ops/sec | 4506 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.55725,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 1.86 ms | 637.71 ops/sec | 629 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.311708,
            "unit": "ms",
            "range": "±2.58%",
            "extra": "p95 18.12 ms | 57.17 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2144.845791,
            "unit": "ms",
            "range": "±5.50%",
            "extra": "p95 2.35 s | 0.47 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.072479,
            "unit": "ms",
            "range": "±3.55%",
            "extra": "p95 10.64 ms | 121.09 ops/sec | 60 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.850709,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 1.03 ms | 1,157.79 ops/sec | 1132 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.449916,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 2 ms | 673.92 ops/sec | 651 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.549292,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 668.38 µs | 1,790.3 ops/sec | 1765 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.898833,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 1.23 ms | 1,079.02 ops/sec | 1039 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5315,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 649.79 µs | 1,841.72 ops/sec | 1809 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.760291,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 940.88 µs | 1,279.19 ops/sec | 1253 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.505688,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 2.62 ms | 629.39 ops/sec | 596 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.594125,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 739.42 µs | 1,640.58 ops/sec | 1598 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.314062,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 359.83 µs | 3,120.23 ops/sec | 3084 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.630791,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 733.04 µs | 1,561.92 ops/sec | 1547 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.242,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 276.67 µs | 4,048.63 ops/sec | 3964 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.493541,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 631 µs | 1,966.26 ops/sec | 1907 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.370208,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 474.87 µs | 2,626.26 ops/sec | 2545 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.692792,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 1.1 ms | 1,374.35 ops/sec | 1308 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.393625,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 507.67 µs | 2,480 ops/sec | 2419 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.788542,
            "unit": "ms",
            "range": "±3.51%",
            "extra": "p95 2.55 ms | 1,166.73 ops/sec | 1008 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.244499,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 428.46 µs | 3,855.52 ops/sec | 3576 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.511708,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 685.13 µs | 1,890.4 ops/sec | 1858 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.17575,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 240.12 µs | 5,486.18 ops/sec | 5353 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.851833,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 1.03 ms | 1,159.28 ops/sec | 1146 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.502542,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 595.08 µs | 1,966.14 ops/sec | 1948 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.771875,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 948.58 µs | 1,275.78 ops/sec | 1250 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.501834,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 605.79 µs | 1,956.36 ops/sec | 1928 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.377334,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 452.58 µs | 2,604.41 ops/sec | 2538 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.5575,
            "unit": "ms",
            "range": "±5.08%",
            "extra": "p95 2.4 ms | 1,614.08 ops/sec | 1135 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.407291,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 512.79 µs | 2,404.53 ops/sec | 2297 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.831042,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 989.12 µs | 1,189.96 ops/sec | 1176 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.789042,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 931.71 µs | 1,254.24 ops/sec | 1243 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.471833,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 707 µs | 2,045.84 ops/sec | 1972 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.923334,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 1.06 ms | 1,072.38 ops/sec | 1061 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.45575,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 629.92 µs | 2,146.11 ops/sec | 2083 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.464334,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 525.37 µs | 2,155.99 ops/sec | 2138 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.526708,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 14.21 ms | 85.34 ops/sec | 85 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.587875,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 1.7 ms | 1,596.7 ops/sec | 1422 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.289208,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 488.33 µs | 3,355.76 ops/sec | 3157 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.408,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 481.46 µs | 2,427.36 ops/sec | 2403 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.377313,
            "unit": "ms",
            "range": "±2.05%",
            "extra": "p95 481 µs | 2,582.02 ops/sec | 2468 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.367041,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 545.87 µs | 2,601.73 ops/sec | 2530 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.474917,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 614.25 µs | 2,045.66 ops/sec | 1997 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.866709,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 1.08 ms | 1,135.32 ops/sec | 1109 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.3465,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 3.98 ms | 297.72 ops/sec | 295 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.919625,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 4.48 ms | 252.89 ops/sec | 252 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.517708,
            "unit": "ms",
            "range": "±3.05%",
            "extra": "p95 1.76 ms | 1,743.46 ops/sec | 1489 samples"
          }
        ],
        "release": {
          "ref": "0.19.1",
          "candidateVersion": "0.19.1",
          "previousVersion": "0.19.0",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "8ee1bf24019d09f6319acc0bdeb77eaec208bc30d7436887d06e626563da8469"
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
            "value": 0.526667,
            "unit": "ms",
            "range": "±6.13%",
            "extra": "p95 2.83 ms | 1,614.56 ops/sec | 1017 samples"
          },
          {
            "name": "card",
            "value": 0.1975,
            "unit": "ms",
            "range": "±2.92%",
            "extra": "p95 582.25 µs | 4,669.27 ops/sec | 3933 samples"
          },
          {
            "name": "consts",
            "value": 0.159375,
            "unit": "ms",
            "range": "±1.98%",
            "extra": "p95 429.46 µs | 5,734.72 ops/sec | 4894 samples"
          },
          {
            "name": "counter",
            "value": 0.857959,
            "unit": "ms",
            "range": "±4.21%",
            "extra": "p95 2.69 ms | 1,104.96 ops/sec | 912 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.299062,
            "unit": "ms",
            "range": "±4.72%",
            "extra": "p95 3.73 ms | 752.42 ops/sec | 592 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.723833,
            "unit": "ms",
            "range": "±4.91%",
            "extra": "p95 5.98 ms | 347.99 ops/sec | 316 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.447208,
            "unit": "ms",
            "range": "±3.21%",
            "extra": "p95 1.35 ms | 2,035.59 ops/sec | 1708 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.774271,
            "unit": "ms",
            "range": "±6.13%",
            "extra": "p95 2.3 ms | 1,179.28 ops/sec | 974 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.633521,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 885.08 µs | 1,531.71 ops/sec | 1480 samples"
          },
          {
            "name": "page",
            "value": 0.226667,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 307.87 µs | 4,232.94 ops/sec | 4078 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.600458,
            "unit": "ms",
            "range": "±3.04%",
            "extra": "p95 3.34 ms | 587.1 ops/sec | 551 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.653521,
            "unit": "ms",
            "range": "±3.42%",
            "extra": "p95 3.54 ms | 577.99 ops/sec | 536 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.577458,
            "unit": "ms",
            "range": "±3.73%",
            "extra": "p95 1.68 ms | 1,609.45 ops/sec | 1382 samples"
          },
          {
            "name": "typography",
            "value": 0.968333,
            "unit": "ms",
            "range": "±3.12%",
            "extra": "p95 2.32 ms | 966.04 ops/sec | 878 samples"
          },
          {
            "name": "use-memo",
            "value": 0.255666,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 335.08 µs | 3,782.12 ops/sec | 3610 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2855,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 422.25 µs | 3,368.71 ops/sec | 3229 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.24875,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 308.25 µs | 3,893.69 ops/sec | 3807 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.172,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 5.8 ms | 233.26 ops/sec | 230 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.213292,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 293.67 µs | 4,523.16 ops/sec | 4380 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.626229,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 2.11 ms | 617.81 ops/sec | 602 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 18.12973,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 20.79 ms | 54.55 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2860.51225,
            "unit": "ms",
            "range": "±8.51%",
            "extra": "p95 3.13 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.661833,
            "unit": "ms",
            "range": "±9.25%",
            "extra": "p95 18.39 ms | 104.07 ops/sec | 49 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.845625,
            "unit": "ms",
            "range": "±3.08%",
            "extra": "p95 1.84 ms | 1,127.68 ops/sec | 1015 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.815042,
            "unit": "ms",
            "range": "±5.63%",
            "extra": "p95 5.76 ms | 512.39 ops/sec | 417 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.574875,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 1.24 ms | 1,640.35 ops/sec | 1497 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.878875,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 1.26 ms | 1,105.12 ops/sec | 1063 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.54575,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 753.67 µs | 1,787.13 ops/sec | 1739 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.81523,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 1.19 ms | 1,205.82 ops/sec | 1158 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.656542,
            "unit": "ms",
            "range": "±3.54%",
            "extra": "p95 2.21 ms | 590.81 ops/sec | 561 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.620958,
            "unit": "ms",
            "range": "±3.22%",
            "extra": "p95 1.17 ms | 1,550.92 ops/sec | 1406 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3935,
            "unit": "ms",
            "range": "±3.66%",
            "extra": "p95 1.13 ms | 2,344.49 ops/sec | 1947 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.672895,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 867.5 µs | 1,465.39 ops/sec | 1440 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.301354,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 648.42 µs | 3,201.74 ops/sec | 2822 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.56725,
            "unit": "ms",
            "range": "±3.40%",
            "extra": "p95 1.85 ms | 1,614.74 ops/sec | 1377 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.412,
            "unit": "ms",
            "range": "±3.41%",
            "extra": "p95 1.52 ms | 2,158.32 ops/sec | 1739 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 1.040021,
            "unit": "ms",
            "range": "±3.59%",
            "extra": "p95 2.77 ms | 942.42 ops/sec | 808 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.563167,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 1.46 ms | 1,707.71 ops/sec | 1484 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.794,
            "unit": "ms",
            "range": "±3.24%",
            "extra": "p95 2.11 ms | 1,155.2 ops/sec | 1019 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.246042,
            "unit": "ms",
            "range": "±2.06%",
            "extra": "p95 422.25 µs | 3,850.58 ops/sec | 3505 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.579458,
            "unit": "ms",
            "range": "±2.51%",
            "extra": "p95 1.34 ms | 1,641.29 ops/sec | 1501 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.17975,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 343.92 µs | 5,277.55 ops/sec | 4883 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 1.016563,
            "unit": "ms",
            "range": "±3.36%",
            "extra": "p95 2.83 ms | 906.68 ops/sec | 802 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.535375,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 671.29 µs | 1,828.26 ops/sec | 1777 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.77375,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 920.79 µs | 1,272.91 ops/sec | 1242 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.502834,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 590.58 µs | 1,954.74 ops/sec | 1927 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.374833,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 537.29 µs | 2,567 ops/sec | 2486 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.412333,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 564.83 µs | 2,344.56 ops/sec | 2257 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.407083,
            "unit": "ms",
            "range": "±3.19%",
            "extra": "p95 515.42 µs | 2,400.79 ops/sec | 2286 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.954084,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 1.75 ms | 971.47 ops/sec | 913 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.088625,
            "unit": "ms",
            "range": "±2.61%",
            "extra": "p95 2.23 ms | 884.54 ops/sec | 813 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.5085,
            "unit": "ms",
            "range": "±3.56%",
            "extra": "p95 1.93 ms | 1,817.71 ops/sec | 1481 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.920791,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 1.24 ms | 1,057.1 ops/sec | 1031 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.431084,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 804.58 µs | 2,180.07 ops/sec | 2017 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.456167,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 707.13 µs | 2,116.9 ops/sec | 1981 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 12.493,
            "unit": "ms",
            "range": "±7.13%",
            "extra": "p95 23.32 ms | 72.71 ops/sec | 69 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.552666,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 648.38 µs | 1,787.95 ops/sec | 1756 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.271188,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 390.5 µs | 3,564.2 ops/sec | 3398 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.40402,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 532.5 µs | 2,399.99 ops/sec | 2266 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.387146,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 485.75 µs | 2,511.14 ops/sec | 2444 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.452417,
            "unit": "ms",
            "range": "±2.98%",
            "extra": "p95 1.29 ms | 2,047.28 ops/sec | 1776 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.47825,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 599.63 µs | 2,057.39 ops/sec | 1980 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.85575,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 1.24 ms | 1,150.41 ops/sec | 1107 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.275376,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 4.93 ms | 303.09 ops/sec | 292 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.281854,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 4.85 ms | 238.87 ops/sec | 234 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.532958,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 730.96 µs | 1,839.69 ops/sec | 1756 samples"
          }
        ],
        "release": {
          "ref": "0.19.2-rc.1",
          "candidateVersion": "0.19.2-rc.1",
          "previousVersion": "0.19.1",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "4e52ece9c3dee3c586375e6852f73d792212d85efd206e007e6dcaa3db1adcef"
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
            "value": 0.661229,
            "unit": "ms",
            "range": "±5.30%",
            "extra": "p95 2.68 ms | 1,414.92 ops/sec | 942 samples"
          },
          {
            "name": "card",
            "value": 0.254521,
            "unit": "ms",
            "range": "±3.11%",
            "extra": "p95 1.16 ms | 3,524.67 ops/sec | 2572 samples"
          },
          {
            "name": "consts",
            "value": 0.162542,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 663.58 µs | 5,518.63 ops/sec | 4246 samples"
          },
          {
            "name": "counter",
            "value": 0.943625,
            "unit": "ms",
            "range": "±5.39%",
            "extra": "p95 3.22 ms | 1,024.92 ops/sec | 756 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.407042,
            "unit": "ms",
            "range": "±3.80%",
            "extra": "p95 3.25 ms | 748.77 ops/sec | 612 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.370417,
            "unit": "ms",
            "range": "±4.48%",
            "extra": "p95 7.14 ms | 285.15 ops/sec | 260 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.424292,
            "unit": "ms",
            "range": "±4.13%",
            "extra": "p95 1.49 ms | 2,121.81 ops/sec | 1686 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.901249,
            "unit": "ms",
            "range": "±3.94%",
            "extra": "p95 2.73 ms | 1,060.78 ops/sec | 864 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.745875,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 1.63 ms | 1,268 ops/sec | 1145 samples"
          },
          {
            "name": "page",
            "value": 0.248125,
            "unit": "ms",
            "range": "±2.98%",
            "extra": "p95 833.13 µs | 3,706.85 ops/sec | 2982 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.974875,
            "unit": "ms",
            "range": "±5.25%",
            "extra": "p95 5.67 ms | 469.57 ops/sec | 402 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.287292,
            "unit": "ms",
            "range": "±3.86%",
            "extra": "p95 4.91 ms | 434.65 ops/sec | 393 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.021,
            "unit": "ms",
            "range": "±3.51%",
            "extra": "p95 2.59 ms | 996.78 ops/sec | 827 samples"
          },
          {
            "name": "typography",
            "value": 1.202021,
            "unit": "ms",
            "range": "±3.64%",
            "extra": "p95 3.19 ms | 801.98 ops/sec | 700 samples"
          },
          {
            "name": "use-memo",
            "value": 0.318583,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 711.62 µs | 2,954.98 ops/sec | 2595 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.35173,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 739.83 µs | 2,662.4 ops/sec | 2386 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.382292,
            "unit": "ms",
            "range": "±3.23%",
            "extra": "p95 1.39 ms | 2,433.37 ops/sec | 1837 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.993709,
            "unit": "ms",
            "range": "±3.62%",
            "extra": "p95 8.34 ms | 195.08 ops/sec | 187 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.287667,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 786.29 µs | 3,247.86 ops/sec | 2781 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.378604,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 3.92 ms | 420.26 ops/sec | 394 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 24.350604,
            "unit": "ms",
            "range": "±4.91%",
            "extra": "p95 34.36 ms | 40.31 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3047.355792,
            "unit": "ms",
            "range": "±9.05%",
            "extra": "p95 3.98 s | 0.32 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 12.277479,
            "unit": "ms",
            "range": "±5.46%",
            "extra": "p95 16.46 ms | 81.62 ops/sec | 40 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.23825,
            "unit": "ms",
            "range": "±3.40%",
            "extra": "p95 2.97 ms | 806.16 ops/sec | 721 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.446604,
            "unit": "ms",
            "range": "±3.59%",
            "extra": "p95 4.8 ms | 406.27 ops/sec | 370 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.886625,
            "unit": "ms",
            "range": "±2.94%",
            "extra": "p95 2.13 ms | 1,121.44 ops/sec | 967 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.235479,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 1.94 ms | 786.58 ops/sec | 750 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.6405,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 990.29 µs | 1,475.78 ops/sec | 1405 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.13,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 1.83 ms | 847.05 ops/sec | 806 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.300813,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 3.25 ms | 431.62 ops/sec | 418 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.892291,
            "unit": "ms",
            "range": "±2.98%",
            "extra": "p95 1.97 ms | 1,125.56 ops/sec | 1003 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.561854,
            "unit": "ms",
            "range": "±2.77%",
            "extra": "p95 1.4 ms | 1,747.98 ops/sec | 1468 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 1.31875,
            "unit": "ms",
            "range": "±4.10%",
            "extra": "p95 3.42 ms | 763.6 ops/sec | 643 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.394584,
            "unit": "ms",
            "range": "±3.73%",
            "extra": "p95 1.66 ms | 2,310.05 ops/sec | 1715 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.8515,
            "unit": "ms",
            "range": "±3.96%",
            "extra": "p95 2.06 ms | 1,166.64 ops/sec | 971 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.474583,
            "unit": "ms",
            "range": "±4.36%",
            "extra": "p95 1.65 ms | 1,906 ops/sec | 1525 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 1.11125,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 2.36 ms | 895.62 ops/sec | 793 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.561166,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 1.35 ms | 1,673.28 ops/sec | 1484 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 1.169583,
            "unit": "ms",
            "range": "±3.77%",
            "extra": "p95 2.99 ms | 839.06 ops/sec | 713 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2825,
            "unit": "ms",
            "range": "±2.87%",
            "extra": "p95 829.54 µs | 3,210.34 ops/sec | 2653 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.699813,
            "unit": "ms",
            "range": "±3.64%",
            "extra": "p95 2.39 ms | 1,296.12 ops/sec | 1064 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.20627,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 608.29 µs | 4,455.71 ops/sec | 3748 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 1.691708,
            "unit": "ms",
            "range": "±4.49%",
            "extra": "p95 3.97 ms | 621.71 ops/sec | 500 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.675209,
            "unit": "ms",
            "range": "±4.38%",
            "extra": "p95 2.66 ms | 1,284.83 ops/sec | 973 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 1.212,
            "unit": "ms",
            "range": "±3.27%",
            "extra": "p95 2.97 ms | 796 ops/sec | 704 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.662917,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 1.25 ms | 1,451.08 ops/sec | 1341 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.42375,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 1.02 ms | 2,157.25 ops/sec | 1893 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.484375,
            "unit": "ms",
            "range": "±2.37%",
            "extra": "p95 1.01 ms | 1,952.44 ops/sec | 1759 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.635584,
            "unit": "ms",
            "range": "±3.66%",
            "extra": "p95 1.74 ms | 1,494.2 ops/sec | 1214 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.519042,
            "unit": "ms",
            "range": "±3.04%",
            "extra": "p95 2.85 ms | 664.57 ops/sec | 605 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.199625,
            "unit": "ms",
            "range": "±4.71%",
            "extra": "p95 3.61 ms | 781.32 ops/sec | 640 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.86025,
            "unit": "ms",
            "range": "±6.07%",
            "extra": "p95 3.11 ms | 1,163.86 ops/sec | 761 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 1.616791,
            "unit": "ms",
            "range": "±4.67%",
            "extra": "p95 3.79 ms | 618.73 ops/sec | 529 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.691291,
            "unit": "ms",
            "range": "±3.43%",
            "extra": "p95 2.03 ms | 1,386.41 ops/sec | 1111 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.770917,
            "unit": "ms",
            "range": "±4.20%",
            "extra": "p95 2.55 ms | 1,249.18 ops/sec | 964 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 13.785667,
            "unit": "ms",
            "range": "±4.87%",
            "extra": "p95 19.29 ms | 70.22 ops/sec | 69 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.812834,
            "unit": "ms",
            "range": "±4.59%",
            "extra": "p95 2.74 ms | 1,164.64 ops/sec | 889 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.354375,
            "unit": "ms",
            "range": "±3.96%",
            "extra": "p95 1.1 ms | 2,593.65 ops/sec | 2117 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.838666,
            "unit": "ms",
            "range": "±4.28%",
            "extra": "p95 2.59 ms | 1,216 ops/sec | 895 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.609124,
            "unit": "ms",
            "range": "±3.41%",
            "extra": "p95 1.75 ms | 1,583.5 ops/sec | 1302 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.627041,
            "unit": "ms",
            "range": "±3.76%",
            "extra": "p95 1.94 ms | 1,531.79 ops/sec | 1242 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.950312,
            "unit": "ms",
            "range": "±3.79%",
            "extra": "p95 2.49 ms | 1,062.62 ops/sec | 884 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.887292,
            "unit": "ms",
            "range": "±5.13%",
            "extra": "p95 4.45 ms | 553.13 ops/sec | 438 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.832729,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 5.93 ms | 258.42 ops/sec | 250 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.027021,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 9.36 ms | 162.84 ops/sec | 158 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.86352,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 1.61 ms | 1,152.49 ops/sec | 1058 samples"
          }
        ],
        "release": {
          "ref": "0.19.2",
          "candidateVersion": "0.19.2",
          "previousVersion": "0.19.1",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "583c10fba05e938d3b42edb9b913f4f994d6ecdc181c365580eedf50fb71cb51"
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
            "value": 0.331521,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 425.96 µs | 2,928.66 ops/sec | 2864 samples"
          },
          {
            "name": "card",
            "value": 0.16125,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 193.21 µs | 6,035.79 ops/sec | 5968 samples"
          },
          {
            "name": "consts",
            "value": 0.1155,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 130.79 µs | 8,475.82 ops/sec | 8433 samples"
          },
          {
            "name": "counter",
            "value": 0.484291,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 560.58 µs | 2,013.01 ops/sec | 2004 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.540792,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 624.04 µs | 1,803.78 ops/sec | 1791 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.760042,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 2.42 ms | 541.72 ops/sec | 531 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.398167,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 539.92 µs | 2,553.55 ops/sec | 2458 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.537,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 598.29 µs | 1,832.43 ops/sec | 1828 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.498292,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 555.88 µs | 1,965.66 ops/sec | 1961 samples"
          },
          {
            "name": "page",
            "value": 0.188208,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 216.96 µs | 5,192.8 ops/sec | 5163 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.192416,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 1.36 ms | 821.33 ops/sec | 818 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.16975,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.33 ms | 838.22 ops/sec | 836 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.459083,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 515.67 µs | 2,136.33 ops/sec | 2128 samples"
          },
          {
            "name": "typography",
            "value": 0.704375,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 829.54 µs | 1,389.02 ops/sec | 1383 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2075,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 225.96 µs | 4,760.69 ops/sec | 4747 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.282167,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 350.21 µs | 3,591.06 ops/sec | 3515 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.210042,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 227 µs | 4,705.07 ops/sec | 4693 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.053709,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 3.2 ms | 325.14 ops/sec | 325 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.188,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 203.63 µs | 5,262.86 ops/sec | 5252 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.253042,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.6 ms | 785.65 ops/sec | 777 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.802417,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 15.84 ms | 70.86 ops/sec | 71 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1779.972021,
            "unit": "ms",
            "range": "±10.65%",
            "extra": "p95 2.36 s | 0.55 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.302312,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 7.31 ms | 155.24 ops/sec | 78 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.671083,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 1.47 ms | 1,293.09 ops/sec | 1162 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.35725,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 1.66 ms | 748.8 ops/sec | 733 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.455375,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 644.88 µs | 2,038.91 ops/sec | 1994 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.759541,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 911.79 µs | 1,312.4 ops/sec | 1298 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.458042,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 505.88 µs | 2,145.49 ops/sec | 2138 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.658292,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 691.25 µs | 1,507.93 ops/sec | 1506 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.300959,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 1.38 ms | 763.3 ops/sec | 761 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.50625,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 533 µs | 1,955.33 ops/sec | 1953 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.27625,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 302.54 µs | 3,549.83 ops/sec | 3521 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.53375,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 611.71 µs | 1,841.89 ops/sec | 1836 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.258875,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 322.83 µs | 3,953.94 ops/sec | 3845 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.416083,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 440.21 µs | 2,378.59 ops/sec | 2376 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.305458,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 329.5 µs | 3,222.66 ops/sec | 3217 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.623792,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 717.5 µs | 1,588.87 ops/sec | 1580 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.369021,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 445.46 µs | 2,658.37 ops/sec | 2632 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.660354,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 781.08 µs | 1,492.06 ops/sec | 1480 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.214375,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 250.75 µs | 4,537.19 ops/sec | 4506 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.474104,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 561.75 µs | 2,060.53 ops/sec | 2048 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.155625,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 183.71 µs | 6,259.31 ops/sec | 6213 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.791771,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 1.04 ms | 1,240.46 ops/sec | 1208 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.449875,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 561.67 µs | 2,141.58 ops/sec | 2124 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.682,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 826.63 µs | 1,446.32 ops/sec | 1433 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.458375,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 544.54 µs | 2,146.39 ops/sec | 2133 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.332417,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 392.21 µs | 2,943.94 ops/sec | 2928 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.361708,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 444.08 µs | 2,687.34 ops/sec | 2654 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.34498,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 408.63 µs | 2,831.31 ops/sec | 2808 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.652583,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 793.75 µs | 1,484.63 ops/sec | 1475 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.685667,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 1.25 ms | 1,327.02 ops/sec | 1248 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.32875,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 420.46 µs | 2,939.07 ops/sec | 2904 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.654667,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 754.58 µs | 1,489.03 ops/sec | 1483 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.333709,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 383.83 µs | 2,961.33 ops/sec | 2945 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.334542,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 374.5 µs | 2,954.09 ops/sec | 2945 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.415229,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 9.86 ms | 115.75 ops/sec | 116 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.419834,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 505.71 µs | 2,311.55 ops/sec | 2299 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.222708,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 257.08 µs | 4,402.54 ops/sec | 4378 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.337042,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 394.54 µs | 2,934.79 ops/sec | 2917 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.406167,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 482.54 µs | 2,556.93 ops/sec | 2498 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.32125,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 394.25 µs | 3,027.69 ops/sec | 2996 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.406,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 464.04 µs | 2,439.18 ops/sec | 2412 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.716167,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 885.88 µs | 1,378.25 ops/sec | 1359 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.458188,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 3.18 ms | 381.76 ops/sec | 378 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.393375,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 4.5 ms | 286.94 ops/sec | 279 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.439812,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 500.75 µs | 2,260.61 ops/sec | 2250 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.1",
          "candidateVersion": "0.20.0-rc.1",
          "previousVersion": "0.19.2",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "6348a02fec539c7a9934af930b68458ac7310fd805028e802262b27ca3476639"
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
            "value": 0.513875,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 770.04 µs | 1,933.29 ops/sec | 1831 samples"
          },
          {
            "name": "card",
            "value": 0.191709,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 310.5 µs | 4,961.92 ops/sec | 4710 samples"
          },
          {
            "name": "consts",
            "value": 0.131125,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 181.5 µs | 7,326.89 ops/sec | 7129 samples"
          },
          {
            "name": "counter",
            "value": 0.647896,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 856.83 µs | 1,501.4 ops/sec | 1452 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.661458,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 866.96 µs | 1,470.46 ops/sec | 1435 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.105125,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 2.68 ms | 462.04 ops/sec | 454 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.376167,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 534.87 µs | 2,576.62 ops/sec | 2485 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.784687,
            "unit": "ms",
            "range": "±2.70%",
            "extra": "p95 1.22 ms | 1,243.13 ops/sec | 1170 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.520375,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 645.75 µs | 1,880.46 ops/sec | 1851 samples"
          },
          {
            "name": "page",
            "value": 0.225375,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 320.83 µs | 4,333.3 ops/sec | 4206 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.258479,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 1.58 ms | 776.6 ops/sec | 766 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.241167,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 1.52 ms | 794.95 ops/sec | 789 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.471375,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 548.67 µs | 2,079.94 ops/sec | 2070 samples"
          },
          {
            "name": "typography",
            "value": 0.719855,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 880.67 µs | 1,359.35 ops/sec | 1352 samples"
          },
          {
            "name": "use-memo",
            "value": 0.232125,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 301.17 µs | 4,141.73 ops/sec | 4032 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.268666,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 396.04 µs | 3,604.9 ops/sec | 3504 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.240125,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 337 µs | 3,937.88 ops/sec | 3864 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.823771,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 4.74 ms | 256.16 ops/sec | 254 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.234583,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 342.12 µs | 4,142.09 ops/sec | 4014 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.428396,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 2.11 ms | 677.27 ops/sec | 660 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 22.859979,
            "unit": "ms",
            "range": "±2.14%",
            "extra": "p95 26.85 ms | 43.25 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3497.290854,
            "unit": "ms",
            "range": "±11.98%",
            "extra": "p95 4.22 s | 0.3 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.586166,
            "unit": "ms",
            "range": "±4.85%",
            "extra": "p95 12.21 ms | 116.57 ops/sec | 57 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.307521,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 2.95 ms | 759.02 ops/sec | 662 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.773375,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 2.8 ms | 581.94 ops/sec | 539 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.566416,
            "unit": "ms",
            "range": "±3.79%",
            "extra": "p95 952 µs | 1,746.71 ops/sec | 1568 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.96875,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 1.41 ms | 1,027.49 ops/sec | 987 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.61625,
            "unit": "ms",
            "range": "±2.51%",
            "extra": "p95 1.04 ms | 1,581.53 ops/sec | 1454 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.921125,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 1.54 ms | 1,055.54 ops/sec | 987 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.901625,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 3.13 ms | 509.35 ops/sec | 485 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.670959,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 1.34 ms | 1,416.15 ops/sec | 1287 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.437021,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 1.03 ms | 2,303.92 ops/sec | 1918 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.826917,
            "unit": "ms",
            "range": "±3.87%",
            "extra": "p95 2.82 ms | 1,119.72 ops/sec | 921 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.249334,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 512.63 µs | 3,716.69 ops/sec | 3419 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.494146,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 871.75 µs | 1,889.74 ops/sec | 1792 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.380416,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 833.46 µs | 2,429.64 ops/sec | 2171 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.686333,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 1.17 ms | 1,364.94 ops/sec | 1293 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.38025,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 552.62 µs | 2,531.57 ops/sec | 2451 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.686875,
            "unit": "ms",
            "range": "±3.12%",
            "extra": "p95 1.38 ms | 1,326.22 ops/sec | 1207 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.245834,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 543.25 µs | 3,796.27 ops/sec | 3417 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.727541,
            "unit": "ms",
            "range": "±3.34%",
            "extra": "p95 2.01 ms | 1,368.1 ops/sec | 1141 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.179355,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 356.21 µs | 5,321.25 ops/sec | 4822 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.987625,
            "unit": "ms",
            "range": "±2.70%",
            "extra": "p95 1.93 ms | 1,012.36 ops/sec | 921 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.653146,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 1.51 ms | 1,461.03 ops/sec | 1256 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.752104,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 1.6 ms | 1,251.14 ops/sec | 1136 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.547104,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 841.42 µs | 1,775.8 ops/sec | 1704 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.366896,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 493.25 µs | 2,660.6 ops/sec | 2614 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.372042,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 542.04 µs | 2,555.35 ops/sec | 2497 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.345916,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 434.29 µs | 2,834.29 ops/sec | 2802 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.018792,
            "unit": "ms",
            "range": "±3.29%",
            "extra": "p95 1.6 ms | 974.21 ops/sec | 897 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.736563,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 951.04 µs | 1,321.75 ops/sec | 1304 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.399333,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 572.75 µs | 2,420.88 ops/sec | 2332 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.801354,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 1.12 ms | 1,216.54 ops/sec | 1182 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.381583,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 533.92 µs | 2,545.65 ops/sec | 2496 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.469271,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 779.87 µs | 2,114.19 ops/sec | 1990 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.120188,
            "unit": "ms",
            "range": "±3.04%",
            "extra": "p95 14.09 ms | 88.61 ops/sec | 88 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.519041,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 688.12 µs | 1,878.79 ops/sec | 1846 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.244333,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 329.58 µs | 3,942.03 ops/sec | 3866 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.370583,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 723.29 µs | 2,485.3 ops/sec | 2342 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.39925,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 680.04 µs | 2,417.53 ops/sec | 2283 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.378667,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 753.71 µs | 2,365.3 ops/sec | 2168 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.559917,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 954.75 µs | 1,782.81 ops/sec | 1644 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.902354,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 1.71 ms | 1,054.04 ops/sec | 962 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.803958,
            "unit": "ms",
            "range": "±2.69%",
            "extra": "p95 5.07 ms | 281.8 ops/sec | 268 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.97275,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 5.31 ms | 247.51 ops/sec | 239 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.587812,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 971.63 µs | 1,632.75 ops/sec | 1552 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.2",
          "candidateVersion": "0.20.0-rc.2",
          "previousVersion": "0.19.2",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "b4df35a2902c0e6275f4d6812da3cec4cea1a5ca743dbe566f04e05c13a8193d"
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
            "value": 0.348333,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 554.37 µs | 2,700.14 ops/sec | 2575 samples"
          },
          {
            "name": "card",
            "value": 0.153416,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 199.12 µs | 6,233.16 ops/sec | 6119 samples"
          },
          {
            "name": "consts",
            "value": 0.136,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 197.46 µs | 7,170.97 ops/sec | 6856 samples"
          },
          {
            "name": "counter",
            "value": 0.59975,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 757.62 µs | 1,654.95 ops/sec | 1608 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.53075,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 559.63 µs | 1,865.74 ops/sec | 1863 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.594729,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 2.04 ms | 607.27 ops/sec | 600 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.30675,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 334.75 µs | 3,211.24 ops/sec | 3197 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.564562,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 767.46 µs | 1,738.61 ops/sec | 1710 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.484833,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 635.87 µs | 1,972.66 ops/sec | 1939 samples"
          },
          {
            "name": "page",
            "value": 0.212666,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 372.37 µs | 4,521.68 ops/sec | 4206 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.223792,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 1.66 ms | 769.92 ops/sec | 760 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.276916,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 1.65 ms | 756.94 ops/sec | 746 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.434292,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 538.42 µs | 2,234.4 ops/sec | 2212 samples"
          },
          {
            "name": "typography",
            "value": 0.686397,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 995 µs | 1,367.43 ops/sec | 1340 samples"
          },
          {
            "name": "use-memo",
            "value": 0.204791,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 221.46 µs | 4,823.01 ops/sec | 4810 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.24725,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 307.75 µs | 3,976.16 ops/sec | 3936 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.20775,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 227.04 µs | 4,729.59 ops/sec | 4707 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.220666,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 3.34 ms | 308.8 ops/sec | 309 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.177083,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 224.13 µs | 5,437.99 ops/sec | 5328 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.371,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 1.64 ms | 744.79 ops/sec | 732 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.579188,
            "unit": "ms",
            "range": "±2.02%",
            "extra": "p95 18.47 ms | 61.45 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1989.017292,
            "unit": "ms",
            "range": "±5.82%",
            "extra": "p95 2.34 s | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.014,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 6.44 ms | 164.96 ops/sec | 83 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.190312,
            "unit": "ms",
            "range": "±3.34%",
            "extra": "p95 2.22 ms | 953.94 ops/sec | 792 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.205187,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 2.1 ms | 816.16 ops/sec | 766 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.496979,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 640.21 µs | 1,964.39 ops/sec | 1930 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.885521,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 1.29 ms | 1,133.92 ops/sec | 1084 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.510541,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 625.75 µs | 1,947.23 ops/sec | 1920 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.734646,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 965.17 µs | 1,350.96 ops/sec | 1324 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.489459,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 1.82 ms | 668.47 ops/sec | 661 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.592209,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 864.25 µs | 1,621.87 ops/sec | 1577 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.315125,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 411.25 µs | 3,173.05 ops/sec | 3112 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.737875,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 1.09 ms | 1,356.26 ops/sec | 1298 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.245791,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 316.79 µs | 4,043.7 ops/sec | 3961 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.530625,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 998.83 µs | 1,817.58 ops/sec | 1664 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.410708,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 605 µs | 2,433.52 ops/sec | 2319 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.625375,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 818.96 µs | 1,555.23 ops/sec | 1515 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.347708,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 434.88 µs | 2,794.27 ops/sec | 2759 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.633583,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 753.29 µs | 1,538.7 ops/sec | 1527 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.214791,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 259.29 µs | 4,515.83 ops/sec | 4477 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.537834,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 878.67 µs | 1,801.59 ops/sec | 1681 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.165833,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 200.54 µs | 5,957.06 ops/sec | 5878 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.73227,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 899.29 µs | 1,330.36 ops/sec | 1320 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.514208,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 791.67 µs | 1,902.97 ops/sec | 1805 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.715792,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 996.67 µs | 1,370.47 ops/sec | 1339 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.432125,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 516.79 µs | 2,271.99 ops/sec | 2249 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.328041,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 390.25 µs | 2,997.72 ops/sec | 2971 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.369541,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 488.96 µs | 2,650.83 ops/sec | 2601 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.348438,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 478.58 µs | 2,770.96 ops/sec | 2670 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.835584,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 1.19 ms | 1,195.34 ops/sec | 1153 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.699292,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 849.38 µs | 1,398.26 ops/sec | 1387 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.350125,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 418.58 µs | 2,789.91 ops/sec | 2768 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.801166,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 975.79 µs | 1,263.2 ops/sec | 1244 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.347791,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 427 µs | 2,811.66 ops/sec | 2781 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.359958,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 440.33 µs | 2,715.29 ops/sec | 2685 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.674646,
            "unit": "ms",
            "range": "±1.98%",
            "extra": "p95 11.55 ms | 102.03 ops/sec | 102 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.445,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 540.75 µs | 2,198.5 ops/sec | 2179 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.25025,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 336.37 µs | 3,931.32 ops/sec | 3845 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.364729,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 471.12 µs | 2,677.25 ops/sec | 2632 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.378875,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 496.42 µs | 2,606.15 ops/sec | 2532 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.336188,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 422.08 µs | 2,903.32 ops/sec | 2866 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.465083,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 610.21 µs | 2,117.55 ops/sec | 2057 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.769729,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 958.75 µs | 1,267.56 ops/sec | 1250 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.824021,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 3.29 ms | 353.99 ops/sec | 352 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.377291,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 4.49 ms | 283.85 ops/sec | 281 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.4675,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 566.17 µs | 2,106.03 ops/sec | 2086 samples"
          }
        ],
        "release": {
          "ref": "0.20.0",
          "candidateVersion": "0.20.0",
          "previousVersion": "0.19.2",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "6e772169e9fab3faeb664edc8b2daabdbdf455115581b9180f21519c02829a5c"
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
            "value": 0.496,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.18 ms | 1,941.27 ops/sec | 1685 samples"
          },
          {
            "name": "card",
            "value": 0.219041,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 393.71 µs | 4,342.14 ops/sec | 4016 samples"
          },
          {
            "name": "consts",
            "value": 0.14775,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 218.46 µs | 6,565.81 ops/sec | 6297 samples"
          },
          {
            "name": "counter",
            "value": 0.771959,
            "unit": "ms",
            "range": "±3.34%",
            "extra": "p95 2.34 ms | 1,208.18 ops/sec | 1051 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.847666,
            "unit": "ms",
            "range": "±3.23%",
            "extra": "p95 2.5 ms | 1,103 ops/sec | 973 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.561959,
            "unit": "ms",
            "range": "±4.60%",
            "extra": "p95 6.51 ms | 377.09 ops/sec | 338 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.460979,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 1.43 ms | 2,035.27 ops/sec | 1770 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.890874,
            "unit": "ms",
            "range": "±3.84%",
            "extra": "p95 2.9 ms | 1,072.46 ops/sec | 904 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.736333,
            "unit": "ms",
            "range": "±6.07%",
            "extra": "p95 2.19 ms | 1,327.6 ops/sec | 1077 samples"
          },
          {
            "name": "page",
            "value": 0.320375,
            "unit": "ms",
            "range": "±3.57%",
            "extra": "p95 1.37 ms | 2,821.77 ops/sec | 2091 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.799166,
            "unit": "ms",
            "range": "±4.42%",
            "extra": "p95 5.98 ms | 339.82 ops/sec | 303 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.948729,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 3.26 ms | 499.6 ops/sec | 478 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.757937,
            "unit": "ms",
            "range": "±3.46%",
            "extra": "p95 2.35 ms | 1,265.53 ops/sec | 1046 samples"
          },
          {
            "name": "typography",
            "value": 1.200542,
            "unit": "ms",
            "range": "±3.91%",
            "extra": "p95 3.46 ms | 801.63 ops/sec | 689 samples"
          },
          {
            "name": "use-memo",
            "value": 0.335625,
            "unit": "ms",
            "range": "±2.40%",
            "extra": "p95 1.08 ms | 2,760.31 ops/sec | 2345 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.345375,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 1.1 ms | 2,649.44 ops/sec | 2262 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.301271,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 957.58 µs | 3,087.37 ops/sec | 2656 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.23277,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 5.98 ms | 231.24 ops/sec | 226 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.245187,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 499.58 µs | 3,843.72 ops/sec | 3480 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.316125,
            "unit": "ms",
            "range": "±4.13%",
            "extra": "p95 5.09 ms | 415.84 ops/sec | 371 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 23.346333,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 29.35 ms | 43.8 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2149.779438,
            "unit": "ms",
            "range": "±10.58%",
            "extra": "p95 3.03 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.168125,
            "unit": "ms",
            "range": "±3.38%",
            "extra": "p95 9.2 ms | 139.28 ops/sec | 69 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.036708,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 1.3 ms | 956.51 ops/sec | 942 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.677875,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 2.11 ms | 630.1 ops/sec | 604 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.620666,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 925.25 µs | 1,586.86 ops/sec | 1500 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.811646,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 1.22 ms | 1,192.81 ops/sec | 1146 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.561583,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 852 µs | 1,680.99 ops/sec | 1626 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.061583,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 1.32 ms | 971.68 ops/sec | 945 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.236875,
            "unit": "ms",
            "range": "±3.84%",
            "extra": "p95 2.96 ms | 442.29 ops/sec | 417 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.599458,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 897.38 µs | 1,582.72 ops/sec | 1522 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.341,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 477.21 µs | 2,879.45 ops/sec | 2787 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.739666,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 981.67 µs | 1,420.3 ops/sec | 1360 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.281042,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 372.12 µs | 3,499.79 ops/sec | 3430 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.633458,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 1.53 ms | 1,514.17 ops/sec | 1388 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.35602,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 472.42 µs | 2,745.89 ops/sec | 2694 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.689813,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 1 ms | 1,416.14 ops/sec | 1362 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.431917,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 854.17 µs | 2,197.05 ops/sec | 2033 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.840437,
            "unit": "ms",
            "range": "±3.23%",
            "extra": "p95 2.05 ms | 1,148.38 ops/sec | 1006 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.242167,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 366.13 µs | 3,959.59 ops/sec | 3794 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.54075,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 895.46 µs | 1,772.72 ops/sec | 1679 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.170271,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 289.96 µs | 5,551.75 ops/sec | 5286 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.713646,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 1.45 ms | 1,303.53 ops/sec | 1224 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.489625,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 768.04 µs | 1,992.8 ops/sec | 1901 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.615938,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 695.87 µs | 1,590.58 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.52075,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 688.75 µs | 1,919.15 ops/sec | 1868 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.329459,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 413.08 µs | 2,924.97 ops/sec | 2903 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.403625,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 537.46 µs | 2,448.97 ops/sec | 2401 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.416042,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 569.04 µs | 2,443.04 ops/sec | 2359 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.714083,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 1.04 ms | 1,318.08 ops/sec | 1281 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.678917,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 886.67 µs | 1,420.19 ops/sec | 1395 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.405875,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 599.75 µs | 2,386.09 ops/sec | 2314 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.729292,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 907.5 µs | 1,349.67 ops/sec | 1329 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.331917,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 433.75 µs | 2,868.96 ops/sec | 2808 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.361709,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 427.75 µs | 2,719.65 ops/sec | 2699 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.797917,
            "unit": "ms",
            "range": "±2.83%",
            "extra": "p95 12.36 ms | 101.31 ops/sec | 100 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.480375,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 581.79 µs | 2,045.43 ops/sec | 2017 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.244333,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 287.79 µs | 4,034.28 ops/sec | 4001 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.354167,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 546.04 µs | 2,708.24 ops/sec | 2558 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.322271,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 360.71 µs | 3,036.08 ops/sec | 3020 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.390875,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 539.04 µs | 2,495.77 ops/sec | 2431 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.418667,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 529.13 µs | 2,287.46 ops/sec | 2232 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.729667,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 1.06 ms | 1,294.47 ops/sec | 1261 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.533937,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 3.05 ms | 383.76 ops/sec | 382 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.232416,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 4.05 ms | 299.54 ops/sec | 297 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.455292,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 492.87 µs | 2,163.07 ops/sec | 2159 samples"
          }
        ],
        "release": {
          "ref": "0.20.1-rc.1",
          "candidateVersion": "0.20.1-rc.1",
          "previousVersion": "0.20.0",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "5886c193343a773d636b6f0a126109a993f980a6b8958d33bd2af662d3392e8d"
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
            "value": 0.56425,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 1.31 ms | 1,665.89 ops/sec | 1466 samples"
          },
          {
            "name": "card",
            "value": 0.231833,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 394.96 µs | 4,167.37 ops/sec | 3869 samples"
          },
          {
            "name": "consts",
            "value": 0.156,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 404.96 µs | 5,923.62 ops/sec | 5237 samples"
          },
          {
            "name": "counter",
            "value": 0.828604,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 1.73 ms | 1,142.01 ops/sec | 1044 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.827917,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 1.3 ms | 1,165.75 ops/sec | 1108 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.381563,
            "unit": "ms",
            "range": "±4.09%",
            "extra": "p95 5.29 ms | 395.56 ops/sec | 366 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.454917,
            "unit": "ms",
            "range": "±1.59%",
            "extra": "p95 637.79 µs | 2,161.31 ops/sec | 2073 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.972375,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 1.46 ms | 994.62 ops/sec | 957 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.890771,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 1.6 ms | 1,067.25 ops/sec | 1000 samples"
          },
          {
            "name": "page",
            "value": 0.282563,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 442.96 µs | 3,475.22 ops/sec | 3324 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.000375,
            "unit": "ms",
            "range": "±2.23%",
            "extra": "p95 3.06 ms | 489.85 ops/sec | 472 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.858834,
            "unit": "ms",
            "range": "±3.16%",
            "extra": "p95 3.61 ms | 520.32 ops/sec | 489 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.632084,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 756.75 µs | 1,577.65 ops/sec | 1537 samples"
          },
          {
            "name": "typography",
            "value": 1.20875,
            "unit": "ms",
            "range": "±2.80%",
            "extra": "p95 2.51 ms | 783.18 ops/sec | 719 samples"
          },
          {
            "name": "use-memo",
            "value": 0.47825,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 1.36 ms | 2,110.07 ops/sec | 1688 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.367667,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 681.79 µs | 2,592.7 ops/sec | 2392 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.314646,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 528.87 µs | 3,091.94 ops/sec | 2918 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.978291,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 4.55 ms | 247 ops/sec | 245 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.230125,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 295.54 µs | 4,226.78 ops/sec | 4000 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.80825,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 2.25 ms | 544.57 ops/sec | 535 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 22.055416,
            "unit": "ms",
            "range": "±4.62%",
            "extra": "p95 28.53 ms | 44.32 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2419.614271,
            "unit": "ms",
            "range": "±6.71%",
            "extra": "p95 2.74 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.505917,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 10.95 ms | 114.57 ops/sec | 57 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.113542,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 1.83 ms | 869.95 ops/sec | 824 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.115042,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 3.1 ms | 464.24 ops/sec | 450 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.736605,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 1.12 ms | 1,317.86 ops/sec | 1258 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.155396,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 1.59 ms | 852.28 ops/sec | 832 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.777916,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 1.06 ms | 1,255.35 ops/sec | 1201 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.980792,
            "unit": "ms",
            "range": "±3.08%",
            "extra": "p95 1.68 ms | 972.71 ops/sec | 900 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.18848,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 2.71 ms | 455.86 ops/sec | 450 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.833875,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 1.11 ms | 1,178.47 ops/sec | 1152 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.43725,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 666 µs | 2,224.67 ops/sec | 2143 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 1.000833,
            "unit": "ms",
            "range": "±1.84%",
            "extra": "p95 1.73 ms | 968.38 ops/sec | 914 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.278375,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 403.58 µs | 3,450.36 ops/sec | 3286 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.553917,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 744.96 µs | 1,750.25 ops/sec | 1679 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.400208,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 495.08 µs | 2,435.97 ops/sec | 2361 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 1.039896,
            "unit": "ms",
            "range": "±2.76%",
            "extra": "p95 2.24 ms | 929.07 ops/sec | 842 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.539042,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 1.02 ms | 1,768.33 ops/sec | 1631 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.987833,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.39 ms | 985.71 ops/sec | 959 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.277542,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 394.33 µs | 3,487.49 ops/sec | 3341 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.568833,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 814.08 µs | 1,693.14 ops/sec | 1610 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.190375,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 314 µs | 4,952.27 ops/sec | 4331 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 1.090104,
            "unit": "ms",
            "range": "±1.59%",
            "extra": "p95 1.57 ms | 905.42 ops/sec | 874 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.659541,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 1.08 ms | 1,456.9 ops/sec | 1383 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 1.038833,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 1.55 ms | 930.3 ops/sec | 895 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.694979,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 1.75 ms | 1,347.62 ops/sec | 1216 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.437625,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 665.42 µs | 2,200.35 ops/sec | 2002 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.474833,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 578.71 µs | 2,075.53 ops/sec | 2014 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.502062,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 770.08 µs | 1,933.87 ops/sec | 1830 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.3165,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 2.32 ms | 745.67 ops/sec | 699 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.078333,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 1.64 ms | 903.4 ops/sec | 869 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.53275,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 823 µs | 1,827.44 ops/sec | 1757 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.925333,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 1.32 ms | 1,047.73 ops/sec | 1003 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.427583,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 535.96 µs | 2,293.1 ops/sec | 2243 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.467813,
            "unit": "ms",
            "range": "±3.07%",
            "extra": "p95 894.83 µs | 2,027.74 ops/sec | 1792 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 14.350167,
            "unit": "ms",
            "range": "±4.41%",
            "extra": "p95 20.81 ms | 66.25 ops/sec | 65 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.863,
            "unit": "ms",
            "range": "±6.03%",
            "extra": "p95 2.63 ms | 1,093.81 ops/sec | 851 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.335833,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 543.83 µs | 2,904.88 ops/sec | 2735 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.494042,
            "unit": "ms",
            "range": "±2.97%",
            "extra": "p95 1.29 ms | 1,902.91 ops/sec | 1651 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.420625,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 525.29 µs | 2,327.99 ops/sec | 2278 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.415542,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 523.08 µs | 2,351.19 ops/sec | 2295 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.576167,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 787.71 µs | 1,697.35 ops/sec | 1651 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.178,
            "unit": "ms",
            "range": "±2.00%",
            "extra": "p95 1.85 ms | 813.72 ops/sec | 777 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.595375,
            "unit": "ms",
            "range": "±3.84%",
            "extra": "p95 7.64 ms | 213.44 ops/sec | 203 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.411917,
            "unit": "ms",
            "range": "±3.78%",
            "extra": "p95 7.7 ms | 179.87 ops/sec | 175 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.610063,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 882.08 µs | 1,592.34 ops/sec | 1530 samples"
          }
        ],
        "release": {
          "ref": "0.20.1",
          "candidateVersion": "0.20.1",
          "previousVersion": "0.20.0",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "b1ecbaf200ee5143a63fc2a9f27c4e545a74648824642dc970d59d477647e31f"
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
            "value": 0.430895,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 813 µs | 2,193.85 ops/sec | 2038 samples"
          },
          {
            "name": "card",
            "value": 0.224125,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 432.79 µs | 4,227.83 ops/sec | 3848 samples"
          },
          {
            "name": "consts",
            "value": 0.196125,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 641.58 µs | 4,786.19 ops/sec | 3845 samples"
          },
          {
            "name": "counter",
            "value": 0.906187,
            "unit": "ms",
            "range": "±2.86%",
            "extra": "p95 1.93 ms | 1,115.04 ops/sec | 974 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7705,
            "unit": "ms",
            "range": "±3.70%",
            "extra": "p95 2.25 ms | 1,171.57 ops/sec | 996 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.238542,
            "unit": "ms",
            "range": "±4.81%",
            "extra": "p95 5.78 ms | 413.96 ops/sec | 365 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.452541,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 812.83 µs | 2,086.95 ops/sec | 1932 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.817625,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 1.27 ms | 1,197.06 ops/sec | 1125 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.725542,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 1.57 ms | 1,323.02 ops/sec | 1197 samples"
          },
          {
            "name": "page",
            "value": 0.258958,
            "unit": "ms",
            "range": "±2.15%",
            "extra": "p95 562.29 µs | 3,636.48 ops/sec | 3238 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.271395,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 3.68 ms | 437.4 ops/sec | 416 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.087125,
            "unit": "ms",
            "range": "±4.10%",
            "extra": "p95 4.82 ms | 466.7 ops/sec | 419 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.663521,
            "unit": "ms",
            "range": "±3.44%",
            "extra": "p95 1.81 ms | 1,417.36 ops/sec | 1222 samples"
          },
          {
            "name": "typography",
            "value": 1.032355,
            "unit": "ms",
            "range": "±3.51%",
            "extra": "p95 2.65 ms | 928.09 ops/sec | 816 samples"
          },
          {
            "name": "use-memo",
            "value": 0.289792,
            "unit": "ms",
            "range": "±2.59%",
            "extra": "p95 871.58 µs | 3,194.14 ops/sec | 2719 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.31925,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 791.5 µs | 2,971.58 ops/sec | 2713 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.328083,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 710.58 µs | 2,865.6 ops/sec | 2566 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.46075,
            "unit": "ms",
            "range": "±7.77%",
            "extra": "p95 11.4 ms | 197.15 ops/sec | 173 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.248083,
            "unit": "ms",
            "range": "±3.24%",
            "extra": "p95 866.08 µs | 3,720.72 ops/sec | 3063 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.995833,
            "unit": "ms",
            "range": "±5.40%",
            "extra": "p95 5.28 ms | 456.73 ops/sec | 396 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 25.750791,
            "unit": "ms",
            "range": "±4.21%",
            "extra": "p95 34.17 ms | 39.68 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2702.605688,
            "unit": "ms",
            "range": "±4.01%",
            "extra": "p95 2.97 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 16.121042,
            "unit": "ms",
            "range": "±12.31%",
            "extra": "p95 29.49 ms | 68.23 ops/sec | 31 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.3245,
            "unit": "ms",
            "range": "±4.74%",
            "extra": "p95 3.92 ms | 736.91 ops/sec | 587 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.761208,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 2.55 ms | 571.2 ops/sec | 547 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.614834,
            "unit": "ms",
            "range": "±2.00%",
            "extra": "p95 1.17 ms | 1,565.55 ops/sec | 1462 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.061041,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 1.61 ms | 932.44 ops/sec | 892 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.82525,
            "unit": "ms",
            "range": "±2.59%",
            "extra": "p95 1.64 ms | 1,172.57 ops/sec | 1069 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.023104,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 1.44 ms | 955.9 ops/sec | 928 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.376584,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 3.42 ms | 426.03 ops/sec | 411 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.779791,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 1.44 ms | 1,220.32 ops/sec | 1135 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.566312,
            "unit": "ms",
            "range": "±2.58%",
            "extra": "p95 1.22 ms | 1,709.2 ops/sec | 1502 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.783542,
            "unit": "ms",
            "range": "±2.27%",
            "extra": "p95 1.42 ms | 1,236.55 ops/sec | 1146 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.311709,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 554.75 µs | 3,070.74 ops/sec | 2829 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.660416,
            "unit": "ms",
            "range": "±2.23%",
            "extra": "p95 1.14 ms | 1,470.89 ops/sec | 1356 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.488125,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 1.15 ms | 1,918.98 ops/sec | 1709 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.872709,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 1.61 ms | 1,108.11 ops/sec | 1025 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.572,
            "unit": "ms",
            "range": "±5.43%",
            "extra": "p95 2.45 ms | 1,568.28 ops/sec | 1173 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.872166,
            "unit": "ms",
            "range": "±3.75%",
            "extra": "p95 2.53 ms | 1,040.77 ops/sec | 889 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2905,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 441.79 µs | 3,344.6 ops/sec | 3176 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.622291,
            "unit": "ms",
            "range": "±3.23%",
            "extra": "p95 1.22 ms | 1,542.56 ops/sec | 1382 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.20475,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 411.08 µs | 4,670.29 ops/sec | 4119 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 1.118167,
            "unit": "ms",
            "range": "±2.96%",
            "extra": "p95 2.32 ms | 854.24 ops/sec | 777 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.582,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 917.71 µs | 1,671.99 ops/sec | 1595 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.795334,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 1.09 ms | 1,234.4 ops/sec | 1205 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.568584,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 780.38 µs | 1,725.84 ops/sec | 1675 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.493542,
            "unit": "ms",
            "range": "±2.94%",
            "extra": "p95 1.16 ms | 1,935.78 ops/sec | 1693 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.497667,
            "unit": "ms",
            "range": "±2.10%",
            "extra": "p95 879.79 µs | 1,945.85 ops/sec | 1789 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.489875,
            "unit": "ms",
            "range": "±2.77%",
            "extra": "p95 1.09 ms | 1,922.2 ops/sec | 1705 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.605708,
            "unit": "ms",
            "range": "±7.69%",
            "extra": "p95 4.97 ms | 641.4 ops/sec | 455 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.263375,
            "unit": "ms",
            "range": "±5.08%",
            "extra": "p95 3.64 ms | 804.17 ops/sec | 641 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.500291,
            "unit": "ms",
            "range": "±3.16%",
            "extra": "p95 1.02 ms | 1,916.55 ops/sec | 1686 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 1.281375,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 2.21 ms | 788.96 ops/sec | 729 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.582541,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 1.31 ms | 1,656.96 ops/sec | 1453 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.508021,
            "unit": "ms",
            "range": "±3.62%",
            "extra": "p95 1.9 ms | 1,801.07 ops/sec | 1478 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 12.898333,
            "unit": "ms",
            "range": "±4.88%",
            "extra": "p95 18.67 ms | 73.41 ops/sec | 71 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.642459,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 1.14 ms | 1,488.74 ops/sec | 1386 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.313792,
            "unit": "ms",
            "range": "±2.11%",
            "extra": "p95 543.92 µs | 3,038.87 ops/sec | 2757 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.553458,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 1.22 ms | 1,733.48 ops/sec | 1532 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.484729,
            "unit": "ms",
            "range": "±2.76%",
            "extra": "p95 1.15 ms | 1,979.79 ops/sec | 1722 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.4485,
            "unit": "ms",
            "range": "±3.04%",
            "extra": "p95 968.33 µs | 2,103 ops/sec | 1861 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.573605,
            "unit": "ms",
            "range": "±3.65%",
            "extra": "p95 957.63 µs | 1,677.66 ops/sec | 1548 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.982354,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 1.62 ms | 977.74 ops/sec | 924 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.869209,
            "unit": "ms",
            "range": "±4.03%",
            "extra": "p95 5.96 ms | 258.24 ops/sec | 245 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.06175,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 6.25 ms | 199.15 ops/sec | 195 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.648583,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 1.12 ms | 1,495.63 ops/sec | 1359 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "889180d5e3b3b52b60b3fc197fbf8fdffcc936efe9a314297d6991a252855876"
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
            "value": 0.582104,
            "unit": "ms",
            "range": "±4.49%",
            "extra": "p95 2.29 ms | 1,533.15 ops/sec | 1170 samples"
          },
          {
            "name": "card",
            "value": 0.245062,
            "unit": "ms",
            "range": "±3.04%",
            "extra": "p95 878.04 µs | 3,698.24 ops/sec | 2984 samples"
          },
          {
            "name": "consts",
            "value": 0.180917,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 559.67 µs | 5,127.28 ops/sec | 4324 samples"
          },
          {
            "name": "counter",
            "value": 0.903833,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 1.75 ms | 1,068.48 ops/sec | 987 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.004687,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 1.58 ms | 962.69 ops/sec | 914 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.717125,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 4.68 ms | 349.54 ops/sec | 333 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.518959,
            "unit": "ms",
            "range": "±3.00%",
            "extra": "p95 1.57 ms | 1,762.81 ops/sec | 1498 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.830292,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 1.66 ms | 1,145 ops/sec | 1051 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.765083,
            "unit": "ms",
            "range": "±3.49%",
            "extra": "p95 1.48 ms | 1,257.79 ops/sec | 1141 samples"
          },
          {
            "name": "page",
            "value": 0.311208,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 979.96 µs | 2,986.27 ops/sec | 2545 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.563833,
            "unit": "ms",
            "range": "±3.21%",
            "extra": "p95 4.51 ms | 383.46 ops/sec | 361 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.310916,
            "unit": "ms",
            "range": "±3.73%",
            "extra": "p95 4.71 ms | 407.54 ops/sec | 375 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.760583,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 1.27 ms | 1,271.36 ops/sec | 1198 samples"
          },
          {
            "name": "typography",
            "value": 1.154104,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 2.05 ms | 821.5 ops/sec | 774 samples"
          },
          {
            "name": "use-memo",
            "value": 0.314417,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 522.38 µs | 3,056.8 ops/sec | 2839 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.326125,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 515.5 µs | 2,974.41 ops/sec | 2786 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.32675,
            "unit": "ms",
            "range": "±3.10%",
            "extra": "p95 980.17 µs | 2,843 ops/sec | 2369 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.984063,
            "unit": "ms",
            "range": "±2.42%",
            "extra": "p95 7.08 ms | 195.06 ops/sec | 192 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.297417,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 845.58 µs | 3,143.64 ops/sec | 2722 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.296291,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 3.56 ms | 430.28 ops/sec | 414 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 23.223876,
            "unit": "ms",
            "range": "±2.86%",
            "extra": "p95 28.76 ms | 43.29 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2782.523292,
            "unit": "ms",
            "range": "±4.44%",
            "extra": "p95 3.11 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.763708,
            "unit": "ms",
            "range": "±5.31%",
            "extra": "p95 12.15 ms | 99.98 ops/sec | 51 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.945833,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 1.3 ms | 1,037.94 ops/sec | 973 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.789917,
            "unit": "ms",
            "range": "±4.70%",
            "extra": "p95 4.05 ms | 529.51 ops/sec | 478 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.826375,
            "unit": "ms",
            "range": "±2.63%",
            "extra": "p95 1.79 ms | 1,171.74 ops/sec | 1048 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.334021,
            "unit": "ms",
            "range": "±4.14%",
            "extra": "p95 3.84 ms | 707.29 ops/sec | 612 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.949625,
            "unit": "ms",
            "range": "±3.48%",
            "extra": "p95 1.51 ms | 1,022.23 ops/sec | 960 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.311125,
            "unit": "ms",
            "range": "±4.02%",
            "extra": "p95 3.39 ms | 735.02 ops/sec | 626 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.265333,
            "unit": "ms",
            "range": "±2.63%",
            "extra": "p95 3.59 ms | 425.7 ops/sec | 409 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.795104,
            "unit": "ms",
            "range": "±1.84%",
            "extra": "p95 1.04 ms | 1,222.43 ops/sec | 1184 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.485292,
            "unit": "ms",
            "range": "±1.59%",
            "extra": "p95 855.87 µs | 1,997.38 ops/sec | 1863 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 1.002896,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 1.94 ms | 955.05 ops/sec | 884 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.374229,
            "unit": "ms",
            "range": "±2.25%",
            "extra": "p95 1.03 ms | 2,490.34 ops/sec | 2140 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.794167,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 1.33 ms | 1,215.35 ops/sec | 1145 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.447208,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 649.75 µs | 2,165.95 ops/sec | 2080 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.878167,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 1.87 ms | 1,085.47 ops/sec | 971 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.670375,
            "unit": "ms",
            "range": "±3.88%",
            "extra": "p95 2.33 ms | 1,394.97 ops/sec | 1102 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 1.206542,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 2.21 ms | 818.02 ops/sec | 756 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.37798,
            "unit": "ms",
            "range": "±3.09%",
            "extra": "p95 1.07 ms | 2,475.35 ops/sec | 2074 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.820625,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 1.67 ms | 1,189.31 ops/sec | 1066 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.219979,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 541.92 µs | 4,261.22 ops/sec | 3762 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 1.079833,
            "unit": "ms",
            "range": "±4.81%",
            "extra": "p95 3.93 ms | 822.06 ops/sec | 676 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.543125,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 1.4 ms | 1,697.97 ops/sec | 1516 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.954395,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 1.64 ms | 1,004.9 ops/sec | 942 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.867542,
            "unit": "ms",
            "range": "±4.32%",
            "extra": "p95 2.46 ms | 1,115.09 ops/sec | 947 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.6635,
            "unit": "ms",
            "range": "±4.66%",
            "extra": "p95 2.19 ms | 1,405.37 ops/sec | 1069 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.620917,
            "unit": "ms",
            "range": "±3.92%",
            "extra": "p95 2.16 ms | 1,479.81 ops/sec | 1190 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.528666,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 998.04 µs | 1,784.56 ops/sec | 1647 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.020833,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 2.2 ms | 924.7 ops/sec | 853 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.004333,
            "unit": "ms",
            "range": "±5.35%",
            "extra": "p95 4.08 ms | 862.4 ops/sec | 677 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.553208,
            "unit": "ms",
            "range": "±4.31%",
            "extra": "p95 1.64 ms | 1,628.94 ops/sec | 1340 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 1.419438,
            "unit": "ms",
            "range": "±3.21%",
            "extra": "p95 2.91 ms | 690.36 ops/sec | 620 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.685105,
            "unit": "ms",
            "range": "±3.49%",
            "extra": "p95 2.13 ms | 1,387.63 ops/sec | 1144 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.681708,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 1.52 ms | 1,400.81 ops/sec | 1237 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 21.68802,
            "unit": "ms",
            "range": "±6.50%",
            "extra": "p95 33.94 ms | 47.08 ops/sec | 64 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.616208,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.35 ms | 1,529.53 ops/sec | 1389 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.310813,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 517.21 µs | 3,096.78 ops/sec | 2822 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.614417,
            "unit": "ms",
            "range": "±5.64%",
            "extra": "p95 2.59 ms | 1,449.11 ops/sec | 1025 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.610958,
            "unit": "ms",
            "range": "±4.09%",
            "extra": "p95 2.18 ms | 1,544.22 ops/sec | 1247 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.63027,
            "unit": "ms",
            "range": "±3.41%",
            "extra": "p95 1.92 ms | 1,501.1 ops/sec | 1248 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.804666,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 1.82 ms | 1,182.91 ops/sec | 1047 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.304166,
            "unit": "ms",
            "range": "±3.43%",
            "extra": "p95 3.11 ms | 732.83 ops/sec | 655 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.949313,
            "unit": "ms",
            "range": "±5.26%",
            "extra": "p95 10.53 ms | 192.72 ops/sec | 176 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.693125,
            "unit": "ms",
            "range": "±5.49%",
            "extra": "p95 11.79 ms | 159.7 ops/sec | 147 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.665208,
            "unit": "ms",
            "range": "±3.74%",
            "extra": "p95 1.94 ms | 1,390.41 ops/sec | 1185 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "1ef7eb37eaf407a8faef5cdb79a0def728002bdc1ae646e11ed6c91671032e45"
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
            "value": 0.415896,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 597.75 µs | 2,328.21 ops/sec | 2270 samples"
          },
          {
            "name": "card",
            "value": 0.214833,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 364.13 µs | 4,475.3 ops/sec | 4180 samples"
          },
          {
            "name": "consts",
            "value": 0.133875,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 191.58 µs | 7,199.94 ops/sec | 6937 samples"
          },
          {
            "name": "counter",
            "value": 0.630834,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 1.07 ms | 1,517.59 ops/sec | 1451 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.844292,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 1.25 ms | 1,156.46 ops/sec | 1113 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.101333,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 2.9 ms | 467.75 ops/sec | 457 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.387958,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 591.46 µs | 2,452.33 ops/sec | 2364 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.68698,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 1.01 ms | 1,396.01 ops/sec | 1356 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.621208,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 840.04 µs | 1,558.53 ops/sec | 1532 samples"
          },
          {
            "name": "page",
            "value": 0.21175,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 282.54 µs | 4,525.5 ops/sec | 4431 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.60325,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 2.14 ms | 613.38 ops/sec | 602 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.48677,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.9 ms | 655.59 ops/sec | 648 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.518875,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 712.87 µs | 1,854.29 ops/sec | 1821 samples"
          },
          {
            "name": "typography",
            "value": 1.084438,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 1.9 ms | 868.78 ops/sec | 818 samples"
          },
          {
            "name": "use-memo",
            "value": 0.264083,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 432.58 µs | 3,644.81 ops/sec | 3474 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2915,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 408.54 µs | 3,347.34 ops/sec | 3272 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.237916,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 321.96 µs | 4,031.55 ops/sec | 3946 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.923896,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 4.76 ms | 254.92 ops/sec | 252 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.228125,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 337.96 µs | 4,251.1 ops/sec | 4043 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.597125,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 2.19 ms | 613 ops/sec | 601 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 18.42475,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 20.14 ms | 54.3 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2115.872188,
            "unit": "ms",
            "range": "±4.03%",
            "extra": "p95 2.4 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.34298,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 9.41 ms | 119.11 ops/sec | 60 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.064479,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 2.19 ms | 897.58 ops/sec | 824 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.300792,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 1.72 ms | 749.62 ops/sec | 739 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.506583,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 694 µs | 1,897.55 ops/sec | 1859 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.805041,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 1.1 ms | 1,195.88 ops/sec | 1178 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.6615,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 859.42 µs | 1,487.49 ops/sec | 1461 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.1925,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 1.77 ms | 821.13 ops/sec | 782 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.925542,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 2.55 ms | 509.53 ops/sec | 499 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.697041,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 969.71 µs | 1,399.89 ops/sec | 1342 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.35602,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 501.79 µs | 2,719.47 ops/sec | 2622 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.848479,
            "unit": "ms",
            "range": "±3.82%",
            "extra": "p95 2.54 ms | 1,112.23 ops/sec | 936 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.274791,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 385.79 µs | 3,549.72 ops/sec | 3441 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.562209,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 811.63 µs | 1,743.97 ops/sec | 1683 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.387084,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 552.37 µs | 2,506.04 ops/sec | 2439 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.76275,
            "unit": "ms",
            "range": "±3.20%",
            "extra": "p95 1.74 ms | 1,232.39 ops/sec | 1094 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.6,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 1.59 ms | 1,582.66 ops/sec | 1380 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.779,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 1.25 ms | 1,237.07 ops/sec | 1175 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.266417,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 417.46 µs | 3,636.92 ops/sec | 3477 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.566875,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 802.5 µs | 1,726.17 ops/sec | 1677 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.187542,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 254.67 µs | 5,198.92 ops/sec | 4990 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.88925,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 1.21 ms | 1,106.99 ops/sec | 1082 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.491,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 636.5 µs | 1,983.57 ops/sec | 1943 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.768125,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 1.12 ms | 1,270.88 ops/sec | 1223 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.586563,
            "unit": "ms",
            "range": "±2.15%",
            "extra": "p95 1.11 ms | 1,616.3 ops/sec | 1490 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.461833,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 671.58 µs | 2,179.35 ops/sec | 2061 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.409229,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 562.04 µs | 2,371.95 ops/sec | 2310 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.420354,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 639.46 µs | 2,306.66 ops/sec | 2222 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.888417,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 1.37 ms | 1,092.12 ops/sec | 1031 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.037375,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 1.4 ms | 981.62 ops/sec | 949 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.457708,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 672.5 µs | 2,158.08 ops/sec | 2089 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.922667,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 1.31 ms | 1,078.54 ops/sec | 1037 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.394417,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 513.29 µs | 2,488.67 ops/sec | 2443 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.479021,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 639.71 µs | 2,072.49 ops/sec | 2026 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 13.279375,
            "unit": "ms",
            "range": "±4.84%",
            "extra": "p95 17.75 ms | 75.02 ops/sec | 73 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.551375,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 711.33 µs | 1,786.99 ops/sec | 1753 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.282917,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 435.54 µs | 3,458.79 ops/sec | 3351 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.431021,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 604.42 µs | 2,316.91 ops/sec | 2256 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.435209,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 721.29 µs | 2,252.85 ops/sec | 2087 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.412063,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 585.92 µs | 2,413.3 ops/sec | 2356 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.512709,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 713.92 µs | 1,921.64 ops/sec | 1865 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.928625,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 1.55 ms | 1,053.91 ops/sec | 990 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.026166,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 6.02 ms | 246.89 ops/sec | 238 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.77073,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 6.09 ms | 210.05 ops/sec | 204 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.516667,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 682.67 µs | 1,878 ops/sec | 1851 samples"
          }
        ],
        "release": {
          "ref": "0.20.2",
          "candidateVersion": "0.20.2",
          "previousVersion": "0.20.1",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "226173033acf9b68b1a0d7fe20da79ef165df6eff0a66f7483b59b5f174e1e55"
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
            "value": 0.608416,
            "unit": "ms",
            "range": "±3.38%",
            "extra": "p95 2.04 ms | 1,573.99 ops/sec | 1295 samples"
          },
          {
            "name": "card",
            "value": 0.215333,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 331.71 µs | 4,430.96 ops/sec | 4221 samples"
          },
          {
            "name": "consts",
            "value": 0.145667,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 205.17 µs | 6,620.66 ops/sec | 6427 samples"
          },
          {
            "name": "counter",
            "value": 0.75075,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 942.75 µs | 1,316.8 ops/sec | 1293 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.878584,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 1.29 ms | 1,113.68 ops/sec | 1080 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.288021,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 2.87 ms | 430.46 ops/sec | 422 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.481167,
            "unit": "ms",
            "range": "±1.98%",
            "extra": "p95 966.83 µs | 1,958.86 ops/sec | 1797 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.879041,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 1.22 ms | 1,114.41 ops/sec | 1085 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.791708,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 1.07 ms | 1,248.21 ops/sec | 1217 samples"
          },
          {
            "name": "page",
            "value": 0.306333,
            "unit": "ms",
            "range": "±2.69%",
            "extra": "p95 1.14 ms | 2,987.5 ops/sec | 2423 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.981167,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 2.64 ms | 497.37 ops/sec | 487 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.027334,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 2.5 ms | 496.48 ops/sec | 490 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.654625,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 826.25 µs | 1,521.39 ops/sec | 1497 samples"
          },
          {
            "name": "typography",
            "value": 1.066833,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 1.35 ms | 932.52 ops/sec | 917 samples"
          },
          {
            "name": "use-memo",
            "value": 0.263646,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 525.71 µs | 3,533.51 ops/sec | 3296 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.302875,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 419.42 µs | 3,222.63 ops/sec | 3160 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.306145,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 472.5 µs | 3,156.76 ops/sec | 3014 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.910916,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 6.02 ms | 201.01 ops/sec | 200 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.261542,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 525.25 µs | 3,660.85 ops/sec | 3335 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.68125,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 2.73 ms | 562.94 ops/sec | 528 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 22.140771,
            "unit": "ms",
            "range": "±4.18%",
            "extra": "p95 29.11 ms | 46.37 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2110.509187,
            "unit": "ms",
            "range": "±4.77%",
            "extra": "p95 2.41 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.736479,
            "unit": "ms",
            "range": "±3.00%",
            "extra": "p95 11.11 ms | 112.75 ops/sec | 56 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.874375,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 1.29 ms | 1,102.05 ops/sec | 1068 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.827666,
            "unit": "ms",
            "range": "±4.06%",
            "extra": "p95 5.47 ms | 354.38 ops/sec | 319 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.710855,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 1.33 ms | 1,358.97 ops/sec | 1246 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.046542,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 1.48 ms | 931.98 ops/sec | 902 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.8,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 1.16 ms | 1,213.47 ops/sec | 1173 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.265083,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 1.79 ms | 789.63 ops/sec | 761 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.4,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 3.09 ms | 411.76 ops/sec | 403 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.802667,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 1.13 ms | 1,218.5 ops/sec | 1183 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.409416,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 631.25 µs | 2,367.02 ops/sec | 2274 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.808021,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 1.05 ms | 1,223.01 ops/sec | 1204 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.343104,
            "unit": "ms",
            "range": "±2.48%",
            "extra": "p95 1.02 ms | 2,712.15 ops/sec | 2310 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.611542,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 908.29 µs | 1,596.33 ops/sec | 1529 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.459458,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 700.96 µs | 2,107.58 ops/sec | 2032 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.838958,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 1.16 ms | 1,166.09 ops/sec | 1133 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.517104,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 969.5 µs | 1,847.14 ops/sec | 1718 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.903834,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 1.23 ms | 1,081.69 ops/sec | 1059 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.282104,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 395.37 µs | 3,425.25 ops/sec | 3342 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.610771,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 821.46 µs | 1,608.11 ops/sec | 1578 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.19225,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 374.21 µs | 4,837.56 ops/sec | 4453 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 1.099541,
            "unit": "ms",
            "range": "±2.80%",
            "extra": "p95 2.25 ms | 882.4 ops/sec | 806 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.58875,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 835.88 µs | 1,666.07 ops/sec | 1614 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.864313,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 1.25 ms | 1,131.89 ops/sec | 1082 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.627667,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 916.42 µs | 1,566.8 ops/sec | 1510 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.443541,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 664.75 µs | 2,190.47 ops/sec | 2105 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.491229,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 686.46 µs | 1,999.7 ops/sec | 1948 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.492958,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 739.79 µs | 1,975.69 ops/sec | 1877 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.974541,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 1.37 ms | 1,010.93 ops/sec | 981 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.968208,
            "unit": "ms",
            "range": "±2.65%",
            "extra": "p95 2.01 ms | 955 ops/sec | 874 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.521042,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 1.06 ms | 1,811.6 ops/sec | 1634 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.967042,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 1.28 ms | 1,020.78 ops/sec | 1001 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.520917,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 1.05 ms | 1,821.3 ops/sec | 1623 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.646125,
            "unit": "ms",
            "range": "±2.10%",
            "extra": "p95 1.28 ms | 1,511.46 ops/sec | 1364 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 13.974604,
            "unit": "ms",
            "range": "±4.24%",
            "extra": "p95 19.97 ms | 69.18 ops/sec | 68 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.849833,
            "unit": "ms",
            "range": "±3.98%",
            "extra": "p95 2.54 ms | 1,141.79 ops/sec | 930 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.326521,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 811.87 µs | 2,890.17 ops/sec | 2516 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.475875,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 698.33 µs | 2,057.87 ops/sec | 1991 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.495625,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 1.23 ms | 1,875.52 ops/sec | 1632 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.50498,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 1.04 ms | 1,865.51 ops/sec | 1672 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.65225,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 949.71 µs | 1,510.56 ops/sec | 1440 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.078437,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 1.48 ms | 914.19 ops/sec | 886 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.770292,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 4.5 ms | 263.77 ops/sec | 262 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.939625,
            "unit": "ms",
            "range": "±2.25%",
            "extra": "p95 6.67 ms | 198.07 ops/sec | 195 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.621771,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 887.75 µs | 1,571.89 ops/sec | 1516 samples"
          }
        ],
        "release": {
          "ref": "0.20.3-rc.1",
          "candidateVersion": "0.20.3-rc.1",
          "previousVersion": "0.20.2",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "462c3c08cde6ff23f17200a450b2c679324d364457e6048bda8cbdd39d3aa7de"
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
            "value": 0.479666,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 719.75 µs | 2,009.05 ops/sec | 1910 samples"
          },
          {
            "name": "card",
            "value": 0.250146,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 553.71 µs | 3,742.05 ops/sec | 3296 samples"
          },
          {
            "name": "consts",
            "value": 0.17527,
            "unit": "ms",
            "range": "±2.15%",
            "extra": "p95 525.96 µs | 5,235.58 ops/sec | 4318 samples"
          },
          {
            "name": "counter",
            "value": 1.164042,
            "unit": "ms",
            "range": "±4.22%",
            "extra": "p95 3.14 ms | 837.52 ops/sec | 686 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.842416,
            "unit": "ms",
            "range": "±2.16%",
            "extra": "p95 1.35 ms | 1,133.02 ops/sec | 1071 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.24925,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 2.7 ms | 435.35 ops/sec | 428 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.469042,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 1.22 ms | 1,974.08 ops/sec | 1754 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.886354,
            "unit": "ms",
            "range": "±3.22%",
            "extra": "p95 2.02 ms | 1,049.05 ops/sec | 946 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.790271,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 1.3 ms | 1,213.48 ops/sec | 1144 samples"
          },
          {
            "name": "page",
            "value": 0.257563,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 315.13 µs | 3,810.65 ops/sec | 3730 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.981229,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 2.24 ms | 503.54 ops/sec | 500 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.882,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 2.18 ms | 531.2 ops/sec | 529 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.635334,
            "unit": "ms",
            "range": "±3.08%",
            "extra": "p95 1.86 ms | 1,452.89 ops/sec | 1284 samples"
          },
          {
            "name": "typography",
            "value": 0.965479,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 1.1 ms | 1,020.4 ops/sec | 1006 samples"
          },
          {
            "name": "use-memo",
            "value": 0.285917,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 340.37 µs | 3,441.54 ops/sec | 3402 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.298292,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 345.71 µs | 3,289.45 ops/sec | 3259 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.266875,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 308.54 µs | 3,672.92 ops/sec | 3636 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.130041,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 4.44 ms | 240.06 ops/sec | 239 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.244083,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 323.83 µs | 3,967.37 ops/sec | 3773 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.854875,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 2.31 ms | 528.79 ops/sec | 524 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 19.794812,
            "unit": "ms",
            "range": "±3.78%",
            "extra": "p95 26.59 ms | 48.88 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2378.862,
            "unit": "ms",
            "range": "±4.30%",
            "extra": "p95 2.62 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.664542,
            "unit": "ms",
            "range": "±7.15%",
            "extra": "p95 17.18 ms | 95.29 ops/sec | 46 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.365917,
            "unit": "ms",
            "range": "±2.80%",
            "extra": "p95 2.71 ms | 725.93 ops/sec | 667 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.266291,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 3.96 ms | 432.94 ops/sec | 409 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.864833,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 1.7 ms | 1,157.54 ops/sec | 1047 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.634458,
            "unit": "ms",
            "range": "±5.13%",
            "extra": "p95 4.17 ms | 592.72 ops/sec | 487 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.790541,
            "unit": "ms",
            "range": "±4.20%",
            "extra": "p95 2.29 ms | 1,152.21 ops/sec | 993 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.086833,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 2 ms | 858.87 ops/sec | 806 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.397792,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 3.16 ms | 408.3 ops/sec | 403 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.755417,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 945 µs | 1,293.86 ops/sec | 1271 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.39127,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 525.5 µs | 2,474.08 ops/sec | 2416 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.806667,
            "unit": "ms",
            "range": "±2.69%",
            "extra": "p95 1.52 ms | 1,175.03 ops/sec | 1086 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.294417,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 694.88 µs | 3,213.06 ops/sec | 2880 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.560271,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 709.75 µs | 1,730.9 ops/sec | 1672 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.423687,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 600.46 µs | 2,273.98 ops/sec | 2164 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.762834,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 896.5 µs | 1,286.58 ops/sec | 1269 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.45525,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 571.58 µs | 2,147.2 ops/sec | 2116 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.794667,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 900.92 µs | 1,243.57 ops/sec | 1237 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.258959,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 303.54 µs | 3,785.38 ops/sec | 3737 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.566333,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 675.5 µs | 1,736.15 ops/sec | 1718 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.194375,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 263.54 µs | 5,004.23 ops/sec | 4881 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 1.025333,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 1.2 ms | 965.72 ops/sec | 957 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.580958,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 664.5 µs | 1,709.78 ops/sec | 1693 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.85625,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 1.16 ms | 1,135.28 ops/sec | 1089 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.553208,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 662.37 µs | 1,765.13 ops/sec | 1727 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3995,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 438.71 µs | 2,482.43 ops/sec | 2475 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.441062,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 492.79 µs | 2,241.71 ops/sec | 2228 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.436708,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 494.29 µs | 2,263.49 ops/sec | 2249 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.934438,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 1.25 ms | 1,042.5 ops/sec | 1026 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.896355,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 1.03 ms | 1,100.71 ops/sec | 1094 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.488083,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 714.08 µs | 1,991.32 ops/sec | 1941 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.945251,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 1.36 ms | 1,026.01 ops/sec | 1008 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.459313,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 811.54 µs | 2,066.5 ops/sec | 1910 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.524291,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 715.75 µs | 1,860.29 ops/sec | 1756 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 12.31225,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 13.41 ms | 80.43 ops/sec | 81 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.6095,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 708.5 µs | 1,620.32 ops/sec | 1609 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2935,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 404.17 µs | 3,274.28 ops/sec | 3059 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.478541,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 566.83 µs | 2,069.32 ops/sec | 2041 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.468625,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 553.92 µs | 2,113.58 ops/sec | 2093 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.483458,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 570 µs | 2,049.08 ops/sec | 2024 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.575916,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 691.71 µs | 1,705.06 ops/sec | 1677 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.056875,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 2.5 ms | 878.38 ops/sec | 801 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.555875,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 3.89 ms | 278.64 ops/sec | 278 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.69575,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 5.19 ms | 210.59 ops/sec | 210 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.61975,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 754.29 µs | 1,586.3 ops/sec | 1565 samples"
          }
        ],
        "release": {
          "ref": "0.20.3",
          "candidateVersion": "0.20.3",
          "previousVersion": "0.20.2",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "5cd80a72f18866403a8fd9742caec73aedeb9d99d787ca8b6a257ae65fa057c8"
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
            "value": 0.5485,
            "unit": "ms",
            "range": "±2.65%",
            "extra": "p95 1.21 ms | 1,725.18 ops/sec | 1542 samples"
          },
          {
            "name": "card",
            "value": 0.240687,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 444.08 µs | 3,959.98 ops/sec | 3646 samples"
          },
          {
            "name": "consts",
            "value": 0.163417,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 453.38 µs | 5,767.19 ops/sec | 5060 samples"
          },
          {
            "name": "counter",
            "value": 0.7825,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 1.24 ms | 1,235.62 ops/sec | 1193 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.905375,
            "unit": "ms",
            "range": "±3.19%",
            "extra": "p95 1.54 ms | 1,056.71 ops/sec | 978 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.56075,
            "unit": "ms",
            "range": "±4.01%",
            "extra": "p95 5.23 ms | 369.17 ops/sec | 341 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.467959,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 839.04 µs | 2,042.09 ops/sec | 1909 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.850895,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 1.28 ms | 1,135.73 ops/sec | 1096 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.800542,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 1.21 ms | 1,211.31 ops/sec | 1172 samples"
          },
          {
            "name": "page",
            "value": 0.259771,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 470.08 µs | 3,696.64 ops/sec | 3488 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.051166,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 2.81 ms | 479.21 ops/sec | 463 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.249959,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 5.07 ms | 419.17 ops/sec | 391 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.66,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 993.08 µs | 1,472.86 ops/sec | 1435 samples"
          },
          {
            "name": "typography",
            "value": 1.145854,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 1.65 ms | 851.16 ops/sec | 830 samples"
          },
          {
            "name": "use-memo",
            "value": 0.308541,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 512.88 µs | 3,129.42 ops/sec | 2978 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.324646,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 690.75 µs | 2,909.27 ops/sec | 2660 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.287562,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 531.04 µs | 3,307.96 ops/sec | 3074 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.274667,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 4.95 ms | 231.21 ops/sec | 231 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.247063,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 486.46 µs | 3,833.31 ops/sec | 3482 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.180583,
            "unit": "ms",
            "range": "±3.88%",
            "extra": "p95 5.19 ms | 431.75 ops/sec | 395 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 23.285834,
            "unit": "ms",
            "range": "±4.06%",
            "extra": "p95 32.54 ms | 41.87 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2612.887958,
            "unit": "ms",
            "range": "±4.70%",
            "extra": "p95 3.05 s | 0.38 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 11.944292,
            "unit": "ms",
            "range": "±4.76%",
            "extra": "p95 16.44 ms | 81.36 ops/sec | 40 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.10177,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 1.81 ms | 878.99 ops/sec | 826 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 2.056979,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 3.58 ms | 483.45 ops/sec | 458 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.756167,
            "unit": "ms",
            "range": "±2.05%",
            "extra": "p95 1.4 ms | 1,277.15 ops/sec | 1187 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.21475,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 1.81 ms | 805.35 ops/sec | 768 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.835126,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 1.44 ms | 1,133.04 ops/sec | 1064 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.206584,
            "unit": "ms",
            "range": "±2.11%",
            "extra": "p95 2.02 ms | 795.93 ops/sec | 754 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.545084,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 3.57 ms | 391.15 ops/sec | 379 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.876937,
            "unit": "ms",
            "range": "±2.06%",
            "extra": "p95 1.51 ms | 1,102.07 ops/sec | 1032 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.485188,
            "unit": "ms",
            "range": "±2.80%",
            "extra": "p95 1.48 ms | 1,904.29 ops/sec | 1626 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.918458,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 1.7 ms | 1,042.22 ops/sec | 962 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.326959,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 810.5 µs | 2,825.21 ops/sec | 2490 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.651958,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 1.25 ms | 1,455.77 ops/sec | 1350 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.454959,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 731.04 µs | 2,103.85 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.821083,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 1.33 ms | 1,159.06 ops/sec | 1111 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.5605,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 892.92 µs | 1,765.97 ops/sec | 1666 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.955417,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 1.45 ms | 1,026.01 ops/sec | 983 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.282855,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 490.92 µs | 3,360.55 ops/sec | 3178 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.717708,
            "unit": "ms",
            "range": "±2.85%",
            "extra": "p95 1.9 ms | 1,301.02 ops/sec | 1127 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.208188,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 385 µs | 4,600 ops/sec | 4290 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 1.163959,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 1.99 ms | 839.04 ops/sec | 787 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.679084,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 1.18 ms | 1,407.61 ops/sec | 1307 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.91075,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 1.43 ms | 1,061.93 ops/sec | 1025 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.630917,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 1.03 ms | 1,521.66 ops/sec | 1455 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.441375,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 709.54 µs | 2,185.83 ops/sec | 2095 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.496292,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 790.08 µs | 1,941.77 ops/sec | 1865 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.504959,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 1.19 ms | 1,848.36 ops/sec | 1641 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.246646,
            "unit": "ms",
            "range": "±3.32%",
            "extra": "p95 2.93 ms | 772.3 ops/sec | 688 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.05225,
            "unit": "ms",
            "range": "±3.99%",
            "extra": "p95 3.06 ms | 874.02 ops/sec | 758 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.571959,
            "unit": "ms",
            "range": "±4.42%",
            "extra": "p95 1.99 ms | 1,606.96 ops/sec | 1285 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 1.013792,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 1.62 ms | 946.86 ops/sec | 909 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.472917,
            "unit": "ms",
            "range": "±3.31%",
            "extra": "p95 925.04 µs | 1,998.04 ops/sec | 1786 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.48375,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 830.29 µs | 1,991.06 ops/sec | 1890 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 13.418709,
            "unit": "ms",
            "range": "±5.71%",
            "extra": "p95 20.78 ms | 71.8 ops/sec | 70 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.639042,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 1.28 ms | 1,466.64 ops/sec | 1336 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.311833,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 607.62 µs | 3,063.25 ops/sec | 2798 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.484583,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 874.54 µs | 1,985.12 ops/sec | 1852 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.46423,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 783.67 µs | 2,080.8 ops/sec | 1992 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.454041,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 756.54 µs | 2,120.55 ops/sec | 2031 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.559875,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 885.71 µs | 1,731.09 ops/sec | 1665 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.994729,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 1.48 ms | 984.45 ops/sec | 954 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.751958,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 4.37 ms | 264.75 ops/sec | 263 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.98173,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 5.83 ms | 199.15 ops/sec | 198 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.668625,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 1.23 ms | 1,425.87 ops/sec | 1337 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.1",
          "candidateVersion": "0.20.4-rc.1",
          "previousVersion": "0.20.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "6e1f4298564400e2e3b2209ea94053e4a33180c617e7aa1d708926cb64ea168d"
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
            "value": 0.436188,
            "unit": "ms",
            "range": "±1.84%",
            "extra": "p95 812.08 µs | 2,118.96 ops/sec | 1960 samples"
          },
          {
            "name": "card",
            "value": 0.20925,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 350.29 µs | 4,545.14 ops/sec | 4267 samples"
          },
          {
            "name": "consts",
            "value": 0.134208,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 161.67 µs | 7,243.59 ops/sec | 7158 samples"
          },
          {
            "name": "counter",
            "value": 0.721709,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 1.04 ms | 1,393.52 ops/sec | 1330 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.886416,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 1.48 ms | 1,102.94 ops/sec | 1041 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.533958,
            "unit": "ms",
            "range": "±5.63%",
            "extra": "p95 5.52 ms | 372.95 ops/sec | 333 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.534105,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 1.03 ms | 1,802.59 ops/sec | 1646 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.001375,
            "unit": "ms",
            "range": "±3.51%",
            "extra": "p95 2.74 ms | 944.82 ops/sec | 817 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.740917,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 1.57 ms | 1,273.7 ops/sec | 1159 samples"
          },
          {
            "name": "page",
            "value": 0.243958,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 428.29 µs | 3,900.2 ops/sec | 3675 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.681416,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 2.37 ms | 577.26 ops/sec | 565 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.568834,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 2.41 ms | 612.78 ops/sec | 595 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.694667,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 1.19 ms | 1,382.56 ops/sec | 1305 samples"
          },
          {
            "name": "typography",
            "value": 1.114083,
            "unit": "ms",
            "range": "±3.21%",
            "extra": "p95 2.22 ms | 871.99 ops/sec | 783 samples"
          },
          {
            "name": "use-memo",
            "value": 0.308875,
            "unit": "ms",
            "range": "±2.11%",
            "extra": "p95 834.46 µs | 2,968.58 ops/sec | 2578 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.307855,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 518.63 µs | 3,120.95 ops/sec | 2934 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.276916,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 593.83 µs | 3,343.88 ops/sec | 2983 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.886167,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 4.41 ms | 259.6 ops/sec | 258 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.22373,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 308.25 µs | 4,296.58 ops/sec | 4206 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.616667,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 2.07 ms | 617.92 ops/sec | 609 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 20.611999,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 23.72 ms | 47.9 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3152.984709,
            "unit": "ms",
            "range": "±6.23%",
            "extra": "p95 3.45 s | 0.32 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 10.209896,
            "unit": "ms",
            "range": "±3.25%",
            "extra": "p95 12.17 ms | 99.47 ops/sec | 50 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.959167,
            "unit": "ms",
            "range": "±1.85%",
            "extra": "p95 1.64 ms | 999.28 ops/sec | 943 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.670583,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 3.28 ms | 587.02 ops/sec | 531 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.526125,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 857.96 µs | 1,773.94 ops/sec | 1683 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.888959,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 1.92 ms | 1,018.23 ops/sec | 925 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.728583,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 1.91 ms | 1,242.84 ops/sec | 1073 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 1.317208,
            "unit": "ms",
            "range": "±3.72%",
            "extra": "p95 3.19 ms | 749.82 ops/sec | 652 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.991312,
            "unit": "ms",
            "range": "±2.51%",
            "extra": "p95 3.46 ms | 466.68 ops/sec | 444 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.730562,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 1.37 ms | 1,273.5 ops/sec | 1188 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.439125,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 868.88 µs | 2,186.42 ops/sec | 1977 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 1.05275,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 1.86 ms | 1,022.23 ops/sec | 902 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3185,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 695.62 µs | 2,945.61 ops/sec | 2617 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.606,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 953.5 µs | 1,608.62 ops/sec | 1535 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.385875,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 522.67 µs | 2,519.41 ops/sec | 2474 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.758458,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.01 ms | 1,303.09 ops/sec | 1278 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.398771,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 550.29 µs | 2,393.76 ops/sec | 2332 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.774167,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 995.25 µs | 1,263.03 ops/sec | 1245 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.250833,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 359.21 µs | 3,857.13 ops/sec | 3774 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.553604,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 711.79 µs | 1,766.34 ops/sec | 1740 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.188812,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 290 µs | 5,076.65 ops/sec | 4912 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.915333,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 1.51 ms | 1,057.93 ops/sec | 1019 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.539208,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 683.75 µs | 1,817.92 ops/sec | 1795 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.789666,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 974 µs | 1,251.82 ops/sec | 1237 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.575146,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 920.62 µs | 1,690.12 ops/sec | 1608 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.428479,
            "unit": "ms",
            "range": "±2.05%",
            "extra": "p95 845.38 µs | 2,232.1 ops/sec | 1996 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.618501,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 1.58 ms | 1,548.93 ops/sec | 1344 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.489958,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 813.21 µs | 1,973.29 ops/sec | 1847 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.880875,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 1.25 ms | 1,125.03 ops/sec | 1089 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.735958,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 1.1 ms | 1,292.77 ops/sec | 1263 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.384416,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 502.67 µs | 2,516.92 ops/sec | 2486 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.898167,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 1.11 ms | 1,095.36 ops/sec | 1085 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.412125,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 592.58 µs | 2,370.68 ops/sec | 2310 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.409,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 575.58 µs | 2,331.38 ops/sec | 2289 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.596667,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 11.93 ms | 93.42 ops/sec | 94 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.493771,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 586.42 µs | 1,979.51 ops/sec | 1966 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.284791,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 415.12 µs | 3,438.34 ops/sec | 3311 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.381958,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 494.29 µs | 2,536.7 ops/sec | 2510 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.389458,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 496.92 µs | 2,499.64 ops/sec | 2469 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.462542,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 750.92 µs | 2,125.97 ops/sec | 2022 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.635459,
            "unit": "ms",
            "range": "±1.72%",
            "extra": "p95 1.1 ms | 1,556.61 ops/sec | 1450 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.460479,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 3.05 ms | 679.82 ops/sec | 612 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.667,
            "unit": "ms",
            "range": "±3.05%",
            "extra": "p95 5.1 ms | 279.24 ops/sec | 267 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.111437,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 5.98 ms | 197.71 ops/sec | 196 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.685708,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 982.5 µs | 1,419.29 ops/sec | 1369 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.2",
          "candidateVersion": "0.20.4-rc.2",
          "previousVersion": "0.20.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "2d054c928dfb3afafd1ecb659780df4d915d6f6199444e3e144660b1077c05f1"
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
            "value": 0.301646,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 374.37 µs | 3,253.31 ops/sec | 3204 samples"
          },
          {
            "name": "card",
            "value": 0.113541,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 135.5 µs | 8,743.63 ops/sec | 8640 samples"
          },
          {
            "name": "consts",
            "value": 0.066875,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 73.54 µs | 14,719.67 ops/sec | 14651 samples"
          },
          {
            "name": "counter",
            "value": 0.390958,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 446.33 µs | 2,507.82 ops/sec | 2491 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.469542,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 704.04 µs | 2,018.68 ops/sec | 1964 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.838395,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 2.56 ms | 541.26 ops/sec | 530 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.282334,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 302.46 µs | 3,502.66 ops/sec | 3479 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.349708,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 517.87 µs | 2,696.5 ops/sec | 2628 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.339188,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 468.21 µs | 2,819.95 ops/sec | 2742 samples"
          },
          {
            "name": "page",
            "value": 0.137792,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 172.83 µs | 6,950.01 ops/sec | 6871 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.876834,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 1.22 ms | 1,090.4 ops/sec | 1073 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.904334,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 1.1 ms | 1,075.84 ops/sec | 1068 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.367709,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 392.08 µs | 2,687.87 ops/sec | 2682 samples"
          },
          {
            "name": "typography",
            "value": 0.62675,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 678.21 µs | 1,575.68 ops/sec | 1572 samples"
          },
          {
            "name": "use-memo",
            "value": 0.174584,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 212.58 µs | 5,584.57 ops/sec | 5509 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.201459,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 223.25 µs | 4,872.11 ops/sec | 4829 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.178292,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 207.67 µs | 5,451.11 ops/sec | 5391 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.144334,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 3.84 ms | 300.45 ops/sec | 298 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.131459,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 198.63 µs | 7,199.17 ops/sec | 6913 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.03652,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.13 ms | 954.63 ops/sec | 954 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.772271,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 18.07 ms | 70.19 ops/sec | 70 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1553.543542,
            "unit": "ms",
            "range": "±5.87%",
            "extra": "p95 1.78 s | 0.63 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.3305,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 8 ms | 154.34 ops/sec | 77 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.556375,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 644.79 µs | 1,758.45 ops/sec | 1743 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.993375,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.11 ms | 988.72 ops/sec | 982 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.337334,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 428.25 µs | 2,873.49 ops/sec | 2835 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.634916,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 816.5 µs | 1,498.28 ops/sec | 1484 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.188083,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 207.79 µs | 5,237.61 ops/sec | 5215 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.407958,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 439.83 µs | 2,418.82 ops/sec | 2414 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.484375,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 558.42 µs | 2,029.62 ops/sec | 2016 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.439667,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 491.71 µs | 2,229.76 ops/sec | 2218 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.222334,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 263.17 µs | 4,374.34 ops/sec | 4342 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.5045,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 555 µs | 1,950.77 ops/sec | 1944 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.173625,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 193.42 µs | 5,659.7 ops/sec | 5641 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.439292,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 603.92 µs | 2,217.79 ops/sec | 2173 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.243875,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 265.29 µs | 4,046.44 ops/sec | 4037 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.521333,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 569.13 µs | 1,905.42 ops/sec | 1901 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.268542,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 349.71 µs | 3,500.02 ops/sec | 3434 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.540541,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 646.33 µs | 1,810.37 ops/sec | 1785 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.161292,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 187.04 µs | 6,052.6 ops/sec | 6022 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.428375,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 490.21 µs | 2,300.17 ops/sec | 2281 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.10575,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 121.38 µs | 9,295.27 ops/sec | 9243 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.709855,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 800.5 µs | 1,409.18 ops/sec | 1398 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.402166,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 494.79 µs | 2,382.95 ops/sec | 2363 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.60525,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 733.92 µs | 1,606.28 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.405,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 438.54 µs | 2,440.81 ops/sec | 2435 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.262104,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 331.33 µs | 3,715.62 ops/sec | 3612 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.304292,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 369.62 µs | 3,249.46 ops/sec | 3213 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.301667,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 332.54 µs | 3,321.2 ops/sec | 3305 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.647208,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 709.08 µs | 1,523.54 ops/sec | 1518 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.619583,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 672.96 µs | 1,591.16 ops/sec | 1587 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.312,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 376.17 µs | 3,175.37 ops/sec | 3138 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.642,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 697.42 µs | 1,538.31 ops/sec | 1536 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.281334,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 306.54 µs | 3,503.41 ops/sec | 3494 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.329209,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 386.04 µs | 3,000.21 ops/sec | 2976 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.027437,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 9.42 ms | 109.97 ops/sec | 110 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.33625,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 381.12 µs | 2,905.34 ops/sec | 2891 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.185208,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 267.63 µs | 5,167.27 ops/sec | 5000 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.291834,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 417.04 µs | 3,262.71 ops/sec | 3202 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.300209,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 513.17 µs | 3,077.56 ops/sec | 2926 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.374,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 545.29 µs | 2,603.78 ops/sec | 2498 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.414291,
            "unit": "ms",
            "range": "±2.14%",
            "extra": "p95 805.04 µs | 2,309.91 ops/sec | 2103 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.692458,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 818.33 µs | 1,422.52 ops/sec | 1409 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.464542,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 3.01 ms | 389.91 ops/sec | 387 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.227563,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 3.7 ms | 302.68 ops/sec | 302 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.340667,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 370.42 µs | 2,890.41 ops/sec | 2884 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.3",
          "candidateVersion": "0.20.4-rc.3",
          "previousVersion": "0.20.3",
          "target": "x86_64-apple-darwin",
          "nativeSha256": "80b3f6d84952f82c43f514da8091aeb9c62fc0791525ab5c5c9d292139e22cec"
        }
      }
    ]
  }
};
