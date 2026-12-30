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
        "date": 1785964844201,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "button-props",
            "value": 0.2098,
            "range": "±0.45%",
            "unit": "ms",
            "extra": "p95 276.9 µs | 4,548.52 ops/sec | 4480 samples"
          },
          {
            "name": "buttons-demo",
            "value": 0.7932,
            "range": "±0.64%",
            "unit": "ms",
            "extra": "p95 1.01 ms | 1,238.25 ops/sec | 1227 samples"
          },
          {
            "name": "card",
            "value": 0.3486,
            "range": "±0.38%",
            "unit": "ms",
            "extra": "p95 416.6 µs | 2,762.71 ops/sec | 2742 samples"
          },
          {
            "name": "consts",
            "value": 0.1601,
            "range": "±0.32%",
            "unit": "ms",
            "extra": "p95 215.2 µs | 5,995.76 ops/sec | 5930 samples"
          },
          {
            "name": "counter",
            "value": 1.4686,
            "range": "±0.63%",
            "unit": "ms",
            "extra": "p95 1.6 ms | 676.1 ops/sec | 673 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.92525,
            "range": "±3.13%",
            "unit": "ms",
            "extra": "p95 2.03 ms | 515.4 ops/sec | 508 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.5661,
            "range": "±3.25%",
            "unit": "ms",
            "extra": "p95 2.67 ms | 386.43 ops/sec | 381 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.6243,
            "range": "±0.99%",
            "unit": "ms",
            "extra": "p95 710.5 µs | 1,552.55 ops/sec | 1535 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.0871,
            "range": "±0.61%",
            "unit": "ms",
            "extra": "p95 1.18 ms | 914.58 ops/sec | 909 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.982,
            "range": "±0.50%",
            "unit": "ms",
            "extra": "p95 1.04 ms | 1,016.93 ops/sec | 1013 samples"
          },
          {
            "name": "page",
            "value": 0.4663,
            "range": "±0.33%",
            "unit": "ms",
            "extra": "p95 533.1 µs | 2,084.42 ops/sec | 2075 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.3262,
            "range": "±1.07%",
            "unit": "ms",
            "extra": "p95 3.66 ms | 296.22 ops/sec | 295 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.252,
            "range": "±0.44%",
            "unit": "ms",
            "extra": "p95 3.41 ms | 306.15 ops/sec | 306 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.3774,
            "range": "±0.39%",
            "unit": "ms",
            "extra": "p95 1.44 ms | 725.65 ops/sec | 725 samples"
          },
          {
            "name": "typography",
            "value": 1.9233,
            "range": "±2.24%",
            "unit": "ms",
            "extra": "p95 2.13 ms | 511.05 ops/sec | 503 samples"
          },
          {
            "name": "use-memo",
            "value": 0.50475,
            "range": "±2.54%",
            "unit": "ms",
            "extra": "p95 572.4 µs | 1,925.07 ops/sec | 1888 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4294,
            "range": "±0.37%",
            "unit": "ms",
            "extra": "p95 491.6 µs | 2,261.98 ops/sec | 2249 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.4036,
            "range": "±0.45%",
            "unit": "ms",
            "extra": "p95 485.5 µs | 2,385.55 ops/sec | 2364 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.7431,
            "range": "±0.54%",
            "unit": "ms",
            "extra": "p95 10.13 ms | 102.35 ops/sec | 103 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.4578,
            "range": "±0.40%",
            "unit": "ms",
            "extra": "p95 528.8 µs | 2,113.11 ops/sec | 2099 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.7916,
            "range": "±0.55%",
            "unit": "ms",
            "extra": "p95 6.01 ms | 171.53 ops/sec | 172 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5101.44315,
            "range": "±0.78%",
            "unit": "ms",
            "extra": "p95 5,156.71 ms | 0.2 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 24.0876,
            "range": "±1.18%",
            "unit": "ms",
            "extra": "p95 25.02 ms | 41.36 ops/sec | 21 samples"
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
            "value": 0.7926,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 873.4 µs | 1,250.49 ops/sec | 1246 samples"
          },
          {
            "name": "card",
            "value": 0.3459,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 425.3 µs | 2,783.91 ops/sec | 2706 samples"
          },
          {
            "name": "consts",
            "value": 0.133,
            "unit": "ms",
            "range": "±2.59%",
            "extra": "p95 196.4 µs | 7,127.94 ops/sec | 6807 samples"
          },
          {
            "name": "counter",
            "value": 1.4442,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 1.57 ms | 684.32 ops/sec | 677 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.9093,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 2.39 ms | 510.83 ops/sec | 506 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.56,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 2.75 ms | 386.16 ops/sec | 385 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.6084,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 688.9 µs | 1,599.99 ops/sec | 1592 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.0473,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.1 ms | 954.67 ops/sec | 952 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.9641,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 1.12 ms | 1,024.04 ops/sec | 1016 samples"
          },
          {
            "name": "page",
            "value": 0.4578,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 532 µs | 2,114.97 ops/sec | 2102 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.3455,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 3.48 ms | 296.67 ops/sec | 297 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.23755,
            "unit": "ms",
            "range": "±1.84%",
            "extra": "p95 3.73 ms | 301.91 ops/sec | 298 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.3549,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 1.5 ms | 731.98 ops/sec | 729 samples"
          },
          {
            "name": "typography",
            "value": 1.9091,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 2.78 ms | 509.08 ops/sec | 503 samples"
          },
          {
            "name": "use-memo",
            "value": 0.4919,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 595.5 µs | 1,957.09 ops/sec | 1943 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4055,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 465.5 µs | 2,407.33 ops/sec | 2397 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.3827,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 450.9 µs | 2,534.66 ops/sec | 2516 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.8103,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 10.45 ms | 100.74 ops/sec | 101 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.4502,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 522.8 µs | 2,148.2 ops/sec | 2129 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.91595,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 6.34 ms | 166.43 ops/sec | 166 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5448.6241,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 5.58 s | 0.18 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 26.4521,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 31.03 ms | 37.43 ops/sec | 19 samples"
          }
        ],
        "release": {
          "ref": "fix_release-benchmarks",
          "candidateVersion": "0.18.3",
          "previousVersion": "0.18.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "2bd5561e8d9ecdd23991ac8ed0c3da86a926360d5c35cf1627bc1409868381a1"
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
            "value": 0.8199,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 916.9 µs | 1,211.12 ops/sec | 1204 samples"
          },
          {
            "name": "card",
            "value": 0.3549,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 440.8 µs | 2,703.69 ops/sec | 2620 samples"
          },
          {
            "name": "consts",
            "value": 0.1606,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 216.7 µs | 5,971.26 ops/sec | 5861 samples"
          },
          {
            "name": "counter",
            "value": 1.477,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.59 ms | 672.43 ops/sec | 671 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.95295,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 2.12 ms | 503.87 ops/sec | 502 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.5317,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 2.69 ms | 391.58 ops/sec | 391 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.6271,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 730.7 µs | 1,541.07 ops/sec | 1529 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.1042,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 1.23 ms | 899.8 ops/sec | 895 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.0031,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.13 ms | 987.37 ops/sec | 980 samples"
          },
          {
            "name": "page",
            "value": 0.4691,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 569.2 µs | 2,049.72 ops/sec | 2034 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.3858,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 3.74 ms | 291.61 ops/sec | 291 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.2816,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 3.6 ms | 300.14 ops/sec | 299 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.3883,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 1.5 ms | 714.83 ops/sec | 712 samples"
          },
          {
            "name": "typography",
            "value": 1.9548,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 2.11 ms | 505.46 ops/sec | 504 samples"
          },
          {
            "name": "use-memo",
            "value": 0.5114,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 618.2 µs | 1,882.92 ops/sec | 1868 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4266,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 499.9 µs | 2,266.33 ops/sec | 2249 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.4108,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 480.4 µs | 2,355.79 ops/sec | 2341 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.8889,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 12.89 ms | 99.48 ops/sec | 99 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.4588,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 577.4 µs | 2,095.1 ops/sec | 2071 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.9466,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 6.28 ms | 166.52 ops/sec | 167 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5294.1802,
            "unit": "ms",
            "range": "±2.83%",
            "extra": "p95 5.94 s | 0.19 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 25.72155,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 26.91 ms | 38.88 ops/sec | 20 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "ea8e479e1626abe7192d7bf00ec50726bc3ac7c9c4054739c96ffc4914a2253d"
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
            "value": 0.7889,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 890.1 µs | 1,252.93 ops/sec | 1246 samples"
          },
          {
            "name": "card",
            "value": 0.34965,
            "unit": "ms",
            "range": "±3.35%",
            "extra": "p95 414.8 µs | 2,763.64 ops/sec | 2686 samples"
          },
          {
            "name": "consts",
            "value": 0.135,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 198.6 µs | 7,047.69 ops/sec | 6888 samples"
          },
          {
            "name": "counter",
            "value": 1.4528,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.51 ms | 688.53 ops/sec | 688 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.8899,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 2.19 ms | 518.93 ops/sec | 515 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.57155,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 2.79 ms | 382.55 ops/sec | 380 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.62075,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 686.7 µs | 1,578.62 ops/sec | 1574 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.0534,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 1.1 ms | 954.08 ops/sec | 951 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.9711,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 1.06 ms | 1,025.3 ops/sec | 1003 samples"
          },
          {
            "name": "page",
            "value": 0.4564,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 544.3 µs | 2,112.6 ops/sec | 2097 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.3224,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 3.44 ms | 298.73 ops/sec | 298 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.23385,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 3.39 ms | 307.4 ops/sec | 308 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.35645,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 1.43 ms | 735.86 ops/sec | 734 samples"
          },
          {
            "name": "typography",
            "value": 1.91705,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 2.04 ms | 517.13 ops/sec | 516 samples"
          },
          {
            "name": "use-memo",
            "value": 0.4957,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 564 µs | 1,956.16 ops/sec | 1945 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4108,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 480.4 µs | 2,364.47 ops/sec | 2339 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.3846,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 448.1 µs | 2,528.51 ops/sec | 2514 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 10.0148,
            "unit": "ms",
            "range": "±2.43%",
            "extra": "p95 12.91 ms | 97.49 ops/sec | 97 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.4508,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 525.3 µs | 2,148.57 ops/sec | 2132 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.8743,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 6.11 ms | 168.98 ops/sec | 169 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5274.6659,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 5.56 s | 0.19 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.21515,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 24.16 ms | 42.85 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "688d18c8d6dee88c58751f699f900b987ef5a5788af24fc4b2ec92a068173a61"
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
            "value": 0.7652,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 937.2 µs | 1,298.24 ops/sec | 1285 samples"
          },
          {
            "name": "card",
            "value": 0.247,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 357.5 µs | 3,876.51 ops/sec | 3779 samples"
          },
          {
            "name": "consts",
            "value": 0.0986,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 133.3 µs | 9,988.74 ops/sec | 9616 samples"
          },
          {
            "name": "counter",
            "value": 1.4142,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 1.54 ms | 707.29 ops/sec | 702 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.80415,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 1.96 ms | 560.6 ops/sec | 558 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.318,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 2.49 ms | 432.14 ops/sec | 431 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.50225,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 592 µs | 1,980.69 ops/sec | 1960 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.94125,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 1.23 ms | 1,042.25 ops/sec | 1026 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.8659,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 968.5 µs | 1,152.5 ops/sec | 1147 samples"
          },
          {
            "name": "page",
            "value": 0.3967,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 513.9 µs | 2,477.57 ops/sec | 2393 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.1486,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 3.34 ms | 320.38 ops/sec | 319 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.0624,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 3.33 ms | 329.07 ops/sec | 328 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.2879,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 1.4 ms | 781.15 ops/sec | 777 samples"
          },
          {
            "name": "typography",
            "value": 1.8311,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.99 ms | 552.6 ops/sec | 551 samples"
          },
          {
            "name": "use-memo",
            "value": 0.4583,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 553 µs | 2,156.57 ops/sec | 2132 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.3382,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 411.5 µs | 2,902.65 ops/sec | 2866 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.3139,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 370.7 µs | 3,186.43 ops/sec | 3152 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.91695,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 9.38 ms | 112 ops/sec | 112 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.3463,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 434.4 µs | 2,837.84 ops/sec | 2795 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.22945,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 6.72 ms | 189.91 ops/sec | 188 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4491.66805,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 4.59 s | 0.22 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 19.514,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 22.43 ms | 50.7 ops/sec | 26 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "9136c2a531fcea562329abae09df74ea73ea8d3d0624f538af7238bcd0afe5b3"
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
            "value": 0.5962,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 654.4 µs | 1,642.94 ops/sec | 1636 samples"
          },
          {
            "name": "card",
            "value": 0.2638,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 314.7 µs | 3,670.14 ops/sec | 3645 samples"
          },
          {
            "name": "consts",
            "value": 0.1019,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 146.8 µs | 9,458.2 ops/sec | 9168 samples"
          },
          {
            "name": "counter",
            "value": 1.12515,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 1.19 ms | 885.68 ops/sec | 882 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.4963,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.55 ms | 666.32 ops/sec | 665 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.9891,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 2.43 ms | 491.49 ops/sec | 487 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4657,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 520.3 µs | 2,100.51 ops/sec | 2092 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.8107,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 1.23 ms | 1,204.6 ops/sec | 1189 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7548,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 900.7 µs | 1,299.06 ops/sec | 1289 samples"
          },
          {
            "name": "page",
            "value": 0.3581,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 433 µs | 2,687.26 ops/sec | 2662 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.6215,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 2.95 ms | 375.8 ops/sec | 375 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.5507,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 2.69 ms | 388.17 ops/sec | 387 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.0523,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 1.65 ms | 925.56 ops/sec | 910 samples"
          },
          {
            "name": "typography",
            "value": 1.4806,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.55 ms | 671.45 ops/sec | 670 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3834,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 448.9 µs | 2,521.97 ops/sec | 2503 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.3133,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 371.7 µs | 3,085.19 ops/sec | 3062 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2967,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 362.1 µs | 3,241.19 ops/sec | 3210 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 7.7216,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 8.28 ms | 128.14 ops/sec | 128 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.3505,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 470.8 µs | 2,731.73 ops/sec | 2695 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.59995,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 5.1 ms | 214.35 ops/sec | 214 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 4348.41255,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 4.45 s | 0.23 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 18.1765,
            "unit": "ms",
            "range": "±3.55%",
            "extra": "p95 23.86 ms | 52.95 ops/sec | 27 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "9136c2a531fcea562329abae09df74ea73ea8d3d0624f538af7238bcd0afe5b3"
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
            "value": 0.8023,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 893.7 µs | 1,240.71 ops/sec | 1235 samples"
          },
          {
            "name": "card",
            "value": 0.3495,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 443.5 µs | 2,754.1 ops/sec | 2727 samples"
          },
          {
            "name": "consts",
            "value": 0.1353,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 193.8 µs | 7,011.07 ops/sec | 6871 samples"
          },
          {
            "name": "counter",
            "value": 1.44925,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 1.69 ms | 679.9 ops/sec | 676 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.9308,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 2.04 ms | 515.57 ops/sec | 516 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.58325,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 2.74 ms | 383.29 ops/sec | 382 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.6204,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 709 µs | 1,578.02 ops/sec | 1568 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.06395,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 1.16 ms | 933.99 ops/sec | 930 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.9712,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.14 ms | 1,021.03 ops/sec | 999 samples"
          },
          {
            "name": "page",
            "value": 0.45325,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 521 µs | 2,143.46 ops/sec | 2132 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.3355,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 3.64 ms | 296.55 ops/sec | 296 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.23735,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 3.37 ms | 307.41 ops/sec | 308 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.3653,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.59 ms | 720.81 ops/sec | 717 samples"
          },
          {
            "name": "typography",
            "value": 1.91485,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 2.06 ms | 515.63 ops/sec | 514 samples"
          },
          {
            "name": "use-memo",
            "value": 0.50405,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 583 µs | 1,921.36 ops/sec | 1906 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4182,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 500 µs | 2,318.46 ops/sec | 2263 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.3899,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 478.9 µs | 2,477.78 ops/sec | 2447 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.9043,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 12.52 ms | 98.24 ops/sec | 98 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.4572,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 539.2 µs | 2,116.63 ops/sec | 2101 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.9678,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 6.52 ms | 164.6 ops/sec | 164 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5346.50315,
            "unit": "ms",
            "range": "±3.96%",
            "extra": "p95 6.28 s | 0.18 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.7635,
            "unit": "ms",
            "range": "±3.67%",
            "extra": "p95 29.78 ms | 41.07 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.1",
          "candidateVersion": "0.18.4-rc.1",
          "previousVersion": "0.18.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "dd7d6464c4a0089585a62417b6b2d275b15b99dd9918d268334538d450a3825f"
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
            "value": 0.7041,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 962 µs | 1,387.91 ops/sec | 1375 samples"
          },
          {
            "name": "card",
            "value": 0.2913,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 428.8 µs | 3,240.4 ops/sec | 3159 samples"
          },
          {
            "name": "consts",
            "value": 0.1353,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 220 µs | 6,840.44 ops/sec | 6553 samples"
          },
          {
            "name": "counter",
            "value": 1.2099,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 1.83 ms | 788.9 ops/sec | 771 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.6815,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 2.51 ms | 575.38 ops/sec | 568 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.6805,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 4.22 ms | 362.56 ops/sec | 358 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.6268,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 984.1 µs | 1,513.19 ops/sec | 1481 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.3157,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 2.04 ms | 722.68 ops/sec | 705 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.20885,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 1.85 ms | 800.7 ops/sec | 786 samples"
          },
          {
            "name": "page",
            "value": 0.3578,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 504.1 µs | 2,673.93 ops/sec | 2642 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.28025,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 4.98 ms | 296.43 ops/sec | 294 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.19465,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 4.91 ms | 302.14 ops/sec | 298 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.1273,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 1.71 ms | 842.78 ops/sec | 822 samples"
          },
          {
            "name": "typography",
            "value": 1.7039,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 2.61 ms | 560.57 ops/sec | 549 samples"
          },
          {
            "name": "use-memo",
            "value": 0.4294,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 622.5 µs | 2,221.55 ops/sec | 2191 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4126,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 643.9 µs | 2,328.59 ops/sec | 2289 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.3876,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 626.9 µs | 2,450.73 ops/sec | 2396 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 10.335,
            "unit": "ms",
            "range": "±3.35%",
            "extra": "p95 15.93 ms | 92.62 ops/sec | 91 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.3386,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 509.8 µs | 2,823.07 ops/sec | 2780 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.6202,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 8.26 ms | 172.6 ops/sec | 171 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5146.8565,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 5.38 s | 0.19 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.7605,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 24.41 ms | 42.01 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.2",
          "candidateVersion": "0.18.4-rc.2",
          "previousVersion": "0.18.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "0ff8955b1648d6353be4fa08dda6ede87c0ef4b02f2233cfbd289f4d91c054c1"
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
            "value": 0.7833,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 862.5 µs | 1,257.36 ops/sec | 1250 samples"
          },
          {
            "name": "card",
            "value": 0.3446,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 407.9 µs | 2,812.04 ops/sec | 2754 samples"
          },
          {
            "name": "consts",
            "value": 0.1356,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 199.8 µs | 7,011.53 ops/sec | 6764 samples"
          },
          {
            "name": "counter",
            "value": 1.4636,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 1.8 ms | 672.27 ops/sec | 667 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.923,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 2.19 ms | 511.89 ops/sec | 509 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.55915,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 2.7 ms | 386.66 ops/sec | 386 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.6069,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 677.5 µs | 1,611.57 ops/sec | 1602 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.04675,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.14 ms | 944.34 ops/sec | 938 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.96285,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.03 ms | 1,027.87 ops/sec | 1024 samples"
          },
          {
            "name": "page",
            "value": 0.4544,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 519.1 µs | 2,133.32 ops/sec | 2122 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.3657,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 3.52 ms | 294.91 ops/sec | 295 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.275,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 3.36 ms | 304.97 ops/sec | 305 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.3655,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 1.41 ms | 735.56 ops/sec | 735 samples"
          },
          {
            "name": "typography",
            "value": 1.92595,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 2.95 ms | 502.53 ops/sec | 496 samples"
          },
          {
            "name": "use-memo",
            "value": 0.5043,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 772.4 µs | 1,857.3 ops/sec | 1814 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4116,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 666.8 µs | 2,323.55 ops/sec | 2278 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.38765,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 647.4 µs | 2,423.46 ops/sec | 2352 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.9989,
            "unit": "ms",
            "range": "±3.74%",
            "extra": "p95 16.13 ms | 95.22 ops/sec | 93 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.452,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 537 µs | 2,136.38 ops/sec | 2117 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.0266,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 6.28 ms | 164.47 ops/sec | 164 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5309.3645,
            "unit": "ms",
            "range": "±1.94%",
            "extra": "p95 5.67 s | 0.19 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.3257,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 24.46 ms | 42.7 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.4",
          "candidateVersion": "0.18.4",
          "previousVersion": "0.18.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "8e5015d50978654ca4f34c2c6a9f01551125e492f581a9b26f3fb2b660250f8a"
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
            "value": 0.71755,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 811.1 µs | 1,391.56 ops/sec | 1384 samples"
          },
          {
            "name": "card",
            "value": 0.2205,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 323.3 µs | 4,323.74 ops/sec | 4208 samples"
          },
          {
            "name": "consts",
            "value": 0.088,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 121.1 µs | 10,982.81 ops/sec | 10654 samples"
          },
          {
            "name": "counter",
            "value": 1.3008,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 1.45 ms | 760.57 ops/sec | 747 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.7225,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 1.86 ms | 577.45 ops/sec | 576 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.1417,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 2.29 ms | 461.33 ops/sec | 460 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4933,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 573.1 µs | 1,996.48 ops/sec | 1978 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.8875,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 972.4 µs | 1,121.47 ops/sec | 1118 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.8217,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 893.4 µs | 1,210.8 ops/sec | 1205 samples"
          },
          {
            "name": "page",
            "value": 0.3593,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 467.2 µs | 2,683.45 ops/sec | 2646 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.869,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 3.22 ms | 344.06 ops/sec | 343 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.8,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 2.91 ms | 353.48 ops/sec | 353 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.18175,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.24 ms | 845.79 ops/sec | 844 samples"
          },
          {
            "name": "typography",
            "value": 1.6691,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.77 ms | 595.74 ops/sec | 595 samples"
          },
          {
            "name": "use-memo",
            "value": 0.4014,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 487.8 µs | 2,430.71 ops/sec | 2407 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.30165,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 375.4 µs | 3,193.94 ops/sec | 3156 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2821,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 336.9 µs | 3,425.28 ops/sec | 3398 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 8.2197,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 8.7 ms | 120.74 ops/sec | 121 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.3167,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 390 µs | 3,045.09 ops/sec | 3011 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.8922,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 5.31 ms | 201.57 ops/sec | 201 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3921.77945,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 3.98 s | 0.25 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 18.9169,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 19.82 ms | 52.37 ops/sec | 27 samples"
          }
        ],
        "release": {
          "ref": "0.18.5-rc.1",
          "candidateVersion": "0.18.5-rc.1",
          "previousVersion": "0.18.4",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "1822b802e6095fdde5f81349b703e58a1ef4fc22f3b37552a2513e07a49eb1f2"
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
            "value": 0.8273,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 943.1 µs | 1,195.57 ops/sec | 1187 samples"
          },
          {
            "name": "card",
            "value": 0.3571,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 439.4 µs | 2,696.29 ops/sec | 2629 samples"
          },
          {
            "name": "consts",
            "value": 0.1645,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 225.4 µs | 5,810.26 ops/sec | 5616 samples"
          },
          {
            "name": "counter",
            "value": 1.4858,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 1.63 ms | 665.98 ops/sec | 663 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.9444,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 2.08 ms | 508.17 ops/sec | 507 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.5158,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 2.67 ms | 392.85 ops/sec | 392 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.6142,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 705.7 µs | 1,576.54 ops/sec | 1563 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.0741,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.16 ms | 927.91 ops/sec | 925 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.9938,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 1.42 ms | 988.87 ops/sec | 976 samples"
          },
          {
            "name": "page",
            "value": 0.4626,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 533.8 µs | 2,094.57 ops/sec | 2082 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.34975,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 3.67 ms | 294.65 ops/sec | 294 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.32155,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 3.46 ms | 299.77 ops/sec | 300 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.38355,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 1.5 ms | 715.53 ops/sec | 712 samples"
          },
          {
            "name": "typography",
            "value": 1.9595,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 2.11 ms | 502.64 ops/sec | 501 samples"
          },
          {
            "name": "use-memo",
            "value": 0.50655,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 590.1 µs | 1,917.25 ops/sec | 1906 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4266,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 502.7 µs | 2,268.75 ops/sec | 2250 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.4005,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 467.9 µs | 2,424.96 ops/sec | 2411 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 10.1095,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 10.9 ms | 98.11 ops/sec | 98 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.4736,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 550.2 µs | 2,041.95 ops/sec | 2028 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.2385,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 6.62 ms | 159.35 ops/sec | 160 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5165.38885,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 5.61 s | 0.19 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 24.4267,
            "unit": "ms",
            "range": "±2.43%",
            "extra": "p95 26.47 ms | 40.92 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.5",
          "candidateVersion": "0.18.5",
          "previousVersion": "0.18.4",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "814591fae4e515a4207f4d7925a2059a81a72e3c1d67ae99c0fe4a39a22ae01f"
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
            "value": 0.8211,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 892.8 µs | 1,210.43 ops/sec | 1208 samples"
          },
          {
            "name": "card",
            "value": 0.3493,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 457.9 µs | 2,745.74 ops/sec | 2672 samples"
          },
          {
            "name": "consts",
            "value": 0.1626,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 243.7 µs | 5,730.78 ops/sec | 5421 samples"
          },
          {
            "name": "counter",
            "value": 1.4971,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 2.32 ms | 644.85 ops/sec | 629 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.9914,
            "unit": "ms",
            "range": "±2.76%",
            "extra": "p95 3.81 ms | 445.36 ops/sec | 419 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.5407,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 3.27 ms | 383.25 ops/sec | 379 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.65495,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 1.64 ms | 1,420.37 ops/sec | 1294 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.09545,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 1.28 ms | 900.51 ops/sec | 886 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.00515,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 1.11 ms | 992.75 ops/sec | 986 samples"
          },
          {
            "name": "page",
            "value": 0.4635,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 613.8 µs | 2,078.17 ops/sec | 2057 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.3288,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 3.49 ms | 298.72 ops/sec | 299 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.23805,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 3.38 ms | 306.49 ops/sec | 306 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.3485,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 1.49 ms | 733.35 ops/sec | 727 samples"
          },
          {
            "name": "typography",
            "value": 1.9036,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.99 ms | 521.37 ops/sec | 520 samples"
          },
          {
            "name": "use-memo",
            "value": 0.4989,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 566.8 µs | 1,949.63 ops/sec | 1941 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4245,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 489.6 µs | 2,289.87 ops/sec | 2277 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.40135,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 462.6 µs | 2,424.63 ops/sec | 2414 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.7625,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 10.14 ms | 101.88 ops/sec | 102 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.4639,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 537.6 µs | 2,096.39 ops/sec | 2082 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.9209,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 6.22 ms | 167.15 ops/sec | 167 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5277.4403,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 5.41 s | 0.19 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.56585,
            "unit": "ms",
            "range": "±6.73%",
            "extra": "p95 33.57 ms | 40.3 ops/sec | 20 samples"
          }
        ],
        "release": {
          "ref": "0.18.6-rc.1",
          "candidateVersion": "0.18.6-rc.1",
          "previousVersion": "0.18.5",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "802a71a8668f0e410a4179dc93e4a3e908f604197541a9d8d7b5e6f5de2e9baf"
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
            "value": 0.8136,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 891.2 µs | 1,222.44 ops/sec | 1218 samples"
          },
          {
            "name": "card",
            "value": 0.353,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 413.2 µs | 2,750.74 ops/sec | 2737 samples"
          },
          {
            "name": "consts",
            "value": 0.1604,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 218.3 µs | 5,954.92 ops/sec | 5836 samples"
          },
          {
            "name": "counter",
            "value": 1.4583,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 1.59 ms | 679.34 ops/sec | 677 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.8965,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 2.01 ms | 522.15 ops/sec | 521 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.498,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 2.65 ms | 396.17 ops/sec | 395 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.6279,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 727.1 µs | 1,540.21 ops/sec | 1527 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.09,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.18 ms | 915.3 ops/sec | 913 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.9946,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 1.07 ms | 1,003.54 ops/sec | 987 samples"
          },
          {
            "name": "page",
            "value": 0.4634,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 541.5 µs | 2,084.29 ops/sec | 2071 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.3608,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 3.52 ms | 294.87 ops/sec | 295 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.2871,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 3.43 ms | 301.26 ops/sec | 301 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.4097,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.56 ms | 702.11 ops/sec | 699 samples"
          },
          {
            "name": "typography",
            "value": 1.94635,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 2.17 ms | 504.58 ops/sec | 502 samples"
          },
          {
            "name": "use-memo",
            "value": 0.502,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 597.9 µs | 1,920.49 ops/sec | 1907 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.4236,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 490 µs | 2,285.79 ops/sec | 2240 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.4009,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 468 µs | 2,413.88 ops/sec | 2400 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.80665,
            "unit": "ms",
            "range": "±4.64%",
            "extra": "p95 15.82 ms | 98.28 ops/sec | 96 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.4642,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 556 µs | 2,072.32 ops/sec | 2053 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.88275,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 6.46 ms | 168.33 ops/sec | 168 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 5006.7975,
            "unit": "ms",
            "range": "±7.04%",
            "extra": "p95 6.61 s | 0.2 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.627,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 25.69 ms | 41.81 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.6",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.5",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "26dac55b5c69ac1f1979ad23f6188ce6e24d66d26a3cf258bca6ca67ac4ea4a5"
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
            "value": 0.4935,
            "unit": "ms",
            "range": "±12.19%",
            "extra": "p95 654.8 µs | 1,999.73 ops/sec | 1842 samples"
          },
          {
            "name": "card",
            "value": 0.13695,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 238.4 µs | 6,742.87 ops/sec | 6422 samples"
          },
          {
            "name": "consts",
            "value": 0.0751,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 119 µs | 12,740.19 ops/sec | 12342 samples"
          },
          {
            "name": "counter",
            "value": 0.8434,
            "unit": "ms",
            "range": "±2.61%",
            "extra": "p95 1.06 ms | 1,171.13 ops/sec | 1142 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.04085,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 1.24 ms | 949.25 ops/sec | 928 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.3919,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 2.9 ms | 407.61 ops/sec | 403 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.438,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 597.5 µs | 2,248.56 ops/sec | 2201 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7901,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 981 µs | 1,253.58 ops/sec | 1241 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7446,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 972.7 µs | 1,331.71 ops/sec | 1314 samples"
          },
          {
            "name": "page",
            "value": 0.2132,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 335.4 µs | 4,414.81 ops/sec | 4248 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.966,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 2.33 ms | 497.78 ops/sec | 495 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.9468,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 2.16 ms | 507.87 ops/sec | 507 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.7089,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 926.8 µs | 1,387.72 ops/sec | 1370 samples"
          },
          {
            "name": "typography",
            "value": 1.05725,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 1.23 ms | 938.2 ops/sec | 934 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2805,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 403.9 µs | 3,399.36 ops/sec | 3307 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2327,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 318.1 µs | 4,098.27 ops/sec | 4023 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2104,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 323.8 µs | 4,487.56 ops/sec | 4367 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.5497,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 8.13 ms | 172.96 ops/sec | 171 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1607,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 251.5 µs | 5,825.79 ops/sec | 5639 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.0748,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 4.44 ms | 316.9 ops/sec | 314 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 18.9582,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 24.19 ms | 51.36 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2749.1022,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 2.84 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 14.3095,
            "unit": "ms",
            "range": "±3.40%",
            "extra": "p95 18.79 ms | 67.82 ops/sec | 34 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.3158,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.53 ms | 749.56 ops/sec | 745 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.84315,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 2.36 ms | 532.91 ops/sec | 530 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.63355,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 778.5 µs | 1,564.8 ops/sec | 1540 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.0873,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.27 ms | 913.1 ops/sec | 908 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5858,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 736.3 µs | 1,697.45 ops/sec | 1674 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9705,
            "unit": "ms",
            "range": "±2.42%",
            "extra": "p95 1.44 ms | 997.01 ops/sec | 943 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.6301,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 1.81 ms | 607.39 ops/sec | 605 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.72075,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 925.8 µs | 1,364.56 ops/sec | 1348 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.4172,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 567 µs | 2,349.3 ops/sec | 2301 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8755,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 1.02 ms | 1,135.53 ops/sec | 1127 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2434,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 362.8 µs | 3,884.23 ops/sec | 3767 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6665,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 817.7 µs | 1,484.63 ops/sec | 1470 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.39305,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 521.4 µs | 2,476.86 ops/sec | 2436 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.8663,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 1.05 ms | 1,138.58 ops/sec | 1129 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4753,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 633 µs | 2,068.64 ops/sec | 2025 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.9426,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 1.3 ms | 1,038.31 ops/sec | 1021 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2519,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 402.6 µs | 3,773.6 ops/sec | 3603 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.698,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 858.1 µs | 1,426.4 ops/sec | 1411 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1273,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 199.6 µs | 7,358.71 ops/sec | 7112 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.1001,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 1.32 ms | 898.5 ops/sec | 893 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6652,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 814.2 µs | 1,492.81 ops/sec | 1477 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.93945,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 1.15 ms | 1,051.92 ops/sec | 1044 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.6095,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 747.5 µs | 1,624.72 ops/sec | 1605 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.40515,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 532 µs | 2,427.37 ops/sec | 2386 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4838,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 650.7 µs | 2,039.64 ops/sec | 2003 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.5475,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 811.9 µs | 1,769.02 ops/sec | 1655 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.061,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 1.34 ms | 917.75 ops/sec | 889 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.0824,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 1.29 ms | 914.12 ops/sec | 909 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.5798,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 843.7 µs | 1,687.68 ops/sec | 1644 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.1306,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 2.22 ms | 847.62 ops/sec | 804 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.5633,
            "unit": "ms",
            "range": "±2.79%",
            "extra": "p95 1.3 ms | 1,693.46 ops/sec | 1522 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.5851,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 1.38 ms | 1,619.43 ops/sec | 1451 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.6556,
            "unit": "ms",
            "range": "±3.22%",
            "extra": "p95 1.7 ms | 1,442.82 ops/sec | 1275 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2483,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 394.5 µs | 3,783.74 ops/sec | 3415 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.5287,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 649.6 µs | 1,860.2 ops/sec | 1841 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.544,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 697 µs | 1,816.97 ops/sec | 1793 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.5426,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 769.1 µs | 1,796.71 ops/sec | 1721 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5849,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 745.6 µs | 1,697.92 ops/sec | 1668 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0901,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 1.57 ms | 888.36 ops/sec | 843 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.691,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 7.55 ms | 169.51 ops/sec | 168 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.62755,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 7.19 ms | 149.79 ops/sec | 150 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.6391,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 873.8 µs | 1,535.86 ops/sec | 1487 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "1fb439a0f2c5b6fa0c7bc7de4f4eca1b047f09646f49de9b66a7403300ac12b1"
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
            "value": 0.4896,
            "unit": "ms",
            "range": "±6.69%",
            "extra": "p95 629.7 µs | 1,974.34 ops/sec | 1882 samples"
          },
          {
            "name": "card",
            "value": 0.2343,
            "unit": "ms",
            "range": "±2.02%",
            "extra": "p95 538.7 µs | 3,914.45 ops/sec | 3502 samples"
          },
          {
            "name": "consts",
            "value": 0.1392,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 246.6 µs | 6,593.53 ops/sec | 5804 samples"
          },
          {
            "name": "counter",
            "value": 0.8306,
            "unit": "ms",
            "range": "±5.29%",
            "extra": "p95 2.18 ms | 1,105.17 ops/sec | 973 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.0519,
            "unit": "ms",
            "range": "±2.72%",
            "extra": "p95 2.69 ms | 880.92 ops/sec | 812 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.7836,
            "unit": "ms",
            "range": "±3.30%",
            "extra": "p95 5.06 ms | 329.21 ops/sec | 309 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.5078,
            "unit": "ms",
            "range": "±2.86%",
            "extra": "p95 1.5 ms | 1,782.73 ops/sec | 1553 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.8483,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 2.58 ms | 1,077.16 ops/sec | 957 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7859,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 1.77 ms | 1,189.48 ops/sec | 1098 samples"
          },
          {
            "name": "page",
            "value": 0.2886,
            "unit": "ms",
            "range": "±2.42%",
            "extra": "p95 811.1 µs | 3,157.89 ops/sec | 2760 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.12215,
            "unit": "ms",
            "range": "±3.46%",
            "extra": "p95 4.16 ms | 411.8 ops/sec | 380 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.0476,
            "unit": "ms",
            "range": "±3.07%",
            "extra": "p95 4.04 ms | 437.87 ops/sec | 409 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.7365,
            "unit": "ms",
            "range": "±2.77%",
            "extra": "p95 1.95 ms | 1,247.96 ops/sec | 1121 samples"
          },
          {
            "name": "typography",
            "value": 1.112,
            "unit": "ms",
            "range": "±2.70%",
            "extra": "p95 2.65 ms | 818.79 ops/sec | 754 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3297,
            "unit": "ms",
            "range": "±2.05%",
            "extra": "p95 726.8 µs | 2,805.07 ops/sec | 2550 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.3162,
            "unit": "ms",
            "range": "±2.70%",
            "extra": "p95 936 µs | 2,886.38 ops/sec | 2497 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.30145,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 850.2 µs | 3,002.81 ops/sec | 2572 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 7.07885,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 8.73 ms | 142.36 ops/sec | 140 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2523,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 610.1 µs | 3,623.65 ops/sec | 3207 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.09115,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 5.85 ms | 233.81 ops/sec | 228 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 26.3687,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 29.61 ms | 38.11 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3282.3918,
            "unit": "ms",
            "range": "±4.72%",
            "extra": "p95 3.91 s | 0.3 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 17.0408,
            "unit": "ms",
            "range": "±16.57%",
            "extra": "p95 18.88 ms | 57.35 ops/sec | 30 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.3817,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 1.48 ms | 720.46 ops/sec | 717 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.9139,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 2.07 ms | 519.78 ops/sec | 519 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.6554,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 832.7 µs | 1,480.91 ops/sec | 1467 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.0838,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.22 ms | 913.19 ops/sec | 909 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.60955,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 684.8 µs | 1,601.08 ops/sec | 1594 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9557,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.04 ms | 1,043.81 ops/sec | 1041 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.7603,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 1.88 ms | 565.22 ops/sec | 565 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.7807,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 936.3 µs | 1,259.64 ops/sec | 1248 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.4495,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 531.1 µs | 2,154.29 ops/sec | 2139 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8647,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 944.6 µs | 1,151.26 ops/sec | 1147 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3157,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 385 µs | 3,054.72 ops/sec | 3029 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6645,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 760.4 µs | 1,478.66 ops/sec | 1471 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.451,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 523.5 µs | 2,148.95 ops/sec | 2133 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.8698,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 957.8 µs | 1,139.93 ops/sec | 1135 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.5068,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 581.6 µs | 1,917.83 ops/sec | 1907 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.93135,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.01 ms | 1,067.72 ops/sec | 1064 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.3111,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 378 µs | 3,104.92 ops/sec | 3081 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.692,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 867.7 µs | 1,417.29 ops/sec | 1403 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.2035,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 334.6 µs | 4,527.5 ops/sec | 4361 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.08565,
            "unit": "ms",
            "range": "±17.25%",
            "extra": "p95 1.57 ms | 898.32 ops/sec | 882 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 1.00845,
            "unit": "ms",
            "range": "±70.89%",
            "extra": "p95 2.24 ms | 971.36 ops/sec | 486 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 5.78395,
            "unit": "ms",
            "range": "±32.91%",
            "extra": "p95 37.73 ms | 222.34 ops/sec | 80 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 3.22595,
            "unit": "ms",
            "range": "±106.39%",
            "extra": "p95 37.22 ms | 321.02 ops/sec | 86 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 1.56,
            "unit": "ms",
            "range": "±118.81%",
            "extra": "p95 19.45 ms | 565.97 ops/sec | 97 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 1.5944,
            "unit": "ms",
            "range": "±45.19%",
            "extra": "p95 9.63 ms | 604.59 ops/sec | 255 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 1.69595,
            "unit": "ms",
            "range": "±88.25%",
            "extra": "p95 29.62 ms | 521.99 ops/sec | 144 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.58105,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 2.25 ms | 669.63 ops/sec | 630 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.58285,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 2.58 ms | 655.04 ops/sec | 620 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.8406,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.05 ms | 1,173.81 ops/sec | 1154 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.58645,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 1.8 ms | 705.68 ops/sec | 680 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.8107,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 928.6 µs | 1,392.22 ops/sec | 1335 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.5941,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 900.8 µs | 1,552.39 ops/sec | 1490 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.656,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 926.9 µs | 1,484.99 ops/sec | 1467 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.3204,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 386.3 µs | 3,019.15 ops/sec | 2995 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.55235,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 811.2 µs | 1,730.66 ops/sec | 1704 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.5465,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 795.1 µs | 1,770.89 ops/sec | 1749 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.5432,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 786.2 µs | 1,775.95 ops/sec | 1755 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.6069,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 916.2 µs | 1,574.13 ops/sec | 1531 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.10155,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 1.57 ms | 883.09 ops/sec | 868 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 7.42495,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 10.26 ms | 132.6 ops/sec | 132 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 9.0491,
            "unit": "ms",
            "range": "±2.25%",
            "extra": "p95 12.13 ms | 108.64 ops/sec | 108 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.668,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 1.07 ms | 1,418.38 ops/sec | 1380 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "6aea7d7c0e711198fb02421dfc3d1909c6180eed99813e17d7ca30cec7e59b9b"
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
            "value": 0.4945,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 842 µs | 1,883.44 ops/sec | 1815 samples"
          },
          {
            "name": "card",
            "value": 0.2309,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 371.5 µs | 4,072.49 ops/sec | 3967 samples"
          },
          {
            "name": "consts",
            "value": 0.1365,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 257.1 µs | 6,828.2 ops/sec | 6487 samples"
          },
          {
            "name": "counter",
            "value": 0.8064,
            "unit": "ms",
            "range": "±5.10%",
            "extra": "p95 1.38 ms | 1,157.73 ops/sec | 1061 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.9987,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 1.48 ms | 976.2 ops/sec | 960 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.5704,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 4.39 ms | 364 ops/sec | 351 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.5134,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 894.7 µs | 1,799.16 ops/sec | 1698 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.8433,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 1.4 ms | 1,096.68 ops/sec | 1043 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7504,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 1.11 ms | 1,291.38 ops/sec | 1271 samples"
          },
          {
            "name": "page",
            "value": 0.2782,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 405.8 µs | 3,368.87 ops/sec | 3304 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.0113,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 3.19 ms | 477.69 ops/sec | 469 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.9383,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 2.2 ms | 505.94 ops/sec | 503 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.71,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 875.5 µs | 1,388.65 ops/sec | 1375 samples"
          },
          {
            "name": "typography",
            "value": 1.0528,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.14 ms | 946.62 ops/sec | 945 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3216,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 390.1 µs | 2,999.91 ops/sec | 2976 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.3035,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 382.7 µs | 3,182.32 ops/sec | 3145 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2855,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 371.8 µs | 3,362.12 ops/sec | 3322 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.7094,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 6.11 ms | 174.67 ops/sec | 175 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2394,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 303 µs | 3,998.99 ops/sec | 3955 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.4184,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 3.76 ms | 289.65 ops/sec | 289 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 21.80325,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 23.39 ms | 45.36 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3134.07205,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 3.44 s | 0.32 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 18.5721,
            "unit": "ms",
            "range": "±14.64%",
            "extra": "p95 28.76 ms | 50.91 ops/sec | 25 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.3529,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 2.01 ms | 704.79 ops/sec | 691 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.9148,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 2.18 ms | 513.15 ops/sec | 510 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.6734,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 991.5 µs | 1,434.27 ops/sec | 1411 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.0825,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 1.59 ms | 885.5 ops/sec | 869 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.63035,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 1.04 ms | 1,516.14 ops/sec | 1474 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.96675,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 1.39 ms | 1,003.46 ops/sec | 988 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.77825,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 3.22 ms | 530.89 ops/sec | 514 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.78285,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 1.33 ms | 1,235.14 ops/sec | 1206 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.44825,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 794.4 µs | 2,094.25 ops/sec | 2030 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8696,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 1.4 ms | 1,092.17 ops/sec | 1061 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3163,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 482.1 µs | 2,980.21 ops/sec | 2917 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6712,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 904.7 µs | 1,450.91 ops/sec | 1435 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.46115,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 709.4 µs | 2,036.8 ops/sec | 1990 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.8706,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.23 ms | 1,114.44 ops/sec | 1098 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.5238,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 904.5 µs | 1,798.61 ops/sec | 1741 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.9592,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 1.18 ms | 1,019.4 ops/sec | 1007 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.3085,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 382.8 µs | 3,111.42 ops/sec | 3082 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.68345,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 816.9 µs | 1,442.53 ops/sec | 1432 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1995,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 263.6 µs | 4,784.25 ops/sec | 4719 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.0826,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 1.35 ms | 908.62 ops/sec | 900 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.68395,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 1.59 ms | 1,365.06 ops/sec | 1246 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.9472,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 1.49 ms | 1,012 ops/sec | 970 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.7072,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 903.5 µs | 1,393.68 ops/sec | 1379 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.4642,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 736.5 µs | 2,038.22 ops/sec | 1934 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.5321,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 1.36 ms | 1,742.04 ops/sec | 1565 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.555,
            "unit": "ms",
            "range": "±2.59%",
            "extra": "p95 1.4 ms | 1,661.44 ops/sec | 1497 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.0417,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 2.61 ms | 880.1 ops/sec | 809 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.0361,
            "unit": "ms",
            "range": "±2.70%",
            "extra": "p95 2.51 ms | 891.36 ops/sec | 822 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.5649,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 1.63 ms | 1,636.14 ops/sec | 1451 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.1003,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 2.85 ms | 817.77 ops/sec | 738 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.55535,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 1.59 ms | 1,663.94 ops/sec | 1480 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.5741,
            "unit": "ms",
            "range": "±2.80%",
            "extra": "p95 1.69 ms | 1,602.6 ops/sec | 1417 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.6757,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 2.18 ms | 1,346.48 ops/sec | 1173 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.3284,
            "unit": "ms",
            "range": "±2.63%",
            "extra": "p95 952.4 µs | 2,769.09 ops/sec | 2413 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.5606,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.53 ms | 1,643.3 ops/sec | 1471 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.5703,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 1.44 ms | 1,626.33 ops/sec | 1473 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.5696,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 1.28 ms | 1,636.12 ops/sec | 1486 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.6227,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 1.83 ms | 1,477.43 ops/sec | 1297 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.1131,
            "unit": "ms",
            "range": "±3.38%",
            "extra": "p95 2.93 ms | 805.61 ops/sec | 718 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 8.2306,
            "unit": "ms",
            "range": "±1.94%",
            "extra": "p95 9.52 ms | 123.57 ops/sec | 123 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 9.61475,
            "unit": "ms",
            "range": "±2.25%",
            "extra": "p95 11.36 ms | 104.4 ops/sec | 104 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.68035,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 1.77 ms | 1,368.25 ops/sec | 1236 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "786f58b04fc4961068c772874f683e1c623a5d3043816431b1f42936cd570b6f"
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
            "value": 0.3574,
            "unit": "ms",
            "range": "±7.25%",
            "extra": "p95 410 µs | 2,728.83 ops/sec | 2614 samples"
          },
          {
            "name": "card",
            "value": 0.1635,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 213.8 µs | 5,897.45 ops/sec | 5837 samples"
          },
          {
            "name": "consts",
            "value": 0.0826,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 115.9 µs | 11,628.48 ops/sec | 11441 samples"
          },
          {
            "name": "counter",
            "value": 0.59365,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 1.21 ms | 1,585.99 ops/sec | 1480 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.74145,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 799.5 µs | 1,329.22 ops/sec | 1302 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.96745,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 2.21 ms | 499.17 ops/sec | 494 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.3548,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 418.6 µs | 2,733.46 ops/sec | 2708 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.59945,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 895.6 µs | 1,586.55 ops/sec | 1492 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.5525,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 795.5 µs | 1,727.21 ops/sec | 1649 samples"
          },
          {
            "name": "page",
            "value": 0.2119,
            "unit": "ms",
            "range": "±1.91%",
            "extra": "p95 317 µs | 4,424.18 ops/sec | 4047 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.5231,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 3.23 ms | 597.11 ops/sec | 557 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.45105,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 1.52 ms | 686.58 ops/sec | 686 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.5102,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 598.5 µs | 1,901.71 ops/sec | 1889 samples"
          },
          {
            "name": "typography",
            "value": 0.798,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 986.5 µs | 1,226.07 ops/sec | 1205 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2418,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 292.6 µs | 3,991.45 ops/sec | 3927 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2142,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 289.1 µs | 4,449.89 ops/sec | 4304 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2078,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 262 µs | 4,623.9 ops/sec | 4569 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.4143,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 5.66 ms | 220.02 ops/sec | 219 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1722,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 219.8 µs | 5,558.27 ops/sec | 5440 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.6002,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 3.31 ms | 376.1 ops/sec | 373 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 15.6971,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 18.55 ms | 61.4 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2613.49745,
            "unit": "ms",
            "range": "±3.51%",
            "extra": "p95 3 s | 0.38 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 11.5906,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 12.41 ms | 85.59 ops/sec | 43 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.0352,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 1.18 ms | 953.92 ops/sec | 949 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.39095,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.48 ms | 715.32 ops/sec | 714 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.4739,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 534.7 µs | 2,054.86 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.7793,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 999.7 µs | 1,255.76 ops/sec | 1234 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.4439,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 527.3 µs | 2,182.61 ops/sec | 2167 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.69645,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 966.6 µs | 1,395.32 ops/sec | 1356 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.28125,
            "unit": "ms",
            "range": "±2.16%",
            "extra": "p95 2.55 ms | 727.76 ops/sec | 692 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.5699,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 668.6 µs | 1,699.37 ops/sec | 1656 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3338,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 571 µs | 2,796.06 ops/sec | 2580 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.62705,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 807.6 µs | 1,551.7 ops/sec | 1506 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2287,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 275.9 µs | 4,240.16 ops/sec | 4209 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.47955,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 549.7 µs | 2,026.98 ops/sec | 2014 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3295,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 376.7 µs | 2,957.12 ops/sec | 2944 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.6169,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 676.2 µs | 1,589.91 ops/sec | 1585 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.3721,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 424.3 µs | 2,611.82 ops/sec | 2593 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.6645,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 729.3 µs | 1,484.18 ops/sec | 1478 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2226,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 271.7 µs | 4,348.65 ops/sec | 4317 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.4876,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 542 µs | 2,005.84 ops/sec | 2000 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1382,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 186.6 µs | 6,971.47 ops/sec | 6896 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.77835,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 835.4 µs | 1,275.26 ops/sec | 1272 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.4745,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 530.6 µs | 2,056.85 ops/sec | 2050 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.6547,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 804.6 µs | 1,487.05 ops/sec | 1479 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.497,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 544.1 µs | 1,976.34 ops/sec | 1971 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3332,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 382.6 µs | 2,922.35 ops/sec | 2907 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.3714,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 423.3 µs | 2,621.93 ops/sec | 2607 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.3961,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 446.7 µs | 2,460.79 ops/sec | 2450 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.7329,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 802.6 µs | 1,344.67 ops/sec | 1340 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.7343,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 780.1 µs | 1,352.45 ops/sec | 1351 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4022,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 447.6 µs | 2,432.15 ops/sec | 2425 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.7675,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 822.2 µs | 1,285.63 ops/sec | 1283 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.3919,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 443.1 µs | 2,484.09 ops/sec | 2472 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.40705,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 456.5 µs | 2,390.49 ops/sec | 2378 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.4637,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 513.4 µs | 2,108.42 ops/sec | 2101 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2314,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 277.1 µs | 4,192.47 ops/sec | 4166 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.3977,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 447.9 µs | 2,451.82 ops/sec | 2442 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.3943,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 473.9 µs | 2,458.57 ops/sec | 2443 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.3916,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 448.2 µs | 2,477.75 ops/sec | 2463 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.4409,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 648 µs | 2,174.67 ops/sec | 2132 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.79585,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 1.09 ms | 1,198.23 ops/sec | 1174 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.0221,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 7.34 ms | 193.25 ops/sec | 190 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.636,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 7.89 ms | 171.22 ops/sec | 170 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.4762,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 578 µs | 2,034.66 ops/sec | 2020 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "b44b569e3b919642fa0307e79197ee805c91ff151b2336a22cec6a4ed71f3b87"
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
            "value": 0.4681,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 571.8 µs | 2,067.95 ops/sec | 2050 samples"
          },
          {
            "name": "card",
            "value": 0.2168,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 280.8 µs | 4,430.74 ops/sec | 4382 samples"
          },
          {
            "name": "consts",
            "value": 0.1081,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 160.9 µs | 8,837.46 ops/sec | 8663 samples"
          },
          {
            "name": "counter",
            "value": 0.7673,
            "unit": "ms",
            "range": "±3.10%",
            "extra": "p95 865.5 µs | 1,281.35 ops/sec | 1247 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.9926,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 1.2 ms | 998.24 ops/sec | 989 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.5178,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 3.07 ms | 386.52 ops/sec | 381 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4612,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 575.2 µs | 2,094.94 ops/sec | 2071 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.76595,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 853.5 µs | 1,298.56 ops/sec | 1294 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7214,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 996.4 µs | 1,353.68 ops/sec | 1309 samples"
          },
          {
            "name": "page",
            "value": 0.277,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 398.8 µs | 3,398.35 ops/sec | 3195 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.96585,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 2.1 ms | 504.22 ops/sec | 504 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.8873,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 2.15 ms | 519.7 ops/sec | 518 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.7063,
            "unit": "ms",
            "range": "±3.08%",
            "extra": "p95 1.87 ms | 1,329.69 ops/sec | 1193 samples"
          },
          {
            "name": "typography",
            "value": 1.0694,
            "unit": "ms",
            "range": "±3.18%",
            "extra": "p95 2.93 ms | 861.77 ops/sec | 781 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3228,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 769.2 µs | 2,850.94 ops/sec | 2541 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.28,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 452.7 µs | 3,350.64 ops/sec | 3076 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.27345,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 340.8 µs | 3,529.17 ops/sec | 3492 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.6309,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 6.09 ms | 175.82 ops/sec | 176 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2238,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 326.8 µs | 4,189.11 ops/sec | 4019 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.3591,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 5.3 ms | 283.94 ops/sec | 278 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 21.4248,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 25.56 ms | 45.6 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3260.18535,
            "unit": "ms",
            "range": "±5.05%",
            "extra": "p95 3.84 s | 0.31 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 17.2447,
            "unit": "ms",
            "range": "±19.36%",
            "extra": "p95 23.71 ms | 53.99 ops/sec | 25 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.3587,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 2 ms | 693.75 ops/sec | 677 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.81495,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 2.06 ms | 542.59 ops/sec | 540 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.6359,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 935.8 µs | 1,521.33 ops/sec | 1499 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.0307,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 1.46 ms | 941.66 ops/sec | 918 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5829,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 802.4 µs | 1,651.08 ops/sec | 1631 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9256,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 1.32 ms | 1,049.02 ops/sec | 1020 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 2.6309,
            "unit": "ms",
            "range": "±7.04%",
            "extra": "p95 6.61 ms | 403.16 ops/sec | 327 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.8107,
            "unit": "ms",
            "range": "±3.21%",
            "extra": "p95 1.4 ms | 1,095.72 ops/sec | 979 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.4457,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 1.05 ms | 2,064.54 ops/sec | 1868 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8351,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 1.51 ms | 1,144.02 ops/sec | 1080 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2975,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 360.7 µs | 3,231.91 ops/sec | 3201 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6338,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 727.9 µs | 1,552.47 ops/sec | 1544 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.43685,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 540 µs | 2,215.61 ops/sec | 2190 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.8093,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 994.9 µs | 1,215.67 ops/sec | 1208 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4878,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 558.1 µs | 1,996.56 ops/sec | 1983 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.88185,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 972.2 µs | 1,124.75 ops/sec | 1120 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2876,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 356.2 µs | 3,343.87 ops/sec | 3314 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6471,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 743.4 µs | 1,510.62 ops/sec | 1501 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1797,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 246.2 µs | 5,282.05 ops/sec | 5203 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.0212,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.19 ms | 973.03 ops/sec | 968 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6314,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 745.2 µs | 1,561.41 ops/sec | 1551 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8692,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 956.4 µs | 1,142.34 ops/sec | 1137 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.652,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 718.1 µs | 1,503.46 ops/sec | 1499 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.4394,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 504.3 µs | 2,212.59 ops/sec | 2197 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4881,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 567 µs | 1,995.83 ops/sec | 1982 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.5201,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 585.9 µs | 1,871.38 ops/sec | 1863 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.974,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.09 ms | 1,018.09 ops/sec | 1014 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9695,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.03 ms | 1,031.22 ops/sec | 1029 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.5266,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 616.4 µs | 1,839.78 ops/sec | 1828 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.0219,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.14 ms | 974.6 ops/sec | 971 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.51685,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 591.6 µs | 1,876.1 ops/sec | 1864 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.5339,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 612.2 µs | 1,814.39 ops/sec | 1804 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.6171,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 710.4 µs | 1,577.25 ops/sec | 1567 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2997,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 363.7 µs | 3,219.16 ops/sec | 3195 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.52075,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 582 µs | 1,872.9 ops/sec | 1866 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.51475,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 594.9 µs | 1,882.89 ops/sec | 1872 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.5129,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 641.6 µs | 1,881.61 ops/sec | 1867 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5741,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 852.4 µs | 1,679.75 ops/sec | 1642 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.01795,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.11 ms | 975.06 ops/sec | 970 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.8506,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 6.41 ms | 168.26 ops/sec | 168 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 7.2221,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 9.29 ms | 135.75 ops/sec | 135 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.6285,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 909.7 µs | 1,533.94 ops/sec | 1516 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "225862d7e5fae0036943ae58ed8747d0f83cd59063d77b1bd2868cb3b29d2da5"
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
            "value": 0.4793,
            "unit": "ms",
            "range": "±5.44%",
            "extra": "p95 559.3 µs | 2,030.9 ops/sec | 1964 samples"
          },
          {
            "name": "card",
            "value": 0.2259,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 283.7 µs | 4,275.12 ops/sec | 4239 samples"
          },
          {
            "name": "consts",
            "value": 0.1335,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 187.3 µs | 7,173.16 ops/sec | 7060 samples"
          },
          {
            "name": "counter",
            "value": 0.777,
            "unit": "ms",
            "range": "±3.92%",
            "extra": "p95 884.1 µs | 1,259.18 ops/sec | 1207 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.99165,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.04 ms | 1,010.64 ops/sec | 1008 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.3458,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 2.69 ms | 417.69 ops/sec | 413 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4718,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 579.5 µs | 2,050.37 ops/sec | 2027 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7829,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 866.4 µs | 1,258.03 ops/sec | 1253 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7299,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 814.2 µs | 1,350.32 ops/sec | 1343 samples"
          },
          {
            "name": "page",
            "value": 0.2779,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 353.9 µs | 3,459.85 ops/sec | 3426 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.90075,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 2.01 ms | 521.14 ops/sec | 520 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.8591,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 1.99 ms | 532.07 ops/sec | 531 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.6795,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 802.7 µs | 1,431.03 ops/sec | 1419 samples"
          },
          {
            "name": "typography",
            "value": 1.0457,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.17 ms | 949.52 ops/sec | 944 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3172,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 388.2 µs | 3,040.4 ops/sec | 3017 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2997,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 418.2 µs | 3,187.32 ops/sec | 3123 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2806,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 345.1 µs | 3,428.32 ops/sec | 3393 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.0872,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 5.45 ms | 194.91 ops/sec | 195 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2424,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 306.8 µs | 3,963.41 ops/sec | 3922 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.17145,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 3.34 ms | 313.92 ops/sec | 314 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 19.7998,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 21.28 ms | 50.14 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2986.40105,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 3.05 s | 0.33 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 14.5079,
            "unit": "ms",
            "range": "±11.60%",
            "extra": "p95 19.13 ms | 66.5 ops/sec | 32 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.26605,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.35 ms | 786.54 ops/sec | 784 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.813,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 1.92 ms | 548.22 ops/sec | 547 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.63175,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 718.8 µs | 1,543.33 ops/sec | 1532 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.0358,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.26 ms | 952.57 ops/sec | 943 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.60265,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 685 µs | 1,610.21 ops/sec | 1600 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.94055,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 1.12 ms | 1,053.58 ops/sec | 1048 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.7227,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 1.96 ms | 573.42 ops/sec | 571 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.7383,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 807.9 µs | 1,327.09 ops/sec | 1323 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.4434,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 515.5 µs | 2,190.17 ops/sec | 2177 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8384,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 920.1 µs | 1,187.02 ops/sec | 1181 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3101,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 373.7 µs | 3,110.81 ops/sec | 3088 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6403,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 731.6 µs | 1,524.76 ops/sec | 1517 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.4489,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 532.3 µs | 2,150.62 ops/sec | 2125 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.83775,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 917.6 µs | 1,188.47 ops/sec | 1184 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.5005,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 573.5 µs | 1,939.89 ops/sec | 1929 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8954,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 968.2 µs | 1,114.75 ops/sec | 1111 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.30735,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 371.4 µs | 3,146.78 ops/sec | 3122 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.657,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 727.9 µs | 1,496.57 ops/sec | 1492 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1999,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 257 µs | 4,823.14 ops/sec | 4777 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.0349,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.12 ms | 963.17 ops/sec | 961 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6315,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 715.9 µs | 1,546.6 ops/sec | 1539 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.9048,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 1.01 ms | 1,097.63 ops/sec | 1093 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.6586,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 763.3 µs | 1,475.12 ops/sec | 1464 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.4481,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 520.6 µs | 2,164.9 ops/sec | 2152 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.495,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 568.6 µs | 1,965.02 ops/sec | 1954 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.5281,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 683.7 µs | 1,835.8 ops/sec | 1821 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9833,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.12 ms | 1,008.32 ops/sec | 1003 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9955,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.08 ms | 1,000.37 ops/sec | 997 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.5305,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 730.3 µs | 1,808.57 ops/sec | 1781 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.03625,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 1.17 ms | 957.61 ops/sec | 954 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.5252,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 619.2 µs | 1,848.25 ops/sec | 1836 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.542,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 605.7 µs | 1,802.75 ops/sec | 1796 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.6173,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 731.8 µs | 1,570.52 ops/sec | 1556 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.3145,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 383.8 µs | 3,077.34 ops/sec | 3051 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.5303,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 616.1 µs | 1,830.81 ops/sec | 1819 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.5235,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 603.4 µs | 1,854.23 ops/sec | 1843 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.524,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 730 µs | 1,831.92 ops/sec | 1807 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5919,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 666.2 µs | 1,654.02 ops/sec | 1640 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.04785,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 1.13 ms | 950.57 ops/sec | 946 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 6.49335,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 7.23 ms | 151.21 ops/sec | 150 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 7.59175,
            "unit": "ms",
            "range": "±2.21%",
            "extra": "p95 9.63 ms | 128.97 ops/sec | 128 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.64625,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 763.2 µs | 1,506.22 ops/sec | 1494 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.1",
          "candidateVersion": "0.19.0-rc.1",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "f60a16c4c034c83027e510cecf64a60d76474736380dc9001fbec864e0c4121d"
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
            "value": 0.4278,
            "unit": "ms",
            "range": "±4.67%",
            "extra": "p95 504.3 µs | 2,269.42 ops/sec | 2197 samples"
          },
          {
            "name": "card",
            "value": 0.1819,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 237.4 µs | 5,287.76 ops/sec | 5228 samples"
          },
          {
            "name": "consts",
            "value": 0.0974,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 136.4 µs | 9,819.88 ops/sec | 9643 samples"
          },
          {
            "name": "counter",
            "value": 0.67645,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 887 µs | 1,432.49 ops/sec | 1418 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.77495,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 986.5 µs | 1,261.8 ops/sec | 1220 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.15625,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 2.69 ms | 453.23 ops/sec | 448 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4162,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 483.9 µs | 2,330.27 ops/sec | 2312 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7049,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 861.1 µs | 1,386.03 ops/sec | 1374 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.647,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 724.4 µs | 1,507.82 ops/sec | 1499 samples"
          },
          {
            "name": "page",
            "value": 0.2256,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 288.5 µs | 4,245.52 ops/sec | 4198 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.6711,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 1.87 ms | 591.88 ops/sec | 589 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.5881,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.79 ms | 623.29 ops/sec | 621 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.59155,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 700.9 µs | 1,643.87 ops/sec | 1630 samples"
          },
          {
            "name": "typography",
            "value": 0.9066,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.07 ms | 1,089.68 ops/sec | 1082 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2717,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 374.3 µs | 3,519.08 ops/sec | 3474 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2696,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 340 µs | 3,541.26 ops/sec | 3492 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2483,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 307.9 µs | 3,866.44 ops/sec | 3826 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.05435,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 5.65 ms | 194.78 ops/sec | 194 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.197,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 256 µs | 4,847.17 ops/sec | 4773 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.7256,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 1.86 ms | 575.24 ops/sec | 574 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.9303,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 17.73 ms | 58.71 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2526.485,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 2.59 s | 0.4 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.0587,
            "unit": "ms",
            "range": "±14.31%",
            "extra": "p95 9.54 ms | 108.49 ops/sec | 52 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8825,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 1.03 ms | 1,121.56 ops/sec | 1112 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3951,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 1.63 ms | 703.96 ops/sec | 699 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5819,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 837.3 µs | 1,660.3 ops/sec | 1639 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9838,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 1.06 ms | 1,015.1 ops/sec | 1013 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.56605,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 689.8 µs | 1,715.2 ops/sec | 1696 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.8934,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 1.05 ms | 1,105.7 ops/sec | 1097 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.5662,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 1.69 ms | 631.75 ops/sec | 628 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6591,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 756 µs | 1,481.28 ops/sec | 1473 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3912,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 464.5 µs | 2,471.46 ops/sec | 2451 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8014,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 920.8 µs | 1,232.48 ops/sec | 1225 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2582,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 323.7 µs | 3,707.13 ops/sec | 3665 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.59,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 856.4 µs | 1,624.4 ops/sec | 1599 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3724,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 602.5 µs | 2,557.76 ops/sec | 2507 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7649,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 1.07 ms | 1,281.83 ops/sec | 1270 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4224,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 669.7 µs | 2,270.89 ops/sec | 2234 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.82145,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 902.9 µs | 1,206.97 ops/sec | 1202 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2627,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 424.5 µs | 3,519.05 ops/sec | 3410 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6143,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 866.5 µs | 1,571.21 ops/sec | 1554 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1562,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 243.4 µs | 5,997.15 ops/sec | 5849 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.9672,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 1.41 ms | 1,011.99 ops/sec | 999 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.5841,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 858.6 µs | 1,643.05 ops/sec | 1615 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8304,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 1.24 ms | 1,165.3 ops/sec | 1145 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5166,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 879.6 µs | 1,828.77 ops/sec | 1782 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3817,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 647.9 µs | 2,429.75 ops/sec | 2344 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4211,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 522.1 µs | 2,289.02 ops/sec | 2260 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4492,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 533.8 µs | 2,154.8 ops/sec | 2136 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9505,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 1.16 ms | 1,038.91 ops/sec | 1032 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.921,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.34 ms | 1,045.43 ops/sec | 1027 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.46395,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 630.2 µs | 2,077.25 ops/sec | 2054 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.9425,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 1.03 ms | 1,054.57 ops/sec | 1051 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4541,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 533.2 µs | 2,138.31 ops/sec | 2121 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.472,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 546.3 µs | 2,058.52 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.56245,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 648.3 µs | 1,729.48 ops/sec | 1714 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2579,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 321.1 µs | 3,724.77 ops/sec | 3689 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4522,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 561.7 µs | 2,136.14 ops/sec | 2119 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4462,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 558.5 µs | 2,168.99 ops/sec | 2148 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.44245,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 522.7 µs | 2,186.64 ops/sec | 2170 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5218,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 588.9 µs | 1,881.63 ops/sec | 1863 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.9808,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 1.09 ms | 1,012.15 ops/sec | 1007 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.5044,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 3.94 ms | 281.08 ops/sec | 280 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.529,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 4.78 ms | 218.82 ops/sec | 219 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5688,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 668.6 µs | 1,707.34 ops/sec | 1693 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.2",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "8d58c01aab2096b7403155eb490790e469d5d6640fe531a473627a0e6b06dffe"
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
            "value": 0.4675,
            "unit": "ms",
            "range": "±4.12%",
            "extra": "p95 663.2 µs | 2,047.44 ops/sec | 1956 samples"
          },
          {
            "name": "card",
            "value": 0.2157,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 301.6 µs | 4,394.86 ops/sec | 4323 samples"
          },
          {
            "name": "consts",
            "value": 0.1279,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 193.7 µs | 7,376.27 ops/sec | 7061 samples"
          },
          {
            "name": "counter",
            "value": 0.7186,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 885.5 µs | 1,358.8 ops/sec | 1332 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.8156,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 1.15 ms | 1,195.63 ops/sec | 1156 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.25405,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 3.57 ms | 420.69 ops/sec | 410 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.45925,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 566.3 µs | 2,093.53 ops/sec | 2054 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7514,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 828.4 µs | 1,314.11 ops/sec | 1310 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6993,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 770.7 µs | 1,411.65 ops/sec | 1405 samples"
          },
          {
            "name": "page",
            "value": 0.2665,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 334.6 µs | 3,601.99 ops/sec | 3564 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.71555,
            "unit": "ms",
            "range": "±2.52%",
            "extra": "p95 2.02 ms | 570.78 ops/sec | 560 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.6831,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 1.88 ms | 587.41 ops/sec | 585 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.6413,
            "unit": "ms",
            "range": "±2.27%",
            "extra": "p95 1.27 ms | 1,461.42 ops/sec | 1355 samples"
          },
          {
            "name": "typography",
            "value": 0.95325,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 1.2 ms | 1,036.27 ops/sec | 1028 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3058,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 360.4 µs | 3,165.66 ops/sec | 3146 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2894,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 376.7 µs | 3,317.87 ops/sec | 3281 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2737,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 331 µs | 3,518.31 ops/sec | 3491 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.3858,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 4.68 ms | 225.44 ops/sec | 223 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2255,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 281.4 µs | 4,261.88 ops/sec | 4220 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.88965,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 3.28 ms | 504.46 ops/sec | 490 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.9366,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 19.24 ms | 55.42 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2779.29045,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 2.85 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 11.0833,
            "unit": "ms",
            "range": "±10.90%",
            "extra": "p95 12.65 ms | 87.53 ops/sec | 43 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.942,
            "unit": "ms",
            "range": "±2.61%",
            "extra": "p95 2.25 ms | 990.12 ops/sec | 915 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.4865,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 2.99 ms | 621.27 ops/sec | 589 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.61225,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 1.16 ms | 1,537.43 ops/sec | 1430 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.0165,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 1.16 ms | 980.47 ops/sec | 975 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5858,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 674.5 µs | 1,651.24 ops/sec | 1640 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9275,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.03 ms | 1,073.03 ops/sec | 1068 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.6691,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 1.89 ms | 589.25 ops/sec | 586 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6967,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 787.4 µs | 1,407.52 ops/sec | 1398 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.42045,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 481.6 µs | 2,310.55 ops/sec | 2300 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8203,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 947.8 µs | 1,200.68 ops/sec | 1193 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2989,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 355.9 µs | 3,236.39 ops/sec | 3215 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6262,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 804.1 µs | 1,547.35 ops/sec | 1538 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.4059,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 466.8 µs | 2,393.76 ops/sec | 2380 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.8032,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 901.4 µs | 1,224.72 ops/sec | 1220 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4522,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 516.7 µs | 2,147.99 ops/sec | 2136 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.85355,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 921.5 µs | 1,164.4 ops/sec | 1162 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.3004,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 355.8 µs | 3,235.99 ops/sec | 3219 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6549,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 754 µs | 1,489.62 ops/sec | 1482 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1954,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 313 µs | 4,769.27 ops/sec | 4638 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.0391,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 1.48 ms | 931.6 ops/sec | 916 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6483,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 897.4 µs | 1,487.54 ops/sec | 1470 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.89595,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 1.29 ms | 1,061.43 ops/sec | 1038 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.56765,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 758.2 µs | 1,688.13 ops/sec | 1668 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.41885,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 531.4 µs | 2,279.87 ops/sec | 2252 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4974,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 671.9 µs | 1,994.36 ops/sec | 1964 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.55445,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 713.9 µs | 1,795.21 ops/sec | 1772 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.042,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 1.22 ms | 948.37 ops/sec | 941 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.97225,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 1.16 ms | 1,018.05 ops/sec | 1012 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.5275,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 724.4 µs | 1,854.47 ops/sec | 1827 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.0486,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 1.35 ms | 930.55 ops/sec | 921 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.524,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 644 µs | 1,875.87 ops/sec | 1856 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.545,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 705.8 µs | 1,810.92 ops/sec | 1789 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.6543,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 758.9 µs | 1,526.23 ops/sec | 1510 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.3423,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 427.4 µs | 2,951.11 ops/sec | 2905 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.54225,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 686.1 µs | 1,837.82 ops/sec | 1816 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.5223,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 678.6 µs | 1,877.53 ops/sec | 1851 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.5086,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 830.9 µs | 1,873.29 ops/sec | 1821 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.59525,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 741.3 µs | 1,646.73 ops/sec | 1618 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0537,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 1.41 ms | 927.48 ops/sec | 917 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.9219,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 5.24 ms | 249.2 ops/sec | 248 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.16415,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 6.45 ms | 190.7 ops/sec | 190 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.60785,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 711.4 µs | 1,597.37 ops/sec | 1586 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "da7868159edb1e3b8c27e53248d5622131ee44b64ec2b62ba0518439d08b1ef7"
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
            "value": 0.45445,
            "unit": "ms",
            "range": "±5.03%",
            "extra": "p95 662.7 µs | 2,106.11 ops/sec | 2022 samples"
          },
          {
            "name": "card",
            "value": 0.2109,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 324.4 µs | 4,377.23 ops/sec | 4261 samples"
          },
          {
            "name": "consts",
            "value": 0.1045,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 163.5 µs | 8,967.57 ops/sec | 8708 samples"
          },
          {
            "name": "counter",
            "value": 0.7234,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 1.04 ms | 1,312.55 ops/sec | 1253 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.8,
            "unit": "ms",
            "range": "±4.20%",
            "extra": "p95 1.16 ms | 1,210.64 ops/sec | 1157 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.3255,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 3.52 ms | 411.48 ops/sec | 403 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4619,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 747.2 µs | 2,042.77 ops/sec | 1981 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.75165,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 1.21 ms | 1,265.45 ops/sec | 1212 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6915,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 1.05 ms | 1,403.02 ops/sec | 1376 samples"
          },
          {
            "name": "page",
            "value": 0.2741,
            "unit": "ms",
            "range": "±1.84%",
            "extra": "p95 434.2 µs | 3,338.21 ops/sec | 3175 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.681,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 2.5 ms | 573.32 ops/sec | 565 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.6498,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 2.45 ms | 586.94 ops/sec | 579 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.6148,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 979 µs | 1,536.17 ops/sec | 1501 samples"
          },
          {
            "name": "typography",
            "value": 0.9515,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 1.35 ms | 1,031.92 ops/sec | 1019 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3083,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 400.7 µs | 3,104.55 ops/sec | 3071 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2767,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 405.1 µs | 3,418.06 ops/sec | 3357 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2652,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 347.4 µs | 3,601.86 ops/sec | 3551 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.5598,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 4.85 ms | 217.77 ops/sec | 218 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.21785,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 311 µs | 4,310.99 ops/sec | 4220 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.89525,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 2.14 ms | 521.51 ops/sec | 520 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.8846,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 18.56 ms | 55.76 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3151.7798,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 3.33 s | 0.32 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.7944,
            "unit": "ms",
            "range": "±10.78%",
            "extra": "p95 13.59 ms | 96.42 ops/sec | 47 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.91685,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 1.33 ms | 1,053.2 ops/sec | 1032 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.4382,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 2.02 ms | 672.45 ops/sec | 664 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.59815,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 897.2 µs | 1,598.94 ops/sec | 1570 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.99805,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 1.41 ms | 980.69 ops/sec | 968 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.581,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 862.9 µs | 1,651.94 ops/sec | 1630 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.89915,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.17 ms | 1,093.37 ops/sec | 1084 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.6174,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 2.53 ms | 578.69 ops/sec | 563 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.7186,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.09 ms | 1,337.21 ops/sec | 1307 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.4183,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 600.5 µs | 2,253.46 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8192,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 1.16 ms | 1,177.17 ops/sec | 1157 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2889,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 353.9 µs | 3,336.35 ops/sec | 3309 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6095,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 685.8 µs | 1,599.52 ops/sec | 1593 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3985,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 595.3 µs | 2,389.43 ops/sec | 2346 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7922,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 1.18 ms | 1,201.5 ops/sec | 1173 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4488,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 681.1 µs | 2,104.38 ops/sec | 2056 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.837,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 1.16 ms | 1,173.52 ops/sec | 1161 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2873,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 442.5 µs | 3,258.62 ops/sec | 3183 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6511,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 956 µs | 1,466.38 ops/sec | 1436 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1755,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 302.6 µs | 5,292.32 ops/sec | 5127 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.9853,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 1.48 ms | 982.43 ops/sec | 967 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.636,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 880.2 µs | 1,538.35 ops/sec | 1518 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8439,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 1.27 ms | 1,141.06 ops/sec | 1117 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5539,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 812.1 µs | 1,743.82 ops/sec | 1721 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.4163,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 623.1 µs | 2,279.12 ops/sec | 2225 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4466,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 685.6 µs | 2,095.87 ops/sec | 2043 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4865,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 738 µs | 1,953.78 ops/sec | 1922 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.97715,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.27 ms | 1,008.3 ops/sec | 1000 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9339,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.05 ms | 1,066.83 ops/sec | 1063 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.492,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 634.1 µs | 1,948.34 ops/sec | 1930 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.9751,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 1.28 ms | 1,010.08 ops/sec | 1001 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.5008,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 830.4 µs | 1,871.94 ops/sec | 1745 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.52545,
            "unit": "ms",
            "range": "±2.37%",
            "extra": "p95 1.22 ms | 1,774.35 ops/sec | 1624 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.60105,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 725.6 µs | 1,628.14 ops/sec | 1616 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.298,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 436.1 µs | 3,170.86 ops/sec | 3109 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.5178,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 1.34 ms | 1,774.34 ops/sec | 1580 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.5044,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 1.24 ms | 1,838.75 ops/sec | 1656 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.49895,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.18 ms | 1,851.27 ops/sec | 1662 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5869,
            "unit": "ms",
            "range": "±2.92%",
            "extra": "p95 1.59 ms | 1,579.04 ops/sec | 1401 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0419,
            "unit": "ms",
            "range": "±3.00%",
            "extra": "p95 2.82 ms | 879.63 ops/sec | 800 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.0695,
            "unit": "ms",
            "range": "±2.73%",
            "extra": "p95 6.7 ms | 198.92 ops/sec | 193 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 7.08975,
            "unit": "ms",
            "range": "±2.43%",
            "extra": "p95 8.03 ms | 152.7 ops/sec | 150 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.6289,
            "unit": "ms",
            "range": "±2.65%",
            "extra": "p95 1.56 ms | 1,474.71 ops/sec | 1329 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "91baffbcd85c523e1e8f3d6970f4da933ad9adfd81d18bbca07622168706d35b"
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
            "value": 0.4719,
            "unit": "ms",
            "range": "±4.12%",
            "extra": "p95 723.5 µs | 1,991.63 ops/sec | 1909 samples"
          },
          {
            "name": "card",
            "value": 0.2183,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 299.7 µs | 4,380.7 ops/sec | 4322 samples"
          },
          {
            "name": "consts",
            "value": 0.1289,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 195 µs | 7,357.66 ops/sec | 7201 samples"
          },
          {
            "name": "counter",
            "value": 0.73985,
            "unit": "ms",
            "range": "±3.29%",
            "extra": "p95 1.1 ms | 1,311.35 ops/sec | 1266 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.8422,
            "unit": "ms",
            "range": "±3.51%",
            "extra": "p95 1.25 ms | 1,142.36 ops/sec | 1095 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.232,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 3.46 ms | 427.1 ops/sec | 419 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4593,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 720.9 µs | 2,052.77 ops/sec | 2007 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7729,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 1.36 ms | 1,246.89 ops/sec | 1211 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7099,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 1.08 ms | 1,355.11 ops/sec | 1329 samples"
          },
          {
            "name": "page",
            "value": 0.2709,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 387.8 µs | 3,467.23 ops/sec | 3406 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.83065,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 2.61 ms | 525.48 ops/sec | 520 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.7692,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 2.56 ms | 548.15 ops/sec | 541 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.6477,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 1.1 ms | 1,455.06 ops/sec | 1415 samples"
          },
          {
            "name": "typography",
            "value": 0.9772,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 1.42 ms | 999.72 ops/sec | 985 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3152,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 499.4 µs | 2,950.05 ops/sec | 2873 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2978,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 522.4 µs | 3,065.2 ops/sec | 2928 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2798,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 477 µs | 3,302.87 ops/sec | 3188 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.3385,
            "unit": "ms",
            "range": "±2.16%",
            "extra": "p95 6.8 ms | 221.89 ops/sec | 219 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2342,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 364.5 µs | 3,918.16 ops/sec | 3805 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.0606,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 2.35 ms | 473.3 ops/sec | 471 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 18.9288,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 25.1 ms | 50.85 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3447.762,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 3.5 s | 0.29 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.7992,
            "unit": "ms",
            "range": "±10.38%",
            "extra": "p95 11.26 ms | 98.59 ops/sec | 48 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.9537,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 1.13 ms | 1,040.32 ops/sec | 1032 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.5022,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 1.78 ms | 653.8 ops/sec | 650 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.6269,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 947.8 µs | 1,521.09 ops/sec | 1491 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.04385,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.5 ms | 936.11 ops/sec | 924 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5971,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 925.2 µs | 1,593.27 ops/sec | 1566 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9403,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.38 ms | 1,040.33 ops/sec | 1026 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.7267,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 2.63 ms | 554.62 ops/sec | 545 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.7714,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 1.27 ms | 1,253.66 ops/sec | 1225 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.433,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 538.4 µs | 2,216.99 ops/sec | 2195 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8658,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.3 ms | 1,116.98 ops/sec | 1097 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3061,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 417 µs | 3,114.66 ops/sec | 3072 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.63095,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 703 µs | 1,546.9 ops/sec | 1542 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.4226,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 486.5 µs | 2,296.34 ops/sec | 2283 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.8244,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 928.4 µs | 1,203.32 ops/sec | 1198 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4689,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 541.6 µs | 2,064.13 ops/sec | 2049 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8767,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 936.8 µs | 1,134.12 ops/sec | 1131 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2996,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 357.6 µs | 3,232.22 ops/sec | 3214 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6529,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 728.5 µs | 1,489.71 ops/sec | 1484 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1942,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 247.6 µs | 4,966.56 ops/sec | 4923 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.0291,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.11 ms | 971.38 ops/sec | 969 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6267,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 707.5 µs | 1,555.14 ops/sec | 1549 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.87595,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 967.3 µs | 1,132.32 ops/sec | 1128 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.6011,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 665.9 µs | 1,621.55 ops/sec | 1615 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.4199,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 490.9 µs | 2,299.74 ops/sec | 2282 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.46995,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 612.6 µs | 2,044.46 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.501,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 811.2 µs | 1,879.65 ops/sec | 1828 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.00595,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.08 ms | 990.44 ops/sec | 988 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.96835,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 1.06 ms | 1,026.01 ops/sec | 1022 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4966,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 570.6 µs | 1,947 ops/sec | 1936 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.0007,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.07 ms | 994.5 ops/sec | 992 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4928,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 553.6 µs | 1,968.59 ops/sec | 1960 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.5069,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 568.7 µs | 1,916.12 ops/sec | 1911 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.612,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 682 µs | 1,590.71 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.3054,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 368.7 µs | 3,168.25 ops/sec | 3142 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4972,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 638.1 µs | 1,929.59 ops/sec | 1903 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4876,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 749.3 µs | 1,912.76 ops/sec | 1869 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.484,
            "unit": "ms",
            "range": "±9.17%",
            "extra": "p95 563.5 µs | 1,982.95 ops/sec | 1799 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.80515,
            "unit": "ms",
            "range": "±74.04%",
            "extra": "p95 1.01 ms | 1,352.86 ops/sec | 766 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 5.85995,
            "unit": "ms",
            "range": "±35.23%",
            "extra": "p95 39.21 ms | 206.7 ops/sec | 94 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 18.8528,
            "unit": "ms",
            "range": "±78.17%",
            "extra": "p95 149.14 ms | 59.01 ops/sec | 64 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 11.1356,
            "unit": "ms",
            "range": "±52.80%",
            "extra": "p95 91.59 ms | 96.66 ops/sec | 64 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 1.489,
            "unit": "ms",
            "range": "±9.98%",
            "extra": "p95 1.78 ms | 803.71 ops/sec | 653 samples"
          }
        ],
        "release": {
          "ref": "fix_sx-prop-is-skipped-for-compiled-jsx-shorthand",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "38edd727de3f961407f1bd13c064142c3157b587845bdcff325a7456c116846a"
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
            "value": 0.4814,
            "unit": "ms",
            "range": "±5.04%",
            "extra": "p95 583.6 µs | 2,020.44 ops/sec | 1948 samples"
          },
          {
            "name": "card",
            "value": 0.22075,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 295.6 µs | 4,344.64 ops/sec | 4284 samples"
          },
          {
            "name": "consts",
            "value": 0.1304,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 209.8 µs | 7,228.81 ops/sec | 7021 samples"
          },
          {
            "name": "counter",
            "value": 0.7312,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 1.09 ms | 1,320.39 ops/sec | 1289 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.84,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 1.19 ms | 1,158.83 ops/sec | 1138 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.4113,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 4.02 ms | 386.74 ops/sec | 371 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.48075,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 713.1 µs | 1,985.64 ops/sec | 1946 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7942,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 1.18 ms | 1,210.54 ops/sec | 1184 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7227,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 1.1 ms | 1,326.53 ops/sec | 1288 samples"
          },
          {
            "name": "page",
            "value": 0.277,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 438.8 µs | 3,386.2 ops/sec | 3296 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.775,
            "unit": "ms",
            "range": "±5.05%",
            "extra": "p95 3.13 ms | 525.96 ops/sec | 497 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.7393,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 3.09 ms | 534.33 ops/sec | 513 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.6558,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 1.13 ms | 1,443 ops/sec | 1397 samples"
          },
          {
            "name": "typography",
            "value": 0.9728,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 1.67 ms | 980.09 ops/sec | 951 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3182,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 469.9 µs | 3,003.94 ops/sec | 2953 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.3046,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 468.6 µs | 3,098.91 ops/sec | 3031 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2839,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 425.1 µs | 3,311.93 ops/sec | 3238 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.83745,
            "unit": "ms",
            "range": "±2.79%",
            "extra": "p95 7.56 ms | 194.9 ops/sec | 190 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2363,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 354 µs | 3,951.22 ops/sec | 3854 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.0289,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 2.98 ms | 474.11 ops/sec | 467 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 21.62615,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 26.9 ms | 45.46 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3050.8092,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 3.1 s | 0.33 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 10.2039,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 11.45 ms | 97.02 ops/sec | 49 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.947,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.06 ms | 1,047.54 ops/sec | 1043 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.4914,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 1.66 ms | 662.31 ops/sec | 658 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.60945,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 700.5 µs | 1,596.5 ops/sec | 1588 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.03015,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.16 ms | 962.87 ops/sec | 958 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5981,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 683.8 µs | 1,626.01 ops/sec | 1617 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9468,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 1.08 ms | 1,046.83 ops/sec | 1041 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.689,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.86 ms | 585.36 ops/sec | 584 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.7207,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 1.02 ms | 1,349.51 ops/sec | 1325 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.4319,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 506.3 µs | 2,242.43 ops/sec | 2229 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8735,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 973.9 µs | 1,136.02 ops/sec | 1131 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3043,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 408.7 µs | 3,147.76 ops/sec | 3105 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.65945,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 785.6 µs | 1,489.92 ops/sec | 1476 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.4197,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 508.2 µs | 2,306.86 ops/sec | 2273 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.8426,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 942.3 µs | 1,178.21 ops/sec | 1173 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4635,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 553.6 µs | 2,090.53 ops/sec | 2074 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8767,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 1.02 ms | 1,130.72 ops/sec | 1124 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.3027,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 365.1 µs | 3,200.85 ops/sec | 3179 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.682,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 787.3 µs | 1,442.26 ops/sec | 1430 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1935,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 251 µs | 4,978.03 ops/sec | 4925 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 1.03305,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.17 ms | 959.07 ops/sec | 954 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6519,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 839 µs | 1,505.35 ops/sec | 1491 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8678,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 977.1 µs | 1,142.41 ops/sec | 1137 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.59355,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 1.04 ms | 1,600.45 ops/sec | 1538 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.4251,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 692.8 µs | 2,216.52 ops/sec | 2160 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.469,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 725.9 µs | 2,006.08 ops/sec | 1943 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.5066,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 752.2 µs | 1,870.8 ops/sec | 1837 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 1.0287,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 1.41 ms | 946.76 ops/sec | 936 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 1.0025,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 1.37 ms | 971.98 ops/sec | 961 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.5088,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 739 µs | 1,880.8 ops/sec | 1853 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 1.044,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 1.64 ms | 911.35 ops/sec | 887 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.5159,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 841.7 µs | 1,829.88 ops/sec | 1783 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.5372,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 885.6 µs | 1,757.49 ops/sec | 1707 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.6234,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 1.04 ms | 1,546.21 ops/sec | 1515 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.3174,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 533.2 µs | 2,921.18 ops/sec | 2825 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.5167,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 842.1 µs | 1,833.49 ops/sec | 1790 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.517,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 758.2 µs | 1,864.31 ops/sec | 1837 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.5119,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 739 µs | 1,857.62 ops/sec | 1825 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.58925,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 835.2 µs | 1,643.18 ops/sec | 1610 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.07535,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 1.32 ms | 915.89 ops/sec | 906 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.3761,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 6.05 ms | 225.75 ops/sec | 223 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.8254,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 8.23 ms | 166.31 ops/sec | 164 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.6249,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 900.5 µs | 1,543.55 ops/sec | 1521 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.3",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "58e2fd409a065fc1a3f247ca71f70b4a9375290984b1569586cdc53ad4e917d4"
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
            "value": 0.45895,
            "unit": "ms",
            "range": "±5.12%",
            "extra": "p95 548.5 µs | 2,114.1 ops/sec | 2046 samples"
          },
          {
            "name": "card",
            "value": 0.2097,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 263 µs | 4,621.55 ops/sec | 4587 samples"
          },
          {
            "name": "consts",
            "value": 0.1035,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 154.1 µs | 9,146.87 ops/sec | 8911 samples"
          },
          {
            "name": "counter",
            "value": 0.6906,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 776.9 µs | 1,408.46 ops/sec | 1401 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7968,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 871.1 µs | 1,240.14 ops/sec | 1211 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.2773,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 3.02 ms | 428.52 ops/sec | 423 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.446,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 607.7 µs | 2,152.75 ops/sec | 2122 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7235,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 814.8 µs | 1,350.7 ops/sec | 1343 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6675,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 734.8 µs | 1,464.2 ops/sec | 1458 samples"
          },
          {
            "name": "page",
            "value": 0.26815,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 405.7 µs | 3,485.59 ops/sec | 3392 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.6614,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 2 ms | 593.34 ops/sec | 590 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.6213,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 1.68 ms | 614.81 ops/sec | 615 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.6093,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 758.4 µs | 1,592.04 ops/sec | 1580 samples"
          },
          {
            "name": "typography",
            "value": 0.9378,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.02 ms | 1,059.39 ops/sec | 1055 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3079,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 365.2 µs | 3,147.41 ops/sec | 3127 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.271,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 338.1 µs | 3,546.64 ops/sec | 3509 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2279,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 296 µs | 4,198.65 ops/sec | 4142 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.10245,
            "unit": "ms",
            "range": "±2.06%",
            "extra": "p95 6.25 ms | 233.67 ops/sec | 230 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2115,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 272.8 µs | 4,537.39 ops/sec | 4487 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.8757,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 2 ms | 527.92 ops/sec | 527 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 18.20735,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 20.5 ms | 54.4 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2897.5713,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 2.95 s | 0.35 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.9302,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 10.59 ms | 100.47 ops/sec | 51 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.9003,
            "unit": "ms",
            "range": "±4.60%",
            "extra": "p95 1.03 ms | 1,098.34 ops/sec | 1068 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.43825,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.57 ms | 689.72 ops/sec | 688 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5837,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 659.1 µs | 1,664.64 ops/sec | 1654 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 1.0034,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.1 ms | 992.22 ops/sec | 988 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5792,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 678.9 µs | 1,675.43 ops/sec | 1660 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9089,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.05 ms | 1,091.8 ops/sec | 1086 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.61125,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.93 ms | 612.65 ops/sec | 610 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.696,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 775.2 µs | 1,408.82 ops/sec | 1400 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.415,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 477.8 µs | 2,339.62 ops/sec | 2328 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8148,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 912 µs | 1,214.85 ops/sec | 1210 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2873,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 353.6 µs | 3,349.83 ops/sec | 3319 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6189,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 741.4 µs | 1,570.53 ops/sec | 1561 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.39325,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 468.6 µs | 2,453.29 ops/sec | 2428 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7855,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 935 µs | 1,255.92 ops/sec | 1248 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4416,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 508.4 µs | 2,199.66 ops/sec | 2184 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8433,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 931.5 µs | 1,179.25 ops/sec | 1175 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2828,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 352.8 µs | 3,399.69 ops/sec | 3367 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6529,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 738.8 µs | 1,504.32 ops/sec | 1497 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1726,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 245.6 µs | 5,466.1 ops/sec | 5312 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.98455,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 1.19 ms | 1,004.13 ops/sec | 998 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6198,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 697.8 µs | 1,580.27 ops/sec | 1573 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8296,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 898.6 µs | 1,196.48 ops/sec | 1193 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5485,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 613.7 µs | 1,783.72 ops/sec | 1774 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.39655,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 461.7 µs | 2,447.24 ops/sec | 2430 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4408,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 551.7 µs | 2,186.64 ops/sec | 2162 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.48415,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 556.4 µs | 2,002.88 ops/sec | 1992 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9665,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 1.06 ms | 1,028.55 ops/sec | 1025 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9314,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 1.01 ms | 1,068.4 ops/sec | 1066 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4924,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 646.9 µs | 1,958.42 ops/sec | 1944 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.9706,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.05 ms | 1,025.37 ops/sec | 1023 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4887,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 630.7 µs | 1,977.46 ops/sec | 1961 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.5004,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 587.4 µs | 1,931.3 ops/sec | 1919 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5787,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 644.9 µs | 1,684.87 ops/sec | 1677 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2891,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 361.2 µs | 3,317.44 ops/sec | 3286 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4872,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 568.2 µs | 1,985.45 ops/sec | 1973 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4824,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 551.4 µs | 2,011.49 ops/sec | 2000 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.479,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 562.7 µs | 2,021.39 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.549,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 627.1 µs | 1,771.72 ops/sec | 1752 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.9984,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.08 ms | 995.54 ops/sec | 990 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.052,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 4.21 ms | 246.23 ops/sec | 247 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.1665,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 5.5 ms | 192.54 ops/sec | 193 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.587,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 895.6 µs | 1,625.81 ops/sec | 1597 samples"
          }
        ],
        "release": {
          "ref": "fix_benchmarks",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.19.0-rc.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "bd3ebe786cfa8717bf08121e2a7308a46af08cacc1cb160d14e8c015a73fdbc3"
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
            "value": 0.3342,
            "unit": "ms",
            "range": "±3.94%",
            "extra": "p95 388.7 µs | 2,911.58 ops/sec | 2837 samples"
          },
          {
            "name": "card",
            "value": 0.1529,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 194.9 µs | 6,345.32 ops/sec | 6297 samples"
          },
          {
            "name": "consts",
            "value": 0.0769,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 107.5 µs | 12,559.08 ops/sec | 12374 samples"
          },
          {
            "name": "counter",
            "value": 0.4969,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 545.5 µs | 1,961.67 ops/sec | 1953 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.5566,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 659.7 µs | 1,743.44 ops/sec | 1710 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.6204,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 2.06 ms | 606.61 ops/sec | 598 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.2983,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 343.9 µs | 3,265.43 ops/sec | 3241 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.5306,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 589.4 µs | 1,837.88 ops/sec | 1830 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.4964,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 574.6 µs | 1,954.27 ops/sec | 1942 samples"
          },
          {
            "name": "page",
            "value": 0.1981,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 264.5 µs | 4,840.56 ops/sec | 4781 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.17855,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 1.81 ms | 792.18 ops/sec | 770 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.1542,
            "unit": "ms",
            "range": "±2.98%",
            "extra": "p95 1.71 ms | 837.56 ops/sec | 811 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.437,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 672.2 µs | 2,150.71 ops/sec | 2105 samples"
          },
          {
            "name": "typography",
            "value": 0.6755,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 813.7 µs | 1,446.01 ops/sec | 1437 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2343,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 277.9 µs | 4,143.84 ops/sec | 4116 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1833,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 238.7 µs | 5,214.07 ops/sec | 5143 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1638,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 214.8 µs | 5,850.4 ops/sec | 5772 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.0641,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 3.72 ms | 318.94 ops/sec | 317 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1564,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 207 µs | 6,132.04 ops/sec | 6048 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.2384,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 1.45 ms | 795.85 ops/sec | 792 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.24465,
            "unit": "ms",
            "range": "±2.25%",
            "extra": "p95 13.89 ms | 80.11 ops/sec | 80 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2064.99345,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 2.22 s | 0.48 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.2679,
            "unit": "ms",
            "range": "±7.65%",
            "extra": "p95 6.49 ms | 157.81 ops/sec | 77 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.62465,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 692.4 µs | 1,571.8 ops/sec | 1562 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.0715,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.13 ms | 928.86 ops/sec | 927 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.4123,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 463.3 µs | 2,364.65 ops/sec | 2353 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.7452,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 1.06 ms | 1,297.74 ops/sec | 1280 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.4293,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 652 µs | 2,216.23 ops/sec | 2179 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.7017,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 903.9 µs | 1,384.07 ops/sec | 1373 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.1919,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 1.43 ms | 827.46 ops/sec | 821 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.4736,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 724.1 µs | 2,018.73 ops/sec | 1984 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.2838,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 396.8 µs | 3,384.11 ops/sec | 3348 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.6052,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 833.5 µs | 1,592.16 ops/sec | 1577 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2105,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 296.8 µs | 4,546.78 ops/sec | 4489 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.49135,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 683.7 µs | 1,932.02 ops/sec | 1908 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.2801,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 419.6 µs | 3,408.86 ops/sec | 3359 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.5974,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 844.1 µs | 1,615.4 ops/sec | 1599 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.3146,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 474.2 µs | 3,006.91 ops/sec | 2949 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.6353,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 930.1 µs | 1,504.76 ops/sec | 1482 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1919,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 270.3 µs | 4,987.06 ops/sec | 4921 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.4921,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 671.4 µs | 1,956.84 ops/sec | 1940 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1245,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 183.2 µs | 7,566.41 ops/sec | 7401 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.7337,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 1.05 ms | 1,312.22 ops/sec | 1296 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.4883,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 617.7 µs | 1,979.81 ops/sec | 1967 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.63245,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 723.4 µs | 1,540.58 ops/sec | 1532 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.3801,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 429.1 µs | 2,564.24 ops/sec | 2551 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.2832,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 336.2 µs | 3,415.77 ops/sec | 3390 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.3141,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 362.8 µs | 3,091.74 ops/sec | 3074 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.3519,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 410.7 µs | 2,756.91 ops/sec | 2740 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.72975,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 783.9 µs | 1,355.68 ops/sec | 1352 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.7072,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 886.1 µs | 1,385.01 ops/sec | 1378 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.3551,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 407.4 µs | 2,736.37 ops/sec | 2720 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.7291,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 785.2 µs | 1,351.21 ops/sec | 1349 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.351,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 403 µs | 2,769.15 ops/sec | 2755 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.3665,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 417 µs | 2,656.9 ops/sec | 2645 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.29155,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 8.61 ms | 119.43 ops/sec | 120 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.4116,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 463.6 µs | 2,367.02 ops/sec | 2356 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2134,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 257.6 µs | 4,558.03 ops/sec | 4534 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.3559,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 405.5 µs | 2,735.63 ops/sec | 2723 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.3498,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 395.2 µs | 2,794.36 ops/sec | 2785 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.351,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 520.7 µs | 2,678.02 ops/sec | 2622 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.4093,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 599 µs | 2,289.87 ops/sec | 2223 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.79015,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 1.07 ms | 1,222.01 ops/sec | 1202 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.98745,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 4.2 ms | 320.18 ops/sec | 316 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.89435,
            "unit": "ms",
            "range": "±1.85%",
            "extra": "p95 5.56 ms | 241.56 ops/sec | 238 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.4183,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 712.5 µs | 2,209.74 ops/sec | 2133 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.4",
          "candidateVersion": "0.19.0-rc.4",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "85f9cb25c31fa00725d7e86eceff98a79488c37863fd82550f0879f98e0322f5"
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
            "value": 0.4487,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 521.1 µs | 2,162.25 ops/sec | 2109 samples"
          },
          {
            "name": "card",
            "value": 0.2129,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 279.3 µs | 4,507.34 ops/sec | 4454 samples"
          },
          {
            "name": "consts",
            "value": 0.127,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 178.5 µs | 7,567.45 ops/sec | 7459 samples"
          },
          {
            "name": "counter",
            "value": 0.6609,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 739.7 µs | 1,472.54 ops/sec | 1460 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7402,
            "unit": "ms",
            "range": "±3.08%",
            "extra": "p95 810.9 µs | 1,321.44 ops/sec | 1292 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.1934,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 2.69 ms | 446.37 ops/sec | 440 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4028,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 463.9 µs | 2,416.43 ops/sec | 2401 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7247,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 845.6 µs | 1,347.34 ops/sec | 1339 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6692,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 760.8 µs | 1,453.29 ops/sec | 1446 samples"
          },
          {
            "name": "page",
            "value": 0.2631,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 318.5 µs | 3,671.22 ops/sec | 3639 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.5711,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.69 ms | 631.89 ops/sec | 631 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.5448,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.66 ms | 644.21 ops/sec | 643 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.58345,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 661.8 µs | 1,668.55 ops/sec | 1662 samples"
          },
          {
            "name": "typography",
            "value": 0.89385,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 965.1 µs | 1,110.04 ops/sec | 1106 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3098,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 366.6 µs | 3,133.83 ops/sec | 3114 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2687,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 324.2 µs | 3,609.56 ops/sec | 3579 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2362,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 293.4 µs | 4,086.86 ops/sec | 4049 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.8047,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 4.01 ms | 261.1 ops/sec | 261 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2212,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 283.9 µs | 4,341.21 ops/sec | 4294 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.6331,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.74 ms | 608.84 ops/sec | 607 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.45795,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 17.49 ms | 60.3 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2654.65515,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 2.95 s | 0.38 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.26625,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 9.01 ms | 118.87 ops/sec | 60 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8379,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 890.3 µs | 1,182.37 ops/sec | 1179 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3904,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.54 ms | 713.55 ops/sec | 711 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5606,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 723.9 µs | 1,728.45 ops/sec | 1710 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9669,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.05 ms | 1,026.85 ops/sec | 1023 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5789,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 641.2 µs | 1,685.85 ops/sec | 1679 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.913,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 1.08 ms | 1,080.52 ops/sec | 1074 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.6112,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.67 ms | 619.46 ops/sec | 619 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6313,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 692.8 µs | 1,550.87 ops/sec | 1546 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3918,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 466.9 µs | 2,469.88 ops/sec | 2451 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.7817,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 856 µs | 1,262.15 ops/sec | 1257 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2887,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 360.1 µs | 3,335.15 ops/sec | 3306 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6217,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 743.9 µs | 1,564.09 ops/sec | 1554 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3886,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 451.7 µs | 2,499.64 ops/sec | 2483 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7662,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 882.8 µs | 1,273.88 ops/sec | 1267 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.432,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 494.3 µs | 2,247.69 ops/sec | 2234 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8258,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 912.2 µs | 1,199.09 ops/sec | 1195 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2717,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 329.5 µs | 3,568.45 ops/sec | 3542 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6272,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 738.2 µs | 1,555.93 ops/sec | 1546 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1836,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 244.8 µs | 5,228.84 ops/sec | 5168 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.94895,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 1.02 ms | 1,048.08 ops/sec | 1046 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6061,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 694 µs | 1,602.51 ops/sec | 1595 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8249,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 904.5 µs | 1,196.07 ops/sec | 1192 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5184,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 589.1 µs | 1,875.4 ops/sec | 1865 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3933,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 500.3 µs | 2,448.37 ops/sec | 2425 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4312,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 490.6 µs | 2,263.63 ops/sec | 2253 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4694,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 537 µs | 2,066.23 ops/sec | 2055 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9652,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.25 ms | 1,023.1 ops/sec | 1015 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9059,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.01 ms | 1,093.15 ops/sec | 1089 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.479,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 547.2 µs | 2,031.84 ops/sec | 2020 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.93395,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.01 ms | 1,064.59 ops/sec | 1062 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.471,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 551 µs | 2,057.74 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4907,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 555.2 µs | 1,980.04 ops/sec | 1971 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.6103,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 12.32 ms | 85.57 ops/sec | 86 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.554,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 624.5 µs | 1,761.85 ops/sec | 1755 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2939,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 349.2 µs | 3,307.46 ops/sec | 3285 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4735,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 534.3 µs | 2,053.88 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.471,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 558.7 µs | 2,062.53 ops/sec | 2050 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.4684,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 527.4 µs | 2,082.64 ops/sec | 2074 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5454,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 610 µs | 1,797.05 ops/sec | 1779 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.9916,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 1.18 ms | 1,000.44 ops/sec | 992 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.6811,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 4.01 ms | 268.99 ops/sec | 269 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.74545,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 5.01 ms | 210.14 ops/sec | 210 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5584,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 626.6 µs | 1,747.82 ops/sec | 1741 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.5",
          "candidateVersion": "0.19.0-rc.5",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "8fc63012f10ffad286fd635e501a2428e01a100c8c8c3e83b8d86ef4b53cc594"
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
            "value": 0.3401,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 388.5 µs | 2,872.19 ops/sec | 2855 samples"
          },
          {
            "name": "card",
            "value": 0.1541,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 200.1 µs | 6,264.7 ops/sec | 6204 samples"
          },
          {
            "name": "consts",
            "value": 0.0781,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 112.7 µs | 12,286.55 ops/sec | 12062 samples"
          },
          {
            "name": "counter",
            "value": 0.50245,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 597 µs | 1,930.2 ops/sec | 1916 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.5604,
            "unit": "ms",
            "range": "±3.31%",
            "extra": "p95 619.9 µs | 1,741.45 ops/sec | 1681 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.71025,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 2.44 ms | 571.14 ops/sec | 560 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.303,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 357 µs | 3,201.74 ops/sec | 3167 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.5308,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 584.4 µs | 1,837.57 ops/sec | 1829 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.4953,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 549.6 µs | 1,969.37 ops/sec | 1961 samples"
          },
          {
            "name": "page",
            "value": 0.1971,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 249.1 µs | 4,887.2 ops/sec | 4838 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.1689,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.36 ms | 845.36 ops/sec | 841 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.1424,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.22 ms | 873.06 ops/sec | 871 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.4333,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 486.6 µs | 2,248.12 ops/sec | 2236 samples"
          },
          {
            "name": "typography",
            "value": 0.6671,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 724.9 µs | 1,466.81 ops/sec | 1461 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2346,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 284.7 µs | 4,127.73 ops/sec | 4098 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1848,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 236.1 µs | 5,207.05 ops/sec | 5146 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1663,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 219.2 µs | 5,775.35 ops/sec | 5700 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.0832,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 3.31 ms | 321.53 ops/sec | 322 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1558,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 225.2 µs | 6,070.06 ops/sec | 5790 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.2259,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.3 ms | 810.37 ops/sec | 809 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.9527,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 14.23 ms | 76.55 ops/sec | 77 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2220.81755,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 2.26 s | 0.45 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.41015,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 7.15 ms | 154.74 ops/sec | 78 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.6354,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 691.6 µs | 1,551.19 ops/sec | 1545 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.1028,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.2 ms | 899.06 ops/sec | 897 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.4176,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 469.4 µs | 2,342.94 ops/sec | 2334 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.75625,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 816.8 µs | 1,306.91 ops/sec | 1304 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.4358,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 487.1 µs | 2,240.3 ops/sec | 2230 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.727,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 915.2 µs | 1,350.3 ops/sec | 1339 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.2053,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.27 ms | 827.75 ops/sec | 826 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.4748,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 525.6 µs | 2,061.26 ops/sec | 2053 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.289,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 371 µs | 3,323.86 ops/sec | 3288 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.6163,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 776.7 µs | 1,584.7 ops/sec | 1576 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2112,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 258.3 µs | 4,587.16 ops/sec | 4554 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.49985,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 615.3 µs | 1,949.16 ops/sec | 1938 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.2846,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 439.8 µs | 3,314.68 ops/sec | 3118 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.6067,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 691.7 µs | 1,608.41 ops/sec | 1599 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.3158,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 378.8 µs | 3,057.17 ops/sec | 3028 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.6547,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 859.4 µs | 1,475.96 ops/sec | 1457 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1937,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 294.8 µs | 4,894.76 ops/sec | 4805 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.5063,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 781.6 µs | 1,872.51 ops/sec | 1769 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1276,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 182.1 µs | 7,408.65 ops/sec | 6867 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.7694,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 1.48 ms | 1,242.74 ops/sec | 1167 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.5082,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 778.6 µs | 1,873.45 ops/sec | 1777 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.67105,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 1.33 ms | 1,415.83 ops/sec | 1324 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.3855,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 437.8 µs | 2,527.92 ops/sec | 2513 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.2875,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 347.3 µs | 3,357.36 ops/sec | 3326 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.3167,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 368.2 µs | 3,065.61 ops/sec | 3042 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.3565,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 409.6 µs | 2,722.47 ops/sec | 2704 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.7486,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 833.3 µs | 1,316.58 ops/sec | 1305 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.7171,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 820.1 µs | 1,371.5 ops/sec | 1363 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.3623,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 427 µs | 2,652.68 ops/sec | 2550 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.7418,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 958 µs | 1,313.76 ops/sec | 1288 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.3546,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 399.6 µs | 2,755.74 ops/sec | 2746 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.371,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 424.5 µs | 2,610.45 ops/sec | 2564 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.5331,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 9.67 ms | 115.6 ops/sec | 116 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.4153,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 497.2 µs | 2,323.39 ops/sec | 2275 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2128,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 260.7 µs | 4,551.09 ops/sec | 4519 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.3586,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 405.6 µs | 2,716.8 ops/sec | 2704 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.35435,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 462.2 µs | 2,719.2 ops/sec | 2680 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.3523,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 467.2 µs | 2,727.16 ops/sec | 2672 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.4073,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 495.6 µs | 2,373.31 ops/sec | 2332 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.7756,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 861.1 µs | 1,272.24 ops/sec | 1263 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.0271,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 3.21 ms | 328.27 ops/sec | 328 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.8657,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 4.03 ms | 258.14 ops/sec | 258 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.4158,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 470.8 µs | 2,341.58 ops/sec | 2328 samples"
          }
        ],
        "release": {
          "ref": "0.19.0",
          "candidateVersion": "0.19.0",
          "previousVersion": "0.18.6",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "4c7053b13176eb00e1e109d452dc3692e632c2ff454ef044f4879c7e1efff4cc"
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
            "value": 0.4377,
            "unit": "ms",
            "range": "±3.09%",
            "extra": "p95 539.1 µs | 2,211.41 ops/sec | 2161 samples"
          },
          {
            "name": "card",
            "value": 0.2011,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 261.7 µs | 4,758.8 ops/sec | 4705 samples"
          },
          {
            "name": "consts",
            "value": 0.1,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 155.3 µs | 9,455.45 ops/sec | 9196 samples"
          },
          {
            "name": "counter",
            "value": 0.6461,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 882.8 µs | 1,495.02 ops/sec | 1481 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7332,
            "unit": "ms",
            "range": "±2.72%",
            "extra": "p95 836.7 µs | 1,338.66 ops/sec | 1303 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.1404,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 2.64 ms | 457.84 ops/sec | 452 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.3896,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 564.1 µs | 2,440.33 ops/sec | 2389 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.70645,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 805.7 µs | 1,394.64 ops/sec | 1386 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.65975,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 742.2 µs | 1,499.99 ops/sec | 1494 samples"
          },
          {
            "name": "page",
            "value": 0.2572,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 336.6 µs | 3,698.16 ops/sec | 3657 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.5131,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.69 ms | 653.45 ops/sec | 651 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.4774,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.6 ms | 672.35 ops/sec | 671 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.5651,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 668.9 µs | 1,711.45 ops/sec | 1701 samples"
          },
          {
            "name": "typography",
            "value": 0.89555,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 984.4 µs | 1,113.25 ops/sec | 1108 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3028,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 363.5 µs | 3,186.55 ops/sec | 3165 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.23985,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 331.5 µs | 3,927.89 ops/sec | 3860 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2139,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 282.5 µs | 4,446.59 ops/sec | 4389 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.8742,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 4.84 ms | 252.62 ops/sec | 251 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2023,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 303.9 µs | 4,604.47 ops/sec | 4499 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.5637,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 2.28 ms | 623.51 ops/sec | 617 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.01535,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 19.59 ms | 60.88 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2576.03595,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 2.66 s | 0.39 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.9848,
            "unit": "ms",
            "range": "±3.67%",
            "extra": "p95 11.7 ms | 118.96 ops/sec | 59 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8223,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 1.19 ms | 1,177.29 ops/sec | 1160 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3155,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 1.63 ms | 749.46 ops/sec | 745 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.57965,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 950.8 µs | 1,580.84 ops/sec | 1496 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9663,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 1.48 ms | 955.57 ops/sec | 920 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5643,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 875.3 µs | 1,685.7 ops/sec | 1649 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.896,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 1.29 ms | 1,064.53 ops/sec | 1041 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.53525,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 2.4 ms | 625.21 ops/sec | 614 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6182,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 962.4 µs | 1,541.29 ops/sec | 1510 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.373,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 568.5 µs | 2,524.59 ops/sec | 2475 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.75815,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 1.04 ms | 1,280.42 ops/sec | 1264 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2744,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 453 µs | 3,355.87 ops/sec | 3244 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.617,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 875 µs | 1,567.86 ops/sec | 1543 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3712,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 584.8 µs | 2,551.84 ops/sec | 2492 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7609,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.08 ms | 1,264.76 ops/sec | 1242 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4143,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 638.9 µs | 2,259.92 ops/sec | 2203 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.794,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 1.08 ms | 1,229.72 ops/sec | 1217 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2509,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 411.9 µs | 3,706.02 ops/sec | 3603 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6042,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 854.7 µs | 1,597.21 ops/sec | 1577 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1635,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 228.4 µs | 5,813.35 ops/sec | 5722 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.91835,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 1.1 ms | 1,080.14 ops/sec | 1074 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.59165,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 745.6 µs | 1,636.3 ops/sec | 1624 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8037,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 1.07 ms | 1,219.79 ops/sec | 1197 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5249,
            "unit": "ms",
            "range": "±2.72%",
            "extra": "p95 1.32 ms | 1,749.6 ops/sec | 1554 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3793,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 586.5 µs | 2,492.3 ops/sec | 2349 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4239,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 587.5 µs | 2,281.05 ops/sec | 2250 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4631,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 638.8 µs | 2,060.81 ops/sec | 2036 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.94205,
            "unit": "ms",
            "range": "±2.63%",
            "extra": "p95 2.12 ms | 993.16 ops/sec | 920 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9129,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 2.03 ms | 1,014.49 ops/sec | 939 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4788,
            "unit": "ms",
            "range": "±2.27%",
            "extra": "p95 926.1 µs | 1,955.23 ops/sec | 1800 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.938,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 2.23 ms | 993.49 ops/sec | 916 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4729,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 1.15 ms | 1,941.04 ops/sec | 1756 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.49925,
            "unit": "ms",
            "range": "±2.68%",
            "extra": "p95 1.31 ms | 1,844.09 ops/sec | 1646 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 12.8839,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 15.78 ms | 75.7 ops/sec | 75 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.56485,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 1.65 ms | 1,630.92 ops/sec | 1440 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2854,
            "unit": "ms",
            "range": "±2.21%",
            "extra": "p95 660.9 µs | 3,220.77 ops/sec | 2875 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4844,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 1.37 ms | 1,897.19 ops/sec | 1676 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4782,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 1.37 ms | 1,918.8 ops/sec | 1689 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.47,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 1.09 ms | 1,964.31 ops/sec | 1790 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5527,
            "unit": "ms",
            "range": "±2.72%",
            "extra": "p95 1.54 ms | 1,684.86 ops/sec | 1507 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.9941,
            "unit": "ms",
            "range": "±2.72%",
            "extra": "p95 2.4 ms | 929.04 ops/sec | 853 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.84975,
            "unit": "ms",
            "range": "±2.58%",
            "extra": "p95 5.83 ms | 241.04 ops/sec | 234 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.50305,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 7.41 ms | 177.3 ops/sec | 172 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5686,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 1.69 ms | 1,616.11 ops/sec | 1419 samples"
          }
        ],
        "release": {
          "ref": "0.19.1-rc.1",
          "candidateVersion": "0.19.1-rc.1",
          "previousVersion": "0.19.0",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "4acef1def27a4ebec8381d1331e4e0ee1d1e94fc1eb6bcf4df50158b677358eb"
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
            "value": 0.4506,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 703.1 µs | 2,089.17 ops/sec | 2011 samples"
          },
          {
            "name": "card",
            "value": 0.2116,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 286.8 µs | 4,523.75 ops/sec | 4468 samples"
          },
          {
            "name": "consts",
            "value": 0.1279,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 189.9 µs | 7,295.51 ops/sec | 7102 samples"
          },
          {
            "name": "counter",
            "value": 0.6887,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 950.4 µs | 1,424.64 ops/sec | 1404 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.76305,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 1.04 ms | 1,277.16 ops/sec | 1252 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.005,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 3.24 ms | 478.15 ops/sec | 468 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4094,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 556.7 µs | 2,338.59 ops/sec | 2306 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7395,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 1.03 ms | 1,317.64 ops/sec | 1295 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.7067,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 945.5 µs | 1,386.98 ops/sec | 1367 samples"
          },
          {
            "name": "page",
            "value": 0.2653,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 360.4 µs | 3,535.39 ops/sec | 3480 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.6015,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 2.07 ms | 604.48 ops/sec | 595 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.5123,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 2.2 ms | 637.41 ops/sec | 628 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.6012,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 828.2 µs | 1,617.06 ops/sec | 1591 samples"
          },
          {
            "name": "typography",
            "value": 0.9122,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 1.21 ms | 1,063.11 ops/sec | 1047 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3116,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 413 µs | 3,034.69 ops/sec | 2991 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2848,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 387.6 µs | 3,392.95 ops/sec | 3320 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.242,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 346.9 µs | 3,897.33 ops/sec | 3820 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.8396,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 5.74 ms | 253.18 ops/sec | 249 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2237,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 330.1 µs | 4,181.91 ops/sec | 4090 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.6295,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 2.37 ms | 595.49 ops/sec | 589 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.4695,
            "unit": "ms",
            "range": "±2.21%",
            "extra": "p95 20.14 ms | 56.35 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2598.91655,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 2.72 s | 0.39 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.03575,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 8.67 ms | 122.97 ops/sec | 62 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8532,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 964.7 µs | 1,160.27 ops/sec | 1156 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3658,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.47 ms | 729.86 ops/sec | 729 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5647,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 869.6 µs | 1,685.21 ops/sec | 1649 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9851,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.4 ms | 979.51 ops/sec | 963 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5912,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 922 µs | 1,597.57 ops/sec | 1553 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9345,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 1.44 ms | 1,032.23 ops/sec | 1010 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.59305,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 2.8 ms | 590.62 ops/sec | 572 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.63295,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.02 ms | 1,508.96 ops/sec | 1476 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.38665,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 627.4 µs | 2,426.13 ops/sec | 2366 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.7908,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 1.25 ms | 1,203.56 ops/sec | 1171 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2925,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 481.4 µs | 3,184.16 ops/sec | 3097 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6397,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 966 µs | 1,506.42 ops/sec | 1479 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3884,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 640.3 µs | 2,410.95 ops/sec | 2341 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7805,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 1.08 ms | 1,247.7 ops/sec | 1234 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.42945,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 656 µs | 2,186.66 ops/sec | 2138 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8278,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 1.2 ms | 1,175.78 ops/sec | 1159 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2665,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 365.7 µs | 3,573.85 ops/sec | 3524 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6252,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 767.2 µs | 1,559.21 ops/sec | 1549 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1844,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 245 µs | 5,187.37 ops/sec | 5127 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.9524,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 1.03 ms | 1,050.78 ops/sec | 1049 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6113,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 700.8 µs | 1,596.27 ops/sec | 1587 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8352,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 1.12 ms | 1,170.24 ops/sec | 1157 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5185,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 617.2 µs | 1,867.43 ops/sec | 1851 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3875,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 479.8 µs | 2,482.65 ops/sec | 2460 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4276,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 529.6 µs | 2,250.31 ops/sec | 2230 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4664,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 596.2 µs | 2,060.31 ops/sec | 2041 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9619,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.09 ms | 1,033.46 ops/sec | 1030 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9143,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.02 ms | 1,088.98 ops/sec | 1086 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4692,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 592.4 µs | 2,046.11 ops/sec | 2023 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.9478,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.06 ms | 1,049.65 ops/sec | 1046 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4669,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 598.1 µs | 2,063.31 ops/sec | 2045 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4875,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 586 µs | 1,981.63 ops/sec | 1968 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.8625,
            "unit": "ms",
            "range": "±2.10%",
            "extra": "p95 14.3 ms | 90.22 ops/sec | 90 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5453,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 823.7 µs | 1,746.54 ops/sec | 1713 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2913,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 431.4 µs | 3,225.67 ops/sec | 3164 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4729,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 699.6 µs | 1,977.27 ops/sec | 1937 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.47355,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 693.2 µs | 1,980.13 ops/sec | 1936 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.4611,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 654.3 µs | 2,067.24 ops/sec | 2042 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5393,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 777.1 µs | 1,779.33 ops/sec | 1747 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0049,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 1.42 ms | 968.33 ops/sec | 953 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.52965,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 4.78 ms | 276.98 ops/sec | 276 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.5715,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 6.08 ms | 214.02 ops/sec | 213 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5503,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 849 µs | 1,720.99 ops/sec | 1686 samples"
          }
        ],
        "release": {
          "ref": "0.19.1",
          "candidateVersion": "0.19.1",
          "previousVersion": "0.19.0",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "5406f6274d6eb015635d95711843fc3b0ff413f1c2147973ab0f37d910054781"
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
            "value": 0.4641,
            "unit": "ms",
            "range": "±4.14%",
            "extra": "p95 708.6 µs | 2,008.92 ops/sec | 1913 samples"
          },
          {
            "name": "card",
            "value": 0.2166,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 330.1 µs | 4,270.34 ops/sec | 4064 samples"
          },
          {
            "name": "consts",
            "value": 0.1286,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 194.2 µs | 7,306.66 ops/sec | 7107 samples"
          },
          {
            "name": "counter",
            "value": 0.6922,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 967.5 µs | 1,410.86 ops/sec | 1359 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.77795,
            "unit": "ms",
            "range": "±3.31%",
            "extra": "p95 943.8 µs | 1,264.05 ops/sec | 1224 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.2234,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 3.15 ms | 436.64 ops/sec | 428 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.415,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 499 µs | 2,338.5 ops/sec | 2313 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7384,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 903.2 µs | 1,324.76 ops/sec | 1315 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6969,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 949.7 µs | 1,404.74 ops/sec | 1391 samples"
          },
          {
            "name": "page",
            "value": 0.2625,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 349.7 µs | 3,654.48 ops/sec | 3614 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.58915,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 1.79 ms | 620.47 ops/sec | 618 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.56075,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 2.13 ms | 624.97 ops/sec | 618 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.6053,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 702 µs | 1,616.23 ops/sec | 1608 samples"
          },
          {
            "name": "typography",
            "value": 0.93235,
            "unit": "ms",
            "range": "±2.05%",
            "extra": "p95 1.45 ms | 1,028.98 ops/sec | 982 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3137,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 397.2 µs | 3,064.86 ops/sec | 3035 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2717,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 335.8 µs | 3,548.01 ops/sec | 3512 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2418,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 308.2 µs | 3,976.25 ops/sec | 3931 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.0833,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 4.67 ms | 240.89 ops/sec | 240 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2247,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 290.4 µs | 4,282.23 ops/sec | 4234 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.66925,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.84 ms | 593.72 ops/sec | 592 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 18.7868,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 22.38 ms | 52.6 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2723.5238,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 2.78 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.5687,
            "unit": "ms",
            "range": "±10.54%",
            "extra": "p95 10 ms | 113.66 ops/sec | 55 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8567,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 951 µs | 1,156.69 ops/sec | 1149 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3912,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 1.62 ms | 707.31 ops/sec | 703 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5633,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 679.8 µs | 1,726.1 ops/sec | 1711 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9903,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 1.37 ms | 987 ops/sec | 976 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.59875,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 745.1 µs | 1,631.44 ops/sec | 1608 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9341,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 1.13 ms | 1,058.55 ops/sec | 1049 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.6367,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 1.85 ms | 601.93 ops/sec | 599 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6581,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 754.6 µs | 1,495.66 ops/sec | 1487 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.394,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 487.1 µs | 2,451.3 ops/sec | 2429 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8329,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 978.5 µs | 1,186.84 ops/sec | 1180 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3016,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 419.2 µs | 3,163.49 ops/sec | 3122 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.64755,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 771.6 µs | 1,519.22 ops/sec | 1508 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.40015,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 654.6 µs | 2,350.48 ops/sec | 2164 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.80105,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 938.5 µs | 1,232.17 ops/sec | 1224 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4406,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 565.5 µs | 2,188.95 ops/sec | 2163 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.85965,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 1.05 ms | 1,145.71 ops/sec | 1132 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2854,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 578.6 µs | 3,219.08 ops/sec | 2829 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.69175,
            "unit": "ms",
            "range": "±2.85%",
            "extra": "p95 1.82 ms | 1,348.89 ops/sec | 1214 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1951,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 351.7 µs | 4,728.58 ops/sec | 4110 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.99595,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 1.48 ms | 968.55 ops/sec | 938 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6479,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 785 µs | 1,514.99 ops/sec | 1503 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8589,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 1.04 ms | 1,147.69 ops/sec | 1136 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5382,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 722.1 µs | 1,792.35 ops/sec | 1770 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.40705,
            "unit": "ms",
            "range": "±1.91%",
            "extra": "p95 653.8 µs | 2,314.3 ops/sec | 2168 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4379,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 567 µs | 2,195.67 ops/sec | 2128 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4863,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 619.9 µs | 1,992.25 ops/sec | 1974 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.98985,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 1.32 ms | 987.86 ops/sec | 968 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.95265,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.26 ms | 1,022.94 ops/sec | 1004 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4922,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 694.5 µs | 1,951.25 ops/sec | 1905 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.9888,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 1.4 ms | 982.19 ops/sec | 956 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4836,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 568.3 µs | 2,012.71 ops/sec | 2000 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.49965,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 577.2 µs | 1,956.79 ops/sec | 1948 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 12.1774,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 13.85 ms | 80.9 ops/sec | 81 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5646,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 681.3 µs | 1,719.36 ops/sec | 1703 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2998,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 371.2 µs | 3,213.19 ops/sec | 3183 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4823,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 568.3 µs | 2,029.32 ops/sec | 2012 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.489,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 727.7 µs | 1,949.62 ops/sec | 1855 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.4801,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 666.3 µs | 1,991.67 ops/sec | 1928 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.56,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 670.6 µs | 1,748.1 ops/sec | 1721 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0281,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.22 ms | 961.72 ops/sec | 952 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.95425,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 4.84 ms | 245.89 ops/sec | 244 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.1496,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 5.82 ms | 191.89 ops/sec | 192 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.57715,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 697.8 µs | 1,692.03 ops/sec | 1676 samples"
          }
        ],
        "release": {
          "ref": "0.19.2-rc.1",
          "candidateVersion": "0.19.2-rc.1",
          "previousVersion": "0.19.1",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "838b149a6cabee6eee7c5e87310d060d88619ab4cc64926c9004d8cd2af88bbb"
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
            "value": 0.45945,
            "unit": "ms",
            "range": "±4.76%",
            "extra": "p95 652.1 µs | 2,081.23 ops/sec | 1994 samples"
          },
          {
            "name": "card",
            "value": 0.2154,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 297.2 µs | 4,445.95 ops/sec | 4382 samples"
          },
          {
            "name": "consts",
            "value": 0.1292,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 194.7 µs | 7,320.91 ops/sec | 7145 samples"
          },
          {
            "name": "counter",
            "value": 0.6766,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 982.1 µs | 1,426.02 ops/sec | 1405 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7546,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 1.09 ms | 1,284.8 ops/sec | 1255 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.0778,
            "unit": "ms",
            "range": "±1.72%",
            "extra": "p95 3.22 ms | 465.96 ops/sec | 457 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4197,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 648.3 µs | 2,237.63 ops/sec | 2177 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.735,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 1.11 ms | 1,303.91 ops/sec | 1279 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6843,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 1.03 ms | 1,400.28 ops/sec | 1375 samples"
          },
          {
            "name": "page",
            "value": 0.2687,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 399.9 µs | 3,472.15 ops/sec | 3391 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.55755,
            "unit": "ms",
            "range": "±3.57%",
            "extra": "p95 2.36 ms | 614.64 ops/sec | 592 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.5319,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 1.75 ms | 642.85 ops/sec | 639 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.5894,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 673 µs | 1,652.75 ops/sec | 1643 samples"
          },
          {
            "name": "typography",
            "value": 0.9194,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 992.9 µs | 1,082.86 ops/sec | 1081 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3113,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 373.5 µs | 3,107.65 ops/sec | 3087 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2641,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 328.6 µs | 3,653.71 ops/sec | 3620 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2391,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 300.2 µs | 4,027.38 ops/sec | 3986 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.8635,
            "unit": "ms",
            "range": "±3.90%",
            "extra": "p95 4.69 ms | 250.52 ops/sec | 244 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2236,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 284 µs | 4,311 ops/sec | 4271 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.61195,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 1.73 ms | 618.3 ops/sec | 618 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.28035,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 19.44 ms | 57.38 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2707.7431,
            "unit": "ms",
            "range": "±3.50%",
            "extra": "p95 3.03 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.1977,
            "unit": "ms",
            "range": "±9.65%",
            "extra": "p95 9.06 ms | 119.19 ops/sec | 58 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8606,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 955 µs | 1,156.73 ops/sec | 1151 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.4007,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.58 ms | 703.69 ops/sec | 701 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5786,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 703.3 µs | 1,689.97 ops/sec | 1675 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9913,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.21 ms | 992.87 ops/sec | 985 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5926,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 695.2 µs | 1,641.06 ops/sec | 1630 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.93835,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.05 ms | 1,058.79 ops/sec | 1054 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.621,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 1.84 ms | 608.49 ops/sec | 607 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6697,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 984.8 µs | 1,463.8 ops/sec | 1439 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.4,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 593.9 µs | 2,361.02 ops/sec | 2317 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8089,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 1.17 ms | 1,194.02 ops/sec | 1165 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.3026,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 470.3 µs | 3,058.62 ops/sec | 2974 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6627,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.02 ms | 1,434.57 ops/sec | 1398 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3912,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 471 µs | 2,464.6 ops/sec | 2440 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7811,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 869.1 µs | 1,266.39 ops/sec | 1261 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4332,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 508.7 µs | 2,235.37 ops/sec | 2219 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8438,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 982.7 µs | 1,172.41 ops/sec | 1166 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2743,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 340.7 µs | 3,513.7 ops/sec | 3480 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.647,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 820.4 µs | 1,516.51 ops/sec | 1505 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1886,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 244.1 µs | 5,105.42 ops/sec | 5052 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.9678,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 1.09 ms | 1,024.37 ops/sec | 1018 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6343,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 761 µs | 1,540.86 ops/sec | 1531 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8386,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 929.8 µs | 1,183.51 ops/sec | 1179 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5235,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 627.9 µs | 1,841.03 ops/sec | 1821 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.393,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 460.2 µs | 2,465.55 ops/sec | 2449 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4335,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 502.2 µs | 2,242.37 ops/sec | 2230 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4756,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 545.8 µs | 2,045.53 ops/sec | 2036 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9837,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.13 ms | 1,007.56 ops/sec | 1003 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9466,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 1.09 ms | 1,048.22 ops/sec | 1043 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4836,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 555 µs | 2,006.22 ops/sec | 1995 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.9612,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.11 ms | 1,031.41 ops/sec | 1026 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4767,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 640 µs | 2,024.26 ops/sec | 2008 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.5012,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 615.5 µs | 1,924.92 ops/sec | 1905 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.47515,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 12.65 ms | 86.09 ops/sec | 86 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5599,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 639 µs | 1,742.69 ops/sec | 1732 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2984,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 363.7 µs | 3,234.27 ops/sec | 3207 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4789,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 556.5 µs | 2,022.97 ops/sec | 2011 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.47385,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 600.8 µs | 2,037.32 ops/sec | 2022 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.47255,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 641.5 µs | 2,035.9 ops/sec | 2018 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5469,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 657.2 µs | 1,771.34 ops/sec | 1750 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0113,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.11 ms | 981.39 ops/sec | 976 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.6447,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 4.11 ms | 271.22 ops/sec | 271 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.9815,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 6.68 ms | 194.54 ops/sec | 193 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5725,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 873.2 µs | 1,667.6 ops/sec | 1635 samples"
          }
        ],
        "release": {
          "ref": "0.19.2",
          "candidateVersion": "0.19.2",
          "previousVersion": "0.19.1",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "d902017636fc5cf1ada3c31dd28610c3130aa10e0ad2a5ce0477936e43d8a0de"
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
            "value": 0.4545,
            "unit": "ms",
            "range": "±3.00%",
            "extra": "p95 522.8 µs | 2,148.28 ops/sec | 2105 samples"
          },
          {
            "name": "card",
            "value": 0.2129,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 266.4 µs | 4,561.13 ops/sec | 4523 samples"
          },
          {
            "name": "consts",
            "value": 0.1264,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 168.5 µs | 7,645.98 ops/sec | 7563 samples"
          },
          {
            "name": "counter",
            "value": 0.6633,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 737.8 µs | 1,468.57 ops/sec | 1463 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7389,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 833.7 µs | 1,320.46 ops/sec | 1291 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.06485,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 2.28 ms | 476.48 ops/sec | 470 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4113,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 516.4 µs | 2,344.9 ops/sec | 2318 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.72155,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 794 µs | 1,356.04 ops/sec | 1352 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6793,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 786.5 µs | 1,437.09 ops/sec | 1429 samples"
          },
          {
            "name": "page",
            "value": 0.2655,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 332.7 µs | 3,622.91 ops/sec | 3582 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.5634,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.75 ms | 631.89 ops/sec | 629 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.5435,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 1.71 ms | 642.6 ops/sec | 641 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.5865,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 667.1 µs | 1,655.28 ops/sec | 1647 samples"
          },
          {
            "name": "typography",
            "value": 0.9023,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 963 µs | 1,105.07 ops/sec | 1103 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3067,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 368.4 µs | 3,154.4 ops/sec | 3131 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2637,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 323.2 µs | 3,657.04 ops/sec | 3625 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2365,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 297.1 µs | 4,062.2 ops/sec | 4024 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.8635,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 4.37 ms | 254.9 ops/sec | 253 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2215,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 277.5 µs | 4,348.45 ops/sec | 4308 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.6087,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.7 ms | 618.33 ops/sec | 617 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.52705,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 20.07 ms | 56.93 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2561.73565,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 2.66 s | 0.39 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.0859,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 8.66 ms | 122.09 ops/sec | 61 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8463,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 902.2 µs | 1,176.03 ops/sec | 1173 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3959,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.52 ms | 711.31 ops/sec | 709 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5582,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 636.2 µs | 1,741.39 ops/sec | 1732 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9895,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.13 ms | 1,002.56 ops/sec | 998 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.58,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 751.8 µs | 1,659.25 ops/sec | 1641 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.92025,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 993.8 µs | 1,083.77 ops/sec | 1080 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.611,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 1.8 ms | 615.14 ops/sec | 613 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6349,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 705.6 µs | 1,536.62 ops/sec | 1531 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3898,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 461.5 µs | 2,471.45 ops/sec | 2455 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.78625,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 864.9 µs | 1,258.65 ops/sec | 1254 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2944,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 350.5 µs | 3,289.2 ops/sec | 3269 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6332,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 737.7 µs | 1,539.65 ops/sec | 1529 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3878,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 456.4 µs | 2,489.68 ops/sec | 2470 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7777,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 896.4 µs | 1,268.35 ops/sec | 1261 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4275,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 500.5 µs | 2,258.65 ops/sec | 2241 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.82335,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 919.8 µs | 1,196.21 ops/sec | 1190 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2742,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 331.9 µs | 3,523.86 ops/sec | 3499 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6221,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 697.8 µs | 1,567.83 ops/sec | 1561 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1858,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 244.3 µs | 5,153.44 ops/sec | 5095 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.9568,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 1.08 ms | 1,033.14 ops/sec | 1027 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.62,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 713 µs | 1,568.39 ops/sec | 1561 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8238,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 909.3 µs | 1,200.29 ops/sec | 1195 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5107,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 583.5 µs | 1,893.66 ops/sec | 1880 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3853,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 457.2 µs | 2,502.82 ops/sec | 2483 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4286,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 495.2 µs | 2,259.94 ops/sec | 2246 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4726,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 533.1 µs | 2,053.37 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9602,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.12 ms | 1,029.9 ops/sec | 1025 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9145,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 1.13 ms | 1,079.26 ops/sec | 1073 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4878,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 558.4 µs | 1,992.4 ops/sec | 1983 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.9673,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.05 ms | 1,031.26 ops/sec | 1029 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.478,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 567.4 µs | 2,024.3 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.49885,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 561.6 µs | 1,954.92 ops/sec | 1948 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.4829,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 12.18 ms | 86.72 ops/sec | 87 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5534,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 620.9 µs | 1,757.57 ops/sec | 1749 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2995,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 360 µs | 3,229.94 ops/sec | 3208 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4784,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 560.4 µs | 2,022.04 ops/sec | 2009 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4681,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 543 µs | 2,064.32 ops/sec | 2052 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.469,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 535.8 µs | 2,071.73 ops/sec | 2062 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5404,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 720.2 µs | 1,791.6 ops/sec | 1759 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0277,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 1.16 ms | 961.55 ops/sec | 953 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.889,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 4.21 ms | 254.74 ops/sec | 254 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.0752,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 5.52 ms | 195.85 ops/sec | 196 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5638,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 644.1 µs | 1,719.52 ops/sec | 1709 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.1",
          "candidateVersion": "0.20.0-rc.1",
          "previousVersion": "0.19.2",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "6cf204b075934727c9c0009bb2d606cdb82af16c1ec5945785714851a81b2522"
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
            "value": 0.443,
            "unit": "ms",
            "range": "±2.79%",
            "extra": "p95 512.3 µs | 2,196.7 ops/sec | 2155 samples"
          },
          {
            "name": "card",
            "value": 0.2098,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 274.4 µs | 4,577.35 ops/sec | 4528 samples"
          },
          {
            "name": "consts",
            "value": 0.1253,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 175.8 µs | 7,651.96 ops/sec | 7547 samples"
          },
          {
            "name": "counter",
            "value": 0.65155,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 738.9 µs | 1,489.6 ops/sec | 1480 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7336,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 814.2 µs | 1,335.43 ops/sec | 1318 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.03755,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 2.28 ms | 481.91 ops/sec | 478 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4019,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 465.5 µs | 2,416.94 ops/sec | 2397 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.717,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 822.8 µs | 1,364.24 ops/sec | 1353 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6616,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 774.6 µs | 1,461.99 ops/sec | 1451 samples"
          },
          {
            "name": "page",
            "value": 0.2579,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 309 µs | 3,752.23 ops/sec | 3731 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.5427,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 1.89 ms | 636.21 ops/sec | 630 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.51635,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.62 ms | 655.81 ops/sec | 654 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.579,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 657.1 µs | 1,678.02 ops/sec | 1669 samples"
          },
          {
            "name": "typography",
            "value": 0.88985,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 960 µs | 1,115.12 ops/sec | 1112 samples"
          },
          {
            "name": "use-memo",
            "value": 0.30005,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 373.9 µs | 3,206.35 ops/sec | 3182 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2637,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 325.1 µs | 3,670.53 ops/sec | 3640 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2347,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 297.1 µs | 4,090.87 ops/sec | 4048 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.7446,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 3.9 ms | 265.65 ops/sec | 266 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2204,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 278 µs | 4,366.95 ops/sec | 4326 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.5801,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.7 ms | 629.87 ops/sec | 630 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.43805,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 17.87 ms | 59.88 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2398.63885,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 2.45 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.9647,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 8.16 ms | 125.25 ops/sec | 63 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8363,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 904 µs | 1,185.54 ops/sec | 1181 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3674,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 1.44 ms | 729.75 ops/sec | 729 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.55165,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 619.7 µs | 1,768.8 ops/sec | 1760 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.96485,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.07 ms | 1,033.24 ops/sec | 1028 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5803,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 703.1 µs | 1,665.88 ops/sec | 1652 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.90325,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 961.4 µs | 1,101.42 ops/sec | 1100 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.6043,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 1.66 ms | 623.26 ops/sec | 623 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6294,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 704.8 µs | 1,548.97 ops/sec | 1542 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3858,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 451.6 µs | 2,505.88 ops/sec | 2492 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.7682,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 845.5 µs | 1,275.8 ops/sec | 1271 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2928,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 354.4 µs | 3,290.19 ops/sec | 3263 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6199,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 703.9 µs | 1,572.23 ops/sec | 1566 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3814,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 446.4 µs | 2,541.51 ops/sec | 2526 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7722,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 909.5 µs | 1,272.14 ops/sec | 1263 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4235,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 491.1 µs | 2,287.33 ops/sec | 2271 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.82275,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 880.7 µs | 1,208.81 ops/sec | 1206 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2664,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 335.9 µs | 3,602.58 ops/sec | 3571 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6235,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 793.3 µs | 1,551.52 ops/sec | 1542 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1841,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 234.9 µs | 5,253.32 ops/sec | 5211 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.94855,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.03 ms | 1,045.17 ops/sec | 1042 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.619,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 762.5 µs | 1,572.07 ops/sec | 1563 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8201,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 888.9 µs | 1,204.05 ops/sec | 1200 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.5126,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 575.2 µs | 1,903.73 ops/sec | 1897 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3848,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 446.3 µs | 2,519.89 ops/sec | 2505 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.42605,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 510.4 µs | 2,265.7 ops/sec | 2246 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4639,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 528.8 µs | 2,095.6 ops/sec | 2085 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.93835,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.02 ms | 1,058.24 ops/sec | 1056 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9007,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1 ms | 1,098.73 ops/sec | 1095 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4703,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 556.1 µs | 2,059.51 ops/sec | 2047 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.9295,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 998.4 µs | 1,074.61 ops/sec | 1072 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4634,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 588.4 µs | 2,076.87 ops/sec | 2054 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4802,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 544.7 µs | 2,030.25 ops/sec | 2022 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.7191,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 11.05 ms | 92.95 ops/sec | 93 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5441,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 626.2 µs | 1,781.03 ops/sec | 1770 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2941,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 358.8 µs | 3,270.97 ops/sec | 3243 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4667,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 534.3 µs | 2,079.48 ops/sec | 2067 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4566,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 517.9 µs | 2,132.4 ops/sec | 2125 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.4577,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 565.5 µs | 2,112.4 ops/sec | 2093 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5289,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 607.3 µs | 1,835.95 ops/sec | 1820 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.9821,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 1.07 ms | 1,009.3 ops/sec | 1004 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.5053,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 3.82 ms | 281.28 ops/sec | 281 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.5483,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 4.81 ms | 218.87 ops/sec | 219 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5491,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 621.8 µs | 1,770.54 ops/sec | 1760 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.2",
          "candidateVersion": "0.20.0-rc.2",
          "previousVersion": "0.19.2",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "5de725c5f6606d70eff2b63aad073272e72448ebf5abfd2cacc7035dbd7213a0"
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
            "value": 0.4428,
            "unit": "ms",
            "range": "±3.80%",
            "extra": "p95 587.7 µs | 2,175.28 ops/sec | 2116 samples"
          },
          {
            "name": "card",
            "value": 0.2141,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 270.7 µs | 4,504.58 ops/sec | 4461 samples"
          },
          {
            "name": "consts",
            "value": 0.1273,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 178.4 µs | 7,571.56 ops/sec | 7475 samples"
          },
          {
            "name": "counter",
            "value": 0.66625,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 734.4 µs | 1,475.22 ops/sec | 1468 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.74205,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 886.9 µs | 1,303.58 ops/sec | 1268 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.1327,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 2.48 ms | 460.45 ops/sec | 455 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.423,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 562.3 µs | 2,275.39 ops/sec | 2224 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.722,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 821 µs | 1,351.9 ops/sec | 1344 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6736,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 751.6 µs | 1,455.57 ops/sec | 1449 samples"
          },
          {
            "name": "page",
            "value": 0.2606,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 317 µs | 3,701.65 ops/sec | 3674 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.56735,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 1.8 ms | 631.02 ops/sec | 628 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.53365,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 1.73 ms | 644.01 ops/sec | 640 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.591,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 662.9 µs | 1,645.97 ops/sec | 1641 samples"
          },
          {
            "name": "typography",
            "value": 0.8985,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 971.4 µs | 1,107.17 ops/sec | 1103 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3062,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 366.3 µs | 3,149.71 ops/sec | 3124 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2669,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 330.3 µs | 3,592.19 ops/sec | 3560 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2356,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 296.8 µs | 4,076.08 ops/sec | 4037 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.88215,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 4.51 ms | 252.45 ops/sec | 252 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2218,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 288.6 µs | 4,314.88 ops/sec | 4265 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.6193,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.75 ms | 613.21 ops/sec | 612 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.9918,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 18.82 ms | 58.53 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2648.5845,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 2.71 s | 0.38 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.4069,
            "unit": "ms",
            "range": "±9.99%",
            "extra": "p95 12.92 ms | 113.73 ops/sec | 55 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8561,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 1.12 ms | 1,141.57 ops/sec | 1123 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.37195,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.46 ms | 725.66 ops/sec | 724 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5579,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 638.6 µs | 1,745.55 ops/sec | 1737 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9759,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.05 ms | 1,024.55 ops/sec | 1022 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.57775,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 651.8 µs | 1,682.9 ops/sec | 1676 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9179,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 998.3 µs | 1,088.02 ops/sec | 1086 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.60105,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 1.75 ms | 619.25 ops/sec | 616 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6302,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 737.9 µs | 1,535.75 ops/sec | 1523 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.38925,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 452.7 µs | 2,486.91 ops/sec | 2474 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.80865,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 934.1 µs | 1,223.13 ops/sec | 1216 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2942,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 357.2 µs | 3,278.56 ops/sec | 3255 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6299,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 746.7 µs | 1,545.31 ops/sec | 1535 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3853,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 473.4 µs | 2,494.01 ops/sec | 2469 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.77545,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 863 µs | 1,275.34 ops/sec | 1270 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4243,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 492.9 µs | 2,282.9 ops/sec | 2267 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.83205,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 985.3 µs | 1,184.63 ops/sec | 1178 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2683,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 334.1 µs | 3,580.44 ops/sec | 3548 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6232,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 705.7 µs | 1,555.96 ops/sec | 1549 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1846,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 239.9 µs | 5,216.47 ops/sec | 5167 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.9663,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.1 ms | 1,026.74 ops/sec | 1023 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6156,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 705.9 µs | 1,575.49 ops/sec | 1569 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.83475,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 937 µs | 1,187.38 ops/sec | 1182 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.51745,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 589.8 µs | 1,876.26 ops/sec | 1868 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3939,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 533.7 µs | 2,430.42 ops/sec | 2394 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.42665,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 500 µs | 2,263.47 ops/sec | 2246 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4703,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 540.6 µs | 2,060.6 ops/sec | 2051 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.95045,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.08 ms | 1,043.6 ops/sec | 1038 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9359,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 1.11 ms | 1,057.16 ops/sec | 1051 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4741,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 567.5 µs | 2,034.77 ops/sec | 2021 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.9491,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 1.05 ms | 1,049.28 ops/sec | 1044 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4789,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 559.3 µs | 2,033.57 ops/sec | 2020 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4897,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 564.1 µs | 1,980.55 ops/sec | 1972 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.4525,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 12.73 ms | 86.33 ops/sec | 87 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.55155,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 626.5 µs | 1,758.65 ops/sec | 1750 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2958,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 384.6 µs | 3,238.3 ops/sec | 3206 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4717,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 533.2 µs | 2,056.76 ops/sec | 2048 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4659,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 541.1 µs | 2,075.29 ops/sec | 2064 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.4659,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 559.9 µs | 2,071.94 ops/sec | 2058 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5463,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 651.7 µs | 1,782.25 ops/sec | 1756 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0258,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 1.19 ms | 964.37 ops/sec | 957 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.6426,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 4 ms | 271.75 ops/sec | 271 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.7258,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 5.15 ms | 208.67 ops/sec | 209 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5676,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 648.8 µs | 1,723.45 ops/sec | 1716 samples"
          }
        ],
        "release": {
          "ref": "0.20.0",
          "candidateVersion": "0.20.0",
          "previousVersion": "0.19.2",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "df6f67fd0d777233f0c01395990290d2e45c5da7afa7306f2ef530a91dc3df63"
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
            "value": 0.4386,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 543.3 µs | 2,226.2 ops/sec | 2199 samples"
          },
          {
            "name": "card",
            "value": 0.1179,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 190.8 µs | 7,940.58 ops/sec | 7671 samples"
          },
          {
            "name": "consts",
            "value": 0.0682,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 105.2 µs | 14,134.39 ops/sec | 13806 samples"
          },
          {
            "name": "counter",
            "value": 0.6957,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 813 µs | 1,424.75 ops/sec | 1415 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7876,
            "unit": "ms",
            "range": "±3.71%",
            "extra": "p95 960.2 µs | 1,250.59 ops/sec | 1197 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.99065,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 2.44 ms | 491.83 ops/sec | 486 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.3314,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 433.8 µs | 2,906.29 ops/sec | 2857 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.6892,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 795.5 µs | 1,437.14 ops/sec | 1425 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.64345,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 745.9 µs | 1,539.29 ops/sec | 1528 samples"
          },
          {
            "name": "page",
            "value": 0.19,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 303.1 µs | 4,944.43 ops/sec | 4759 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.57525,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.73 ms | 631.09 ops/sec | 630 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.5207,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.72 ms | 651.19 ops/sec | 649 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.5742,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 684.7 µs | 1,722.93 ops/sec | 1706 samples"
          },
          {
            "name": "typography",
            "value": 0.8867,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 987.4 µs | 1,120.54 ops/sec | 1116 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2567,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 356.7 µs | 3,710.2 ops/sec | 3632 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1868,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 249.4 µs | 5,118.33 ops/sec | 5042 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1628,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 223.1 µs | 5,878.34 ops/sec | 5777 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.9097,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 4.29 ms | 252.58 ops/sec | 253 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1384,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 202.8 µs | 6,831.03 ops/sec | 6677 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.55175,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.69 ms | 641.31 ops/sec | 640 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.9621,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 17.63 ms | 65.83 ops/sec | 66 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2098.4692,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 2.14 s | 0.48 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.4902,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 8.11 ms | 132.73 ops/sec | 67 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8434,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 936.2 µs | 1,176.09 ops/sec | 1170 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3789,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.49 ms | 722.72 ops/sec | 721 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5339,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 620.1 µs | 1,857.49 ops/sec | 1843 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.99055,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.13 ms | 1,004.91 ops/sec | 1000 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.5391,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 675.7 µs | 1,835.53 ops/sec | 1814 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9237,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 1.14 ms | 1,071.45 ops/sec | 1063 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.507,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.69 ms | 657.24 ops/sec | 655 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.58465,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 688.1 µs | 1,696.6 ops/sec | 1680 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3366,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 453.1 µs | 2,851.52 ops/sec | 2802 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.8155,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 938.2 µs | 1,212.07 ops/sec | 1206 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2113,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 297.2 µs | 4,478.42 ops/sec | 4379 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6142,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 742.1 µs | 1,600.89 ops/sec | 1587 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3102,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 402.8 µs | 3,101.78 ops/sec | 3055 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7741,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 1 ms | 1,272.43 ops/sec | 1255 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.3773,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 485.6 µs | 2,570.22 ops/sec | 2532 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8403,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 1.07 ms | 1,171.42 ops/sec | 1159 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.188,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 288.1 µs | 4,979.05 ops/sec | 4816 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6057,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 736.5 µs | 1,627.65 ops/sec | 1612 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1058,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 161.6 µs | 9,004.48 ops/sec | 8784 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.97285,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.08 ms | 1,024.22 ops/sec | 1020 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.60075,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 700.6 µs | 1,641.55 ops/sec | 1630 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8388,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 988.6 µs | 1,180.33 ops/sec | 1171 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.45205,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 579.6 µs | 2,170.74 ops/sec | 2138 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3177,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 420.5 µs | 3,024.87 ops/sec | 2972 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.3787,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 482.1 µs | 2,567.89 ops/sec | 2530 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.456,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 565.7 µs | 2,146.59 ops/sec | 2122 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9934,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.09 ms | 1,002.7 ops/sec | 999 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9399,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.07 ms | 1,057.12 ops/sec | 1052 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.468,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 573.1 µs | 2,104.72 ops/sec | 2081 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.98755,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.12 ms | 1,007.69 ops/sec | 1004 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4537,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 552.8 µs | 2,167.69 ops/sec | 2145 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4785,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 577.2 µs | 2,057.5 ops/sec | 2037 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.1312,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 10.54 ms | 98.09 ops/sec | 98 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.51545,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 605.3 µs | 1,918.66 ops/sec | 1902 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2146,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 304.4 µs | 4,411.14 ops/sec | 4314 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4545,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 553.3 µs | 2,150.48 ops/sec | 2129 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4506,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 554.5 µs | 2,177.55 ops/sec | 2151 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.44455,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 555.7 µs | 2,182.35 ops/sec | 2158 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5067,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 615.6 µs | 1,945.32 ops/sec | 1917 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.0093,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 1.2 ms | 982.39 ops/sec | 976 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.3578,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 3.7 ms | 294.42 ops/sec | 294 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.38155,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 4.72 ms | 226.1 ops/sec | 226 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5249,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 622 µs | 1,886.81 ops/sec | 1867 samples"
          }
        ],
        "release": {
          "ref": "0.20.1-rc.1",
          "candidateVersion": "0.20.1-rc.1",
          "previousVersion": "0.20.0",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "a5a7bb5cefd18835a6fbd77925cc55c352b4e08f28b97198f73388b0559c9617"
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
            "value": 0.4225,
            "unit": "ms",
            "range": "±6.11%",
            "extra": "p95 544.1 µs | 2,290.4 ops/sec | 2193 samples"
          },
          {
            "name": "card",
            "value": 0.1775,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 240.1 µs | 5,398 ops/sec | 5320 samples"
          },
          {
            "name": "consts",
            "value": 0.0991,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 151.9 µs | 9,601.54 ops/sec | 9368 samples"
          },
          {
            "name": "counter",
            "value": 0.64445,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 724.7 µs | 1,525.37 ops/sec | 1516 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7338,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 903.5 µs | 1,335.61 ops/sec | 1315 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.181,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 2.72 ms | 448.31 ops/sec | 440 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.3733,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 449.1 µs | 2,595.52 ops/sec | 2562 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.6693,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 761.1 µs | 1,455.44 ops/sec | 1445 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6275,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 758.3 µs | 1,553.51 ops/sec | 1538 samples"
          },
          {
            "name": "page",
            "value": 0.2267,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 290.9 µs | 4,230.88 ops/sec | 4181 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.4981,
            "unit": "ms",
            "range": "±3.62%",
            "extra": "p95 1.84 ms | 656.13 ops/sec | 636 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.4778,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.57 ms | 674.39 ops/sec | 673 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.5672,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 780.9 µs | 1,710.18 ops/sec | 1675 samples"
          },
          {
            "name": "typography",
            "value": 0.8673,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.01 ms | 1,141.65 ops/sec | 1133 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2711,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 336.6 µs | 3,558.49 ops/sec | 3521 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2359,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 303.6 µs | 4,065.9 ops/sec | 4003 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2141,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 274.5 µs | 4,496.97 ops/sec | 4441 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.1839,
            "unit": "ms",
            "range": "±3.18%",
            "extra": "p95 4.46 ms | 236.3 ops/sec | 233 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 268.2 µs | 4,805.57 ops/sec | 4733 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.5631,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.69 ms | 636.23 ops/sec | 635 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.76015,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 20.04 ms | 55.16 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2593.8097,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 2.74 s | 0.38 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.4918,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 9.56 ms | 115.73 ops/sec | 58 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8026,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 987.4 µs | 1,226.87 ops/sec | 1215 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.2925,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 1.38 ms | 769.03 ops/sec | 767 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5276,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 777.8 µs | 1,827.84 ops/sec | 1803 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9381,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 1.12 ms | 1,054.72 ops/sec | 1048 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.541,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 749.3 µs | 1,776.26 ops/sec | 1753 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.86305,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 970.8 µs | 1,149.01 ops/sec | 1144 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.4974,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 1.63 ms | 663.48 ops/sec | 660 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6077,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 706.8 µs | 1,603.54 ops/sec | 1591 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3477,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 420.3 µs | 2,777.61 ops/sec | 2753 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.74185,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 857.5 µs | 1,324.57 ops/sec | 1316 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2575,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 326.4 µs | 3,751.12 ops/sec | 3704 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6163,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 729.5 µs | 1,595.26 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3568,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 451.1 µs | 2,694.44 ops/sec | 2657 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7555,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 902 µs | 1,303.22 ops/sec | 1293 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4075,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 503 µs | 2,374.88 ops/sec | 2349 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.8198,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 937.9 µs | 1,209.25 ops/sec | 1202 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2324,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 293.2 µs | 4,142.37 ops/sec | 4097 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 728.9 µs | 1,632.11 ops/sec | 1619 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1516,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 210.7 µs | 6,312.9 ops/sec | 6218 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.9318,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.03 ms | 1,065.97 ops/sec | 1062 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.584,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 677.7 µs | 1,678.76 ops/sec | 1665 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.82175,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 973.7 µs | 1,202.69 ops/sec | 1194 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.49255,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 562.4 µs | 1,978.25 ops/sec | 1964 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.36055,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 473.3 µs | 2,660.2 ops/sec | 2622 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4061,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 482.9 µs | 2,387.21 ops/sec | 2364 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.43125,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 504 µs | 2,264.14 ops/sec | 2248 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.93535,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.09 ms | 1,059.37 ops/sec | 1054 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.90765,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 1.05 ms | 1,093 ops/sec | 1088 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4522,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 592.2 µs | 2,145.9 ops/sec | 2119 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.915,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 1.09 ms | 1,078.63 ops/sec | 1063 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.428,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 508.2 µs | 2,275.78 ops/sec | 2257 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4511,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 525.6 µs | 2,164.95 ops/sec | 2149 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 12.22965,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 12.98 ms | 81.49 ops/sec | 82 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5286,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 648.7 µs | 1,839.31 ops/sec | 1820 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2588,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 324.6 µs | 3,741.6 ops/sec | 3705 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4309,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 501.5 µs | 2,265.18 ops/sec | 2250 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4201,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 532.8 µs | 2,300.81 ops/sec | 2277 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.431,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 536.6 µs | 2,252.45 ops/sec | 2227 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5178,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 608.9 µs | 1,895.51 ops/sec | 1870 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.9551,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 1.07 ms | 1,039.29 ops/sec | 1032 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.70025,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 4.03 ms | 268.14 ops/sec | 268 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.9312,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 5.61 ms | 199.87 ops/sec | 199 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5342,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 685.8 µs | 1,816.08 ops/sec | 1796 samples"
          }
        ],
        "release": {
          "ref": "0.20.1",
          "candidateVersion": "0.20.1",
          "previousVersion": "0.20.0",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "d8a40049ab2c24c0da4281bb44371ecf3251eb2ea6d61f0a3cfb288fc6288bed"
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
            "value": 0.4417,
            "unit": "ms",
            "range": "±4.09%",
            "extra": "p95 516 µs | 2,191.68 ops/sec | 2131 samples"
          },
          {
            "name": "card",
            "value": 0.2138,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 281.6 µs | 4,485.85 ops/sec | 4440 samples"
          },
          {
            "name": "consts",
            "value": 0.1307,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 180.7 µs | 7,360.48 ops/sec | 7261 samples"
          },
          {
            "name": "counter",
            "value": 0.66125,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 742.4 µs | 1,479.05 ops/sec | 1472 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7454,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 817.2 µs | 1,327.97 ops/sec | 1319 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.087,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 3.01 ms | 467.19 ops/sec | 460 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.40985,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 479.5 µs | 2,364.2 ops/sec | 2344 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7455,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 823.8 µs | 1,326.09 ops/sec | 1322 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.6899,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 764.4 µs | 1,424.99 ops/sec | 1419 samples"
          },
          {
            "name": "page",
            "value": 0.2622,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 321.5 µs | 3,663.57 ops/sec | 3631 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.5851,
            "unit": "ms",
            "range": "±4.15%",
            "extra": "p95 1.7 ms | 626.93 ops/sec | 614 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.54415,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 1.7 ms | 641.23 ops/sec | 638 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.5857,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 659.5 µs | 1,664.59 ops/sec | 1657 samples"
          },
          {
            "name": "typography",
            "value": 0.8969,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 962.5 µs | 1,107.33 ops/sec | 1103 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3058,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 365.4 µs | 3,154.26 ops/sec | 3135 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2613,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 320.9 µs | 3,672.99 ops/sec | 3641 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2352,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 304.9 µs | 4,048.68 ops/sec | 4001 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.77945,
            "unit": "ms",
            "range": "±2.85%",
            "extra": "p95 4.05 ms | 261.19 ops/sec | 258 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2195,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 284.9 µs | 4,353.14 ops/sec | 4307 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.6007,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 1.69 ms | 620.14 ops/sec | 619 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 17.0751,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 17.9 ms | 58.13 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2697.6207,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 2.75 s | 0.37 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.171,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 9.49 ms | 108.47 ops/sec | 55 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8422,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 930.9 µs | 1,174.97 ops/sec | 1169 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3959,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 1.48 ms | 711.9 ops/sec | 710 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.55,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 622.1 µs | 1,768.97 ops/sec | 1759 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9726,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.07 ms | 1,022.38 ops/sec | 1019 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.6193,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 710.8 µs | 1,571.19 ops/sec | 1564 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.971,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.1 ms | 1,021.87 ops/sec | 1017 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.6636,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 1.76 ms | 597.4 ops/sec | 596 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6227,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 705.6 µs | 1,561.03 ops/sec | 1553 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3868,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 466.5 µs | 2,487.95 ops/sec | 2469 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.7963,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 954.5 µs | 1,238.86 ops/sec | 1232 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2938,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 360.4 µs | 3,275.15 ops/sec | 3249 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6292,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 715 µs | 1,553.28 ops/sec | 1546 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3833,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 449.2 µs | 2,529.98 ops/sec | 2515 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.78,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 871.2 µs | 1,268.51 ops/sec | 1262 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4239,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 504.4 µs | 2,277.01 ops/sec | 2259 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.82295,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 897.6 µs | 1,205.72 ops/sec | 1202 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2718,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 338.6 µs | 3,540.07 ops/sec | 3509 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.6286,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 727.3 µs | 1,546.02 ops/sec | 1538 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1875,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 241.9 µs | 5,142.58 ops/sec | 5100 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.9677,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.09 ms | 1,024.35 ops/sec | 1019 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6237,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 721.3 µs | 1,558.87 ops/sec | 1551 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8276,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 903 µs | 1,201.93 ops/sec | 1200 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.51,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 661.4 µs | 1,883.81 ops/sec | 1861 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3865,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 460.1 µs | 2,495.62 ops/sec | 2474 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4218,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 493.1 µs | 2,296.95 ops/sec | 2282 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4734,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 559.3 µs | 2,042.22 ops/sec | 2029 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.95895,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.04 ms | 1,039.44 ops/sec | 1036 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.92865,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 1.06 ms | 1,068.69 ops/sec | 1064 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4762,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 554.2 µs | 2,035.42 ops/sec | 2023 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.9597,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.1 ms | 1,035.46 ops/sec | 1031 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.4692,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 556.5 µs | 2,059.09 ops/sec | 2045 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4916,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 569.3 µs | 1,967.82 ops/sec | 1955 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.56745,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 12.14 ms | 85.58 ops/sec | 86 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.5453,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 730.3 µs | 1,764.44 ops/sec | 1747 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2944,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 356.6 µs | 3,271.11 ops/sec | 3249 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4704,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 539.5 µs | 2,059.76 ops/sec | 2049 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4661,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 537.5 µs | 2,078.11 ops/sec | 2067 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.4635,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 539.9 µs | 2,084.9 ops/sec | 2071 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5331,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 607.9 µs | 1,820.97 ops/sec | 1800 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 1.002,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 1.18 ms | 989.06 ops/sec | 981 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.8115,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 4.07 ms | 260.96 ops/sec | 261 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.9323,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 5.43 ms | 200.77 ops/sec | 201 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5479,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 616 µs | 1,776.56 ops/sec | 1769 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "d6e3503c6baa4840a9fc2a4db4202c200e744b1474a056fb85df33b2b90cd6fc"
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
            "value": 0.3398,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 388.8 µs | 2,876.17 ops/sec | 2856 samples"
          },
          {
            "name": "card",
            "value": 0.1573,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 203.1 µs | 6,154.8 ops/sec | 6103 samples"
          },
          {
            "name": "consts",
            "value": 0.0801,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 116.6 µs | 11,973.97 ops/sec | 11753 samples"
          },
          {
            "name": "counter",
            "value": 0.4991,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 567.5 µs | 1,945.06 ops/sec | 1934 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.55965,
            "unit": "ms",
            "range": "±2.60%",
            "extra": "p95 655.1 µs | 1,731.08 ops/sec | 1680 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.6743,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 1.98 ms | 587.13 ops/sec | 581 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.3066,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 358.3 µs | 3,164.89 ops/sec | 3140 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.5448,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 604.4 µs | 1,788.01 ops/sec | 1781 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.5058,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 598.7 µs | 1,913.1 ops/sec | 1899 samples"
          },
          {
            "name": "page",
            "value": 0.2008,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 246.4 µs | 4,841.05 ops/sec | 4809 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.1791,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.27 ms | 846.46 ops/sec | 845 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.1622,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.28 ms | 857.31 ops/sec | 854 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.4364,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 495.2 µs | 2,227.39 ops/sec | 2216 samples"
          },
          {
            "name": "typography",
            "value": 0.6732,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 727 µs | 1,455.73 ops/sec | 1453 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2389,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 286.1 µs | 4,054.51 ops/sec | 4029 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1879,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 238.9 µs | 5,123.18 ops/sec | 5072 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1698,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 221.5 µs | 5,676.43 ops/sec | 5614 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.06235,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 3.24 ms | 323.72 ops/sec | 324 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1596,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 210.5 µs | 6,033.14 ops/sec | 5966 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.2374,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.33 ms | 802.54 ops/sec | 800 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.87385,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 13.35 ms | 77.3 ops/sec | 78 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2271.6682,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 2.29 s | 0.44 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.16405,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 7.38 ms | 139.11 ops/sec | 70 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.6298,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 685.8 µs | 1,556.42 ops/sec | 1551 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.0919,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.15 ms | 915.35 ops/sec | 914 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.4191,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 471.7 µs | 2,331.09 ops/sec | 2323 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.75405,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 825.1 µs | 1,307.02 ops/sec | 1302 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.4696,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 531.4 µs | 2,072.7 ops/sec | 2062 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.7485,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 826.5 µs | 1,316.67 ops/sec | 1312 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.2465,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 1.3 ms | 801.25 ops/sec | 799 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.474,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 524.5 µs | 2,065.08 ops/sec | 2059 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.2943,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 363 µs | 3,277.68 ops/sec | 3252 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.6136,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 674.2 µs | 1,594.74 ops/sec | 1591 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2194,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 274 µs | 4,403.5 ops/sec | 4367 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.5011,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 565.5 µs | 1,943.04 ops/sec | 1936 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.2805,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 337.8 µs | 3,435.82 ops/sec | 3403 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.5994,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 659.6 µs | 1,634.93 ops/sec | 1631 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.3155,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 374.8 µs | 3,064.37 ops/sec | 3039 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.6351,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 702.8 µs | 1,537.65 ops/sec | 1533 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1968,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 245.1 µs | 4,917.25 ops/sec | 4880 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.4996,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 561.3 µs | 1,951.96 ops/sec | 1947 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1315,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 178.4 µs | 7,322.22 ops/sec | 7240 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.74465,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 816 µs | 1,323.44 ops/sec | 1320 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.4973,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 553.5 µs | 1,957.92 ops/sec | 1949 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.6403,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 705.1 µs | 1,532.11 ops/sec | 1527 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.3777,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 432.4 µs | 2,569.48 ops/sec | 2554 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.2845,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 342.5 µs | 3,388.39 ops/sec | 3361 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.3155,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 368.2 µs | 3,070.56 ops/sec | 3050 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.3601,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 410.4 µs | 2,699.7 ops/sec | 2687 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.7429,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 805 µs | 1,333.5 ops/sec | 1331 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.71375,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 782.8 µs | 1,371.52 ops/sec | 1368 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.3641,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 421.9 µs | 2,661.45 ops/sec | 2646 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.73765,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 808.3 µs | 1,329.39 ops/sec | 1326 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.3618,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 412 µs | 2,688.84 ops/sec | 2676 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.378,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 438.4 µs | 2,566.39 ops/sec | 2552 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.8507,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 9.29 ms | 112.1 ops/sec | 112 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.4152,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 472.8 µs | 2,339.42 ops/sec | 2325 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2217,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 272 µs | 4,370.01 ops/sec | 4337 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.3619,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 412.3 µs | 2,685.99 ops/sec | 2673 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.3573,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 424.6 µs | 2,701.84 ops/sec | 2680 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.3547,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 408 µs | 2,740.79 ops/sec | 2728 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.4077,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 465 µs | 2,387.89 ops/sec | 2365 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.7759,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 865 µs | 1,270.99 ops/sec | 1263 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.1122,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 3.33 ms | 319.48 ops/sec | 319 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.9931,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 4.19 ms | 248.53 ops/sec | 249 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.4178,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 474.4 µs | 2,329.57 ops/sec | 2318 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "e431878c94aa0e534545e8eed2aabea8d18433eb7f92a1994c3f2440f6019618"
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
            "value": 0.4389,
            "unit": "ms",
            "range": "±4.63%",
            "extra": "p95 508.3 µs | 2,209.64 ops/sec | 2143 samples"
          },
          {
            "name": "card",
            "value": 0.2087,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 268.7 µs | 4,619.18 ops/sec | 4576 samples"
          },
          {
            "name": "consts",
            "value": 0.125,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 168.4 µs | 7,662.56 ops/sec | 7566 samples"
          },
          {
            "name": "counter",
            "value": 0.64365,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 712.4 µs | 1,517.45 ops/sec | 1512 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7305,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 914.1 µs | 1,338.71 ops/sec | 1321 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.04115,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 2.33 ms | 480.88 ops/sec | 476 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.4014,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 466.5 µs | 2,407.81 ops/sec | 2388 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.7448,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 849.4 µs | 1,319.79 ops/sec | 1311 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.69035,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 778.5 µs | 1,424.36 ops/sec | 1416 samples"
          },
          {
            "name": "page",
            "value": 0.2587,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 323.8 µs | 3,714.24 ops/sec | 3682 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.5521,
            "unit": "ms",
            "range": "±3.38%",
            "extra": "p95 1.73 ms | 636.31 ops/sec | 619 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.52375,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 1.67 ms | 651.33 ops/sec | 650 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.5683,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 633.2 µs | 1,712.9 ops/sec | 1708 samples"
          },
          {
            "name": "typography",
            "value": 0.8824,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 941 µs | 1,126.59 ops/sec | 1123 samples"
          },
          {
            "name": "use-memo",
            "value": 0.3017,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 359.4 µs | 3,202.63 ops/sec | 3182 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.2565,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 316.1 µs | 3,755.51 ops/sec | 3726 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2304,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 288.6 µs | 4,180.29 ops/sec | 4146 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.71105,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 3.88 ms | 268.12 ops/sec | 268 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2155,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 274.5 µs | 4,453.31 ops/sec | 4409 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.5817,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.68 ms | 628.82 ops/sec | 628 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 16.58795,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 17.18 ms | 60.09 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2623.4213,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 2.67 s | 0.38 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.0372,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 11.25 ms | 108.77 ops/sec | 55 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.8285,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 893.1 µs | 1,196.01 ops/sec | 1192 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.3788,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 1.45 ms | 724.12 ops/sec | 723 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.5378,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 604.2 µs | 1,807.06 ops/sec | 1799 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.9395,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.02 ms | 1,057.54 ops/sec | 1054 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.61255,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 680 µs | 1,589.76 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.9447,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.02 ms | 1,052.49 ops/sec | 1049 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.6485,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.74 ms | 604.42 ops/sec | 604 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.6064,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 748.7 µs | 1,591.45 ops/sec | 1577 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.3791,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 445.2 µs | 2,548.29 ops/sec | 2533 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.7657,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 980.3 µs | 1,279.97 ops/sec | 1269 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2855,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 349.6 µs | 3,372.2 ops/sec | 3347 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.6163,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 739.1 µs | 1,593.67 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.3725,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 437.6 µs | 2,591.72 ops/sec | 2573 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.7532,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 832.8 µs | 1,311.86 ops/sec | 1307 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.4148,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 491.8 µs | 2,325.24 ops/sec | 2305 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.80505,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 886.4 µs | 1,228.13 ops/sec | 1222 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.2621,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 322.2 µs | 3,683.3 ops/sec | 3659 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.60605,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 700.6 µs | 1,601.31 ops/sec | 1594 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1814,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 245.7 µs | 5,258.42 ops/sec | 5191 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.9281,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 998.8 µs | 1,072.51 ops/sec | 1069 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.6002,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 693 µs | 1,613.75 ops/sec | 1605 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.8064,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 895.3 µs | 1,226 ops/sec | 1220 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.4995,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 609.3 µs | 1,927.9 ops/sec | 1911 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.3787,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 459.1 µs | 2,542.19 ops/sec | 2520 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.4162,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 484.8 µs | 2,325.64 ops/sec | 2312 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.465,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 533 µs | 2,086.72 ops/sec | 2076 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.9477,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.03 ms | 1,049.98 ops/sec | 1047 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.89565,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 974.5 µs | 1,109.07 ops/sec | 1106 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4696,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 541.3 µs | 2,064.65 ops/sec | 2055 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.9315,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 1.01 ms | 1,065.2 ops/sec | 1062 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.461,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 523.8 µs | 2,109.8 ops/sec | 2100 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4816,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 542.4 µs | 2,018.34 ops/sec | 2009 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.3919,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 11.96 ms | 86.85 ops/sec | 87 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.54085,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 625.1 µs | 1,789.17 ops/sec | 1774 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2909,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 356.6 µs | 3,309.92 ops/sec | 3281 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.4729,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 545.8 µs | 2,044.38 ops/sec | 2033 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4645,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 529.5 µs | 2,087.75 ops/sec | 2078 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.4633,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 527.6 µs | 2,095.22 ops/sec | 2087 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.5318,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 609.9 µs | 1,826.17 ops/sec | 1809 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.9781,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 1.09 ms | 1,015.04 ops/sec | 1008 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.7003,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 3.94 ms | 268.1 ops/sec | 268 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.7854,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 4.95 ms | 208.82 ops/sec | 209 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5428,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 616.4 µs | 1,788.84 ops/sec | 1778 samples"
          }
        ],
        "release": {
          "ref": "0.20.2",
          "candidateVersion": "0.20.2",
          "previousVersion": "0.20.1",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "3ea4e8f071a1976580f3dbdc08ffed495087e9109d06d0499f597c38b2e298a7"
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
            "value": 0.2495,
            "unit": "ms",
            "range": "±4.46%",
            "extra": "p95 324.1 µs | 3,858.99 ops/sec | 3710 samples"
          },
          {
            "name": "card",
            "value": 0.0754,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 108 µs | 12,748.51 ops/sec | 12505 samples"
          },
          {
            "name": "consts",
            "value": 0.0465,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 64.7 µs | 20,785.46 ops/sec | 20037 samples"
          },
          {
            "name": "counter",
            "value": 0.4131,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 483.1 µs | 2,373.57 ops/sec | 2357 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.4597,
            "unit": "ms",
            "range": "±2.11%",
            "extra": "p95 583.2 µs | 2,112.17 ops/sec | 2059 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.3662,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 1.65 ms | 718.02 ops/sec | 694 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.1916,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 239.7 µs | 5,058.37 ops/sec | 4976 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.4068,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 489.9 µs | 2,387.32 ops/sec | 2364 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.38445,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 443.1 µs | 2,538.84 ops/sec | 2522 samples"
          },
          {
            "name": "page",
            "value": 0.11,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 150.6 µs | 8,695.85 ops/sec | 8540 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.89455,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 972.1 µs | 1,108.68 ops/sec | 1104 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.88025,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 990.5 µs | 1,124.28 ops/sec | 1120 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.3225,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 382.1 µs | 3,025.93 ops/sec | 2998 samples"
          },
          {
            "name": "typography",
            "value": 0.5028,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 566.2 µs | 1,953.1 ops/sec | 1942 samples"
          },
          {
            "name": "use-memo",
            "value": 0.1494,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 202.5 µs | 6,407.62 ops/sec | 6316 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1234,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 149.2 µs | 7,902.35 ops/sec | 7817 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1129,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 133.4 µs | 8,667.52 ops/sec | 8580 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.6379,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 2.9 ms | 373.91 ops/sec | 373 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.0887,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 118.5 µs | 10,946.11 ops/sec | 10789 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.9772,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 1.09 ms | 1,018.15 ops/sec | 1013 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.8439,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 12.72 ms | 90.92 ops/sec | 91 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2171.16595,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 2.23 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.1071,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 6.81 ms | 162.12 ops/sec | 81 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.4712,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 546.2 µs | 2,084.48 ops/sec | 2071 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.9085,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 1.11 ms | 1,080.99 ops/sec | 1074 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.2713,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 324.1 µs | 3,560.88 ops/sec | 3532 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.6102,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 673.3 µs | 1,620.45 ops/sec | 1615 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.3089,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 367.9 µs | 3,117.54 ops/sec | 3084 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.6013,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 675.1 µs | 1,637.34 ops/sec | 1628 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.8747,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 962.9 µs | 1,131.04 ops/sec | 1125 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.3176,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 372.2 µs | 3,067.89 ops/sec | 3038 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.1855,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 244.2 µs | 5,170.46 ops/sec | 5100 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.5259,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 590.5 µs | 1,878.76 ops/sec | 1871 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.1207,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 175.6 µs | 7,881.83 ops/sec | 7616 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.42,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 511.9 µs | 2,322.42 ops/sec | 2295 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.1765,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 235.3 µs | 5,417.99 ops/sec | 5256 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.4732,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 570.6 µs | 2,066.77 ops/sec | 2049 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.1992,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 245.8 µs | 4,828.54 ops/sec | 4753 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.5162,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 593.9 µs | 1,901.94 ops/sec | 1883 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1069,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 146.8 µs | 9,005.68 ops/sec | 8869 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.3997,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 482.9 µs | 2,444.85 ops/sec | 2426 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.0667,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 99.3 µs | 14,426.91 ops/sec | 13952 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.6046,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 668.6 µs | 1,635.17 ops/sec | 1629 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.4082,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 462.8 µs | 2,403.41 ops/sec | 2393 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.5122,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 588.9 µs | 1,917.63 ops/sec | 1904 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.2441,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 334.1 µs | 3,915.43 ops/sec | 3819 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.1751,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 217.6 µs | 5,508.37 ops/sec | 5435 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.1959,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 237.6 µs | 4,931.59 ops/sec | 4879 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.2623,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 316.8 µs | 3,678.79 ops/sec | 3651 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.63185,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 685 µs | 1,567.81 ops/sec | 1564 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.6057,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 657.8 µs | 1,630.62 ops/sec | 1627 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.2653,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 318.9 µs | 3,638.01 ops/sec | 3613 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.6321,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 707.8 µs | 1,551.67 ops/sec | 1540 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.2689,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 450.6 µs | 3,491.66 ops/sec | 3357 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.2889,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 381.8 µs | 3,297.73 ops/sec | 3242 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 7.1251,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 7.44 ms | 139.94 ops/sec | 140 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.2782,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 347.9 µs | 3,438.64 ops/sec | 3375 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.1244,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 176 µs | 7,667.2 ops/sec | 7515 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.2743,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 338.8 µs | 3,506.68 ops/sec | 3474 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.2699,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 333.2 µs | 3,567.68 ops/sec | 3535 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.26635,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 325.9 µs | 3,616.29 ops/sec | 3586 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.2747,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 342.8 µs | 3,509.35 ops/sec | 3445 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.6534,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 976.3 µs | 1,478.89 ops/sec | 1425 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.63335,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 2.97 ms | 372.15 ops/sec | 366 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.40375,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 3.7 ms | 290.3 ops/sec | 290 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.278,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 338.6 µs | 3,446.81 ops/sec | 3402 samples"
          }
        ],
        "release": {
          "ref": "0.20.3-rc.1",
          "candidateVersion": "0.20.3-rc.1",
          "previousVersion": "0.20.2",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "323dad7317a106c4bb4adc8550b4033c462c7c3f0fa048c120606f84087b591d"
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
            "value": 0.2375,
            "unit": "ms",
            "range": "±4.44%",
            "extra": "p95 288.4 µs | 4,091.11 ops/sec | 3958 samples"
          },
          {
            "name": "card",
            "value": 0.0724,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 98.7 µs | 13,339.71 ops/sec | 13107 samples"
          },
          {
            "name": "consts",
            "value": 0.0418,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 52.8 µs | 23,405.48 ops/sec | 23130 samples"
          },
          {
            "name": "counter",
            "value": 0.3903,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 442.6 µs | 2,501.78 ops/sec | 2488 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.44295,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 558.1 µs | 2,204.92 ops/sec | 2158 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.3119,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 1.61 ms | 749.55 ops/sec | 728 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.1838,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 229.8 µs | 5,293.57 ops/sec | 5219 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.3873,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 448.1 µs | 2,508.2 ops/sec | 2479 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.3725,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 474.1 µs | 2,600.72 ops/sec | 2563 samples"
          },
          {
            "name": "page",
            "value": 0.1087,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 151.2 µs | 8,843.79 ops/sec | 8694 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.8505,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 905.7 µs | 1,169.81 ops/sec | 1168 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.8446,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 922.5 µs | 1,170.18 ops/sec | 1165 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.3109,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 371.3 µs | 3,137.15 ops/sec | 3108 samples"
          },
          {
            "name": "typography",
            "value": 0.50205,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 561.4 µs | 1,958.31 ops/sec | 1948 samples"
          },
          {
            "name": "use-memo",
            "value": 0.1486,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 192.6 µs | 6,494.36 ops/sec | 6409 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1208,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 145.6 µs | 8,101.72 ops/sec | 8020 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1102,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 135.6 µs | 8,827.41 ops/sec | 8719 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.5248,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 2.99 ms | 385.96 ops/sec | 381 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.0872,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 112.7 µs | 11,159.71 ops/sec | 11020 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.9558,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.04 ms | 1,047.56 ops/sec | 1043 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.17395,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 11.55 ms | 97.5 ops/sec | 98 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2117.43595,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 2.18 s | 0.47 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.7998,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 6.61 ms | 169.49 ops/sec | 85 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.4619,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 520.7 µs | 2,130.4 ops/sec | 2119 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.8731,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 978.5 µs | 1,133.78 ops/sec | 1130 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.2674,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 325.1 µs | 3,615.2 ops/sec | 3567 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.583,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 656.7 µs | 1,697.3 ops/sec | 1689 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.3004,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 368.3 µs | 3,229.87 ops/sec | 3169 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.5734,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 646.1 µs | 1,721.61 ops/sec | 1711 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.8386,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 906.3 µs | 1,184.75 ops/sec | 1182 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.302,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 352.3 µs | 3,234.21 ops/sec | 3199 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.1831,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 262.4 µs | 5,201.46 ops/sec | 5019 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.5321,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 625 µs | 1,859.45 ops/sec | 1847 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.1195,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 158.4 µs | 8,067.19 ops/sec | 7957 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.3999,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 499.1 µs | 2,442.18 ops/sec | 2411 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.1703,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 205.7 µs | 5,749.44 ops/sec | 5679 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.4501,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 598.9 µs | 2,164.07 ops/sec | 2125 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.1903,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 225.5 µs | 5,130.61 ops/sec | 5084 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.49505,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 554.9 µs | 1,995.04 ops/sec | 1986 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1036,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 139.1 µs | 9,326.22 ops/sec | 9187 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.383,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 442.3 µs | 2,549.51 ops/sec | 2536 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.0654,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 86.1 µs | 14,897.05 ops/sec | 14705 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.5939,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 689.7 µs | 1,653.83 ops/sec | 1640 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.4054,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 470.4 µs | 2,424.44 ops/sec | 2412 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.49905,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 560.3 µs | 1,973.1 ops/sec | 1964 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.2396,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 279.2 µs | 4,051.63 ops/sec | 4015 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.1728,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 212.7 µs | 5,593.62 ops/sec | 5524 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.1938,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 233.6 µs | 5,008.83 ops/sec | 4961 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.26015,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 312.2 µs | 3,748.25 ops/sec | 3718 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.6236,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 697.1 µs | 1,588.38 ops/sec | 1583 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.6089,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 687.9 µs | 1,624.48 ops/sec | 1618 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.2715,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 333.5 µs | 3,564.2 ops/sec | 3529 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.624,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 697.9 µs | 1,586.6 ops/sec | 1581 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.2602,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 315.9 µs | 3,726.19 ops/sec | 3693 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.28575,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 349.6 µs | 3,392.34 ops/sec | 3360 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 7.2275,
            "unit": "ms",
            "range": "±1.59%",
            "extra": "p95 9.21 ms | 135.37 ops/sec | 135 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.272,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 324.8 µs | 3,590.66 ops/sec | 3554 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.1189,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 159.6 µs | 8,078.8 ops/sec | 7962 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.2652,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 321.7 µs | 3,658.36 ops/sec | 3625 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.2562,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 316.1 µs | 3,783.34 ops/sec | 3750 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.258,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 309.9 µs | 3,750.86 ops/sec | 3723 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.2664,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 334.6 µs | 3,628.37 ops/sec | 3545 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.6216,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 875.8 µs | 1,566.33 ops/sec | 1521 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.631,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 2.88 ms | 376.22 ops/sec | 376 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.2976,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 3.82 ms | 298.52 ops/sec | 298 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.2689,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 323.8 µs | 3,611.62 ops/sec | 3577 samples"
          }
        ],
        "release": {
          "ref": "0.20.3",
          "candidateVersion": "0.20.3",
          "previousVersion": "0.20.2",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "b54aecf69204100d0e3e97d92c375fb92a552c182b21ecb0d3a20a6f13d33901"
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
            "value": 0.3477,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 395 µs | 2,816.37 ops/sec | 2799 samples"
          },
          {
            "name": "card",
            "value": 0.1615,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 199.8 µs | 5,995.07 ops/sec | 5952 samples"
          },
          {
            "name": "consts",
            "value": 0.0818,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 114.3 µs | 11,772.45 ops/sec | 11600 samples"
          },
          {
            "name": "counter",
            "value": 0.5084,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 564.3 µs | 1,918.11 ops/sec | 1909 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.5677,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 634.1 µs | 1,718.67 ops/sec | 1703 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.7006,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 2.02 ms | 578 ops/sec | 571 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.3138,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 367.6 µs | 3,089.38 ops/sec | 3059 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.552,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 606.3 µs | 1,767.67 ops/sec | 1761 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.5165,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 573 µs | 1,886.13 ops/sec | 1878 samples"
          },
          {
            "name": "page",
            "value": 0.2051,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 247.6 µs | 4,740.15 ops/sec | 4711 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.177,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 1.58 ms | 834.46 ops/sec | 818 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.1556,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.23 ms | 861.97 ops/sec | 860 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.4417,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 494.5 µs | 2,203.41 ops/sec | 2193 samples"
          },
          {
            "name": "typography",
            "value": 0.6857,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 739.6 µs | 1,430.23 ops/sec | 1425 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2458,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 290.5 µs | 3,957.89 ops/sec | 3936 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1919,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 243.1 µs | 5,006.2 ops/sec | 4948 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1719,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 221.8 µs | 5,596.34 ops/sec | 5532 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.11185,
            "unit": "ms",
            "range": "±2.65%",
            "extra": "p95 3.33 ms | 317.4 ops/sec | 314 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1593,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 208 µs | 6,036.58 ops/sec | 5973 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.24765,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 1.32 ms | 796.65 ops/sec | 796 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.034,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 14.21 ms | 76.24 ops/sec | 77 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2410.06575,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 2.44 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.3161,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 7.92 ms | 135.07 ops/sec | 68 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.6348,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 693.6 µs | 1,549.17 ops/sec | 1546 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.0534,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.15 ms | 944.42 ops/sec | 942 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.4151,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 475.9 µs | 2,336.12 ops/sec | 2319 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.7175,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 780.5 µs | 1,378.34 ops/sec | 1373 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.4717,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 542.3 µs | 2,056.28 ops/sec | 2043 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.71365,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 792 µs | 1,376.71 ops/sec | 1372 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.23445,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.31 ms | 804.09 ops/sec | 800 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.46945,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 524.7 µs | 2,078.91 ops/sec | 2066 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.2938,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 340.9 µs | 3,313.96 ops/sec | 3298 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.58255,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 646 µs | 1,680.76 ops/sec | 1676 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.2213,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 272.7 µs | 4,363.05 ops/sec | 4330 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.481,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 715.3 µs | 1,992.51 ops/sec | 1955 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.2838,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 423 µs | 3,358.21 ops/sec | 3283 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.5652,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 627.1 µs | 1,726.99 ops/sec | 1721 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.3166,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 367.9 µs | 3,067.89 ops/sec | 3049 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.6036,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 672.1 µs | 1,621.31 ops/sec | 1615 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1975,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 246.4 µs | 4,901.06 ops/sec | 4861 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.466,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 533.4 µs | 2,086.29 ops/sec | 2077 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.1329,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 176.7 µs | 7,259.59 ops/sec | 7186 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.7063,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 776.8 µs | 1,394.58 ops/sec | 1390 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.4698,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 543.4 µs | 2,071.05 ops/sec | 2061 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.6005,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 659.5 µs | 1,629.13 ops/sec | 1623 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.3781,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 428.5 µs | 2,582.24 ops/sec | 2571 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.2861,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 336.8 µs | 3,378.65 ops/sec | 3351 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.3176,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 369.9 µs | 3,050.28 ops/sec | 3027 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.3638,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 410.5 µs | 2,682.06 ops/sec | 2672 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.71155,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 771.7 µs | 1,381.71 ops/sec | 1378 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.6901,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 759.3 µs | 1,425.35 ops/sec | 1421 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.3689,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 416.4 µs | 2,642.88 ops/sec | 2633 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.7119,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 770.8 µs | 1,387 ops/sec | 1384 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.3656,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 435.9 µs | 2,646.74 ops/sec | 2627 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.3814,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 434.3 µs | 2,550.86 ops/sec | 2539 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.8624,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 9.39 ms | 111.24 ops/sec | 111 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.4141,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 466.9 µs | 2,346.37 ops/sec | 2331 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.2236,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 279.9 µs | 4,312.2 ops/sec | 4273 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.365,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 411.3 µs | 2,677.27 ops/sec | 2668 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.3615,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 415.5 µs | 2,687.7 ops/sec | 2674 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.3606,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 415.7 µs | 2,691.66 ops/sec | 2677 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.4062,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 459.5 µs | 2,401.76 ops/sec | 2380 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.7399,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 818.9 µs | 1,333.69 ops/sec | 1326 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.1353,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 3.34 ms | 316.69 ops/sec | 317 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.9658,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 4.12 ms | 250.92 ops/sec | 251 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.4168,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 467.3 µs | 2,343.75 ops/sec | 2335 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.1",
          "candidateVersion": "0.20.4-rc.1",
          "previousVersion": "0.20.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "13f4cbf5d191274255299b6990d9d21bd258b63f4e18167b6a026e403f80b659"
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
            "value": 0.3116,
            "unit": "ms",
            "range": "±3.69%",
            "extra": "p95 388.3 µs | 3,131.6 ops/sec | 3028 samples"
          },
          {
            "name": "card",
            "value": 0.0922,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 133 µs | 10,392.28 ops/sec | 10165 samples"
          },
          {
            "name": "consts",
            "value": 0.0542,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 73.8 µs | 17,976.73 ops/sec | 17688 samples"
          },
          {
            "name": "counter",
            "value": 0.4962,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 563.9 µs | 1,982.72 ops/sec | 1970 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.5668,
            "unit": "ms",
            "range": "±3.70%",
            "extra": "p95 654.4 µs | 1,721.39 ops/sec | 1647 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.7195,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 2.37 ms | 569.39 ops/sec | 554 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.2385,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 303.3 µs | 4,029.63 ops/sec | 3961 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.51885,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 591 µs | 1,901.8 ops/sec | 1890 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.4704,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 556.8 µs | 2,079.49 ops/sec | 2063 samples"
          },
          {
            "name": "page",
            "value": 0.1379,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 199.8 µs | 6,885.7 ops/sec | 6743 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.0907,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.19 ms | 910.66 ops/sec | 909 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.0685,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 1.21 ms | 927.06 ops/sec | 922 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.3835,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 454 µs | 2,535.19 ops/sec | 2513 samples"
          },
          {
            "name": "typography",
            "value": 0.6438,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 713.4 µs | 1,538.59 ops/sec | 1531 samples"
          },
          {
            "name": "use-memo",
            "value": 0.1906,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 256.1 µs | 5,024.01 ops/sec | 4951 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1525,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 185.8 µs | 6,407.68 ops/sec | 6342 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1386,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 175.7 µs | 7,012.2 ops/sec | 6918 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.3231,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 3.91 ms | 294.1 ops/sec | 293 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1094,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 142.3 µs | 8,855.56 ops/sec | 8726 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.2107,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.37 ms | 817.15 ops/sec | 814 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.7268,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 16.49 ms | 67.79 ops/sec | 68 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2565.47485,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 2.63 s | 0.39 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.3533,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 9.12 ms | 119.43 ops/sec | 60 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.5985,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 681.2 µs | 1,646.67 ops/sec | 1637 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.06655,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 1.22 ms | 926.5 ops/sec | 922 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.34655,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 413.8 µs | 2,805.15 ops/sec | 2780 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.7181,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 797.5 µs | 1,381.94 ops/sec | 1377 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.3932,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 467.7 µs | 2,476.28 ops/sec | 2449 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.7051,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 800.8 µs | 1,399.76 ops/sec | 1391 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.0687,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.64 ms | 902.32 ops/sec | 884 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.3851,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 581.7 µs | 2,479.6 ops/sec | 2416 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.2291,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 304.5 µs | 4,164.73 ops/sec | 4099 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.6412,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 724.2 µs | 1,549.8 ops/sec | 1543 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.1506,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 205.8 µs | 6,357.38 ops/sec | 6252 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.4785,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 564.6 µs | 2,059.43 ops/sec | 2047 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.2125,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 266.3 µs | 4,529.68 ops/sec | 4468 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.5407,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 628.8 µs | 1,819.81 ops/sec | 1807 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.2421,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 294.7 µs | 3,986.78 ops/sec | 3941 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.5885,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 680.3 µs | 1,675.42 ops/sec | 1664 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1301,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 180.5 µs | 7,402.82 ops/sec | 7287 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.4665,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 557.5 µs | 2,109.24 ops/sec | 2093 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.081,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 120 µs | 11,886.67 ops/sec | 11650 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.70755,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 830.9 µs | 1,395.52 ops/sec | 1386 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.4648,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 547.4 µs | 2,113.07 ops/sec | 2099 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.5824,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 676.2 µs | 1,695.21 ops/sec | 1684 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.2998,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 356.2 µs | 3,238.8 ops/sec | 3202 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.2143,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 264.3 µs | 4,521.83 ops/sec | 4469 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.2362,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 286.2 µs | 4,094.46 ops/sec | 4057 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.3283,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 392.5 µs | 2,953.74 ops/sec | 2929 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.7545,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 834 µs | 1,319.38 ops/sec | 1315 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.7189,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 793.5 µs | 1,381.72 ops/sec | 1377 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.3283,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 399 µs | 2,936.2 ops/sec | 2911 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.7446,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 823.1 µs | 1,332.94 ops/sec | 1329 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.3252,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 392.5 µs | 2,971.87 ops/sec | 2948 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.3566,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 438.5 µs | 2,719.47 ops/sec | 2695 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.72305,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 9.42 ms | 113.67 ops/sec | 114 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.33155,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 399.5 µs | 2,911.3 ops/sec | 2880 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.1495,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 209.3 µs | 6,375.95 ops/sec | 6273 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.3372,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 407.5 µs | 2,875.59 ops/sec | 2850 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.3307,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 402 µs | 2,926.94 ops/sec | 2903 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.3301,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 399.6 µs | 2,926.19 ops/sec | 2902 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.34405,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 561.8 µs | 2,791.85 ops/sec | 2698 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.7536,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 918.1 µs | 1,308.74 ops/sec | 1297 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.2648,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 3.51 ms | 304.71 ops/sec | 305 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.2602,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 4.72 ms | 233.4 ops/sec | 233 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.3334,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 457.8 µs | 2,872.39 ops/sec | 2834 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.2",
          "candidateVersion": "0.20.4-rc.2",
          "previousVersion": "0.20.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "ef69f29c994c665e9a66d4b732d4687b03a2b11e90a35eb35368b17d734b7a61"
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
            "value": 0.4072,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 516.8 µs | 2,392.27 ops/sec | 2359 samples"
          },
          {
            "name": "card",
            "value": 0.1034,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 170.1 µs | 9,071.55 ops/sec | 8757 samples"
          },
          {
            "name": "consts",
            "value": 0.0573,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 89.9 µs | 16,798.93 ops/sec | 16376 samples"
          },
          {
            "name": "counter",
            "value": 0.5991,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 693.5 µs | 1,652.64 ops/sec | 1640 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.696,
            "unit": "ms",
            "range": "±3.68%",
            "extra": "p95 790.7 µs | 1,425.89 ops/sec | 1369 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.0342,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 2.72 ms | 481.95 ops/sec | 477 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.336,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 450.1 µs | 2,880.35 ops/sec | 2821 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.48555,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 590 µs | 2,038.94 ops/sec | 2016 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.45445,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 584.1 µs | 2,169.2 ops/sec | 2138 samples"
          },
          {
            "name": "page",
            "value": 0.1629,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 258.2 µs | 5,742.65 ops/sec | 5539 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.19485,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.3 ms | 833.39 ops/sec | 830 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.1716,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.26 ms | 854.8 ops/sec | 853 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.51955,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 624.6 µs | 1,905.3 ops/sec | 1886 samples"
          },
          {
            "name": "typography",
            "value": 0.8585,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 972.5 µs | 1,159.07 ops/sec | 1152 samples"
          },
          {
            "name": "use-memo",
            "value": 0.2372,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 340.5 µs | 4,006.1 ops/sec | 3908 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1873,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 265.2 µs | 5,074.79 ops/sec | 4992 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.1656,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 231.5 µs | 5,759.38 ops/sec | 5666 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.03115,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 4.23 ms | 246.36 ops/sec | 246 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.115,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 168.8 µs | 8,291.26 ops/sec | 8122 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.3395,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 1.72 ms | 735.56 ops/sec | 730 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.8792,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 14.6 ms | 71.49 ops/sec | 72 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1846.37685,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 1.91 s | 0.54 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.4699,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 7.88 ms | 133.07 ops/sec | 67 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.73425,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 835.3 µs | 1,353.96 ops/sec | 1344 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.30205,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 1.42 ms | 765.63 ops/sec | 764 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.4019,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 501.7 µs | 2,428.09 ops/sec | 2395 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.846,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 1.08 ms | 1,171.04 ops/sec | 1161 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.1915,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 291.8 µs | 4,876.71 ops/sec | 4716 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.5321,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 793.6 µs | 1,831.28 ops/sec | 1792 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.5422,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 663.8 µs | 1,818.29 ops/sec | 1794 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.505,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 611.8 µs | 1,965.59 ops/sec | 1944 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.2641,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 369 µs | 3,601.98 ops/sec | 3527 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.7333,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 865.2 µs | 1,354.44 ops/sec | 1345 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.1849,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 283.2 µs | 5,058.55 ops/sec | 4911 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.567,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 687.5 µs | 1,743.73 ops/sec | 1727 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.2526,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 340.8 µs | 3,789.53 ops/sec | 3721 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.6796,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 809.5 µs | 1,463.91 ops/sec | 1450 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.3115,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 418.1 µs | 3,094.51 ops/sec | 3036 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.7466,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 879.9 µs | 1,334.27 ops/sec | 1324 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1624,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 245.4 µs | 5,782.16 ops/sec | 5619 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.5496,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 667.9 µs | 1,791.27 ops/sec | 1772 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.0979,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 148.1 µs | 9,727.64 ops/sec | 9493 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.8286,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 928.8 µs | 1,205.64 ops/sec | 1200 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.5564,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 665.6 µs | 1,773.65 ops/sec | 1758 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.7392,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 857.5 µs | 1,341.73 ops/sec | 1333 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.3572,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 465.7 µs | 2,736.7 ops/sec | 2693 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.2577,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 351.3 µs | 3,712.15 ops/sec | 3644 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.3141,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 408.7 µs | 3,076.97 ops/sec | 3028 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.4355,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 539.8 µs | 2,243.56 ops/sec | 2216 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.96985,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.07 ms | 1,028.2 ops/sec | 1024 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.9353,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.04 ms | 1,066.37 ops/sec | 1062 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.4523,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 569.4 µs | 2,173.1 ops/sec | 2141 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.95405,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.06 ms | 1,045.26 ops/sec | 1042 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.439,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 555.8 µs | 2,232.75 ops/sec | 2203 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.4861,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 595.1 µs | 2,023.65 ops/sec | 2001 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.63215,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 13.43 ms | 92.35 ops/sec | 92 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.3987,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 496.6 µs | 2,441.59 ops/sec | 2411 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.1879,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 286.3 µs | 4,977.7 ops/sec | 4812 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.443,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 546.9 µs | 2,225.68 ops/sec | 2198 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.4326,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 528.3 µs | 2,277.3 ops/sec | 2254 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.42865,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 530.7 µs | 2,285.62 ops/sec | 2258 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.4674,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 580.2 µs | 2,104.29 ops/sec | 2069 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.9664,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 1.13 ms | 1,027.42 ops/sec | 1019 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.33745,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 3.84 ms | 296.56 ops/sec | 296 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.4795,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 4.81 ms | 221.65 ops/sec | 222 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.4072,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 518.4 µs | 2,398.73 ops/sec | 2361 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.3",
          "candidateVersion": "0.20.4-rc.3",
          "previousVersion": "0.20.3",
          "target": "x86_64-pc-windows-msvc",
          "nativeSha256": "184b6cda2fb268cc278fe405dfdab77242bf4f615436384ef92b24e83dc1646b"
        }
      }
    ]
  }
};
