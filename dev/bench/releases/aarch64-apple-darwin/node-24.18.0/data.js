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
        "date": 1785964751797,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "button-props",
            "value": 0.099792,
            "range": "±1.04%",
            "unit": "ms",
            "extra": "p95 162.67 µs | 9,490.45 ops/sec | 8999 samples"
          },
          {
            "name": "buttons-demo",
            "value": 0.373312,
            "range": "±7.68%",
            "unit": "ms",
            "extra": "p95 690.46 µs | 2,588.08 ops/sec | 2126 samples"
          },
          {
            "name": "card",
            "value": 0.171562,
            "range": "±1.56%",
            "unit": "ms",
            "extra": "p95 301.46 µs | 5,785.66 ops/sec | 5312 samples"
          },
          {
            "name": "consts",
            "value": 0.082375,
            "range": "±0.79%",
            "unit": "ms",
            "extra": "p95 144.08 µs | 11,578.71 ops/sec | 10818 samples"
          },
          {
            "name": "counter",
            "value": 0.781146,
            "range": "±1.57%",
            "unit": "ms",
            "extra": "p95 1.16 ms | 1,260.5 ops/sec | 1208 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.989292,
            "range": "±0.87%",
            "unit": "ms",
            "extra": "p95 1.29 ms | 990.21 ops/sec | 976 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.223833,
            "range": "±0.66%",
            "unit": "ms",
            "extra": "p95 1.47 ms | 798.57 ops/sec | 794 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.273125,
            "range": "±6.67%",
            "unit": "ms",
            "extra": "p95 355.67 µs | 3,516.04 ops/sec | 3209 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.461791,
            "range": "±2.84%",
            "unit": "ms",
            "extra": "p95 597.79 µs | 2,138.27 ops/sec | 2055 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.427625,
            "range": "±0.57%",
            "unit": "ms",
            "extra": "p95 561.67 µs | 2,309.24 ops/sec | 2275 samples"
          },
          {
            "name": "page",
            "value": 0.185709,
            "range": "±0.42%",
            "unit": "ms",
            "extra": "p95 236.17 µs | 5,316.88 ops/sec | 5230 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.8865,
            "range": "±2.57%",
            "unit": "ms",
            "extra": "p95 2.24 ms | 531.5 ops/sec | 517 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.865375,
            "range": "±1.09%",
            "unit": "ms",
            "extra": "p95 2.12 ms | 535.88 ops/sec | 530 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.660708,
            "range": "±3.67%",
            "unit": "ms",
            "extra": "p95 864.83 µs | 1,494.04 ops/sec | 1433 samples"
          },
          {
            "name": "typography",
            "value": 1.070875,
            "range": "±1.71%",
            "unit": "ms",
            "extra": "p95 1.41 ms | 915.4 ops/sec | 891 samples"
          },
          {
            "name": "use-memo",
            "value": 0.204292,
            "range": "±0.47%",
            "unit": "ms",
            "extra": "p95 286.33 µs | 4,739.96 ops/sec | 4650 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.224125,
            "range": "±0.37%",
            "unit": "ms",
            "extra": "p95 288.88 µs | 4,359.77 ops/sec | 4309 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.213292,
            "range": "±0.36%",
            "unit": "ms",
            "extra": "p95 276.58 µs | 4,591.72 ops/sec | 4536 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.477375,
            "range": "±1.01%",
            "unit": "ms",
            "extra": "p95 5.22 ms | 216.57 ops/sec | 216 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.196083,
            "range": "±0.58%",
            "unit": "ms",
            "extra": "p95 265.96 µs | 4,849.93 ops/sec | 4774 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.28875,
            "range": "±0.74%",
            "unit": "ms",
            "extra": "p95 3.62 ms | 299.88 ops/sec | 299 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1987.423854,
            "range": "±6.00%",
            "unit": "ms",
            "extra": "p95 2,451.83 ms | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.937396,
            "range": "±3.11%",
            "unit": "ms",
            "extra": "p95 16.44 ms | 72.26 ops/sec | 36 samples"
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
            "value": 0.317417,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 390.88 µs | 3,084.54 ops/sec | 3047 samples"
          },
          {
            "name": "card",
            "value": 0.122084,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 130.96 µs | 8,121.23 ops/sec | 8106 samples"
          },
          {
            "name": "consts",
            "value": 0.067667,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 86.58 µs | 14,406.74 ops/sec | 14276 samples"
          },
          {
            "name": "counter",
            "value": 0.606166,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 779.38 µs | 1,558.29 ops/sec | 1543 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.826333,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 876.04 µs | 1,198.46 ops/sec | 1197 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.163209,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.34 ms | 834.24 ops/sec | 832 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.258542,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 271.79 µs | 3,833.76 ops/sec | 3830 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.410916,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 435.29 µs | 2,407.05 ops/sec | 2403 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.386895,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 524.33 µs | 2,457.9 ops/sec | 2402 samples"
          },
          {
            "name": "page",
            "value": 0.198083,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 285.17 µs | 4,913.01 ops/sec | 4676 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.773374,
            "unit": "ms",
            "range": "±1.59%",
            "extra": "p95 2.59 ms | 547.73 ops/sec | 536 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.939584,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 3.01 ms | 498.65 ops/sec | 475 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.569084,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 826.87 µs | 1,672.3 ops/sec | 1621 samples"
          },
          {
            "name": "typography",
            "value": 0.869458,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 1.18 ms | 1,110.88 ops/sec | 1094 samples"
          },
          {
            "name": "use-memo",
            "value": 0.180792,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 198.75 µs | 5,441.92 ops/sec | 5426 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.194834,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 211.67 µs | 5,054.58 ops/sec | 5041 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.188208,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 211.33 µs | 5,176.91 ops/sec | 5158 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.232208,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 4.86 ms | 232.01 ops/sec | 232 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.188,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 198.54 µs | 5,278.98 ops/sec | 5273 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.104666,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 3.69 ms | 316.98 ops/sec | 317 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1872.64498,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 1.97 s | 0.53 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.133625,
            "unit": "ms",
            "range": "±2.48%",
            "extra": "p95 13.72 ms | 79.96 ops/sec | 40 samples"
          }
        ],
        "release": {
          "ref": "fix_release-benchmarks",
          "candidateVersion": "0.18.3",
          "previousVersion": "0.18.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "dc5c18b9d15982e35c70c2591aaca7202537ffdb2687e9f54a1268dd478d480b"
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
            "value": 0.344666,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 450.38 µs | 2,828.77 ops/sec | 2783 samples"
          },
          {
            "name": "card",
            "value": 0.133542,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 203.83 µs | 7,077.13 ops/sec | 6690 samples"
          },
          {
            "name": "consts",
            "value": 0.078417,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 242.75 µs | 11,707.68 ops/sec | 10317 samples"
          },
          {
            "name": "counter",
            "value": 0.68025,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 913.63 µs | 1,416.26 ops/sec | 1389 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.978166,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 1.31 ms | 986.28 ops/sec | 971 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.367167,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.63 ms | 718.46 ops/sec | 711 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.295458,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 347.46 µs | 3,317.84 ops/sec | 3280 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.465146,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 594.96 µs | 2,078.83 ops/sec | 1988 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.417625,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 606.63 µs | 2,285.53 ops/sec | 2242 samples"
          },
          {
            "name": "page",
            "value": 0.186792,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 273.79 µs | 5,090.55 ops/sec | 4960 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.801395,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 2.14 ms | 544.57 ops/sec | 542 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.190437,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 3.93 ms | 443.73 ops/sec | 418 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.636146,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 776.04 µs | 1,531.77 ops/sec | 1510 samples"
          },
          {
            "name": "typography",
            "value": 0.980875,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 1.28 ms | 988.31 ops/sec | 975 samples"
          },
          {
            "name": "use-memo",
            "value": 0.200291,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 312.71 µs | 4,726.31 ops/sec | 4604 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.22225,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 296.96 µs | 4,367.35 ops/sec | 4256 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.207209,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 244.62 µs | 4,696.81 ops/sec | 4652 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.921208,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 5.72 ms | 200.48 ops/sec | 198 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.20775,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 256.92 µs | 4,655.34 ops/sec | 4568 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.814417,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 4.71 ms | 258.69 ops/sec | 257 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2263.822396,
            "unit": "ms",
            "range": "±7.87%",
            "extra": "p95 2.8 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 21.363875,
            "unit": "ms",
            "range": "±14.38%",
            "extra": "p95 40.25 ms | 48.58 ops/sec | 23 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "580ccac0e8520aba6a9ef2e9ee7e3049bcc777724eb07a885999b2c8c30e5cb9"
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
            "value": 0.395521,
            "unit": "ms",
            "range": "±3.86%",
            "extra": "p95 1.68 ms | 2,241.94 ops/sec | 1732 samples"
          },
          {
            "name": "card",
            "value": 0.1475,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 654.04 µs | 5,974.71 ops/sec | 4498 samples"
          },
          {
            "name": "consts",
            "value": 0.080459,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 298.54 µs | 11,209.69 ops/sec | 8737 samples"
          },
          {
            "name": "counter",
            "value": 0.879501,
            "unit": "ms",
            "range": "±3.94%",
            "extra": "p95 2.8 ms | 1,029.82 ops/sec | 854 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.33175,
            "unit": "ms",
            "range": "±4.28%",
            "extra": "p95 3.56 ms | 700.65 ops/sec | 599 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.620333,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 2.23 ms | 602.15 ops/sec | 587 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.31525,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 640.08 µs | 2,944.97 ops/sec | 2718 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.563125,
            "unit": "ms",
            "range": "±3.30%",
            "extra": "p95 2.06 ms | 1,588 ops/sec | 1319 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.482625,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 883.87 µs | 1,984.05 ops/sec | 1851 samples"
          },
          {
            "name": "page",
            "value": 0.197,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 391.13 µs | 4,712.83 ops/sec | 4353 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.307375,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 3.12 ms | 427.2 ops/sec | 417 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.275208,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 3.3 ms | 428.48 ops/sec | 416 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.780084,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 1.21 ms | 1,250.66 ops/sec | 1199 samples"
          },
          {
            "name": "typography",
            "value": 1.183521,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 1.86 ms | 818.98 ops/sec | 786 samples"
          },
          {
            "name": "use-memo",
            "value": 0.220333,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 811.42 µs | 4,071.84 ops/sec | 3347 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.233959,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 855.54 µs | 3,842.63 ops/sec | 3215 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.23125,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 854.17 µs | 3,796.35 ops/sec | 3087 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.78575,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 8.41 ms | 168.73 ops/sec | 166 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.221833,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 430.37 µs | 4,199.17 ops/sec | 3831 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.359834,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 5.65 ms | 225.07 ops/sec | 222 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2820.571917,
            "unit": "ms",
            "range": "±6.24%",
            "extra": "p95 3.58 s | 0.35 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 16.690062,
            "unit": "ms",
            "range": "±5.11%",
            "extra": "p95 21.6 ms | 60.51 ops/sec | 30 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "580ccac0e8520aba6a9ef2e9ee7e3049bcc777724eb07a885999b2c8c30e5cb9"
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
            "value": 0.387833,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 616.17 µs | 2,485.44 ops/sec | 2343 samples"
          },
          {
            "name": "card",
            "value": 0.142458,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 230.17 µs | 6,681.47 ops/sec | 6008 samples"
          },
          {
            "name": "consts",
            "value": 0.077709,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 298.08 µs | 11,544.6 ops/sec | 9444 samples"
          },
          {
            "name": "counter",
            "value": 0.81125,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 1.17 ms | 1,208.23 ops/sec | 1164 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.401333,
            "unit": "ms",
            "range": "±3.85%",
            "extra": "p95 3.52 ms | 668.31 ops/sec | 584 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.7375,
            "unit": "ms",
            "range": "±4.14%",
            "extra": "p95 4 ms | 542.86 ops/sec | 489 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.325895,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 797.92 µs | 2,877.51 ops/sec | 2552 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.533624,
            "unit": "ms",
            "range": "±2.68%",
            "extra": "p95 1.28 ms | 1,733.26 ops/sec | 1534 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.450042,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 789.5 µs | 2,099.92 ops/sec | 1970 samples"
          },
          {
            "name": "page",
            "value": 0.199709,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 401.17 µs | 4,692.88 ops/sec | 4283 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.334729,
            "unit": "ms",
            "range": "±2.59%",
            "extra": "p95 3.7 ms | 410.85 ops/sec | 394 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.408333,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 4.73 ms | 397.96 ops/sec | 370 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.772562,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 1.39 ms | 1,240.99 ops/sec | 1156 samples"
          },
          {
            "name": "typography",
            "value": 1.195625,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 1.84 ms | 812.55 ops/sec | 779 samples"
          },
          {
            "name": "use-memo",
            "value": 0.208709,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 394.12 µs | 4,480.59 ops/sec | 4167 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.229791,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 432.08 µs | 4,083.34 ops/sec | 3801 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.219334,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 416.92 µs | 4,268.26 ops/sec | 3969 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.676875,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 7.28 ms | 174.4 ops/sec | 173 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.224083,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 492.42 µs | 4,153.53 ops/sec | 3764 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.449916,
            "unit": "ms",
            "range": "±2.96%",
            "extra": "p95 6.57 ms | 218.24 ops/sec | 211 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2660.228896,
            "unit": "ms",
            "range": "±7.01%",
            "extra": "p95 3.31 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 19.394,
            "unit": "ms",
            "range": "±14.41%",
            "extra": "p95 36.15 ms | 48.94 ops/sec | 23 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "da44c5fdce7fdd761184e80d8835b2284c218078bd7963c1ee3f5933d003b755"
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
            "value": 0.296417,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 325.71 µs | 3,323.51 ops/sec | 3308 samples"
          },
          {
            "name": "card",
            "value": 0.1215,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 128.96 µs | 8,167.75 ops/sec | 8154 samples"
          },
          {
            "name": "consts",
            "value": 0.079,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 127.5 µs | 12,243.24 ops/sec | 11679 samples"
          },
          {
            "name": "counter",
            "value": 0.591916,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 619.08 µs | 1,674.77 ops/sec | 1673 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.827458,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 858.62 µs | 1,201.07 ops/sec | 1201 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.157167,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.19 ms | 860.72 ops/sec | 861 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.261375,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 305.67 µs | 3,718.54 ops/sec | 3697 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.406041,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 422.08 µs | 2,440.43 ops/sec | 2437 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.372,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 413.88 µs | 2,633.89 ops/sec | 2624 samples"
          },
          {
            "name": "page",
            "value": 0.167542,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 178.42 µs | 5,895 ops/sec | 5876 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.759479,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 2.45 ms | 553.35 ops/sec | 536 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.496666,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 1.88 ms | 633.42 ops/sec | 628 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.558084,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 577.71 µs | 1,779.39 ops/sec | 1779 samples"
          },
          {
            "name": "typography",
            "value": 0.824041,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 844.87 µs | 1,206.99 ops/sec | 1207 samples"
          },
          {
            "name": "use-memo",
            "value": 0.179125,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 189.13 µs | 5,546.31 ops/sec | 5539 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.195834,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 206.33 µs | 5,063.12 ops/sec | 5053 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.187292,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 231.87 µs | 5,186.74 ops/sec | 5079 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.783625,
            "unit": "ms",
            "range": "±4.70%",
            "extra": "p95 6.77 ms | 198.94 ops/sec | 191 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.208125,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 263.08 µs | 4,669.9 ops/sec | 4523 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.120166,
            "unit": "ms",
            "range": "±2.87%",
            "extra": "p95 6.19 ms | 231.42 ops/sec | 225 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1901.052938,
            "unit": "ms",
            "range": "±3.14%",
            "extra": "p95 2.03 s | 0.53 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.345312,
            "unit": "ms",
            "range": "±2.23%",
            "extra": "p95 14.28 ms | 75.34 ops/sec | 38 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "da44c5fdce7fdd761184e80d8835b2284c218078bd7963c1ee3f5933d003b755"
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
            "value": 0.336166,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 512.79 µs | 2,806.57 ops/sec | 2697 samples"
          },
          {
            "name": "card",
            "value": 0.136958,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 232.67 µs | 6,865.78 ops/sec | 6431 samples"
          },
          {
            "name": "consts",
            "value": 0.069625,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 94.12 µs | 13,850.25 ops/sec | 13551 samples"
          },
          {
            "name": "counter",
            "value": 0.62825,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 795.87 µs | 1,548.37 ops/sec | 1533 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.884125,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 1.22 ms | 1,089.78 ops/sec | 1075 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.212021,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 1.45 ms | 809.32 ops/sec | 806 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.271042,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 365.37 µs | 3,532.69 ops/sec | 3475 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.431521,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 583.29 µs | 2,229.34 ops/sec | 2188 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.390083,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 561.75 µs | 2,471.98 ops/sec | 2433 samples"
          },
          {
            "name": "page",
            "value": 0.205,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 281.75 µs | 4,780.49 ops/sec | 4671 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.727541,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 2.24 ms | 560.6 ops/sec | 553 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.569354,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 1.83 ms | 623.54 ops/sec | 622 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.587708,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 663.08 µs | 1,678.28 ops/sec | 1675 samples"
          },
          {
            "name": "typography",
            "value": 0.869583,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 993.58 µs | 1,131.9 ops/sec | 1129 samples"
          },
          {
            "name": "use-memo",
            "value": 0.186583,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 234.12 µs | 5,202.89 ops/sec | 5144 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.202209,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 218.29 µs | 4,876.11 ops/sec | 4864 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.19375,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 207.79 µs | 5,097.07 ops/sec | 5085 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.461083,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 5.07 ms | 216.21 ops/sec | 215 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.22775,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 295.75 µs | 4,409.47 ops/sec | 4323 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.239145,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 3.71 ms | 302.79 ops/sec | 302 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1967.509687,
            "unit": "ms",
            "range": "±2.61%",
            "extra": "p95 2.1 s | 0.51 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 12.154958,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 12.83 ms | 81.39 ops/sec | 41 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.1",
          "candidateVersion": "0.18.4-rc.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "3ee874f2bb02222c0686151cc5b526e425a8e19b386d2c8a0589b5ebe2a15350"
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
            "value": 0.319959,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 510.33 µs | 3,030.57 ops/sec | 2769 samples"
          },
          {
            "name": "card",
            "value": 0.11675,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 144.25 µs | 8,401.48 ops/sec | 8219 samples"
          },
          {
            "name": "consts",
            "value": 0.074917,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 92.42 µs | 13,208.63 ops/sec | 12913 samples"
          },
          {
            "name": "counter",
            "value": 0.540417,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 694.71 µs | 1,812.04 ops/sec | 1784 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.744375,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 1.02 ms | 1,266.39 ops/sec | 1248 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.448916,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 1.8 ms | 691.14 ops/sec | 674 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.278646,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 433.79 µs | 3,413.71 ops/sec | 3234 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.494042,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 521.62 µs | 1,995.15 ops/sec | 1990 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.457375,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 560.42 µs | 2,135.8 ops/sec | 2094 samples"
          },
          {
            "name": "page",
            "value": 0.148875,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 234.04 µs | 6,455.38 ops/sec | 6170 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.528395,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 1.87 ms | 631.87 ops/sec | 628 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.450313,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 2.13 ms | 660.01 ops/sec | 648 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.479626,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 783.54 µs | 1,925.2 ops/sec | 1854 samples"
          },
          {
            "name": "typography",
            "value": 0.748375,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 1.02 ms | 1,269.65 ops/sec | 1241 samples"
          },
          {
            "name": "use-memo",
            "value": 0.156584,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 224 µs | 5,878.45 ops/sec | 5762 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.198375,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 213.04 µs | 4,986.11 ops/sec | 4970 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.195458,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 234.75 µs | 4,957.69 ops/sec | 4923 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.206354,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 4.76 ms | 231.94 ops/sec | 232 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.15,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 158.42 µs | 6,633.92 ops/sec | 6627 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.851375,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 3.18 ms | 347.32 ops/sec | 347 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1758.343687,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 1.89 s | 0.56 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 10.832896,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 11.03 ms | 91.67 ops/sec | 46 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.2",
          "candidateVersion": "0.18.4-rc.2",
          "previousVersion": "0.18.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "3f9f944480169ad5160226297aa8ab42810123e9a160c819a556c19ecbeef713"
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
            "value": 0.409063,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 574.71 µs | 2,417.49 ops/sec | 2350 samples"
          },
          {
            "name": "card",
            "value": 0.134208,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 165.33 µs | 7,174.8 ops/sec | 7087 samples"
          },
          {
            "name": "consts",
            "value": 0.073417,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 90.17 µs | 13,135.55 ops/sec | 12954 samples"
          },
          {
            "name": "counter",
            "value": 0.697208,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 870.29 µs | 1,400.69 ops/sec | 1387 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.087229,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 1.35 ms | 905.38 ops/sec | 896 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.383604,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 1.82 ms | 705.77 ops/sec | 696 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.294292,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 419.87 µs | 3,250.87 ops/sec | 3159 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.50625,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 766.96 µs | 1,904.51 ops/sec | 1819 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.423167,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 534.13 µs | 2,300.7 ops/sec | 2279 samples"
          },
          {
            "name": "page",
            "value": 0.20425,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 303.71 µs | 4,736.65 ops/sec | 4591 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.860583,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 2.09 ms | 533.66 ops/sec | 532 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.796333,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 2.02 ms | 553.9 ops/sec | 552 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.661833,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 805.13 µs | 1,476.65 ops/sec | 1467 samples"
          },
          {
            "name": "typography",
            "value": 1.007645,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 1.29 ms | 970.27 ops/sec | 958 samples"
          },
          {
            "name": "use-memo",
            "value": 0.201458,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 257.5 µs | 4,810.45 ops/sec | 4749 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.218792,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 277.17 µs | 4,437.21 ops/sec | 4391 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.212542,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 288.33 µs | 4,549.23 ops/sec | 4394 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.197125,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 5.55 ms | 192.25 ops/sec | 192 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.21075,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 262.08 µs | 4,605.92 ops/sec | 4561 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.882146,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 4.2 ms | 258.37 ops/sec | 258 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2189.005208,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 2.26 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 14.388417,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 16.1 ms | 69.17 ops/sec | 35 samples"
          }
        ],
        "release": {
          "ref": "0.18.4",
          "candidateVersion": "0.18.4",
          "previousVersion": "0.18.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "d5b6826214877c9b2c1c26a830c00037a7df0bf2808d67d85da66ef4aa5969d6"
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
            "value": 0.325605,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 363.88 µs | 3,039.24 ops/sec | 3026 samples"
          },
          {
            "name": "card",
            "value": 0.132625,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 146.42 µs | 7,483.35 ops/sec | 7433 samples"
          },
          {
            "name": "consts",
            "value": 0.073,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 80.42 µs | 13,631.47 ops/sec | 13559 samples"
          },
          {
            "name": "counter",
            "value": 0.743813,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 903.87 µs | 1,340.89 ops/sec | 1326 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.976271,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.19 ms | 1,018.84 ops/sec | 1010 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.258416,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 1.35 ms | 792.51 ops/sec | 791 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.282208,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 336.25 µs | 3,475.12 ops/sec | 3450 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.455583,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 579.67 µs | 2,123.7 ops/sec | 2101 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.405292,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 462 µs | 2,437.28 ops/sec | 2426 samples"
          },
          {
            "name": "page",
            "value": 0.181917,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 201.04 µs | 5,441.49 ops/sec | 5410 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.675541,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.81 ms | 595.41 ops/sec | 595 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.640875,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 1.93 ms | 596.37 ops/sec | 594 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.627,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 797.5 µs | 1,550.39 ops/sec | 1537 samples"
          },
          {
            "name": "typography",
            "value": 0.912875,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 1.17 ms | 1,059.76 ops/sec | 1049 samples"
          },
          {
            "name": "use-memo",
            "value": 0.194375,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 214.5 µs | 5,099.49 ops/sec | 5075 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.211625,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 231.29 µs | 4,690.22 ops/sec | 4674 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.203125,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 230.21 µs | 4,858.58 ops/sec | 4804 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.559375,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 4.74 ms | 219.97 ops/sec | 220 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.205917,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 262.29 µs | 4,729.01 ops/sec | 4613 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.425896,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 3.68 ms | 290.47 ops/sec | 290 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2045.258771,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 2.15 s | 0.48 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 12.871541,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 14.98 ms | 76.95 ops/sec | 39 samples"
          }
        ],
        "release": {
          "ref": "0.18.5-rc.1",
          "candidateVersion": "0.18.5-rc.1",
          "previousVersion": "0.18.4",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "3e5611add9f6d6acce558d2b5c4397707de9105fc711e338a5ee51905905e040"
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
            "value": 0.323,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 355.42 µs | 3,060.7 ops/sec | 3051 samples"
          },
          {
            "name": "card",
            "value": 0.132416,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 147.04 µs | 7,461.49 ops/sec | 7428 samples"
          },
          {
            "name": "consts",
            "value": 0.073542,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 82.83 µs | 13,419.95 ops/sec | 13334 samples"
          },
          {
            "name": "counter",
            "value": 0.734437,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 1.25 ms | 1,301.32 ops/sec | 1230 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.917709,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 1.19 ms | 1,047.86 ops/sec | 1036 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.295167,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 1.55 ms | 748.6 ops/sec | 745 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.28025,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 305.96 µs | 3,523.53 ops/sec | 3513 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.578396,
            "unit": "ms",
            "range": "±2.92%",
            "extra": "p95 1.14 ms | 1,636.23 ops/sec | 1474 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.407042,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 475.71 µs | 2,410.48 ops/sec | 2399 samples"
          },
          {
            "name": "page",
            "value": 0.181583,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 198.37 µs | 5,436.07 ops/sec | 5411 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.671459,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 1.83 ms | 593.93 ops/sec | 593 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.625584,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.74 ms | 610.99 ops/sec | 611 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.65825,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 809.54 µs | 1,499.59 ops/sec | 1485 samples"
          },
          {
            "name": "typography",
            "value": 0.9025,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 997.33 µs | 1,098.85 ops/sec | 1097 samples"
          },
          {
            "name": "use-memo",
            "value": 0.196042,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 241.58 µs | 4,923.06 ops/sec | 4869 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.21275,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 241.54 µs | 4,616.63 ops/sec | 4587 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.204708,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 221.58 µs | 4,833.86 ops/sec | 4824 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.576458,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 4.72 ms | 218.94 ops/sec | 219 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.2035,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 238.67 µs | 4,795.4 ops/sec | 4750 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.422645,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 3.58 ms | 291.86 ops/sec | 292 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2047.659,
            "unit": "ms",
            "range": "±6.77%",
            "extra": "p95 2.64 s | 0.47 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.45875,
            "unit": "ms",
            "range": "±2.40%",
            "extra": "p95 16.07 ms | 72.87 ops/sec | 37 samples"
          }
        ],
        "release": {
          "ref": "0.18.5",
          "candidateVersion": "0.18.5",
          "previousVersion": "0.18.4",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "dcc31824e42e1a0fde9aef75f9d350cdea67d55aa0089aa43c8e5a1696e17a55"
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
            "value": 0.383167,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 545.33 µs | 2,581.33 ops/sec | 2501 samples"
          },
          {
            "name": "card",
            "value": 0.148875,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 338.75 µs | 6,145.17 ops/sec | 5543 samples"
          },
          {
            "name": "consts",
            "value": 0.078833,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 173.17 µs | 11,844.26 ops/sec | 10805 samples"
          },
          {
            "name": "counter",
            "value": 0.78548,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 1.16 ms | 1,228.68 ops/sec | 1176 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.128208,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 1.66 ms | 861.33 ops/sec | 830 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.749875,
            "unit": "ms",
            "range": "±3.85%",
            "extra": "p95 4.27 ms | 535.73 ops/sec | 483 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.324042,
            "unit": "ms",
            "range": "±3.41%",
            "extra": "p95 1.26 ms | 2,815.19 ops/sec | 2287 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.522458,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 794.04 µs | 1,863.23 ops/sec | 1783 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.533,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 1.63 ms | 1,748.7 ops/sec | 1495 samples"
          },
          {
            "name": "page",
            "value": 0.213833,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 684.33 µs | 4,229.57 ops/sec | 3609 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.146791,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 2.94 ms | 456.42 ops/sec | 446 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 2.1825,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 3.86 ms | 438.68 ops/sec | 419 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.716042,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 1.05 ms | 1,356.72 ops/sec | 1305 samples"
          },
          {
            "name": "typography",
            "value": 1.081542,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 1.35 ms | 911.08 ops/sec | 898 samples"
          },
          {
            "name": "use-memo",
            "value": 0.219959,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 448.42 µs | 4,211.44 ops/sec | 3828 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.235854,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 411 µs | 3,995.55 ops/sec | 3770 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.2395,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 554.13 µs | 3,973.85 ops/sec | 3634 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.611542,
            "unit": "ms",
            "range": "±3.92%",
            "extra": "p95 10.75 ms | 169.34 ops/sec | 163 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.241291,
            "unit": "ms",
            "range": "±4.27%",
            "extra": "p95 903.37 µs | 3,795.16 ops/sec | 2994 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.4095,
            "unit": "ms",
            "range": "±4.65%",
            "extra": "p95 6.79 ms | 218.34 ops/sec | 209 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2702.081334,
            "unit": "ms",
            "range": "±3.80%",
            "extra": "p95 3.04 s | 0.36 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 17.838937,
            "unit": "ms",
            "range": "±5.91%",
            "extra": "p95 24.12 ms | 55.53 ops/sec | 28 samples"
          }
        ],
        "release": {
          "ref": "0.18.6-rc.1",
          "candidateVersion": "0.18.6-rc.1",
          "previousVersion": "0.18.5",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "293176452e30f81d39f9efa663d9846c7664dcb4223f16344d07077d7ab0a415"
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
            "value": 0.363333,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 790.88 µs | 2,544.91 ops/sec | 2303 samples"
          },
          {
            "name": "card",
            "value": 0.136916,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 205.71 µs | 6,920.74 ops/sec | 6627 samples"
          },
          {
            "name": "consts",
            "value": 0.074916,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 129.83 µs | 12,424.05 ops/sec | 11513 samples"
          },
          {
            "name": "counter",
            "value": 0.849125,
            "unit": "ms",
            "range": "±2.19%",
            "extra": "p95 1.53 ms | 1,134.57 ops/sec | 1053 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.002938,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 1.52 ms | 944.52 ops/sec | 914 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.635792,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 2.14 ms | 612 ops/sec | 597 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.3475,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 597.42 µs | 2,758.21 ops/sec | 2601 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.549,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 892.83 µs | 1,757.89 ops/sec | 1669 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.470854,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 820.92 µs | 2,027.07 ops/sec | 1906 samples"
          },
          {
            "name": "page",
            "value": 0.207708,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 401.83 µs | 4,498.15 ops/sec | 4174 samples"
          },
          {
            "name": "page-tsx",
            "value": 2.216459,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 3.35 ms | 435.93 ops/sec | 411 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.879479,
            "unit": "ms",
            "range": "±2.06%",
            "extra": "p95 2.98 ms | 513 ops/sec | 496 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.721938,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 1.1 ms | 1,341.98 ops/sec | 1290 samples"
          },
          {
            "name": "typography",
            "value": 1.3385,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 2.36 ms | 741.4 ops/sec | 685 samples"
          },
          {
            "name": "use-memo",
            "value": 0.21475,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 460.33 µs | 4,281.98 ops/sec | 3896 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.235666,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 396.33 µs | 4,043.67 ops/sec | 3850 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.226583,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 368.37 µs | 4,226.17 ops/sec | 4069 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.676125,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 7.5 ms | 178.14 ops/sec | 175 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.222792,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 331.62 µs | 4,307.96 ops/sec | 4153 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 4.25975,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 5.13 ms | 238.75 ops/sec | 235 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2632.055562,
            "unit": "ms",
            "range": "±5.46%",
            "extra": "p95 2.94 s | 0.39 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 17.104729,
            "unit": "ms",
            "range": "±8.57%",
            "extra": "p95 27.44 ms | 57.66 ops/sec | 28 samples"
          }
        ],
        "release": {
          "ref": "0.18.6",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.5",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "2a7b601d5772638973719da1552858b22fedcfcf91730a4690b4f9a0f5e5c01a"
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
            "value": 0.249042,
            "unit": "ms",
            "range": "±2.93%",
            "extra": "p95 933.92 µs | 3,747.14 ops/sec | 3023 samples"
          },
          {
            "name": "card",
            "value": 0.093708,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 137.71 µs | 10,233.68 ops/sec | 9702 samples"
          },
          {
            "name": "consts",
            "value": 0.067041,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 205.87 µs | 13,743.38 ops/sec | 11852 samples"
          },
          {
            "name": "counter",
            "value": 0.380709,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 619.04 µs | 2,515.77 ops/sec | 2301 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.463417,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 580.54 µs | 2,102.87 ops/sec | 2084 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.16348,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 1.91 ms | 820.74 ops/sec | 794 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.214875,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 301.08 µs | 4,463.19 ops/sec | 4245 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.349125,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 390.08 µs | 2,816.29 ops/sec | 2802 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.345167,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 592.88 µs | 2,726.78 ops/sec | 2535 samples"
          },
          {
            "name": "page",
            "value": 0.12075,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 535.92 µs | 7,378.83 ops/sec | 5625 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.095709,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 1.46 ms | 892.25 ops/sec | 876 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.068209,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 1.42 ms | 913.16 ops/sec | 894 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.327625,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 415.92 µs | 2,958.31 ops/sec | 2875 samples"
          },
          {
            "name": "typography",
            "value": 0.521,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 658.29 µs | 1,861.65 ops/sec | 1837 samples"
          },
          {
            "name": "use-memo",
            "value": 0.121416,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 147.54 µs | 7,979.16 ops/sec | 7796 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.158042,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 193.33 µs | 6,129.45 ops/sec | 6008 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.155583,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 183.46 µs | 6,264.73 ops/sec | 6159 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.178896,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 3.67 ms | 311.09 ops/sec | 310 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.140917,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 362.54 µs | 6,851.47 ops/sec | 6019 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.956375,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 2.56 ms | 492.71 ops/sec | 486 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 9.248562,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 11.3 ms | 105.59 ops/sec | 106 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1611.919687,
            "unit": "ms",
            "range": "±8.18%",
            "extra": "p95 2.09 s | 0.59 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.791813,
            "unit": "ms",
            "range": "±5.79%",
            "extra": "p95 15.39 ms | 97.74 ops/sec | 48 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.739667,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 976.63 µs | 1,324.11 ops/sec | 1303 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.939187,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 1.48 ms | 1,026.42 ops/sec | 982 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.336875,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 460.54 µs | 2,882.9 ops/sec | 2823 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.431208,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 559.54 µs | 2,263.6 ops/sec | 2228 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.334375,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 498.54 µs | 2,887.19 ops/sec | 2744 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.4235,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 536.38 µs | 2,313.38 ops/sec | 2261 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.06902,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 1.4 ms | 906.78 ops/sec | 864 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.423375,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 620.46 µs | 2,289.5 ops/sec | 2169 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.214167,
            "unit": "ms",
            "range": "±2.10%",
            "extra": "p95 702.38 µs | 4,271.44 ops/sec | 3650 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.291895,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 386.75 µs | 3,323.71 ops/sec | 3262 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.133917,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 157.79 µs | 7,289.71 ops/sec | 7223 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.209959,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 247.21 µs | 4,623.76 ops/sec | 4575 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.226458,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 266.79 µs | 4,295.73 ops/sec | 4261 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.352292,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 423.88 µs | 2,795.2 ops/sec | 2761 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.250458,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 296.12 µs | 3,889.02 ops/sec | 3857 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.380833,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 563.25 µs | 2,514.77 ops/sec | 2430 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.135708,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 188.71 µs | 7,052.76 ops/sec | 6654 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.272125,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 921.54 µs | 3,374.59 ops/sec | 2809 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.095833,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 119.12 µs | 10,284.96 ops/sec | 10059 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.450813,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 568.38 µs | 2,162.42 ops/sec | 2118 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.219875,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 282.5 µs | 4,414.42 ops/sec | 4283 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.397917,
            "unit": "ms",
            "range": "±3.41%",
            "extra": "p95 1.11 ms | 2,344.31 ops/sec | 2030 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.381562,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 441.5 µs | 2,581.64 ops/sec | 2548 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.237834,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 310.5 µs | 4,087.86 ops/sec | 4011 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.269375,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 365.75 µs | 3,605.02 ops/sec | 3532 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.231167,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 313.96 µs | 4,181.12 ops/sec | 4052 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.407605,
            "unit": "ms",
            "range": "±3.63%",
            "extra": "p95 1.3 ms | 2,252.4 ops/sec | 1894 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.371583,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 543.71 µs | 2,602.46 ops/sec | 2511 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.236791,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 368.5 µs | 4,041.87 ops/sec | 3851 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.401,
            "unit": "ms",
            "range": "±6.72%",
            "extra": "p95 540.17 µs | 2,431.96 ops/sec | 2302 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.228625,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 291.79 µs | 4,250.89 ops/sec | 4167 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.245333,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 306.67 µs | 3,989.59 ops/sec | 3926 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.322146,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 430.46 µs | 3,013.07 ops/sec | 2944 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.139292,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 170.13 µs | 6,977.66 ops/sec | 6858 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.23552,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 295.92 µs | 4,127.29 ops/sec | 4010 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.26975,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 1.03 ms | 3,357.46 ops/sec | 2703 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.258125,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 332.96 µs | 3,799.42 ops/sec | 3696 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.305354,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 395.71 µs | 3,230.88 ops/sec | 3160 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.414417,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 706.92 µs | 2,304.58 ops/sec | 2175 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.846708,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 5.33 ms | 254.08 ops/sec | 249 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.195541,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 4.93 ms | 234.37 ops/sec | 233 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.327396,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 818.08 µs | 2,878.44 ops/sec | 2636 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "2432cf3a38e0ad5d37703d3fe42d4901adde88f9da75de75a1917a9cd86aa856"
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
            "value": 0.234458,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 499.37 µs | 4,034.85 ops/sec | 3549 samples"
          },
          {
            "name": "card",
            "value": 0.088792,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 201.33 µs | 10,227.12 ops/sec | 8929 samples"
          },
          {
            "name": "consts",
            "value": 0.279459,
            "unit": "ms",
            "range": "±2.15%",
            "extra": "p95 666.79 µs | 5,089.01 ops/sec | 3254 samples"
          },
          {
            "name": "counter",
            "value": 2.035479,
            "unit": "ms",
            "range": "±2.92%",
            "extra": "p95 2.92 ms | 611.22 ops/sec | 510 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.316292,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 3.46 ms | 507 ops/sec | 439 samples"
          },
          {
            "name": "global-tokens",
            "value": 5.258417,
            "unit": "ms",
            "range": "±3.04%",
            "extra": "p95 7.49 ms | 192.28 ops/sec | 185 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 1.188396,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 2.38 ms | 1,062.78 ops/sec | 812 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.459667,
            "unit": "ms",
            "range": "±3.08%",
            "extra": "p95 2.49 ms | 814.15 ops/sec | 675 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.373438,
            "unit": "ms",
            "range": "±3.76%",
            "extra": "p95 1.18 ms | 2,490.72 ops/sec | 2004 samples"
          },
          {
            "name": "page",
            "value": 0.116625,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 191.67 µs | 8,176.07 ops/sec | 7757 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.321896,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 1.97 ms | 760.27 ops/sec | 724 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.375333,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 1.98 ms | 746.45 ops/sec | 710 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.366187,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 682.12 µs | 2,587.75 ops/sec | 2382 samples"
          },
          {
            "name": "typography",
            "value": 0.633688,
            "unit": "ms",
            "range": "±3.28%",
            "extra": "p95 1.47 ms | 1,514.57 ops/sec | 1294 samples"
          },
          {
            "name": "use-memo",
            "value": 0.135459,
            "unit": "ms",
            "range": "±2.68%",
            "extra": "p95 269.08 µs | 7,046.54 ops/sec | 6196 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.185271,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 345.75 µs | 5,097.78 ops/sec | 4772 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.175167,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 421.58 µs | 5,297.3 ops/sec | 4679 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.313187,
            "unit": "ms",
            "range": "±6.22%",
            "extra": "p95 11.31 ms | 183.8 ops/sec | 162 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.1325,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 293.17 µs | 7,068.39 ops/sec | 6294 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.70075,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 4.18 ms | 370.89 ops/sec | 353 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 9.462938,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 10.56 ms | 107.96 ops/sec | 108 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2108.473125,
            "unit": "ms",
            "range": "±10.20%",
            "extra": "p95 2.58 s | 0.48 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 12.408333,
            "unit": "ms",
            "range": "±4.34%",
            "extra": "p95 15.5 ms | 79.9 ops/sec | 40 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.086021,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 1.8 ms | 918.19 ops/sec | 860 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.276375,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 1.91 ms | 788.17 ops/sec | 749 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.489334,
            "unit": "ms",
            "range": "±1.87%",
            "extra": "p95 981.37 µs | 1,990.18 ops/sec | 1794 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.724917,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 1.55 ms | 1,363.08 ops/sec | 1222 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.538167,
            "unit": "ms",
            "range": "±3.85%",
            "extra": "p95 1.97 ms | 1,713.71 ops/sec | 1258 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.613833,
            "unit": "ms",
            "range": "±3.55%",
            "extra": "p95 1.88 ms | 1,546.57 ops/sec | 1255 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.627771,
            "unit": "ms",
            "range": "±2.94%",
            "extra": "p95 3.25 ms | 605.68 ops/sec | 552 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.646875,
            "unit": "ms",
            "range": "±3.89%",
            "extra": "p95 1.84 ms | 1,489.28 ops/sec | 1181 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.288959,
            "unit": "ms",
            "range": "±2.61%",
            "extra": "p95 1.01 ms | 3,180.57 ops/sec | 2501 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.410083,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 1.07 ms | 2,302.87 ops/sec | 1958 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.158916,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 401.54 µs | 5,740.55 ops/sec | 4992 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.281625,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 601.25 µs | 3,342.9 ops/sec | 2996 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.291875,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 530.62 µs | 3,281.76 ops/sec | 3038 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.531417,
            "unit": "ms",
            "range": "±2.68%",
            "extra": "p95 1.44 ms | 1,806.01 ops/sec | 1531 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.325125,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 606.83 µs | 2,932.17 ops/sec | 2713 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.451833,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 755.96 µs | 2,154.36 ops/sec | 2019 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.144041,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 279.33 µs | 6,467.3 ops/sec | 6040 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.244041,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 409.29 µs | 3,969.94 ops/sec | 3791 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.085959,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 120.42 µs | 11,015.99 ops/sec | 10636 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.442625,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 683.29 µs | 2,174.88 ops/sec | 2095 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.238875,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 421.21 µs | 4,061.05 ops/sec | 3727 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.409958,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 753.58 µs | 2,339.9 ops/sec | 2101 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.449875,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 1.05 ms | 2,104.14 ops/sec | 1841 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.274541,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 472.96 µs | 3,455.87 ops/sec | 3263 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.298563,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 433.08 µs | 3,273.11 ops/sec | 3166 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.237,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 347.13 µs | 4,097 ops/sec | 3959 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.344542,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 680.62 µs | 2,702.43 ops/sec | 2520 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.346291,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 749.5 µs | 2,641.09 ops/sec | 2390 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.222208,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 369.25 µs | 4,229.7 ops/sec | 4048 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.358063,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 640.63 µs | 2,604.7 ops/sec | 2474 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.232416,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 351.96 µs | 4,203.92 ops/sec | 4063 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.246,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 647.13 µs | 3,745.1 ops/sec | 3189 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.352917,
            "unit": "ms",
            "range": "±2.59%",
            "extra": "p95 924.42 µs | 2,588.37 ops/sec | 2211 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.145875,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 294.88 µs | 6,384.67 ops/sec | 5914 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.289708,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 611.54 µs | 3,345.96 ops/sec | 2957 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.242146,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 434.96 µs | 3,874.72 ops/sec | 3678 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.240542,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 425.21 µs | 3,947.08 ops/sec | 3730 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.2605,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 351.42 µs | 3,718.03 ops/sec | 3641 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.378708,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 751.5 µs | 2,406.11 ops/sec | 2257 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.406959,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 4.54 ms | 284.9 ops/sec | 277 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.97325,
            "unit": "ms",
            "range": "±5.43%",
            "extra": "p95 10.02 ms | 197.27 ops/sec | 179 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.334041,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 520.67 µs | 2,854.93 ops/sec | 2756 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "2432cf3a38e0ad5d37703d3fe42d4901adde88f9da75de75a1917a9cd86aa856"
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
            "value": 0.211583,
            "unit": "ms",
            "range": "±89.01%",
            "extra": "p95 1.17 ms | 4,143.27 ops/sec | 1253 samples"
          },
          {
            "name": "card",
            "value": 0.0945,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 195.96 µs | 10,008.39 ops/sec | 9128 samples"
          },
          {
            "name": "consts",
            "value": 0.059,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 76.12 µs | 16,288.52 ops/sec | 16029 samples"
          },
          {
            "name": "counter",
            "value": 0.324334,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 459.63 µs | 2,932.08 ops/sec | 2857 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.585125,
            "unit": "ms",
            "range": "±4.45%",
            "extra": "p95 2.4 ms | 1,553.72 ops/sec | 1234 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.452541,
            "unit": "ms",
            "range": "±4.65%",
            "extra": "p95 4.42 ms | 646.84 ops/sec | 561 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.240458,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 296.33 µs | 4,128.81 ops/sec | 4039 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.390229,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 607.08 µs | 2,479.97 ops/sec | 2382 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.372625,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 623.5 µs | 2,589.6 ops/sec | 2462 samples"
          },
          {
            "name": "page",
            "value": 0.121042,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 153.21 µs | 8,124.71 ops/sec | 7794 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.195187,
            "unit": "ms",
            "range": "±1.80%",
            "extra": "p95 1.56 ms | 835.16 ops/sec | 808 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.133042,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 1.49 ms | 888.84 ops/sec | 863 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.351104,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 414.37 µs | 2,850.53 ops/sec | 2770 samples"
          },
          {
            "name": "typography",
            "value": 0.577584,
            "unit": "ms",
            "range": "±5.06%",
            "extra": "p95 3.01 ms | 1,563.7 ops/sec | 1157 samples"
          },
          {
            "name": "use-memo",
            "value": 0.146458,
            "unit": "ms",
            "range": "±3.39%",
            "extra": "p95 901.25 µs | 5,698.19 ops/sec | 3543 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.179208,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 463.08 µs | 5,126.74 ops/sec | 4483 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.175104,
            "unit": "ms",
            "range": "±3.31%",
            "extra": "p95 305.58 µs | 5,523.5 ops/sec | 4980 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.939771,
            "unit": "ms",
            "range": "±4.73%",
            "extra": "p95 7.55 ms | 245.61 ops/sec | 228 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.123417,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 191 µs | 7,969 ops/sec | 7617 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.066896,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 2.66 ms | 477.47 ops/sec | 468 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 8.896791,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 10.35 ms | 111.42 ops/sec | 111 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1579.182042,
            "unit": "ms",
            "range": "±5.77%",
            "extra": "p95 1.99 s | 0.61 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.218833,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 10.05 ms | 108.45 ops/sec | 55 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.708042,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 970.29 µs | 1,360.86 ops/sec | 1299 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.961833,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 1.57 ms | 1,006.47 ops/sec | 955 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.339875,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 566.29 µs | 2,862.34 ops/sec | 2675 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.48175,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 1.16 ms | 1,976.19 ops/sec | 1790 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.414729,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 1.6 ms | 2,118.23 ops/sec | 1638 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.439604,
            "unit": "ms",
            "range": "±3.07%",
            "extra": "p95 1.33 ms | 2,122.36 ops/sec | 1782 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.181125,
            "unit": "ms",
            "range": "±3.44%",
            "extra": "p95 2.77 ms | 788.59 ops/sec | 710 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.450625,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 1.18 ms | 2,110.55 ops/sec | 1825 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.202083,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 332.88 µs | 4,817.03 ops/sec | 4475 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.289875,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 507.29 µs | 3,335.26 ops/sec | 3037 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.1435,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 266.5 µs | 6,716.71 ops/sec | 6023 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.222875,
            "unit": "ms",
            "range": "±2.10%",
            "extra": "p95 442.67 µs | 4,283.17 ops/sec | 3843 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.240584,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 748.33 µs | 3,801.87 ops/sec | 3172 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.402083,
            "unit": "ms",
            "range": "±3.48%",
            "extra": "p95 1.51 ms | 2,181.62 ops/sec | 1663 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.243145,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 352.71 µs | 3,960.59 ops/sec | 3836 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.344083,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 520.83 µs | 2,793.36 ops/sec | 2691 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.144208,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 376.58 µs | 6,376.61 ops/sec | 5523 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.232667,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 341.79 µs | 4,170.52 ops/sec | 4027 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.088042,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 116.62 µs | 10,783.27 ops/sec | 10394 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.422041,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 530.08 µs | 2,317.62 ops/sec | 2294 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.212417,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 251.21 µs | 4,576.57 ops/sec | 4466 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.360125,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 486.5 µs | 2,689.29 ops/sec | 2607 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.40575,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 1.39 ms | 2,194.71 ops/sec | 1839 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.255166,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 449.37 µs | 3,743.99 ops/sec | 3457 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.263375,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 341.67 µs | 3,693.15 ops/sec | 3624 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.225396,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 267.5 µs | 4,329.18 ops/sec | 4238 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.350395,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 488.46 µs | 2,747.24 ops/sec | 2606 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.352583,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 417.58 µs | 2,781.9 ops/sec | 2746 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.234625,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 348.92 µs | 4,107.75 ops/sec | 3993 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.362125,
            "unit": "ms",
            "range": "±8.23%",
            "extra": "p95 663.79 µs | 2,614.91 ops/sec | 2380 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.216,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 259.92 µs | 4,502.13 ops/sec | 4435 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.259875,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 985.04 µs | 3,463.47 ops/sec | 2847 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.340292,
            "unit": "ms",
            "range": "±2.49%",
            "extra": "p95 616.5 µs | 2,771.96 ops/sec | 2554 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.15075,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 245.75 µs | 6,380.16 ops/sec | 6135 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.222166,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 297.71 µs | 4,348.84 ops/sec | 4275 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.226208,
            "unit": "ms",
            "range": "±2.63%",
            "extra": "p95 704.25 µs | 4,095.01 ops/sec | 3516 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.213875,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 286.92 µs | 4,488.09 ops/sec | 4251 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.262792,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 395 µs | 3,651.51 ops/sec | 3552 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.387125,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 563.42 µs | 2,504.12 ops/sec | 2421 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.849271,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 4.64 ms | 256.72 ops/sec | 254 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.46325,
            "unit": "ms",
            "range": "±4.20%",
            "extra": "p95 8.55 ms | 211.1 ops/sec | 199 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.315875,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 585.46 µs | 2,968.84 ops/sec | 2673 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "3e40acc3cd55e52956bd93891bad522f2a94d19ab03324f88ab48cbfb59ae0d8"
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
            "value": 0.21025,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 320.71 µs | 4,598.56 ops/sec | 4443 samples"
          },
          {
            "name": "card",
            "value": 0.095292,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 134.46 µs | 10,223.84 ops/sec | 9862 samples"
          },
          {
            "name": "consts",
            "value": 0.065417,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 81.54 µs | 14,677.9 ops/sec | 14224 samples"
          },
          {
            "name": "counter",
            "value": 0.352771,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 485.42 µs | 2,733.54 ops/sec | 2690 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.471209,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 641.08 µs | 2,044.9 ops/sec | 2013 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.210042,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 1.67 ms | 809.16 ops/sec | 793 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.23375,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 331.83 µs | 4,163.94 ops/sec | 4066 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.481249,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 1.02 ms | 2,048.36 ops/sec | 1818 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.487,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 828.63 µs | 2,061.15 ops/sec | 1899 samples"
          },
          {
            "name": "page",
            "value": 0.126458,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 296.37 µs | 7,180.18 ops/sec | 6474 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.497875,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 2.09 ms | 674.45 ops/sec | 647 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.538083,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 3.7 ms | 626 ops/sec | 554 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.430042,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 806.79 µs | 2,252.15 ops/sec | 2059 samples"
          },
          {
            "name": "typography",
            "value": 0.759208,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 1.52 ms | 1,298.03 ops/sec | 1165 samples"
          },
          {
            "name": "use-memo",
            "value": 0.158354,
            "unit": "ms",
            "range": "±2.57%",
            "extra": "p95 660.54 µs | 5,644.8 ops/sec | 4226 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.206625,
            "unit": "ms",
            "range": "±1.85%",
            "extra": "p95 627.92 µs | 4,468.69 ops/sec | 3763 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.191625,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 857.83 µs | 4,410.58 ops/sec | 3103 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 6.135937,
            "unit": "ms",
            "range": "±5.84%",
            "extra": "p95 10.2 ms | 172.27 ops/sec | 156 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.137125,
            "unit": "ms",
            "range": "±2.00%",
            "extra": "p95 498.21 µs | 6,561.91 ops/sec | 5284 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.208458,
            "unit": "ms",
            "range": "±3.26%",
            "extra": "p95 5.28 ms | 306.91 ops/sec | 290 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.481667,
            "unit": "ms",
            "range": "±2.97%",
            "extra": "p95 17.29 ms | 74.05 ops/sec | 74 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2167.788188,
            "unit": "ms",
            "range": "±11.58%",
            "extra": "p95 2.87 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.004916,
            "unit": "ms",
            "range": "±5.14%",
            "extra": "p95 11.09 ms | 110.85 ops/sec | 55 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.696479,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 1.15 ms | 1,348.85 ops/sec | 1290 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.7935,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 1.21 ms | 1,190.74 ops/sec | 1160 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.448792,
            "unit": "ms",
            "range": "±2.48%",
            "extra": "p95 1.13 ms | 2,123.85 ops/sec | 1835 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.462291,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 705.04 µs | 2,090.56 ops/sec | 2013 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.363354,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 621.37 µs | 2,678.6 ops/sec | 2516 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.459375,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 782.67 µs | 2,099.43 ops/sec | 1971 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.149916,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 1.66 ms | 853.81 ops/sec | 829 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.458875,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 704.04 µs | 2,129.84 ops/sec | 2025 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.192917,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 353.42 µs | 4,844.46 ops/sec | 4560 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.30425,
            "unit": "ms",
            "range": "±2.54%",
            "extra": "p95 633.71 µs | 3,051.28 ops/sec | 2729 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.132208,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 228.88 µs | 7,068.25 ops/sec | 6717 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.258042,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 718.88 µs | 3,563.86 ops/sec | 3021 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.247083,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 411.83 µs | 3,842.22 ops/sec | 3647 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.390334,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 814.87 µs | 2,455.46 ops/sec | 2225 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.279542,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 462.71 µs | 3,443.98 ops/sec | 3282 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.355,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 596.33 µs | 2,652.16 ops/sec | 2515 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.131459,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 202.83 µs | 7,207.77 ops/sec | 6953 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.230125,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 507.29 µs | 4,025.39 ops/sec | 3623 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.097458,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 162.87 µs | 9,944.16 ops/sec | 9382 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.540417,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 1.01 ms | 1,785.56 ops/sec | 1655 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.305416,
            "unit": "ms",
            "range": "±3.19%",
            "extra": "p95 1.23 ms | 2,971.89 ops/sec | 2235 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.3815,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 696 µs | 2,470.26 ops/sec | 2293 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.395437,
            "unit": "ms",
            "range": "±2.15%",
            "extra": "p95 790.08 µs | 2,362.66 ops/sec | 2150 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.298896,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 690.54 µs | 3,206.21 ops/sec | 2772 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.344,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 614.46 µs | 2,852.49 ops/sec | 2627 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.24825,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 462.29 µs | 3,803.11 ops/sec | 3557 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.377459,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 606.88 µs | 2,546.77 ops/sec | 2455 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.386708,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 722.25 µs | 2,423 ops/sec | 2266 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.25152,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 481.21 µs | 3,725.85 ops/sec | 3424 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.61475,
            "unit": "ms",
            "range": "±7.41%",
            "extra": "p95 1.89 ms | 1,562.63 ops/sec | 1234 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.227313,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 441.04 µs | 4,088.09 ops/sec | 3764 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.25925,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 498.92 µs | 3,646 ops/sec | 3369 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.360875,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 739.33 µs | 2,633.65 ops/sec | 2393 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.1505,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 296.92 µs | 6,283.25 ops/sec | 5726 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.24375,
            "unit": "ms",
            "range": "±2.52%",
            "extra": "p95 573 µs | 3,835.44 ops/sec | 3317 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.244104,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 460 µs | 3,920.62 ops/sec | 3580 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.228208,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 445.46 µs | 4,086.05 ops/sec | 3773 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.280729,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 508.04 µs | 3,391.96 ops/sec | 3154 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.456166,
            "unit": "ms",
            "range": "±3.48%",
            "extra": "p95 1.75 ms | 1,989.53 ops/sec | 1552 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.353833,
            "unit": "ms",
            "range": "±4.93%",
            "extra": "p95 9 ms | 219.42 ops/sec | 201 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.741292,
            "unit": "ms",
            "range": "±3.14%",
            "extra": "p95 6.42 ms | 212.65 ops/sec | 205 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.35925,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 635.08 µs | 2,674.64 ops/sec | 2503 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "43c7cb1c76870449dbb8982723cfed1c699d60a7a655e51da6f24c5c04a83883"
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
            "value": 0.203125,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 255.83 µs | 4,835.76 ops/sec | 4766 samples"
          },
          {
            "name": "card",
            "value": 0.103291,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 292.79 µs | 8,737.12 ops/sec | 7441 samples"
          },
          {
            "name": "consts",
            "value": 0.070541,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 186.62 µs | 12,973.06 ops/sec | 11316 samples"
          },
          {
            "name": "counter",
            "value": 0.475188,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 781.54 µs | 2,079.56 ops/sec | 1942 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.653833,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 1.79 ms | 1,459.04 ops/sec | 1267 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.804604,
            "unit": "ms",
            "range": "±3.20%",
            "extra": "p95 3.48 ms | 542.75 ops/sec | 496 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.275375,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 527.83 µs | 3,483.41 ops/sec | 3183 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.504125,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 865.96 µs | 1,977.06 ops/sec | 1827 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.512729,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 1.39 ms | 1,913.37 ops/sec | 1600 samples"
          },
          {
            "name": "page",
            "value": 0.14125,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 346.17 µs | 6,561.27 ops/sec | 5659 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.850604,
            "unit": "ms",
            "range": "±4.06%",
            "extra": "p95 4.34 ms | 534.58 ops/sec | 460 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.777938,
            "unit": "ms",
            "range": "±3.71%",
            "extra": "p95 4.21 ms | 539.33 ops/sec | 482 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.532875,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 1.62 ms | 1,810.19 ops/sec | 1485 samples"
          },
          {
            "name": "typography",
            "value": 0.841167,
            "unit": "ms",
            "range": "±3.02%",
            "extra": "p95 2.05 ms | 1,154.09 ops/sec | 999 samples"
          },
          {
            "name": "use-memo",
            "value": 0.17075,
            "unit": "ms",
            "range": "±3.33%",
            "extra": "p95 856.87 µs | 5,126.15 ops/sec | 3410 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.220084,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 716.5 µs | 4,202.07 ops/sec | 3455 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.182563,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 512.42 µs | 4,984.07 ops/sec | 4232 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.74525,
            "unit": "ms",
            "range": "±4.41%",
            "extra": "p95 8.5 ms | 207.89 ops/sec | 193 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.144709,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 429.33 µs | 6,310.86 ops/sec | 5336 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.874167,
            "unit": "ms",
            "range": "±1.94%",
            "extra": "p95 3.7 ms | 347.06 ops/sec | 339 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.093417,
            "unit": "ms",
            "range": "±3.53%",
            "extra": "p95 17.31 ms | 76.27 ops/sec | 75 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1945.707541,
            "unit": "ms",
            "range": "±12.72%",
            "extra": "p95 2.75 s | 0.51 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.4685,
            "unit": "ms",
            "range": "±5.11%",
            "extra": "p95 13.28 ms | 104.17 ops/sec | 51 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.032917,
            "unit": "ms",
            "range": "±2.37%",
            "extra": "p95 1.99 ms | 938.72 ops/sec | 865 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.053625,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 1.57 ms | 927.04 ops/sec | 891 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.347583,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 626.88 µs | 2,706.46 ops/sec | 2541 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.530354,
            "unit": "ms",
            "range": "±2.68%",
            "extra": "p95 1.33 ms | 1,790.34 ops/sec | 1556 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.344167,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 898.75 µs | 2,636.41 ops/sec | 2277 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.435833,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 1.19 ms | 2,083.43 ops/sec | 1782 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.154916,
            "unit": "ms",
            "range": "±3.19%",
            "extra": "p95 2.67 ms | 809.02 ops/sec | 725 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.5195,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 1.5 ms | 1,802.67 ops/sec | 1529 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.22525,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 630.83 µs | 4,028.58 ops/sec | 3427 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.492605,
            "unit": "ms",
            "range": "±3.96%",
            "extra": "p95 1.93 ms | 1,896.19 ops/sec | 1310 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.160125,
            "unit": "ms",
            "range": "±1.87%",
            "extra": "p95 496.33 µs | 5,687.36 ops/sec | 4791 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.253417,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 570.67 µs | 3,689.18 ops/sec | 3319 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.255146,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 533.87 µs | 3,639.6 ops/sec | 3344 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.339958,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 592.17 µs | 2,774.43 ops/sec | 2628 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.273417,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 510.63 µs | 3,410.15 ops/sec | 3199 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.371458,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 561.63 µs | 2,575.19 ops/sec | 2498 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.140459,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 250.58 µs | 6,721.12 ops/sec | 6231 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.264125,
            "unit": "ms",
            "range": "±2.58%",
            "extra": "p95 890.42 µs | 3,427.51 ops/sec | 2806 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.116459,
            "unit": "ms",
            "range": "±3.09%",
            "extra": "p95 667.79 µs | 7,237.41 ops/sec | 4381 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.495208,
            "unit": "ms",
            "range": "±1.98%",
            "extra": "p95 989.83 µs | 1,911.05 ops/sec | 1742 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.237,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 464.25 µs | 3,947.86 ops/sec | 3583 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.377375,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 556.96 µs | 2,535.15 ops/sec | 2465 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.39877,
            "unit": "ms",
            "range": "±2.27%",
            "extra": "p95 929.46 µs | 2,315.9 ops/sec | 2064 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.245042,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 403.75 µs | 3,876.78 ops/sec | 3702 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.303167,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 698.17 µs | 3,054.79 ops/sec | 2743 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.236396,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 452.71 µs | 3,968.95 ops/sec | 3706 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.383291,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 717.33 µs | 2,468.56 ops/sec | 2304 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.46425,
            "unit": "ms",
            "range": "±3.54%",
            "extra": "p95 1.8 ms | 1,950.23 ops/sec | 1519 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.265062,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 467.63 µs | 3,582.58 ops/sec | 3352 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.431355,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 745.25 µs | 2,213.94 ops/sec | 2086 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.236125,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 489.33 µs | 3,879.86 ops/sec | 3537 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.23925,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 363.54 µs | 3,980.99 ops/sec | 3858 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.32025,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 455.33 µs | 3,004.83 ops/sec | 2930 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.13925,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 204.21 µs | 6,841.29 ops/sec | 6607 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.240583,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 501.42 µs | 3,861.03 ops/sec | 3539 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.261833,
            "unit": "ms",
            "range": "±1.91%",
            "extra": "p95 562.71 µs | 3,592.07 ops/sec | 3202 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.281042,
            "unit": "ms",
            "range": "±3.03%",
            "extra": "p95 1.2 ms | 3,169.37 ops/sec | 2439 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.312916,
            "unit": "ms",
            "range": "±2.68%",
            "extra": "p95 787.13 µs | 3,013.63 ops/sec | 2610 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.513917,
            "unit": "ms",
            "range": "±3.75%",
            "extra": "p95 1.53 ms | 1,807.39 ops/sec | 1479 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.394459,
            "unit": "ms",
            "range": "±3.16%",
            "extra": "p95 5.96 ms | 222.08 ops/sec | 216 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.728354,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 6.03 ms | 206.64 ops/sec | 204 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.3895,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 624.29 µs | 2,505.02 ops/sec | 2382 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "a96fefaef6d444adb6c7edbe6e431a22e4599728fd2be9e37d2917712a1a7c84"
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
            "value": 0.189458,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 282.67 µs | 5,100.09 ops/sec | 4885 samples"
          },
          {
            "name": "card",
            "value": 0.085459,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 106.63 µs | 11,553.02 ops/sec | 11194 samples"
          },
          {
            "name": "consts",
            "value": 0.064792,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 87.13 µs | 15,091.3 ops/sec | 14392 samples"
          },
          {
            "name": "counter",
            "value": 0.319125,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 503.63 µs | 2,910.67 ops/sec | 2763 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.474,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 647.92 µs | 2,083.1 ops/sec | 2039 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.112625,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 1.82 ms | 860.41 ops/sec | 829 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.20875,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 335.46 µs | 4,571.11 ops/sec | 4380 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.345708,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 503.67 µs | 2,792.62 ops/sec | 2713 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.331375,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 532 µs | 2,913.07 ops/sec | 2794 samples"
          },
          {
            "name": "page",
            "value": 0.114375,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 181.71 µs | 8,346.92 ops/sec | 8006 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.107417,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 1.64 ms | 898 ops/sec | 863 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.325625,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 2.72 ms | 741.58 ops/sec | 679 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.356854,
            "unit": "ms",
            "range": "±2.25%",
            "extra": "p95 886.33 µs | 2,647.43 ops/sec | 2358 samples"
          },
          {
            "name": "typography",
            "value": 0.557459,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 865 µs | 1,729.17 ops/sec | 1646 samples"
          },
          {
            "name": "use-memo",
            "value": 0.137625,
            "unit": "ms",
            "range": "±3.57%",
            "extra": "p95 245.67 µs | 7,045.73 ops/sec | 6139 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.157833,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 212.25 µs | 6,126.51 ops/sec | 5973 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.146833,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 166.71 µs | 6,671.75 ops/sec | 6632 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.998459,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 3.42 ms | 329.36 ops/sec | 329 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.111292,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 143.29 µs | 8,658.78 ops/sec | 8472 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.844709,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 2.16 ms | 529.6 ops/sec | 525 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 9.439167,
            "unit": "ms",
            "range": "±6.51%",
            "extra": "p95 18.52 ms | 97.82 ops/sec | 93 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1665.580896,
            "unit": "ms",
            "range": "±4.33%",
            "extra": "p95 1.79 s | 0.61 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.891021,
            "unit": "ms",
            "range": "±4.16%",
            "extra": "p95 11.38 ms | 109.25 ops/sec | 54 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.766209,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 1.15 ms | 1,278.06 ops/sec | 1233 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.066917,
            "unit": "ms",
            "range": "±3.34%",
            "extra": "p95 2.6 ms | 885.44 ops/sec | 783 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.404292,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 679.71 µs | 2,392.84 ops/sec | 2260 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.695125,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 1.26 ms | 1,433.57 ops/sec | 1312 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.422208,
            "unit": "ms",
            "range": "±2.60%",
            "extra": "p95 1.01 ms | 2,238.23 ops/sec | 1925 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.455959,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 725.33 µs | 2,097.5 ops/sec | 1996 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.200791,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 1.78 ms | 816.48 ops/sec | 782 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.446813,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 628.42 µs | 2,185.12 ops/sec | 2112 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.195791,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 263.5 µs | 4,953.17 ops/sec | 4825 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.297541,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 463.04 µs | 3,225.91 ops/sec | 3041 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.199,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 736.13 µs | 4,771.25 ops/sec | 3638 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.244188,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 601.83 µs | 3,807.43 ops/sec | 3272 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.24575,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 367.5 µs | 3,909.67 ops/sec | 3689 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.377416,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 893.62 µs | 2,447.12 ops/sec | 2186 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.25475,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 338.54 µs | 3,858.17 ops/sec | 3776 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.3455,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 513.5 µs | 2,794.78 ops/sec | 2711 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.130917,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 194.83 µs | 7,347.11 ops/sec | 7062 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.216125,
            "unit": "ms",
            "range": "±1.87%",
            "extra": "p95 351.88 µs | 4,455.69 ops/sec | 4218 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.08298,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 105.5 µs | 11,699.61 ops/sec | 11448 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.46625,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 1.31 ms | 2,000.09 ops/sec | 1755 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.208083,
            "unit": "ms",
            "range": "±3.18%",
            "extra": "p95 297.08 µs | 4,650.59 ops/sec | 4319 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.37802,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 544.83 µs | 2,589.27 ops/sec | 2526 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.323896,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 473.46 µs | 2,914.93 ops/sec | 2836 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.220396,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 287.5 µs | 4,441.41 ops/sec | 4350 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.247666,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 364.83 µs | 3,891.14 ops/sec | 3780 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.228334,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 497.83 µs | 4,122.38 ops/sec | 3710 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.392041,
            "unit": "ms",
            "range": "±2.97%",
            "extra": "p95 1.02 ms | 2,433.23 ops/sec | 2061 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.357583,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 566.21 µs | 2,706.66 ops/sec | 2598 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.264417,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 559.08 µs | 3,621.3 ops/sec | 3165 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.415875,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 874.63 µs | 2,290.65 ops/sec | 2041 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.22825,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 315.46 µs | 4,262.77 ops/sec | 4029 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.226854,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 304.37 µs | 4,293.01 ops/sec | 4134 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.300209,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 379.21 µs | 3,249.02 ops/sec | 3157 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.154708,
            "unit": "ms",
            "range": "±4.01%",
            "extra": "p95 350.25 µs | 6,129.91 ops/sec | 5046 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.231084,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 365.33 µs | 4,170.08 ops/sec | 3844 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.218542,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 301.08 µs | 4,411.52 ops/sec | 4261 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.222833,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 361.37 µs | 4,280.82 ops/sec | 3989 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.283791,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 494.21 µs | 3,406.27 ops/sec | 3111 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.462792,
            "unit": "ms",
            "range": "±3.29%",
            "extra": "p95 1.43 ms | 1,976.88 ops/sec | 1659 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 4.316042,
            "unit": "ms",
            "range": "±3.58%",
            "extra": "p95 7.54 ms | 223.28 ops/sec | 213 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.854521,
            "unit": "ms",
            "range": "±5.49%",
            "extra": "p95 10.02 ms | 199.03 ops/sec | 182 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.401604,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 1.25 ms | 2,262.95 ops/sec | 1888 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.1",
          "candidateVersion": "0.19.0-rc.1",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "ac79aefb37786860e62f8a760a3cbef2a16a4ad8f7f4274b6f3a494074e1e550"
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
            "value": 0.187209,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 255.42 µs | 5,141.68 ops/sec | 5037 samples"
          },
          {
            "name": "card",
            "value": 0.085375,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 120.58 µs | 11,261.32 ops/sec | 11060 samples"
          },
          {
            "name": "consts",
            "value": 0.062417,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 97.46 µs | 15,134.34 ops/sec | 14687 samples"
          },
          {
            "name": "counter",
            "value": 0.389312,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 644 µs | 2,500.41 ops/sec | 2380 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.417958,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 548.54 µs | 2,374.47 ops/sec | 2323 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.23125,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 1.51 ms | 800.3 ops/sec | 787 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.22602,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 316.08 µs | 4,277.07 ops/sec | 4160 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.370937,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 470.67 µs | 2,660.8 ops/sec | 2620 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.322458,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 420.58 µs | 3,009.69 ops/sec | 2970 samples"
          },
          {
            "name": "page",
            "value": 0.1175,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 195.5 µs | 8,032.93 ops/sec | 7644 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.067521,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 1.47 ms | 926.26 ops/sec | 904 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 4.101271,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 5.53 ms | 257.5 ops/sec | 244 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.492604,
            "unit": "ms",
            "range": "±3.76%",
            "extra": "p95 1.85 ms | 1,967.92 ops/sec | 1394 samples"
          },
          {
            "name": "typography",
            "value": 0.605042,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 1.15 ms | 1,601.74 ops/sec | 1481 samples"
          },
          {
            "name": "use-memo",
            "value": 0.131667,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 192.54 µs | 7,303.72 ops/sec | 7075 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.169875,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 238.67 µs | 5,688.51 ops/sec | 5551 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.174125,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 400.25 µs | 5,405.06 ops/sec | 4862 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.230666,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 3.77 ms | 309.09 ops/sec | 308 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.109666,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 188.54 µs | 8,512.82 ops/sec | 8153 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.092062,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 1.29 ms | 912.59 ops/sec | 904 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 9.436271,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 11.1 ms | 104.06 ops/sec | 104 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1350.263729,
            "unit": "ms",
            "range": "±3.38%",
            "extra": "p95 1.49 s | 0.73 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.961583,
            "unit": "ms",
            "range": "±2.94%",
            "extra": "p95 6.57 ms | 168.26 ops/sec | 84 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.484979,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 608.38 µs | 2,033.51 ops/sec | 2008 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.685917,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 838.08 µs | 1,445.53 ops/sec | 1429 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.312291,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 422 µs | 3,092.19 ops/sec | 3041 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.529167,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 752.5 µs | 1,890.26 ops/sec | 1821 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.325271,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 426.29 µs | 2,979.61 ops/sec | 2942 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.424125,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 582 µs | 2,281.1 ops/sec | 2237 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.939542,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 1.13 ms | 1,040.04 ops/sec | 1033 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.436542,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 586.79 µs | 2,261.59 ops/sec | 2213 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.205375,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 316.58 µs | 4,639.99 ops/sec | 4484 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.301479,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 439.12 µs | 3,183.48 ops/sec | 3112 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.1405,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 233.38 µs | 6,687.52 ops/sec | 6412 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.264583,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 499.46 µs | 3,649.47 ops/sec | 3362 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.231167,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 343.04 µs | 4,186.75 ops/sec | 4051 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.34898,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 481.38 µs | 2,808.3 ops/sec | 2742 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.257145,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 368.38 µs | 3,764.63 ops/sec | 3662 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.394042,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 566.42 µs | 2,481.05 ops/sec | 2397 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.152,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 440.21 µs | 6,017.22 ops/sec | 5144 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.231292,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 347.33 µs | 4,133.29 ops/sec | 4021 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.086708,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 137.96 µs | 10,864.87 ops/sec | 10527 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.437854,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 671 µs | 2,184.2 ops/sec | 2104 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.265583,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 425.21 µs | 3,657.72 ops/sec | 3480 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.368208,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 532.58 µs | 2,611.84 ops/sec | 2543 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.304167,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 410.75 µs | 3,176.63 ops/sec | 3130 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.219646,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 306.58 µs | 4,423.46 ops/sec | 4314 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.24148,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 337.08 µs | 4,003.46 ops/sec | 3920 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.20975,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 319.63 µs | 4,581.84 ops/sec | 4475 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.32873,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 414.42 µs | 2,949.99 ops/sec | 2922 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.320855,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 447.71 µs | 2,995.22 ops/sec | 2948 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.233125,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 351.25 µs | 4,171.46 ops/sec | 4026 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.337667,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 472.71 µs | 2,832.16 ops/sec | 2786 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.20175,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 267.33 µs | 4,774.06 ops/sec | 4709 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.208125,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 281.25 µs | 4,629.43 ops/sec | 4560 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.28575,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 375.04 µs | 3,371.85 ops/sec | 3335 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.128166,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 192.79 µs | 7,402.54 ops/sec | 7225 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.21027,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 306.58 µs | 4,544.76 ops/sec | 4440 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.20025,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 286.33 µs | 4,784.39 ops/sec | 4695 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.201334,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 285.38 µs | 4,767.49 ops/sec | 4681 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.309855,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 509.71 µs | 3,130.6 ops/sec | 2954 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.393334,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 553.83 µs | 2,444.68 ops/sec | 2391 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.135625,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 2.57 ms | 461.98 ops/sec | 458 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.609021,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 2.92 ms | 380.86 ops/sec | 380 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.3105,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 431.79 µs | 3,087.76 ops/sec | 3031 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.2",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "7d9b3538457555b539e2c6394032b052eae38eb052960429054a625b0feee759"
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
            "value": 0.248708,
            "unit": "ms",
            "range": "±2.42%",
            "extra": "p95 526.54 µs | 3,814.01 ops/sec | 3345 samples"
          },
          {
            "name": "card",
            "value": 0.097958,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 380.92 µs | 9,084.35 ops/sec | 7199 samples"
          },
          {
            "name": "consts",
            "value": 0.070875,
            "unit": "ms",
            "range": "±2.48%",
            "extra": "p95 357.75 µs | 12,378.6 ops/sec | 8754 samples"
          },
          {
            "name": "counter",
            "value": 0.521229,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 1.41 ms | 1,902.6 ops/sec | 1576 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.676375,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 1.29 ms | 1,481.17 ops/sec | 1335 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.094188,
            "unit": "ms",
            "range": "±4.03%",
            "extra": "p95 4.53 ms | 464.85 ops/sec | 418 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.312626,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 948.21 µs | 3,086.62 ops/sec | 2534 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.527021,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 888.25 µs | 1,895.55 ops/sec | 1736 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.48125,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 1.46 ms | 1,997.21 ops/sec | 1639 samples"
          },
          {
            "name": "page",
            "value": 0.133958,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 621.5 µs | 6,625.81 ops/sec | 4872 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.487771,
            "unit": "ms",
            "range": "±4.35%",
            "extra": "p95 3.68 ms | 671.13 ops/sec | 566 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.455,
            "unit": "ms",
            "range": "±4.49%",
            "extra": "p95 4.09 ms | 645.02 ops/sec | 534 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.435792,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 1.38 ms | 2,159.23 ops/sec | 1734 samples"
          },
          {
            "name": "typography",
            "value": 0.823417,
            "unit": "ms",
            "range": "±2.77%",
            "extra": "p95 1.94 ms | 1,209.05 ops/sec | 1033 samples"
          },
          {
            "name": "use-memo",
            "value": 0.178188,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 532.21 µs | 5,243.51 ops/sec | 4300 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.191042,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 444.5 µs | 4,872.89 ops/sec | 4314 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.181042,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 431.87 µs | 5,066.67 ops/sec | 4505 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.676229,
            "unit": "ms",
            "range": "±3.03%",
            "extra": "p95 5.77 ms | 268.46 ops/sec | 258 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.127166,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 323.88 µs | 7,281.85 ops/sec | 6324 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.221438,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 1.97 ms | 800.33 ops/sec | 754 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.023,
            "unit": "ms",
            "range": "±4.89%",
            "extra": "p95 21.69 ms | 75.41 ops/sec | 73 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1553.190458,
            "unit": "ms",
            "range": "±5.16%",
            "extra": "p95 1.7 s | 0.65 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.847834,
            "unit": "ms",
            "range": "±5.70%",
            "extra": "p95 9.21 ms | 167.83 ops/sec | 81 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.463458,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 802.71 µs | 2,022.42 ops/sec | 1907 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.884271,
            "unit": "ms",
            "range": "±3.19%",
            "extra": "p95 2.36 ms | 1,091.53 ops/sec | 948 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.308042,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 526.5 µs | 3,070.63 ops/sec | 2909 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.427146,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 651.08 µs | 2,241.17 ops/sec | 2176 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.312666,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 455 µs | 3,049.77 ops/sec | 2939 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.435125,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 708.83 µs | 2,178.17 ops/sec | 2079 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.015,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 1.49 ms | 962.82 ops/sec | 928 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.551917,
            "unit": "ms",
            "range": "±9.23%",
            "extra": "p95 1.97 ms | 1,671.62 ops/sec | 1177 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.216417,
            "unit": "ms",
            "range": "±3.76%",
            "extra": "p95 446.33 µs | 4,345 ops/sec | 3721 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.398396,
            "unit": "ms",
            "range": "±3.64%",
            "extra": "p95 1.44 ms | 2,340.48 ops/sec | 1848 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.165354,
            "unit": "ms",
            "range": "±4.25%",
            "extra": "p95 699.46 µs | 5,622.67 ops/sec | 4332 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.268625,
            "unit": "ms",
            "range": "±4.40%",
            "extra": "p95 730 µs | 3,448.07 ops/sec | 2904 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.255,
            "unit": "ms",
            "range": "±2.31%",
            "extra": "p95 713.67 µs | 3,613.05 ops/sec | 3096 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.418208,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 944.71 µs | 2,226.63 ops/sec | 1997 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.321896,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 751.63 µs | 2,916.78 ops/sec | 2586 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.482333,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 994.75 µs | 1,982.33 ops/sec | 1818 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.177416,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 410.08 µs | 5,410.65 ops/sec | 4764 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.302896,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 587.13 µs | 3,161.11 ops/sec | 2860 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.104583,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 206.29 µs | 9,108.01 ops/sec | 8200 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.542583,
            "unit": "ms",
            "range": "±3.55%",
            "extra": "p95 1.73 ms | 1,708.33 ops/sec | 1435 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.228084,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 634.79 µs | 4,045.94 ops/sec | 3469 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.441625,
            "unit": "ms",
            "range": "±2.83%",
            "extra": "p95 1.42 ms | 2,096.65 ops/sec | 1777 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.383,
            "unit": "ms",
            "range": "±3.10%",
            "extra": "p95 1.33 ms | 2,468.74 ops/sec | 2038 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.255333,
            "unit": "ms",
            "range": "±2.06%",
            "extra": "p95 564.54 µs | 3,696.78 ops/sec | 3261 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.271041,
            "unit": "ms",
            "range": "±2.59%",
            "extra": "p95 842.71 µs | 3,412.57 ops/sec | 2876 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.273,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 547.29 µs | 3,572.27 ops/sec | 3153 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.378292,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 764.29 µs | 2,482.56 ops/sec | 2227 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.3735,
            "unit": "ms",
            "range": "±3.28%",
            "extra": "p95 732.21 µs | 2,526.28 ops/sec | 2236 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.257562,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 637.92 µs | 3,635.97 ops/sec | 3122 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.433125,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 893.67 µs | 2,222.45 ops/sec | 2002 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.255208,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 579.17 µs | 3,697.78 ops/sec | 3213 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.281167,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 777.12 µs | 3,329.56 ops/sec | 2741 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.389687,
            "unit": "ms",
            "range": "±2.60%",
            "extra": "p95 952.33 µs | 2,439.48 ops/sec | 2098 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.166958,
            "unit": "ms",
            "range": "±2.14%",
            "extra": "p95 535.17 µs | 5,653.49 ops/sec | 4715 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.27375,
            "unit": "ms",
            "range": "±1.91%",
            "extra": "p95 586.25 µs | 3,510.15 ops/sec | 3118 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.290417,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 809.75 µs | 3,211.56 ops/sec | 2731 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.300563,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 1.14 ms | 3,129.63 ops/sec | 2362 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.400667,
            "unit": "ms",
            "range": "±2.62%",
            "extra": "p95 1.2 ms | 2,435.99 ops/sec | 1987 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.567667,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 1.14 ms | 1,829.9 ops/sec | 1582 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.470896,
            "unit": "ms",
            "range": "±3.49%",
            "extra": "p95 5.94 ms | 291.74 ops/sec | 270 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.330833,
            "unit": "ms",
            "range": "±4.07%",
            "extra": "p95 7.75 ms | 226.14 ops/sec | 211 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.404729,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 1.28 ms | 2,265.31 ops/sec | 1868 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "f697f06dc445e9414fe9328b292543edfc2dc1d5a513fea369d26a10f1839559"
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
            "value": 0.19175,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 313.92 µs | 4,995.56 ops/sec | 4677 samples"
          },
          {
            "name": "card",
            "value": 0.085792,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 109.21 µs | 11,259.17 ops/sec | 10829 samples"
          },
          {
            "name": "consts",
            "value": 0.062333,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 77.79 µs | 15,572.9 ops/sec | 15132 samples"
          },
          {
            "name": "counter",
            "value": 0.319041,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 435.71 µs | 3,065.81 ops/sec | 3002 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.322666,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 514.12 µs | 2,914.37 ops/sec | 2840 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.006666,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.28 ms | 962.92 ops/sec | 950 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.224291,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 261.67 µs | 4,529.14 ops/sec | 4443 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.314583,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 421.04 µs | 3,039.98 ops/sec | 2995 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.28625,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 331.54 µs | 3,408.4 ops/sec | 3389 samples"
          },
          {
            "name": "page",
            "value": 0.099458,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 118.21 µs | 9,756.11 ops/sec | 9672 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.900583,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 1.1 ms | 1,104.02 ops/sec | 1091 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.817605,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 1.08 ms | 1,184.88 ops/sec | 1170 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.255042,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 483.79 µs | 3,551.98 ops/sec | 3367 samples"
          },
          {
            "name": "typography",
            "value": 0.526979,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 700.5 µs | 1,983.07 ops/sec | 1922 samples"
          },
          {
            "name": "use-memo",
            "value": 0.10525,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 118.42 µs | 9,309.58 ops/sec | 9237 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.142417,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 199.58 µs | 6,634.05 ops/sec | 6502 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.155042,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 194.04 µs | 6,416.3 ops/sec | 6265 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.580271,
            "unit": "ms",
            "range": "±4.42%",
            "extra": "p95 3.29 ms | 389.52 ops/sec | 366 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.11175,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 176.12 µs | 8,805.05 ops/sec | 8339 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.178583,
            "unit": "ms",
            "range": "±1.98%",
            "extra": "p95 1.84 ms | 831.98 ops/sec | 796 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.128125,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 10.82 ms | 105.77 ops/sec | 104 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1344.055875,
            "unit": "ms",
            "range": "±4.43%",
            "extra": "p95 1.44 s | 0.75 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.74175,
            "unit": "ms",
            "range": "±4.84%",
            "extra": "p95 6.44 ms | 198.16 ops/sec | 96 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.478625,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 685.04 µs | 2,071.03 ops/sec | 1987 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.746417,
            "unit": "ms",
            "range": "±1.38%",
            "extra": "p95 996.17 µs | 1,367.43 ops/sec | 1310 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.278188,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 457.08 µs | 3,397.7 ops/sec | 3254 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.351167,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 396.04 µs | 2,795.55 ops/sec | 2786 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.279459,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 395.25 µs | 3,369.85 ops/sec | 3277 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.411958,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 509.58 µs | 2,463.7 ops/sec | 2412 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.930833,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.3 ms | 1,040.96 ops/sec | 1014 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.408687,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 491.04 µs | 2,443.93 ops/sec | 2408 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.188083,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 229.58 µs | 5,276.38 ops/sec | 5186 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.300251,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 358.58 µs | 3,296.19 ops/sec | 3242 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.143708,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 276.21 µs | 6,738.76 ops/sec | 6117 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.188083,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 241.54 µs | 5,109.38 ops/sec | 5035 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.207625,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 310.87 µs | 4,823.51 ops/sec | 4627 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.312187,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 416.29 µs | 3,108.75 ops/sec | 3046 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.203042,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 266.25 µs | 4,687.15 ops/sec | 4629 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.314375,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 491 µs | 3,028.43 ops/sec | 2905 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.114834,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 124.96 µs | 8,595.84 ops/sec | 8569 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.234667,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 320.29 µs | 4,206.86 ops/sec | 4083 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.0775,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 100.75 µs | 12,273.23 ops/sec | 12012 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.400125,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 499.25 µs | 2,497.93 ops/sec | 2447 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.220792,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 309.5 µs | 4,458.36 ops/sec | 4251 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.370791,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 490 µs | 2,754.07 ops/sec | 2677 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.287375,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 381.46 µs | 3,380.35 ops/sec | 3309 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.229375,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 453.67 µs | 4,149.36 ops/sec | 3751 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.254687,
            "unit": "ms",
            "range": "±2.37%",
            "extra": "p95 519.58 µs | 3,703.71 ops/sec | 3312 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.213459,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 345.25 µs | 4,578.91 ops/sec | 4307 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.332333,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 464.21 µs | 2,909.73 ops/sec | 2813 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.349,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 633.75 µs | 2,791.2 ops/sec | 2506 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.226687,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 354.58 µs | 4,280.66 ops/sec | 4044 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.369542,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 642.08 µs | 2,588.92 ops/sec | 2427 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.227583,
            "unit": "ms",
            "range": "±4.48%",
            "extra": "p95 359.38 µs | 4,369 ops/sec | 3971 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.220417,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 315.17 µs | 4,467.47 ops/sec | 4328 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.305333,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 456.96 µs | 3,183.74 ops/sec | 3057 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.135333,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 186 µs | 7,212.17 ops/sec | 7023 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.200229,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 267 µs | 4,831.88 ops/sec | 4696 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.248917,
            "unit": "ms",
            "range": "±4.25%",
            "extra": "p95 1.52 ms | 3,459.71 ops/sec | 2321 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.24925,
            "unit": "ms",
            "range": "±3.19%",
            "extra": "p95 919.92 µs | 3,690.71 ops/sec | 2901 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.312833,
            "unit": "ms",
            "range": "±3.18%",
            "extra": "p95 913.5 µs | 2,926.15 ops/sec | 2463 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.4535,
            "unit": "ms",
            "range": "±1.94%",
            "extra": "p95 780.17 µs | 2,089.04 ops/sec | 1955 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.146896,
            "unit": "ms",
            "range": "±2.74%",
            "extra": "p95 3.85 ms | 447.52 ops/sec | 426 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.784729,
            "unit": "ms",
            "range": "±4.14%",
            "extra": "p95 5.75 ms | 354.89 ops/sec | 322 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.359625,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 700.83 µs | 2,620.84 ops/sec | 2430 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "f697f06dc445e9414fe9328b292543edfc2dc1d5a513fea369d26a10f1839559"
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
            "value": 0.18425,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 254.25 µs | 5,201.18 ops/sec | 4981 samples"
          },
          {
            "name": "card",
            "value": 0.082709,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 91.87 µs | 11,953.57 ops/sec | 11870 samples"
          },
          {
            "name": "consts",
            "value": 0.0595,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 67.38 µs | 16,628.71 ops/sec | 16494 samples"
          },
          {
            "name": "counter",
            "value": 0.299791,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 332.08 µs | 3,313.78 ops/sec | 3299 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.353167,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 441.5 µs | 2,743.88 ops/sec | 2715 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.033125,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 1.24 ms | 945.79 ops/sec | 934 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.214937,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 281.29 µs | 4,513.75 ops/sec | 4442 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.321896,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 355.25 µs | 3,064.72 ops/sec | 3052 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.294104,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 329 µs | 3,355.49 ops/sec | 3336 samples"
          },
          {
            "name": "page",
            "value": 0.102875,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 114.21 µs | 9,626.24 ops/sec | 9562 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.838771,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 957.21 µs | 1,183.69 ops/sec | 1180 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.822625,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 934.17 µs | 1,204.95 ops/sec | 1202 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.276292,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 300.75 µs | 3,578.51 ops/sec | 3568 samples"
          },
          {
            "name": "typography",
            "value": 0.492833,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 651.25 µs | 1,990.78 ops/sec | 1948 samples"
          },
          {
            "name": "use-memo",
            "value": 0.115709,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 149.71 µs | 8,282.13 ops/sec | 8075 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1525,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 180.71 µs | 6,393.77 ops/sec | 6340 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.142667,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 155.67 µs | 6,948.88 ops/sec | 6920 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.262542,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 2.43 ms | 439.01 ops/sec | 439 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.102,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 113.04 µs | 9,687.83 ops/sec | 9638 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.910958,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 1.03 ms | 1,087.1 ops/sec | 1085 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 7.692667,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 8.22 ms | 129.82 ops/sec | 130 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1215.174416,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 1.32 s | 0.81 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.810229,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 5.45 ms | 204.56 ops/sec | 102 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.418813,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 479.54 µs | 2,355.9 ops/sec | 2346 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.565729,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 638.29 µs | 1,749.22 ops/sec | 1744 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.282666,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 313 µs | 3,504.09 ops/sec | 3491 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.384667,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 464.92 µs | 2,549.69 ops/sec | 2532 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.296125,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 333.38 µs | 3,332.59 ops/sec | 3320 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.39875,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 513.17 µs | 2,456.69 ops/sec | 2423 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.887541,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 994.33 µs | 1,114.87 ops/sec | 1113 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.369708,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 462.12 µs | 2,631.72 ops/sec | 2607 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.17725,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 200.75 µs | 5,550.15 ops/sec | 5512 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.270708,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 312.33 µs | 3,642.36 ops/sec | 3620 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.123709,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 138.75 µs | 7,993.15 ops/sec | 7940 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.20075,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 222.96 µs | 4,928.12 ops/sec | 4900 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.193375,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 211.38 µs | 5,130.57 ops/sec | 5105 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.293667,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 384.42 µs | 3,272.81 ops/sec | 3227 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.218334,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 259.25 µs | 4,483.92 ops/sec | 4453 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.336041,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 429.46 µs | 2,896.72 ops/sec | 2863 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.125458,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 139 µs | 7,892.37 ops/sec | 7852 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.207375,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 228.67 µs | 4,770.31 ops/sec | 4744 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.080708,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 88.25 µs | 12,329.1 ops/sec | 12273 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.376333,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 420.87 µs | 2,624.88 ops/sec | 2615 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.198708,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 217.21 µs | 4,971.62 ops/sec | 4953 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.316541,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 353.46 µs | 3,120.87 ops/sec | 3108 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.299083,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 382.08 µs | 3,264 ops/sec | 3221 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.208833,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 277.87 µs | 4,662.29 ops/sec | 4574 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.221792,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 269 µs | 4,388.97 ops/sec | 4340 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.19375,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 213 µs | 5,090.12 ops/sec | 5069 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.320667,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 356.87 µs | 3,077.69 ops/sec | 3063 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.302916,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 341.12 µs | 3,253.64 ops/sec | 3238 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.195458,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 214.33 µs | 5,064.51 ops/sec | 5042 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.321167,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 358.17 µs | 3,080.29 ops/sec | 3065 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.195209,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 234.79 µs | 4,982.13 ops/sec | 4937 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.203875,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 259.04 µs | 4,752.74 ops/sec | 4696 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.297875,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 373.62 µs | 3,273.57 ops/sec | 3238 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.124667,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 137.88 µs | 7,930.54 ops/sec | 7893 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.195917,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 217.33 µs | 5,042.3 ops/sec | 5016 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.191792,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 209.83 µs | 5,164.97 ops/sec | 5137 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.189666,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 209.63 µs | 5,217.93 ops/sec | 5190 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.251666,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 351.08 µs | 3,817.86 ops/sec | 3687 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.353937,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 405.25 µs | 2,779.63 ops/sec | 2758 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.081333,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 2.38 ms | 485.32 ops/sec | 481 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.250625,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 2.78 ms | 431.56 ops/sec | 429 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.285583,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 360.63 µs | 3,414.19 ops/sec | 3381 samples"
          }
        ],
        "release": {
          "ref": "fix_sx-prop-is-skipped-for-compiled-jsx-shorthand",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "ffcf5863ae5ab6425edbcf3d9202ea44b2f195ac92ee60840cabb5120c346292"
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
            "value": 0.182833,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 219.25 µs | 5,338.43 ops/sec | 5263 samples"
          },
          {
            "name": "card",
            "value": 0.083292,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 98.29 µs | 11,813.15 ops/sec | 11710 samples"
          },
          {
            "name": "consts",
            "value": 0.064125,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 99.54 µs | 14,653.3 ops/sec | 14011 samples"
          },
          {
            "name": "counter",
            "value": 0.303125,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 346.17 µs | 3,261.3 ops/sec | 3244 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.363083,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 474.25 µs | 2,672.33 ops/sec | 2635 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.034417,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 1.43 ms | 937.99 ops/sec | 923 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.201792,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 229.92 µs | 4,880.33 ops/sec | 4844 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.326416,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 375.08 µs | 3,023.42 ops/sec | 3009 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.297333,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 342.38 µs | 3,320.37 ops/sec | 3305 samples"
          },
          {
            "name": "page",
            "value": 0.103334,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 120.5 µs | 9,511.37 ops/sec | 9413 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.86025,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 1.14 ms | 1,104.81 ops/sec | 1089 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.835312,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 1 ms | 1,165.96 ops/sec | 1160 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.291041,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 374.83 µs | 3,346.13 ops/sec | 3298 samples"
          },
          {
            "name": "typography",
            "value": 0.444083,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 594.25 µs | 2,154.04 ops/sec | 2113 samples"
          },
          {
            "name": "use-memo",
            "value": 0.115083,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 156.29 µs | 8,276.65 ops/sec | 7972 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.150334,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 168.67 µs | 6,557.69 ops/sec | 6512 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.142875,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 159.79 µs | 6,933.45 ops/sec | 6899 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.271375,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 2.44 ms | 440.26 ops/sec | 440 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.101709,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 113.12 µs | 9,750.35 ops/sec | 9692 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.068854,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 1.24 ms | 948.69 ops/sec | 940 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 7.701479,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 8.23 ms | 130.09 ops/sec | 130 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1220.181833,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 1.38 s | 0.81 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.730938,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 5.03 ms | 211.59 ops/sec | 106 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.423291,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 483.58 µs | 2,330.48 ops/sec | 2313 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.570833,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 666.5 µs | 1,725.41 ops/sec | 1718 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.283416,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 319.71 µs | 3,478.19 ops/sec | 3465 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.442521,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 581.17 µs | 2,260.24 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.303791,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 400.67 µs | 3,163.73 ops/sec | 3125 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.37475,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 432.12 µs | 2,632.98 ops/sec | 2622 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.889583,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 975 µs | 1,114.32 ops/sec | 1113 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.361833,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 418 µs | 2,718.74 ops/sec | 2706 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.177958,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 195.96 µs | 5,548.82 ops/sec | 5523 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.272416,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 306.5 µs | 3,617.69 ops/sec | 3601 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.124208,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 138.54 µs | 7,951.64 ops/sec | 7912 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.206291,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 267.5 µs | 4,668.15 ops/sec | 4612 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.195292,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 219 µs | 5,045.35 ops/sec | 5012 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.308604,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 398.67 µs | 3,155.11 ops/sec | 3112 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.218834,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 244.83 µs | 4,502.18 ops/sec | 4480 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.318958,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 361.08 µs | 3,087.87 ops/sec | 3073 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.124334,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 138.38 µs | 7,964.96 ops/sec | 7929 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.2075,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 233.79 µs | 4,765.2 ops/sec | 4739 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.081041,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 90.17 µs | 12,244.5 ops/sec | 12181 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.376459,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 420.04 µs | 2,633.71 ops/sec | 2625 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.233062,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 356.54 µs | 4,163.93 ops/sec | 4040 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.329729,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 436.83 µs | 2,941.48 ops/sec | 2898 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.280958,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 317.04 µs | 3,504.89 ops/sec | 3491 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.196958,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 231.33 µs | 4,970.32 ops/sec | 4930 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.219,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 246.79 µs | 4,500.05 ops/sec | 4479 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.195542,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 219.25 µs | 5,043.92 ops/sec | 5019 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.322,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 359.04 µs | 3,074.75 ops/sec | 3062 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.305208,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 343.21 µs | 3,232.71 ops/sec | 3215 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.201459,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 252.58 µs | 4,793.62 ops/sec | 4737 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.324542,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 364.71 µs | 3,052.34 ops/sec | 3038 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.204375,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 260.21 µs | 4,733.92 ops/sec | 4659 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.203083,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 226.25 µs | 4,860.64 ops/sec | 4835 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.280667,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 321.04 µs | 3,515.08 ops/sec | 3498 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.12475,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 138.42 µs | 7,954.22 ops/sec | 7916 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.197125,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 220.96 µs | 5,018.87 ops/sec | 4993 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.192792,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 214.63 µs | 5,123.45 ops/sec | 5097 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.191167,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 224.13 µs | 5,144.95 ops/sec | 5103 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.311979,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 656.12 µs | 3,102.97 ops/sec | 2726 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.383709,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 502.33 µs | 2,541.45 ops/sec | 2495 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.853979,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 2.01 ms | 536.19 ops/sec | 536 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.274416,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 2.56 ms | 433.53 ops/sec | 433 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.284833,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 323.38 µs | 3,459.06 ops/sec | 3446 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.3",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "c04899d917260fbb2a390d45b21cd14d2cde1a75a3d1e326e39832f42c34618d"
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
            "value": 0.164959,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 193.67 µs | 5,904.31 ops/sec | 5853 samples"
          },
          {
            "name": "card",
            "value": 0.07625,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 82.25 µs | 12,974.69 ops/sec | 12930 samples"
          },
          {
            "name": "consts",
            "value": 0.054542,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 56.04 µs | 18,209.98 ops/sec | 18159 samples"
          },
          {
            "name": "counter",
            "value": 0.273666,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 286.62 µs | 3,621.37 ops/sec | 3616 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.313292,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 328.33 µs | 3,166.42 ops/sec | 3163 samples"
          },
          {
            "name": "global-tokens",
            "value": 0.932083,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 1.1 ms | 1,047.82 ops/sec | 1039 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.183916,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 220.21 µs | 5,275.37 ops/sec | 5240 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.298041,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 334.29 µs | 3,302.47 ops/sec | 3294 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.296063,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 370.63 µs | 3,298.83 ops/sec | 3248 samples"
          },
          {
            "name": "page",
            "value": 0.095292,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 102.29 µs | 10,388.11 ops/sec | 10356 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.767042,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 806.92 µs | 1,294.04 ops/sec | 1293 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.744604,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 774.83 µs | 1,334.7 ops/sec | 1334 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.253417,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 265.08 µs | 3,912.85 ops/sec | 3908 samples"
          },
          {
            "name": "typography",
            "value": 0.400542,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 420.29 µs | 2,474.55 ops/sec | 2471 samples"
          },
          {
            "name": "use-memo",
            "value": 0.104792,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 110.42 µs | 9,481.99 ops/sec | 9467 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.153666,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 182.96 µs | 6,445.83 ops/sec | 6369 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.118208,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 144.87 µs | 8,142.21 ops/sec | 8081 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 1.853521,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 1.97 ms | 536.14 ops/sec | 536 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.094292,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 100.37 µs | 10,516.14 ops/sec | 10488 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.831417,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 864.42 µs | 1,195.18 ops/sec | 1195 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 6.825666,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 7.17 ms | 145.62 ops/sec | 146 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1154.1885,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 1.23 s | 0.87 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.539834,
            "unit": "ms",
            "range": "±3.12%",
            "extra": "p95 7.11 ms | 180.35 ops/sec | 89 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.4205,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 506.79 µs | 2,328.29 ops/sec | 2310 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.633291,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 827.75 µs | 1,576.14 ops/sec | 1545 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.279937,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 334.04 µs | 3,507.29 ops/sec | 3472 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.380146,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 558.79 µs | 2,524.35 ops/sec | 2424 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.3545,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 530.29 µs | 2,808.75 ops/sec | 2678 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.454792,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 654.37 µs | 2,149.41 ops/sec | 2093 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.105708,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 1.49 ms | 895.36 ops/sec | 877 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.463041,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 756.08 µs | 2,093.43 ops/sec | 1971 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.21775,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 351.38 µs | 4,410.36 ops/sec | 4262 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.300833,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 379.38 µs | 3,271.51 ops/sec | 3230 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.148125,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 215.71 µs | 6,661.16 ops/sec | 6478 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.241334,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 328.08 µs | 4,118.18 ops/sec | 4014 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.2355,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 287.75 µs | 4,312 ops/sec | 4233 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.346021,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 459.96 µs | 2,964.96 ops/sec | 2874 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.266854,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 352.29 µs | 3,732.32 ops/sec | 3640 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.386792,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 515.96 µs | 2,656.9 ops/sec | 2565 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.14575,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 209.88 µs | 6,799.95 ops/sec | 6617 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.254021,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 381.5 µs | 3,827.87 ops/sec | 3720 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.102625,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 203.29 µs | 9,244.86 ops/sec | 8517 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.411917,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 478.12 µs | 2,409.75 ops/sec | 2391 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.215416,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 238.04 µs | 4,607.67 ops/sec | 4567 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.353271,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 447.08 µs | 2,812.77 ops/sec | 2754 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.304729,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 337.04 µs | 3,273.27 ops/sec | 3254 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.221625,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 275.83 µs | 4,483.18 ops/sec | 4425 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.248708,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 280.29 µs | 4,047.52 ops/sec | 4012 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.22375,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 315.54 µs | 4,353.23 ops/sec | 4256 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.36327,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 494.42 µs | 2,679.6 ops/sec | 2630 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.368208,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 503.88 µs | 2,640.68 ops/sec | 2591 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.229583,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 253 µs | 4,382.36 ops/sec | 4350 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.367,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 406.79 µs | 2,717.47 ops/sec | 2695 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.2115,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 234.75 µs | 4,714.14 ops/sec | 4684 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.211291,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 245.21 µs | 4,646.63 ops/sec | 4547 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.293854,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 389.17 µs | 3,354.75 ops/sec | 3306 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.127625,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 151.29 µs | 7,704.21 ops/sec | 7620 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.227,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 340.5 µs | 4,302.25 ops/sec | 4169 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.234,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 639.67 µs | 3,999.06 ops/sec | 3465 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.205479,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 239.92 µs | 4,828.3 ops/sec | 4714 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.272521,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 444.33 µs | 3,538.76 ops/sec | 3360 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.407125,
            "unit": "ms",
            "range": "±2.40%",
            "extra": "p95 1.01 ms | 2,288.4 ops/sec | 2033 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.04075,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 2.29 ms | 485.99 ops/sec | 483 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.750334,
            "unit": "ms",
            "range": "±2.85%",
            "extra": "p95 4.35 ms | 352.62 ops/sec | 339 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.324709,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 445.83 µs | 3,001.12 ops/sec | 2909 samples"
          }
        ],
        "release": {
          "ref": "fix_benchmarks",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.19.0-rc.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "f5eaf37d138b450851b4ff9646bba365d015f216f0fdddc4b79a945fb2f6b1fc"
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
            "value": 0.212042,
            "unit": "ms",
            "range": "±2.00%",
            "extra": "p95 465.71 µs | 4,402.84 ops/sec | 3905 samples"
          },
          {
            "name": "card",
            "value": 0.090542,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 174 µs | 10,539.34 ops/sec | 9562 samples"
          },
          {
            "name": "consts",
            "value": 0.072584,
            "unit": "ms",
            "range": "±3.01%",
            "extra": "p95 249.71 µs | 12,836.69 ops/sec | 10265 samples"
          },
          {
            "name": "counter",
            "value": 0.336563,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 622.42 µs | 2,813.28 ops/sec | 2598 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.355208,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 475.88 µs | 2,748.54 ops/sec | 2710 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.170417,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 1.78 ms | 833.97 ops/sec | 809 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.200375,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 323.79 µs | 4,765.92 ops/sec | 4493 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.395667,
            "unit": "ms",
            "range": "±2.67%",
            "extra": "p95 1.1 ms | 2,329.89 ops/sec | 2008 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.389917,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 1.26 ms | 2,328.24 ops/sec | 1904 samples"
          },
          {
            "name": "page",
            "value": 0.119,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 215.29 µs | 8,065.29 ops/sec | 7500 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.872854,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 1.13 ms | 1,112.56 ops/sec | 1092 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.847271,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 1.1 ms | 1,150.43 ops/sec | 1136 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.29225,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 414.25 µs | 3,332.03 ops/sec | 3247 samples"
          },
          {
            "name": "typography",
            "value": 0.461375,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 625.58 µs | 2,104.08 ops/sec | 2057 samples"
          },
          {
            "name": "use-memo",
            "value": 0.122833,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 169.13 µs | 7,899.48 ops/sec | 7636 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.1475,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 215 µs | 6,579.32 ops/sec | 6350 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.122708,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 196.54 µs | 7,658.78 ops/sec | 7323 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.972354,
            "unit": "ms",
            "range": "±4.98%",
            "extra": "p95 6.74 ms | 320.29 ops/sec | 280 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.102416,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 226.42 µs | 8,951.36 ops/sec | 8016 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.809209,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 1.47 ms | 1,165.86 ops/sec | 1069 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 8.914625,
            "unit": "ms",
            "range": "±6.63%",
            "extra": "p95 17.94 ms | 104.26 ops/sec | 97 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1638.836104,
            "unit": "ms",
            "range": "±6.01%",
            "extra": "p95 1.88 s | 0.61 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 10.916209,
            "unit": "ms",
            "range": "±11.55%",
            "extra": "p95 18.65 ms | 103.42 ops/sec | 45 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.490417,
            "unit": "ms",
            "range": "±4.26%",
            "extra": "p95 2.24 ms | 1,800.05 ops/sec | 1321 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.59725,
            "unit": "ms",
            "range": "±4.14%",
            "extra": "p95 2.53 ms | 1,496 ops/sec | 1197 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.286916,
            "unit": "ms",
            "range": "±3.03%",
            "extra": "p95 1.24 ms | 3,167.2 ops/sec | 2547 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.37725,
            "unit": "ms",
            "range": "±3.07%",
            "extra": "p95 1.16 ms | 2,470.07 ops/sec | 2120 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.315042,
            "unit": "ms",
            "range": "±2.95%",
            "extra": "p95 1.25 ms | 2,911.33 ops/sec | 2426 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.423208,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 665.42 µs | 2,271.25 ops/sec | 2157 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.071416,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 1.6 ms | 899.31 ops/sec | 867 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.361,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 1.14 ms | 2,596.7 ops/sec | 2233 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.211791,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 492.71 µs | 4,420.29 ops/sec | 3831 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.312,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 937.92 µs | 2,930.88 ops/sec | 2441 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.140333,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 213.54 µs | 6,949.12 ops/sec | 6701 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.219459,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 329.83 µs | 4,416.33 ops/sec | 4130 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.200875,
            "unit": "ms",
            "range": "±3.42%",
            "extra": "p95 657.33 µs | 4,617.27 ops/sec | 3786 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.338708,
            "unit": "ms",
            "range": "±3.32%",
            "extra": "p95 1.39 ms | 2,709.52 ops/sec | 2179 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.237479,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 404.96 µs | 3,972.78 ops/sec | 3598 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.336333,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 589.67 µs | 2,817.64 ops/sec | 2570 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.116042,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 224.87 µs | 8,058.1 ops/sec | 7284 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.198584,
            "unit": "ms",
            "range": "±3.54%",
            "extra": "p95 747.79 µs | 4,625.51 ops/sec | 3783 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.105041,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 543.08 µs | 7,919.02 ops/sec | 4921 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.393292,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 783.25 µs | 2,422.93 ops/sec | 2225 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.208375,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 714.71 µs | 4,441.93 ops/sec | 3707 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.332396,
            "unit": "ms",
            "range": "±4.98%",
            "extra": "p95 1.34 ms | 2,758.55 ops/sec | 2186 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.280604,
            "unit": "ms",
            "range": "±4.89%",
            "extra": "p95 824.08 µs | 3,333.01 ops/sec | 2766 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.209333,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 277.75 µs | 4,683.21 ops/sec | 4551 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.229979,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 381.83 µs | 4,164.65 ops/sec | 3872 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.201375,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 246.62 µs | 4,880.79 ops/sec | 4809 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.322333,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 418.54 µs | 3,028.95 ops/sec | 2971 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.419229,
            "unit": "ms",
            "range": "±3.84%",
            "extra": "p95 1.62 ms | 2,090.27 ops/sec | 1580 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.219104,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 673.33 µs | 4,188.63 ops/sec | 3532 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.354021,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 617 µs | 2,684.79 ops/sec | 2490 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.20475,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 286.33 µs | 4,725.19 ops/sec | 4483 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.210625,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 319.04 µs | 4,569.51 ops/sec | 4359 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 7.407125,
            "unit": "ms",
            "range": "±1.85%",
            "extra": "p95 9.21 ms | 133.6 ops/sec | 133 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.287208,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 370.5 µs | 3,420.23 ops/sec | 3353 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.13548,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 163.08 µs | 7,299.82 ops/sec | 7152 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.200916,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 246.87 µs | 4,894.19 ops/sec | 4799 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.233625,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 682.75 µs | 3,963.5 ops/sec | 3367 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.212791,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 405.38 µs | 4,455.26 ops/sec | 4088 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.259583,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 628.25 µs | 3,622.03 ops/sec | 3160 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.354416,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 534.5 µs | 2,701.65 ops/sec | 2531 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.775188,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 2.52 ms | 542 ops/sec | 528 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.120834,
            "unit": "ms",
            "range": "±2.14%",
            "extra": "p95 2.8 ms | 455.66 ops/sec | 445 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.279583,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 371.79 µs | 3,498.44 ops/sec | 3305 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.4",
          "candidateVersion": "0.19.0-rc.4",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "1f5d1f6df9a8b079fd2361bb5047ae48ab8abec36f9b860a09946c176b084599"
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
            "value": 0.176417,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 235.58 µs | 5,597.28 ops/sec | 5421 samples"
          },
          {
            "name": "card",
            "value": 0.071959,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 82.25 µs | 13,533.24 ops/sec | 13385 samples"
          },
          {
            "name": "consts",
            "value": 0.053291,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 60.08 µs | 18,378.77 ops/sec | 18269 samples"
          },
          {
            "name": "counter",
            "value": 0.247375,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 299.04 µs | 3,924.48 ops/sec | 3894 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.342355,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 463.63 µs | 2,911.09 ops/sec | 2822 samples"
          },
          {
            "name": "global-tokens",
            "value": 0.846666,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 1.16 ms | 1,134.34 ops/sec | 1116 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.158584,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 182.29 µs | 6,157.18 ops/sec | 6119 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.280375,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 324.29 µs | 3,481.81 ops/sec | 3468 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.259,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 319.25 µs | 3,684.9 ops/sec | 3658 samples"
          },
          {
            "name": "page",
            "value": 0.091166,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 136.04 µs | 10,281.45 ops/sec | 9876 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.677417,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 843.71 µs | 1,432.71 ops/sec | 1423 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.670042,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 813.75 µs | 1,451.49 ops/sec | 1444 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.229125,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 287.08 µs | 4,180.3 ops/sec | 4148 samples"
          },
          {
            "name": "typography",
            "value": 0.440875,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 630.08 µs | 2,247.14 ops/sec | 2176 samples"
          },
          {
            "name": "use-memo",
            "value": 0.100958,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 116.54 µs | 9,649.87 ops/sec | 9580 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.12225,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 148.67 µs | 7,847.05 ops/sec | 7757 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.115167,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 141.63 µs | 8,409.67 ops/sec | 8299 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.034125,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 2.45 ms | 492.27 ops/sec | 489 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.089708,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 103.79 µs | 10,760.19 ops/sec | 10656 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.682188,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 812.75 µs | 1,426.7 ops/sec | 1420 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 6.237917,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 7.87 ms | 154.49 ops/sec | 154 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1006.771917,
            "unit": "ms",
            "range": "±3.52%",
            "extra": "p95 1.13 s | 0.97 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.718417,
            "unit": "ms",
            "range": "±2.50%",
            "extra": "p95 5.47 ms | 227.9 ops/sec | 112 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.365042,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 424.46 µs | 2,714.6 ops/sec | 2679 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.454916,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 552.04 µs | 2,139.75 ops/sec | 2123 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.232917,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 268.33 µs | 4,197.48 ops/sec | 4179 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.331375,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 411.71 µs | 2,942.34 ops/sec | 2907 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.265083,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 309.83 µs | 3,673.92 ops/sec | 3655 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.371666,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 539.08 µs | 2,635.54 ops/sec | 2507 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.771916,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 926.63 µs | 1,260.72 ops/sec | 1255 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.295062,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 409.25 µs | 3,239.75 ops/sec | 3188 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.143,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 223.79 µs | 6,430.92 ops/sec | 6251 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.218417,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 258.46 µs | 4,433.95 ops/sec | 4413 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.107,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 121.79 µs | 9,145.76 ops/sec | 9111 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.178084,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 210.79 µs | 5,531.41 ops/sec | 5488 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.163292,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 188.79 µs | 5,972.64 ops/sec | 5948 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.238208,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 277.83 µs | 4,089.92 ops/sec | 4062 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.182333,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 216.04 µs | 5,310.18 ops/sec | 5252 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.263167,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 336.38 µs | 3,637.76 ops/sec | 3582 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.132833,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 191.83 µs | 7,820.14 ops/sec | 7427 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.167458,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 214.83 µs | 5,733.81 ops/sec | 5641 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.069625,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 80.5 µs | 13,970.28 ops/sec | 13842 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.306958,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 352.29 µs | 3,189.81 ops/sec | 3178 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.195916,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 254.38 µs | 5,020.21 ops/sec | 4921 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.282541,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 327.25 µs | 3,495.02 ops/sec | 3472 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.226709,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 275.79 µs | 4,228.55 ops/sec | 4190 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.164125,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 188.25 µs | 5,957.03 ops/sec | 5929 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.182584,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 211.04 µs | 5,339.72 ops/sec | 5314 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.214542,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 315.96 µs | 4,623.78 ops/sec | 4408 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.283125,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 338.33 µs | 3,489.78 ops/sec | 3457 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.249458,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 288.21 µs | 3,913.79 ops/sec | 3897 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.163959,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 192.21 µs | 5,913.5 ops/sec | 5861 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.280083,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 353.42 µs | 3,472.82 ops/sec | 3413 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.163375,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 186.92 µs | 5,987.64 ops/sec | 5962 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.170625,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 205.33 µs | 5,638.6 ops/sec | 5587 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.036688,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 6.38 ms | 191.55 ops/sec | 190 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.248958,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 370.33 µs | 3,838.72 ops/sec | 3741 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.108625,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 142.21 µs | 8,722.92 ops/sec | 8599 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.164625,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 186.79 µs | 5,947.26 ops/sec | 5927 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.1605,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 183.79 µs | 6,089.24 ops/sec | 6056 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.168292,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 208.38 µs | 5,822.06 ops/sec | 5748 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.204875,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 247.62 µs | 4,713.03 ops/sec | 4656 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.295334,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 366.29 µs | 3,277.28 ops/sec | 3237 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.523667,
            "unit": "ms",
            "range": "±1.59%",
            "extra": "p95 2.47 ms | 613.88 ops/sec | 599 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.776667,
            "unit": "ms",
            "range": "±4.49%",
            "extra": "p95 4.67 ms | 362.3 ops/sec | 335 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.298146,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 443.58 µs | 3,338.48 ops/sec | 3222 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.5",
          "candidateVersion": "0.19.0-rc.5",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "b271b1792c6d1d4301f6250d3627e7afdf0b3be8e958b7bfcf2fe8c420ee2937"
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
            "value": 0.157041,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 179 µs | 6,224.57 ops/sec | 6148 samples"
          },
          {
            "name": "card",
            "value": 0.072417,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 76.54 µs | 13,669.19 ops/sec | 13613 samples"
          },
          {
            "name": "consts",
            "value": 0.053542,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 63.63 µs | 18,297.41 ops/sec | 18159 samples"
          },
          {
            "name": "counter",
            "value": 0.250125,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 272.25 µs | 3,939.67 ops/sec | 3925 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.284291,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 301.54 µs | 3,480.54 ops/sec | 3470 samples"
          },
          {
            "name": "global-tokens",
            "value": 0.859375,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 1.08 ms | 1,111.15 ops/sec | 1095 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.192334,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 238.17 µs | 5,305.37 ops/sec | 5189 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.281833,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 323.17 µs | 3,477.07 ops/sec | 3455 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.283375,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 380.08 µs | 3,424.75 ops/sec | 3358 samples"
          },
          {
            "name": "page",
            "value": 0.092958,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 109.5 µs | 10,536.47 ops/sec | 10470 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.683417,
            "unit": "ms",
            "range": "±3.05%",
            "extra": "p95 951.04 µs | 1,399.62 ops/sec | 1355 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.672229,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 805.29 µs | 1,459.95 ops/sec | 1450 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.231542,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 243.5 µs | 4,294.32 ops/sec | 4286 samples"
          },
          {
            "name": "typography",
            "value": 0.37475,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 446.58 µs | 2,622.45 ops/sec | 2607 samples"
          },
          {
            "name": "use-memo",
            "value": 0.103041,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 159.5 µs | 9,136.3 ops/sec | 8904 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.141792,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 233.83 µs | 6,770.6 ops/sec | 6500 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.108875,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 126.5 µs | 8,932.26 ops/sec | 8808 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 1.770542,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 1.97 ms | 557.76 ops/sec | 557 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.0905,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 96.29 µs | 10,991 ops/sec | 10964 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.679729,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 734.5 µs | 1,454.84 ops/sec | 1452 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 6.389625,
            "unit": "ms",
            "range": "±1.71%",
            "extra": "p95 8.56 ms | 150.36 ops/sec | 149 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 979.387417,
            "unit": "ms",
            "range": "±5.52%",
            "extra": "p95 1.17 s | 0.99 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 3.635104,
            "unit": "ms",
            "range": "±2.37%",
            "extra": "p95 4.99 ms | 262.79 ops/sec | 130 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.341584,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 382.46 µs | 2,862.59 ops/sec | 2834 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.502917,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 633.58 µs | 1,971.56 ops/sec | 1940 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.270959,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 387.13 µs | 3,628.48 ops/sec | 3496 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.407791,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 859.21 µs | 2,309.54 ops/sec | 2108 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.370876,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 770 µs | 2,577.26 ops/sec | 2356 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.396542,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 497.58 µs | 2,470.71 ops/sec | 2419 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.933771,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 1.23 ms | 1,058.98 ops/sec | 1038 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.365896,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 551.67 µs | 2,655.88 ops/sec | 2544 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.175416,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 306 µs | 5,469.77 ops/sec | 5131 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.271125,
            "unit": "ms",
            "range": "±1.59%",
            "extra": "p95 473.38 µs | 3,608.57 ops/sec | 3321 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.146875,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 320.54 µs | 6,547.21 ops/sec | 5773 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.219625,
            "unit": "ms",
            "range": "±3.44%",
            "extra": "p95 918.13 µs | 4,074.84 ops/sec | 3109 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.216625,
            "unit": "ms",
            "range": "±2.90%",
            "extra": "p95 523.17 µs | 4,302.75 ops/sec | 3735 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.328875,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 518.92 µs | 2,979.48 ops/sec | 2813 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.234354,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 353.33 µs | 4,251.06 ops/sec | 4012 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.311958,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 422.75 µs | 3,109.57 ops/sec | 3035 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.120375,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 142.33 µs | 8,154.9 ops/sec | 8000 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.204625,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 265.75 µs | 4,783.15 ops/sec | 4667 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.086708,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 139.67 µs | 11,010.32 ops/sec | 10203 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.452209,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 1.25 ms | 2,081.78 ops/sec | 1831 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.200479,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 268.62 µs | 4,842.99 ops/sec | 4742 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.329916,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 472.21 µs | 3,006.82 ops/sec | 2904 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.277084,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 375.71 µs | 3,535.49 ops/sec | 3456 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.19825,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 242.79 µs | 4,969.7 ops/sec | 4890 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.212146,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 324.75 µs | 4,598.5 ops/sec | 4412 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.204792,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 294.83 µs | 4,845.73 ops/sec | 4675 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.306979,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 436.5 µs | 3,129.63 ops/sec | 3014 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.274334,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 350.04 µs | 3,554.62 ops/sec | 3510 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.204208,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 283.96 µs | 4,798.01 ops/sec | 4673 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.326083,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 465.04 µs | 3,010.89 ops/sec | 2924 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.185,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 212.5 µs | 5,346.97 ops/sec | 5297 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.238895,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 444.67 µs | 3,979.71 ops/sec | 3658 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 7.262042,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 8.52 ms | 137.08 ops/sec | 136 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.295417,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 439.21 µs | 3,258.75 ops/sec | 3143 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.128458,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 391.67 µs | 7,100.58 ops/sec | 6146 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.201958,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 371.37 µs | 4,606.67 ops/sec | 4325 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.224687,
            "unit": "ms",
            "range": "±1.99%",
            "extra": "p95 591.87 µs | 4,166.82 ops/sec | 3586 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.23075,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 826.38 µs | 3,963.98 ops/sec | 3230 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.329917,
            "unit": "ms",
            "range": "±2.58%",
            "extra": "p95 987.71 µs | 2,850.76 ops/sec | 2345 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.449791,
            "unit": "ms",
            "range": "±2.53%",
            "extra": "p95 1.14 ms | 2,114.25 ops/sec | 1833 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.617604,
            "unit": "ms",
            "range": "±2.52%",
            "extra": "p95 3.64 ms | 375.69 ops/sec | 362 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.113833,
            "unit": "ms",
            "range": "±3.54%",
            "extra": "p95 5.88 ms | 306.94 ops/sec | 290 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.333938,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 633.12 µs | 2,842.59 ops/sec | 2626 samples"
          }
        ],
        "release": {
          "ref": "0.19.0",
          "candidateVersion": "0.19.0",
          "previousVersion": "0.18.6",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "50d7989a05483f936fe312441de65f439576b4bbe29c10512245d5e70473fea2"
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
            "value": 0.192709,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 321.46 µs | 4,912.84 ops/sec | 4583 samples"
          },
          {
            "name": "card",
            "value": 0.09525,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 390.08 µs | 9,502.66 ops/sec | 7505 samples"
          },
          {
            "name": "consts",
            "value": 0.065792,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 114.54 µs | 14,433.52 ops/sec | 13305 samples"
          },
          {
            "name": "counter",
            "value": 0.296,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 423.5 µs | 3,236.23 ops/sec | 3091 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.397083,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 667.37 µs | 2,429.77 ops/sec | 2308 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.132375,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 1.76 ms | 862.46 ops/sec | 833 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.19977,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 350.17 µs | 4,723.3 ops/sec | 4460 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.382396,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 705.29 µs | 2,487.37 ops/sec | 2322 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.304333,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 386.71 µs | 3,181.17 ops/sec | 3055 samples"
          },
          {
            "name": "page",
            "value": 0.113542,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 220.17 µs | 8,281.46 ops/sec | 7545 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.237146,
            "unit": "ms",
            "range": "±3.49%",
            "extra": "p95 3.16 ms | 779.02 ops/sec | 678 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.829458,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 1.29 ms | 1,143.33 ops/sec | 1101 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.313333,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 557.13 µs | 3,046.36 ops/sec | 2830 samples"
          },
          {
            "name": "typography",
            "value": 0.455166,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 752.08 µs | 2,087.34 ops/sec | 1974 samples"
          },
          {
            "name": "use-memo",
            "value": 0.12525,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 208.38 µs | 7,636.84 ops/sec | 7190 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.15048,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 253.08 µs | 6,201.56 ops/sec | 5894 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.122625,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 160.08 µs | 7,834.46 ops/sec | 7674 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.620396,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 3.92 ms | 370.35 ops/sec | 360 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.107125,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 195.37 µs | 8,864.09 ops/sec | 8232 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.949916,
            "unit": "ms",
            "range": "±3.85%",
            "extra": "p95 2.89 ms | 963.22 ops/sec | 835 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.342292,
            "unit": "ms",
            "range": "±6.48%",
            "extra": "p95 19.05 ms | 89.48 ops/sec | 84 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1405.485417,
            "unit": "ms",
            "range": "±9.62%",
            "extra": "p95 1.79 s | 0.7 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.823542,
            "unit": "ms",
            "range": "±3.18%",
            "extra": "p95 7.25 ms | 167.49 ops/sec | 83 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.514479,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 797.04 µs | 1,876.91 ops/sec | 1798 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.617416,
            "unit": "ms",
            "range": "±2.88%",
            "extra": "p95 1.39 ms | 1,514.37 ops/sec | 1355 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.31925,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 512.33 µs | 3,054.37 ops/sec | 2885 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.381916,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 698.33 µs | 2,459.95 ops/sec | 2314 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.352375,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 464.75 µs | 2,828.29 ops/sec | 2766 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.432917,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 576.38 µs | 2,274.33 ops/sec | 2227 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.027916,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 1.47 ms | 949.76 ops/sec | 919 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.392166,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 580.04 µs | 2,493.55 ops/sec | 2387 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.172792,
            "unit": "ms",
            "range": "±1.85%",
            "extra": "p95 265.5 µs | 5,519.37 ops/sec | 5070 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.294625,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 439.79 µs | 3,302 ops/sec | 3177 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.147916,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 539.25 µs | 6,113.21 ops/sec | 5059 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.20625,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 290.42 µs | 4,694.59 ops/sec | 4527 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.209708,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 304.92 µs | 4,573.35 ops/sec | 4417 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.302584,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 531.08 µs | 3,151.49 ops/sec | 2904 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.247,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 396.92 µs | 3,912.52 ops/sec | 3732 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.357334,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 500.83 µs | 2,759.09 ops/sec | 2657 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.121,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 183.54 µs | 7,919.28 ops/sec | 7495 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.216584,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 319 µs | 4,416.39 ops/sec | 4277 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.079709,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 103.46 µs | 11,972.66 ops/sec | 11358 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.500938,
            "unit": "ms",
            "range": "±2.78%",
            "extra": "p95 1.62 ms | 1,859.75 ops/sec | 1568 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.209083,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 326.42 µs | 4,541.97 ops/sec | 4329 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.318166,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 436.42 µs | 3,041.53 ops/sec | 2963 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.304334,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 436.67 µs | 3,241.96 ops/sec | 3148 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.188292,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 238.71 µs | 5,132.45 ops/sec | 5047 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.23075,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 310.87 µs | 4,155.25 ops/sec | 4049 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.200667,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 274.5 µs | 4,811.25 ops/sec | 4658 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.3515,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 524.96 µs | 2,774.43 ops/sec | 2673 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.352875,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 706.04 µs | 2,664.65 ops/sec | 2442 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.24225,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 751.58 µs | 3,854.89 ops/sec | 3233 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.3965,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 720.21 µs | 2,413.14 ops/sec | 2237 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.207333,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 369.42 µs | 4,570.05 ops/sec | 4251 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.2425,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 500.79 µs | 3,909.6 ops/sec | 3535 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.548,
            "unit": "ms",
            "range": "±2.79%",
            "extra": "p95 11.86 ms | 113.85 ops/sec | 113 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.275916,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 407.92 µs | 3,479.32 ops/sec | 3362 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.128875,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 174.62 µs | 7,539.9 ops/sec | 7310 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.197542,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 373.46 µs | 4,698.75 ops/sec | 4416 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.221125,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 455.25 µs | 4,279.28 ops/sec | 3882 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.205792,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 421.75 µs | 4,626.59 ops/sec | 4143 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.269917,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 489.54 µs | 3,568.89 ops/sec | 3323 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.360187,
            "unit": "ms",
            "range": "±1.87%",
            "extra": "p95 727.79 µs | 2,604.85 ops/sec | 2374 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.307792,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 3.34 ms | 441.95 ops/sec | 419 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.752,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 3.43 ms | 365.41 ops/sec | 353 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.275209,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 409.83 µs | 3,495.96 ops/sec | 3341 samples"
          }
        ],
        "release": {
          "ref": "0.19.1-rc.1",
          "candidateVersion": "0.19.1-rc.1",
          "previousVersion": "0.19.0",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "bb067a9fea967f8b1c2a78a0ccd801be01921acbcb852311da5b072fc30f9876"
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
            "value": 0.208875,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 449.62 µs | 4,450.85 ops/sec | 3993 samples"
          },
          {
            "name": "card",
            "value": 0.087791,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 139.54 µs | 11,038.85 ops/sec | 10507 samples"
          },
          {
            "name": "consts",
            "value": 0.071875,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 181.58 µs | 13,079.16 ops/sec | 11462 samples"
          },
          {
            "name": "counter",
            "value": 0.335709,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 591.88 µs | 2,910.55 ops/sec | 2723 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.378479,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 551.83 µs | 2,593.37 ops/sec | 2506 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.1655,
            "unit": "ms",
            "range": "±1.88%",
            "extra": "p95 1.91 ms | 830.55 ops/sec | 798 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.199917,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 297.04 µs | 4,886.08 ops/sec | 4731 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.3505,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 609.54 µs | 2,681.64 ops/sec | 2521 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.370334,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 569.33 µs | 2,694.14 ops/sec | 2569 samples"
          },
          {
            "name": "page",
            "value": 0.107583,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 155.5 µs | 9,045.16 ops/sec | 8700 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.063771,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 1.78 ms | 942.09 ops/sec | 876 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.968083,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 2.21 ms | 963.83 ops/sec | 876 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.338999,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 545.17 µs | 2,870.57 ops/sec | 2746 samples"
          },
          {
            "name": "typography",
            "value": 0.506167,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 798.54 µs | 1,910.11 ops/sec | 1829 samples"
          },
          {
            "name": "use-memo",
            "value": 0.135729,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 245.33 µs | 6,985.63 ops/sec | 6562 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.154333,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 241.42 µs | 6,269.09 ops/sec | 6001 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.146583,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 327.21 µs | 6,296.99 ops/sec | 5651 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.430688,
            "unit": "ms",
            "range": "±1.94%",
            "extra": "p95 3.2 ms | 412.74 ops/sec | 400 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.11423,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 174.46 µs | 8,493.65 ops/sec | 8090 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.012751,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 1.47 ms | 984.55 ops/sec | 950 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.154729,
            "unit": "ms",
            "range": "±4.11%",
            "extra": "p95 16.38 ms | 81.97 ops/sec | 80 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1389.562084,
            "unit": "ms",
            "range": "±5.64%",
            "extra": "p95 1.7 s | 0.7 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.697229,
            "unit": "ms",
            "range": "±3.37%",
            "extra": "p95 6.91 ms | 184.74 ops/sec | 90 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.472292,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 707.5 µs | 2,066.88 ops/sec | 1991 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.789083,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 1.25 ms | 1,260.86 ops/sec | 1193 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.299978,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 682.08 µs | 3,121.32 ops/sec | 2766 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.463834,
            "unit": "ms",
            "range": "±2.15%",
            "extra": "p95 1.01 ms | 2,025.6 ops/sec | 1820 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.359416,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 704.12 µs | 2,608.02 ops/sec | 2323 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.418916,
            "unit": "ms",
            "range": "±1.72%",
            "extra": "p95 760.71 µs | 2,279.5 ops/sec | 2129 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.227292,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 1.67 ms | 808.18 ops/sec | 788 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.373,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 548.37 µs | 2,607.97 ops/sec | 2521 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.194729,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 375.79 µs | 4,863.13 ops/sec | 4512 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.295854,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 519.83 µs | 3,266.31 ops/sec | 3088 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.132333,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 217.92 µs | 7,207.37 ops/sec | 6822 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.236292,
            "unit": "ms",
            "range": "±2.38%",
            "extra": "p95 870.46 µs | 3,929.57 ops/sec | 3225 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.199208,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 349.96 µs | 4,880.55 ops/sec | 4539 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.346479,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 471.92 µs | 2,856.48 ops/sec | 2776 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.239396,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 312.46 µs | 4,053.93 ops/sec | 3948 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.388563,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 585.63 µs | 2,529.9 ops/sec | 2444 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.123208,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 181.38 µs | 7,879.13 ops/sec | 7562 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.210667,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 347.79 µs | 4,644.53 ops/sec | 4397 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.092334,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 214.37 µs | 10,317.62 ops/sec | 8924 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.403833,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 723.62 µs | 2,366.53 ops/sec | 2163 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.237333,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 762.88 µs | 3,874.61 ops/sec | 3256 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.354416,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 533.58 µs | 2,772.6 ops/sec | 2678 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.319583,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 483.12 µs | 3,052.89 ops/sec | 2936 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.19925,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 298.46 µs | 4,827.43 ops/sec | 4679 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.25975,
            "unit": "ms",
            "range": "±2.43%",
            "extra": "p95 772.92 µs | 3,545.46 ops/sec | 2941 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.266792,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 714.83 µs | 3,592.89 ops/sec | 3003 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.429208,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 1.06 ms | 2,190.27 ops/sec | 1897 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.395417,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 683.08 µs | 2,490.89 ops/sec | 2312 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.220958,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 441.92 µs | 4,258.37 ops/sec | 3793 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.396541,
            "unit": "ms",
            "range": "±2.47%",
            "extra": "p95 984 µs | 2,406.45 ops/sec | 2097 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.215916,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 485.71 µs | 4,310.85 ops/sec | 3833 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.254042,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 591.38 µs | 3,743.03 ops/sec | 3233 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.898562,
            "unit": "ms",
            "range": "±4.70%",
            "extra": "p95 15.01 ms | 103.04 ops/sec | 98 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.331833,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 820.96 µs | 2,838.58 ops/sec | 2499 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.138292,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 463.67 µs | 6,577.98 ops/sec | 5327 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.211021,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 369.75 µs | 4,512.31 ops/sec | 4220 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.20075,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 291.25 µs | 4,841.75 ops/sec | 4699 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.2115,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 419.17 µs | 4,452.61 ops/sec | 4055 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.252,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 457.21 µs | 3,726.2 ops/sec | 3365 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.3555,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 618.29 µs | 2,645.93 ops/sec | 2474 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.471292,
            "unit": "ms",
            "range": "±2.28%",
            "extra": "p95 3.42 ms | 399.41 ops/sec | 388 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.085084,
            "unit": "ms",
            "range": "±2.43%",
            "extra": "p95 4.62 ms | 323.52 ops/sec | 311 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.351292,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 872.79 µs | 2,701.19 ops/sec | 2343 samples"
          }
        ],
        "release": {
          "ref": "0.19.1",
          "candidateVersion": "0.19.1",
          "previousVersion": "0.19.0",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "37b3b34e69a142aa2b9230406b9b8db21fee0a94f80c3e12b7b72a614e5af572"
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
            "value": 0.2165,
            "unit": "ms",
            "range": "±2.03%",
            "extra": "p95 515 µs | 4,264.02 ops/sec | 3709 samples"
          },
          {
            "name": "card",
            "value": 0.095417,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 273.79 µs | 9,569.28 ops/sec | 8139 samples"
          },
          {
            "name": "consts",
            "value": 0.060958,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 85.58 µs | 15,618.62 ops/sec | 15004 samples"
          },
          {
            "name": "counter",
            "value": 0.328375,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 659.71 µs | 2,850.65 ops/sec | 2573 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.345875,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 525.08 µs | 2,766.59 ops/sec | 2694 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.196791,
            "unit": "ms",
            "range": "±2.43%",
            "extra": "p95 2.21 ms | 786.83 ops/sec | 737 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.18875,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 305.58 µs | 5,000.38 ops/sec | 4722 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.338708,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 475.46 µs | 2,850.87 ops/sec | 2801 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.304646,
            "unit": "ms",
            "range": "±1.10%",
            "extra": "p95 516.29 µs | 3,104.58 ops/sec | 2966 samples"
          },
          {
            "name": "page",
            "value": 0.105208,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 220.25 µs | 8,715.24 ops/sec | 8080 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.894479,
            "unit": "ms",
            "range": "±2.29%",
            "extra": "p95 1.81 ms | 1,017.12 ops/sec | 934 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.839833,
            "unit": "ms",
            "range": "±1.13%",
            "extra": "p95 1.26 ms | 1,150.01 ops/sec | 1118 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.278229,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 429.79 µs | 3,434.61 ops/sec | 3286 samples"
          },
          {
            "name": "typography",
            "value": 0.483292,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 941.79 µs | 1,946.44 ops/sec | 1804 samples"
          },
          {
            "name": "use-memo",
            "value": 0.14,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 476.88 µs | 6,497.98 ops/sec | 5304 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.15175,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 262.08 µs | 6,333.82 ops/sec | 5887 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.123875,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 199.71 µs | 7,608.18 ops/sec | 7294 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.264667,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 2.79 ms | 432.3 ops/sec | 429 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.102667,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 130.71 µs | 9,390.91 ops/sec | 9188 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.853542,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 1.15 ms | 1,132.83 ops/sec | 1108 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 9.718959,
            "unit": "ms",
            "range": "±3.24%",
            "extra": "p95 12.57 ms | 102.85 ops/sec | 101 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1458.430396,
            "unit": "ms",
            "range": "±7.07%",
            "extra": "p95 1.76 s | 0.67 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.062666,
            "unit": "ms",
            "range": "±3.17%",
            "extra": "p95 6.79 ms | 202.12 ops/sec | 99 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.462063,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 740.5 µs | 2,077.09 ops/sec | 1984 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.592167,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 903.71 µs | 1,633.14 ops/sec | 1567 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.270667,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 393.63 µs | 3,542.28 ops/sec | 3459 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.390791,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 572 µs | 2,480.75 ops/sec | 2406 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.328354,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 505.46 µs | 2,954.32 ops/sec | 2840 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.392125,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 608.12 µs | 2,452.19 ops/sec | 2362 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.971021,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 1.29 ms | 1,011.06 ops/sec | 992 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.344208,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 491.96 µs | 2,825.46 ops/sec | 2761 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.168333,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 248.79 µs | 5,704.57 ops/sec | 5497 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.273459,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 447.92 µs | 3,505.1 ops/sec | 3355 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.126729,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 222.46 µs | 7,442.16 ops/sec | 7016 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.199125,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 332.12 µs | 4,773.5 ops/sec | 4556 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.20175,
            "unit": "ms",
            "range": "±2.42%",
            "extra": "p95 518.58 µs | 4,582.54 ops/sec | 3890 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.313875,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 497.25 µs | 3,077.8 ops/sec | 2885 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.227167,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 345.79 µs | 4,226.37 ops/sec | 4066 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.354562,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 497.54 µs | 2,769.65 ops/sec | 2686 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.126834,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 162 µs | 7,784.87 ops/sec | 7643 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.216875,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 370.79 µs | 4,411.82 ops/sec | 4180 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.080917,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 122.29 µs | 11,742.92 ops/sec | 11221 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.368855,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 532 µs | 2,614.38 ops/sec | 2546 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.205542,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 306.38 µs | 4,690.85 ops/sec | 4542 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.314292,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 478.46 µs | 3,050.82 ops/sec | 2943 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.297958,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 490.08 µs | 3,214.48 ops/sec | 3051 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.20725,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 419.13 µs | 4,564.46 ops/sec | 4100 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.214084,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 296.5 µs | 4,527.65 ops/sec | 4433 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.198583,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 327.58 µs | 4,798.6 ops/sec | 4600 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.319958,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 454.87 µs | 3,019.41 ops/sec | 2951 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.314334,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 400.71 µs | 3,159.73 ops/sec | 3109 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.208729,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 329.25 µs | 4,653.19 ops/sec | 4502 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.313562,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 447.29 µs | 3,079.73 ops/sec | 2996 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.205708,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 349.54 µs | 4,630.29 ops/sec | 4394 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.214041,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 306.25 µs | 4,562.62 ops/sec | 4438 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 6.654104,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 8.97 ms | 148.51 ops/sec | 146 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.273792,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 372.63 µs | 3,542.34 ops/sec | 3481 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.129458,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 169.46 µs | 7,469.98 ops/sec | 7296 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.200583,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 279.5 µs | 4,871.52 ops/sec | 4757 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.195063,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 307.92 µs | 4,918.17 ops/sec | 4742 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.192542,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 329.38 µs | 4,946.31 ops/sec | 4729 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.246167,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 347.5 µs | 3,934.99 ops/sec | 3829 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.398625,
            "unit": "ms",
            "range": "±1.96%",
            "extra": "p95 826.54 µs | 2,343.75 ops/sec | 2112 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.155104,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 2.81 ms | 463.17 ops/sec | 454 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.572292,
            "unit": "ms",
            "range": "±3.65%",
            "extra": "p95 4.33 ms | 376.53 ops/sec | 354 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.317563,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 684.37 µs | 2,990.93 ops/sec | 2680 samples"
          }
        ],
        "release": {
          "ref": "0.19.2-rc.1",
          "candidateVersion": "0.19.2-rc.1",
          "previousVersion": "0.19.1",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "2713d7441eed661cde34d9fe8bc4ebc773ed5aaa9c85c882035ee2ff9ff87111"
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
            "value": 0.2425,
            "unit": "ms",
            "range": "±9.63%",
            "extra": "p95 798.5 µs | 3,803.31 ops/sec | 2550 samples"
          },
          {
            "name": "card",
            "value": 0.091583,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 203.21 µs | 10,339.19 ops/sec | 9055 samples"
          },
          {
            "name": "consts",
            "value": 0.068042,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 168.17 µs | 14,021.46 ops/sec | 12210 samples"
          },
          {
            "name": "counter",
            "value": 0.307459,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 576.29 µs | 3,126.45 ops/sec | 2897 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.341542,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 719 µs | 2,691.37 ops/sec | 2459 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.12775,
            "unit": "ms",
            "range": "±2.83%",
            "extra": "p95 2.28 ms | 845.74 ops/sec | 770 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.225375,
            "unit": "ms",
            "range": "±1.91%",
            "extra": "p95 600.67 µs | 4,132.07 ops/sec | 3594 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.434,
            "unit": "ms",
            "range": "±2.89%",
            "extra": "p95 1.5 ms | 2,121.73 ops/sec | 1757 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.329541,
            "unit": "ms",
            "range": "±1.75%",
            "extra": "p95 649.08 µs | 2,876.84 ops/sec | 2635 samples"
          },
          {
            "name": "page",
            "value": 0.122,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 286.88 µs | 7,659.35 ops/sec | 6813 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.873292,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 1.46 ms | 1,108.12 ops/sec | 1054 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.24225,
            "unit": "ms",
            "range": "±3.48%",
            "extra": "p95 2.97 ms | 766.13 ops/sec | 677 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.348895,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 1.02 ms | 2,649.81 ops/sec | 2256 samples"
          },
          {
            "name": "typography",
            "value": 0.475021,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 930.58 µs | 2,002.66 ops/sec | 1846 samples"
          },
          {
            "name": "use-memo",
            "value": 0.128709,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 300.92 µs | 7,302.15 ops/sec | 6457 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.146334,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 228.54 µs | 6,529.07 ops/sec | 6189 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.134542,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 256.38 µs | 7,066.81 ops/sec | 6524 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.322375,
            "unit": "ms",
            "range": "±2.16%",
            "extra": "p95 3.43 ms | 422.74 ops/sec | 409 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.10225,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 173.21 µs | 9,160.89 ops/sec | 8709 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.91725,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 1.75 ms | 1,044.89 ops/sec | 965 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.211167,
            "unit": "ms",
            "range": "±3.96%",
            "extra": "p95 14.26 ms | 98.39 ops/sec | 96 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1342.754208,
            "unit": "ms",
            "range": "±8.95%",
            "extra": "p95 1.58 s | 0.77 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.70225,
            "unit": "ms",
            "range": "±4.12%",
            "extra": "p95 7.88 ms | 203.14 ops/sec | 99 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.440375,
            "unit": "ms",
            "range": "±2.66%",
            "extra": "p95 936.21 µs | 2,096.48 ops/sec | 1871 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.628208,
            "unit": "ms",
            "range": "±2.09%",
            "extra": "p95 1.22 ms | 1,556.28 ops/sec | 1429 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.273792,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 427.25 µs | 3,468.76 ops/sec | 3349 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.387437,
            "unit": "ms",
            "range": "±1.91%",
            "extra": "p95 749.33 µs | 2,452.01 ops/sec | 2256 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.371771,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 747.46 µs | 2,579.21 ops/sec | 2358 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.422542,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 875.79 µs | 2,240.14 ops/sec | 2055 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.996917,
            "unit": "ms",
            "range": "±1.91%",
            "extra": "p95 1.7 ms | 959.27 ops/sec | 908 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.377584,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 812.42 µs | 2,509.65 ops/sec | 2261 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.1595,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 188.04 µs | 6,097.93 ops/sec | 6044 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.239958,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 287.67 µs | 4,106.19 ops/sec | 4061 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.1235,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 147.25 µs | 7,870.67 ops/sec | 7789 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.193208,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 246.21 µs | 5,001.4 ops/sec | 4912 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.191291,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 235.5 µs | 5,101.46 ops/sec | 5027 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.329583,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 580.08 µs | 2,903.67 ops/sec | 2693 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.220145,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 274.67 µs | 4,477.59 ops/sec | 4416 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.306688,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 397.96 µs | 3,169.69 ops/sec | 3116 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.144708,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 602.33 µs | 6,213.7 ops/sec | 4853 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.189208,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 300.63 µs | 4,988.63 ops/sec | 4802 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.089208,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 188.54 µs | 10,653.39 ops/sec | 9562 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.394417,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 939.38 µs | 2,403.04 ops/sec | 2146 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.218479,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 459.58 µs | 4,301.8 ops/sec | 3860 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.347584,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 594.25 µs | 2,769.46 ops/sec | 2581 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.320042,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 576.21 µs | 2,991.2 ops/sec | 2779 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.195291,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 346.67 µs | 4,869.22 ops/sec | 4521 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.205542,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 292.71 µs | 4,590.3 ops/sec | 4493 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.182959,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 274.37 µs | 5,240.2 ops/sec | 5021 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.339667,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 723.5 µs | 2,747.9 ops/sec | 2482 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.319875,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 736.46 µs | 2,933.23 ops/sec | 2615 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.185771,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 282.08 µs | 5,153.13 ops/sec | 4988 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.295125,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 393.92 µs | 3,271.92 ops/sec | 3226 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.178958,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 202.79 µs | 5,552.2 ops/sec | 5516 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.21225,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 322.71 µs | 4,595.35 ops/sec | 4394 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.709083,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 6.69 ms | 172.54 ops/sec | 172 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.336625,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 815.79 µs | 2,768.49 ops/sec | 2362 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.142708,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 373.08 µs | 6,533.49 ops/sec | 5591 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.20975,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 390.83 µs | 4,575.31 ops/sec | 4223 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.210209,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 502.71 µs | 4,430.94 ops/sec | 3897 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.192958,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 384.58 µs | 4,845.99 ops/sec | 4411 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.259896,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 500.38 µs | 3,605.17 ops/sec | 3310 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.344709,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 542.83 µs | 2,758.57 ops/sec | 2642 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.210146,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 2.77 ms | 452.18 ops/sec | 446 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.254167,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 2.86 ms | 434.66 ops/sec | 430 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.318666,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 854.33 µs | 2,926.95 ops/sec | 2537 samples"
          }
        ],
        "release": {
          "ref": "0.19.2",
          "candidateVersion": "0.19.2",
          "previousVersion": "0.19.1",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "936f1c8927639039eeba3f60070bc867118a3c7880bbccf70b7fcf5fff28e44c"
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
            "value": 0.230251,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 655.63 µs | 4,035.72 ops/sec | 3340 samples"
          },
          {
            "name": "card",
            "value": 0.092167,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 286.04 µs | 10,052.34 ops/sec | 8319 samples"
          },
          {
            "name": "consts",
            "value": 0.067042,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 210.17 µs | 14,033.88 ops/sec | 11901 samples"
          },
          {
            "name": "counter",
            "value": 0.282166,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 414.42 µs | 3,357.93 ops/sec | 3261 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.328645,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 552.46 µs | 2,852.73 ops/sec | 2750 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.032812,
            "unit": "ms",
            "range": "±2.76%",
            "extra": "p95 2.16 ms | 885.04 ops/sec | 808 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.193333,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 468.54 µs | 4,719.29 ops/sec | 4184 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.35775,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 599.87 µs | 2,657.94 ops/sec | 2511 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.315542,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 600.96 µs | 2,937.09 ops/sec | 2738 samples"
          },
          {
            "name": "page",
            "value": 0.106646,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 247.58 µs | 8,567.14 ops/sec | 7534 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.049625,
            "unit": "ms",
            "range": "±2.85%",
            "extra": "p95 2.27 ms | 907.05 ops/sec | 814 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.103125,
            "unit": "ms",
            "range": "±3.70%",
            "extra": "p95 2.78 ms | 887.19 ops/sec | 749 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.346125,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 618.75 µs | 2,829.02 ops/sec | 2615 samples"
          },
          {
            "name": "typography",
            "value": 0.49325,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 798.13 µs | 1,963.65 ops/sec | 1875 samples"
          },
          {
            "name": "use-memo",
            "value": 0.1155,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 146.04 µs | 8,324.53 ops/sec | 8140 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.136375,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 167.58 µs | 7,083.58 ops/sec | 6984 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.121,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 188.08 µs | 7,823.81 ops/sec | 7507 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 1.995083,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 2.17 ms | 500.16 ops/sec | 500 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.098334,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 112.87 µs | 10,055.93 ops/sec | 9980 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.871291,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 1.07 ms | 1,135.08 ops/sec | 1123 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 7.28625,
            "unit": "ms",
            "range": "±2.46%",
            "extra": "p95 9.94 ms | 133.29 ops/sec | 132 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1174.019,
            "unit": "ms",
            "range": "±2.70%",
            "extra": "p95 1.27 s | 0.85 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.816479,
            "unit": "ms",
            "range": "±4.33%",
            "extra": "p95 6.71 ms | 209.92 ops/sec | 102 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.423791,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 641.42 µs | 2,255.01 ops/sec | 2179 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.531375,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 705.04 µs | 1,826.42 ops/sec | 1800 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.264459,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 341.42 µs | 3,686.72 ops/sec | 3633 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.354708,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 489.37 µs | 2,707.49 ops/sec | 2663 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.293417,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 325.67 µs | 3,377.19 ops/sec | 3366 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.358917,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 398.5 µs | 2,759.52 ops/sec | 2747 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.85125,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 935.08 µs | 1,169.33 ops/sec | 1168 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.315292,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 344.63 µs | 3,149.6 ops/sec | 3140 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.171291,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 240.21 µs | 5,658.06 ops/sec | 5441 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.241458,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 263.87 µs | 4,117.81 ops/sec | 4101 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.119834,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 131.12 µs | 8,304.35 ops/sec | 8271 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.187959,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 205.79 µs | 5,277.56 ops/sec | 5253 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.185292,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 264.58 µs | 5,211.34 ops/sec | 5115 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.263375,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 286.21 µs | 3,774.44 ops/sec | 3760 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.200792,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 225.29 µs | 4,920.27 ops/sec | 4887 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.28775,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 317.5 µs | 3,461.9 ops/sec | 3448 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.111959,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 123.67 µs | 8,875.82 ops/sec | 8835 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.184792,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 203.37 µs | 5,366.21 ops/sec | 5343 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.077041,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 84.63 µs | 12,914.36 ops/sec | 12857 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.340459,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 389.54 µs | 2,901.75 ops/sec | 2884 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.194083,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 233.5 µs | 5,013.37 ops/sec | 4961 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.287917,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 315 µs | 3,453.91 ops/sec | 3442 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.248625,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 295.87 µs | 3,953.75 ops/sec | 3924 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.180958,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 199.75 µs | 5,479.99 ops/sec | 5454 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.201209,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 220.54 µs | 4,930.72 ops/sec | 4912 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.179187,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 197.38 µs | 5,527.07 ops/sec | 5500 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.290833,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 321.79 µs | 3,410.69 ops/sec | 3396 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.275209,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 303.25 µs | 3,608.08 ops/sec | 3593 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.180708,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 203.67 µs | 5,472.24 ops/sec | 5439 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.295667,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 435.79 µs | 3,235.63 ops/sec | 3172 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.183375,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 238.13 µs | 5,278.35 ops/sec | 5208 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.197083,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 278.17 µs | 4,902.51 ops/sec | 4808 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 6.1445,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 7.31 ms | 160.98 ops/sec | 160 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.290958,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 395.08 µs | 3,382.69 ops/sec | 3311 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.13375,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 219.13 µs | 7,167.04 ops/sec | 6855 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.255875,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 494.38 µs | 3,787.86 ops/sec | 3437 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.230417,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 436.83 µs | 4,163.71 ops/sec | 3808 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.25925,
            "unit": "ms",
            "range": "±2.20%",
            "extra": "p95 885.83 µs | 3,621.59 ops/sec | 2964 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.269959,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 517.46 µs | 3,455.92 ops/sec | 3182 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.492417,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 1.47 ms | 1,919.72 ops/sec | 1605 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.409125,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 3.27 ms | 417.29 ops/sec | 405 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.398459,
            "unit": "ms",
            "range": "±3.10%",
            "extra": "p95 5.28 ms | 286.57 ops/sec | 275 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.389562,
            "unit": "ms",
            "range": "±2.21%",
            "extra": "p95 991.42 µs | 2,464.76 ops/sec | 2120 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.1",
          "candidateVersion": "0.20.0-rc.1",
          "previousVersion": "0.19.2",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "2e8cd39684f599e549aa3a5e903355b72eb60257b98bcc771167028c5201ac1f"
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
            "value": 0.161208,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 184.83 µs | 6,050.75 ops/sec | 5981 samples"
          },
          {
            "name": "card",
            "value": 0.073666,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 76.08 µs | 13,485.94 ops/sec | 13452 samples"
          },
          {
            "name": "consts",
            "value": 0.054334,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 57.33 µs | 18,239.53 ops/sec | 18175 samples"
          },
          {
            "name": "counter",
            "value": 0.257125,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 332.5 µs | 3,773.89 ops/sec | 3744 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.292792,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 364.25 µs | 3,277.46 ops/sec | 3249 samples"
          },
          {
            "name": "global-tokens",
            "value": 0.888646,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 994.42 µs | 1,104.64 ops/sec | 1096 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.172875,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 205.13 µs | 5,687.95 ops/sec | 5636 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.299958,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 321.87 µs | 3,282.47 ops/sec | 3262 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.274125,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 287.79 µs | 3,617.39 ops/sec | 3613 samples"
          },
          {
            "name": "page",
            "value": 0.092958,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 98.5 µs | 10,672.75 ops/sec | 10648 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.7055,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 740.63 µs | 1,406.85 ops/sec | 1406 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.693937,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 721.67 µs | 1,430.59 ops/sec | 1430 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.255084,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 291.62 µs | 3,917.08 ops/sec | 3889 samples"
          },
          {
            "name": "typography",
            "value": 0.411833,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 502.83 µs | 2,390.68 ops/sec | 2368 samples"
          },
          {
            "name": "use-memo",
            "value": 0.10475,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 130.21 µs | 9,133.91 ops/sec | 9036 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.124417,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 134.21 µs | 7,934.16 ops/sec | 7916 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.112417,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 121.83 µs | 8,813.69 ops/sec | 8794 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 1.800875,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 2.06 ms | 546.51 ops/sec | 545 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.091,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 97.58 µs | 10,893.85 ops/sec | 10864 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.696959,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 732.46 µs | 1,424.69 ops/sec | 1423 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 6.472666,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 8.15 ms | 146.87 ops/sec | 146 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1010.435187,
            "unit": "ms",
            "range": "±5.52%",
            "extra": "p95 1.26 s | 0.97 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 3.711645,
            "unit": "ms",
            "range": "±1.45%",
            "extra": "p95 3.84 ms | 267.41 ops/sec | 134 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.358605,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 442.87 µs | 2,706.04 ops/sec | 2684 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.466125,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 520.96 µs | 2,110.48 ops/sec | 2095 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.262833,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 438.29 µs | 3,559.07 ops/sec | 3359 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.326875,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 399.96 µs | 2,973.71 ops/sec | 2953 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.30325,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 387.71 µs | 3,171.9 ops/sec | 3131 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.354875,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 465.83 µs | 2,689.66 ops/sec | 2658 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.949395,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 1.15 ms | 1,051 ops/sec | 1040 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.293459,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 308.33 µs | 3,377.32 ops/sec | 3373 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.154958,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 185.79 µs | 6,348.82 ops/sec | 6293 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.222125,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 236.62 µs | 4,448.16 ops/sec | 4441 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.111708,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 118.5 µs | 8,880.43 ops/sec | 8850 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.174291,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 184.63 µs | 5,691.32 ops/sec | 5681 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.166917,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 176.96 µs | 5,947.76 ops/sec | 5941 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.2435,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 254.37 µs | 4,076.74 ops/sec | 4073 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.188208,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 198.87 µs | 5,273.58 ops/sec | 5266 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.267791,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 324 µs | 3,587.46 ops/sec | 3563 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.104792,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 126.37 µs | 9,286.77 ops/sec | 9239 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.171208,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 183.17 µs | 5,775.06 ops/sec | 5763 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.072333,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 94.38 µs | 13,192.05 ops/sec | 12979 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.315208,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 330.71 µs | 3,147.98 ops/sec | 3145 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.172125,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 182.63 µs | 5,759.57 ops/sec | 5750 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.266792,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 279.04 µs | 3,720.63 ops/sec | 3717 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.231875,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 243.21 µs | 4,278.69 ops/sec | 4275 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.178542,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 208.62 µs | 5,537.68 ops/sec | 5493 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.187791,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 200.33 µs | 5,274.12 ops/sec | 5264 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.177167,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 212.96 µs | 5,541.95 ops/sec | 5486 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.270084,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 293.88 µs | 3,653.29 ops/sec | 3647 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.25575,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 275.5 µs | 3,866.47 ops/sec | 3859 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.168959,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 179.42 µs | 5,865.26 ops/sec | 5854 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.268917,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 280.46 µs | 3,691.88 ops/sec | 3688 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.168333,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 178.71 µs | 5,892.58 ops/sec | 5883 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.175812,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 213.5 µs | 5,491.09 ops/sec | 5454 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.159,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 6.45 ms | 189.3 ops/sec | 189 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.246104,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 292.46 µs | 3,971.05 ops/sec | 3942 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.112333,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 121.75 µs | 8,799.11 ops/sec | 8768 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.169458,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 180.12 µs | 5,850.16 ops/sec | 5839 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.166459,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 198.92 µs | 5,802.35 ops/sec | 5730 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.164333,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 184.04 µs | 5,911.56 ops/sec | 5880 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.22975,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 281.25 µs | 4,272.41 ops/sec | 4206 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.302042,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 326.46 µs | 3,265.64 ops/sec | 3250 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.827562,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 2.17 ms | 559.49 ops/sec | 552 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 1.886042,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 2.02 ms | 524.94 ops/sec | 525 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.240583,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 285.79 µs | 4,037.7 ops/sec | 4021 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.2",
          "candidateVersion": "0.20.0-rc.2",
          "previousVersion": "0.19.2",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "a31a5621a5966a2256e0f7174bfdb3d2e15178fcb1f0a144a6825c29c2250df7"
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
            "value": 0.157042,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 172.62 µs | 6,253.79 ops/sec | 6226 samples"
          },
          {
            "name": "card",
            "value": 0.072917,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 79.87 µs | 13,506.46 ops/sec | 13433 samples"
          },
          {
            "name": "consts",
            "value": 0.053625,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 54.71 µs | 18,540.37 ops/sec | 18495 samples"
          },
          {
            "name": "counter",
            "value": 0.25025,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 262.29 µs | 3,961.92 ops/sec | 3957 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.293645,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 345.58 µs | 3,333.09 ops/sec | 3308 samples"
          },
          {
            "name": "global-tokens",
            "value": 0.858667,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 1.15 ms | 1,098.93 ops/sec | 1080 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.161084,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 177.08 µs | 6,124.59 ops/sec | 6098 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.282833,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 295.12 µs | 3,508.43 ops/sec | 3505 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.259167,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 270.46 µs | 3,827.47 ops/sec | 3822 samples"
          },
          {
            "name": "page",
            "value": 0.091625,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 97.29 µs | 10,835.26 ops/sec | 10811 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.673917,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 707.33 µs | 1,472.52 ops/sec | 1471 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.657833,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 676.83 µs | 1,512.32 ops/sec | 1512 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.232084,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 279.29 µs | 4,129.95 ops/sec | 4107 samples"
          },
          {
            "name": "typography",
            "value": 0.367083,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 386.37 µs | 2,700.43 ops/sec | 2698 samples"
          },
          {
            "name": "use-memo",
            "value": 0.10725,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 127.67 µs | 9,187.62 ops/sec | 9107 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.122458,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 131.04 µs | 8,104.7 ops/sec | 8090 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.109625,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 115.92 µs | 9,059.89 ops/sec | 9043 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 1.760125,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.83 ms | 564.61 ops/sec | 565 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.08925,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 93.21 µs | 11,135.54 ops/sec | 11114 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.680667,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 705.33 µs | 1,462.72 ops/sec | 1462 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 6.257833,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 6.55 ms | 158.98 ops/sec | 159 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 981.042792,
            "unit": "ms",
            "range": "±2.18%",
            "extra": "p95 1.07 s | 1.01 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 3.614479,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 3.84 ms | 275.06 ops/sec | 138 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.359333,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 424.58 µs | 2,738.31 ops/sec | 2707 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.453584,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 472.21 µs | 2,184.73 ops/sec | 2172 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.231188,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 243.29 µs | 4,286.2 ops/sec | 4280 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.311792,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 323.42 µs | 3,184.28 ops/sec | 3175 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.264167,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 275.33 µs | 3,758.96 ops/sec | 3756 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.32325,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 337.58 µs | 3,071.07 ops/sec | 3069 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.766917,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 866.67 µs | 1,285.31 ops/sec | 1284 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.287083,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 334.88 µs | 3,403.32 ops/sec | 3393 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.145604,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 179.38 µs | 6,580.6 ops/sec | 6518 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.219,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 230.83 µs | 4,528.54 ops/sec | 4523 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.109459,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 115.54 µs | 9,071.26 ops/sec | 9055 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.171334,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 181.46 µs | 5,794.5 ops/sec | 5786 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.163291,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 173.96 µs | 6,063.4 ops/sec | 6048 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.239625,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 251.54 µs | 4,133.83 ops/sec | 4126 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.183333,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 206.46 µs | 5,354.25 ops/sec | 5337 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.274125,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 321.17 µs | 3,576.5 ops/sec | 3552 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.102417,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 108.25 µs | 9,694.97 ops/sec | 9672 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.169042,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 204.21 µs | 5,701.97 ops/sec | 5668 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.074042,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 91.67 µs | 12,971.98 ops/sec | 12836 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.307083,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 319.37 µs | 3,232.66 ops/sec | 3229 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.170542,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 183.04 µs | 5,765.45 ops/sec | 5753 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.2885,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 394.83 µs | 3,418.75 ops/sec | 3309 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.225417,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 235.92 µs | 4,404.53 ops/sec | 4400 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.16475,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 201.33 µs | 5,824.67 ops/sec | 5788 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.183916,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 194.54 µs | 5,402.13 ops/sec | 5393 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.172958,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 203.54 µs | 5,698.11 ops/sec | 5645 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.264667,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 277.29 µs | 3,744.51 ops/sec | 3738 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.249875,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 261.54 µs | 3,970.3 ops/sec | 3965 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.165417,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 175.42 µs | 6,005.25 ops/sec | 5997 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.264375,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 277.92 µs | 3,747.18 ops/sec | 3740 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.163875,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 174.38 µs | 6,050.87 ops/sec | 6041 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.17175,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 181.96 µs | 5,779.87 ops/sec | 5767 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.032583,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 6.09 ms | 188.02 ops/sec | 187 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.229167,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 275.58 µs | 4,218.69 ops/sec | 4193 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.11025,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 120.33 µs | 8,974.04 ops/sec | 8952 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.166125,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 176.38 µs | 5,972.26 ops/sec | 5960 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.16225,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 172.54 µs | 6,118.17 ops/sec | 6111 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.160416,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 170.58 µs | 6,184.74 ops/sec | 6173 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.205167,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 222 µs | 4,802.57 ops/sec | 4768 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.294708,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 310.58 µs | 3,359.53 ops/sec | 3348 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.703604,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 2.27 ms | 591.9 ops/sec | 580 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 1.84373,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.93 ms | 539.37 ops/sec | 540 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.246583,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 291.5 µs | 3,986.83 ops/sec | 3955 samples"
          }
        ],
        "release": {
          "ref": "0.20.0",
          "candidateVersion": "0.20.0",
          "previousVersion": "0.19.2",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "edf789e408a3c77132aa6733d047ab1bab9742c86c01c78f23972082cf32ee0b"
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
            "value": 0.172,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 215.33 µs | 5,649.27 ops/sec | 5478 samples"
          },
          {
            "name": "card",
            "value": 0.075958,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 81.29 µs | 13,045.05 ops/sec | 13011 samples"
          },
          {
            "name": "consts",
            "value": 0.059125,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 75 µs | 16,398.01 ops/sec | 16052 samples"
          },
          {
            "name": "counter",
            "value": 0.268834,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 285.42 µs | 3,681.26 ops/sec | 3675 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.301917,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 406.17 µs | 3,182.01 ops/sec | 3112 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.003187,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 1.59 ms | 961.44 ops/sec | 926 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.174417,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 207 µs | 5,574.3 ops/sec | 5515 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.300667,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 319.46 µs | 3,283.9 ops/sec | 3279 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.275645,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 292.58 µs | 3,590.69 ops/sec | 3586 samples"
          },
          {
            "name": "page",
            "value": 0.095084,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 116.13 µs | 10,210.61 ops/sec | 10151 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.735521,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 905.71 µs | 1,307.39 ops/sec | 1298 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.723083,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 847.75 µs | 1,356.71 ops/sec | 1352 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.239584,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 310.21 µs | 4,025.57 ops/sec | 3958 samples"
          },
          {
            "name": "typography",
            "value": 0.396417,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 435.33 µs | 2,485 ops/sec | 2476 samples"
          },
          {
            "name": "use-memo",
            "value": 0.105209,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 115.62 µs | 9,345.39 ops/sec | 9300 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.127041,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 136.42 µs | 7,809.4 ops/sec | 7797 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.113875,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 124.67 µs | 8,621.92 ops/sec | 8586 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 1.930875,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 2.33 ms | 505.29 ops/sec | 501 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.093875,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 117.25 µs | 10,287.03 ops/sec | 10188 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.805417,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 913.13 µs | 1,250.22 ops/sec | 1241 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 6.4505,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 6.7 ms | 154.31 ops/sec | 155 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 998.346292,
            "unit": "ms",
            "range": "±3.18%",
            "extra": "p95 1.1 s | 0.98 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 3.778583,
            "unit": "ms",
            "range": "±3.24%",
            "extra": "p95 5.71 ms | 249.18 ops/sec | 122 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.437584,
            "unit": "ms",
            "range": "±3.18%",
            "extra": "p95 1.01 ms | 2,113.31 ops/sec | 1825 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.510833,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 637.42 µs | 1,908.96 ops/sec | 1873 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.287646,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 357.71 µs | 3,428.93 ops/sec | 3366 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.328833,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 379.17 µs | 2,987.4 ops/sec | 2979 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.289,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 348.08 µs | 3,380.27 ops/sec | 3355 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.350833,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 440.25 µs | 2,738.37 ops/sec | 2716 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.853312,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 915.83 µs | 1,159.47 ops/sec | 1158 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.308291,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 326.46 µs | 3,210.68 ops/sec | 3206 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.152083,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 164.33 µs | 6,474.43 ops/sec | 6452 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.22825,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 254.87 µs | 4,306.05 ops/sec | 4290 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.115459,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 126.58 µs | 8,506.47 ops/sec | 8476 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.183959,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 221.67 µs | 5,279.21 ops/sec | 5232 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.17075,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 181.17 µs | 5,808.05 ops/sec | 5799 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.267209,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 319 µs | 3,702.15 ops/sec | 3667 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.190167,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 201.96 µs | 5,201.71 ops/sec | 5189 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.271458,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 285.88 µs | 3,646.66 ops/sec | 3641 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.10675,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 116.46 µs | 9,249.01 ops/sec | 9222 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.175209,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 202.88 µs | 5,544.76 ops/sec | 5500 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.074,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 84.92 µs | 13,283 ops/sec | 13234 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.33475,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 402 µs | 2,898.07 ops/sec | 2877 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.176417,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 186.96 µs | 5,622.43 ops/sec | 5614 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.27275,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 345.96 µs | 3,517.92 ops/sec | 3491 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.235291,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 251.67 µs | 4,203.56 ops/sec | 4195 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.172542,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 184.33 µs | 5,736.92 ops/sec | 5727 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.192084,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 203.83 µs | 5,160.06 ops/sec | 5152 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.16925,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 185.29 µs | 5,811.87 ops/sec | 5798 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.271959,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 288 µs | 3,641.51 ops/sec | 3636 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.283292,
            "unit": "ms",
            "range": "±1.72%",
            "extra": "p95 519.17 µs | 3,313.38 ops/sec | 3083 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.203459,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 374.88 µs | 4,745.58 ops/sec | 4383 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.277375,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 404.88 µs | 3,408.67 ops/sec | 3272 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.225792,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 342.17 µs | 4,352.61 ops/sec | 4195 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.178833,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 242.21 µs | 5,317.35 ops/sec | 5244 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.117437,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 5.78 ms | 192.18 ops/sec | 192 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.248167,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 279 µs | 3,926.41 ops/sec | 3911 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.115958,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 133.08 µs | 8,420.27 ops/sec | 8360 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.171584,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 183.58 µs | 5,756.5 ops/sec | 5738 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.177417,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 219.46 µs | 5,495.7 ops/sec | 5414 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.176917,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 204.21 µs | 5,606.1 ops/sec | 5556 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.224125,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 298.21 µs | 4,236.13 ops/sec | 4159 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.311875,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 331.5 µs | 3,166.76 ops/sec | 3147 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.553583,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 1.66 ms | 639.44 ops/sec | 639 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 1.892833,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 2.62 ms | 508.89 ops/sec | 503 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.264292,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 321.29 µs | 3,699.82 ops/sec | 3666 samples"
          }
        ],
        "release": {
          "ref": "0.20.1-rc.1",
          "candidateVersion": "0.20.1-rc.1",
          "previousVersion": "0.20.0",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "a0d995bb560b3cef9215fb408513b4a142b6a3a4fde9e0da15ab16afcca25331"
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
            "value": 0.200125,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 269.5 µs | 4,934.29 ops/sec | 4772 samples"
          },
          {
            "name": "card",
            "value": 0.090292,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 109.63 µs | 10,868.25 ops/sec | 10551 samples"
          },
          {
            "name": "consts",
            "value": 0.063583,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 78.46 µs | 15,576.13 ops/sec | 15154 samples"
          },
          {
            "name": "counter",
            "value": 0.348166,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 460.25 µs | 2,861.39 ops/sec | 2749 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.40298,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 629.96 µs | 2,403.52 ops/sec | 2264 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.278708,
            "unit": "ms",
            "range": "±2.21%",
            "extra": "p95 1.89 ms | 760.45 ops/sec | 731 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.2335,
            "unit": "ms",
            "range": "±2.14%",
            "extra": "p95 504.79 µs | 4,076.23 ops/sec | 3664 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.312875,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 383.38 µs | 3,138.46 ops/sec | 3113 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.289875,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 360.13 µs | 3,347.6 ops/sec | 3313 samples"
          },
          {
            "name": "page",
            "value": 0.103541,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 139.54 µs | 9,228.7 ops/sec | 9037 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.903708,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.05 ms | 1,099.79 ops/sec | 1094 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.853333,
            "unit": "ms",
            "range": "±1.07%",
            "extra": "p95 1.22 ms | 1,131.15 ops/sec | 1103 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.322208,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 592.12 µs | 2,977.31 ops/sec | 2695 samples"
          },
          {
            "name": "typography",
            "value": 0.535478,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 700.88 µs | 1,853.69 ops/sec | 1810 samples"
          },
          {
            "name": "use-memo",
            "value": 0.12625,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 245.58 µs | 7,307.84 ops/sec | 6796 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.156,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 520.38 µs | 5,778.52 ops/sec | 4862 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.141208,
            "unit": "ms",
            "range": "±2.58%",
            "extra": "p95 428.08 µs | 6,380.71 ops/sec | 5250 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.603209,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 3.92 ms | 373.23 ops/sec | 361 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.117958,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 307.46 µs | 7,763.05 ops/sec | 6726 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.132166,
            "unit": "ms",
            "range": "±3.06%",
            "extra": "p95 2.53 ms | 846.55 ops/sec | 765 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.99675,
            "unit": "ms",
            "range": "±5.73%",
            "extra": "p95 19.34 ms | 87.37 ops/sec | 83 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1804.300291,
            "unit": "ms",
            "range": "±10.87%",
            "extra": "p95 2.14 s | 0.57 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.628542,
            "unit": "ms",
            "range": "±4.69%",
            "extra": "p95 7.43 ms | 173.55 ops/sec | 85 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.570875,
            "unit": "ms",
            "range": "±3.29%",
            "extra": "p95 1.71 ms | 1,666.2 ops/sec | 1386 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.786125,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 1.72 ms | 1,256.19 ops/sec | 1119 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.323521,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 622.21 µs | 2,961.84 ops/sec | 2710 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.395292,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 646.54 µs | 2,400.65 ops/sec | 2260 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.384417,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 694.08 µs | 2,571.84 ops/sec | 2373 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.360542,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 528.42 µs | 2,605.92 ops/sec | 2549 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.955792,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 1.24 ms | 1,015.61 ops/sec | 996 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.343959,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 489.79 µs | 2,808.1 ops/sec | 2745 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.168125,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 267.67 µs | 5,693.06 ops/sec | 5476 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.26402,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 479.21 µs | 3,616.62 ops/sec | 3346 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.135292,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 191.08 µs | 7,208.02 ops/sec | 6871 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.222583,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 324 µs | 4,392.59 ops/sec | 4270 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.211479,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 281.42 µs | 4,685.87 ops/sec | 4560 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.322812,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 435.54 µs | 3,106.63 ops/sec | 3018 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.235313,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 343.21 µs | 4,205.44 ops/sec | 4040 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.350084,
            "unit": "ms",
            "range": "±1.52%",
            "extra": "p95 584.38 µs | 2,759.45 ops/sec | 2597 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.129875,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 207 µs | 7,494.89 ops/sec | 7098 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.19775,
            "unit": "ms",
            "range": "±2.39%",
            "extra": "p95 350.42 µs | 4,793.15 ops/sec | 4325 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.090167,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 188 µs | 10,690.25 ops/sec | 9540 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.382959,
            "unit": "ms",
            "range": "±1.50%",
            "extra": "p95 638.08 µs | 2,467.88 ops/sec | 2324 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.201709,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 357.29 µs | 4,691.37 ops/sec | 4401 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.373541,
            "unit": "ms",
            "range": "±2.00%",
            "extra": "p95 606.29 µs | 2,581.52 ops/sec | 2392 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.285104,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 412.42 µs | 3,430.62 ops/sec | 3326 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.20525,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 303.13 µs | 4,704.9 ops/sec | 4545 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.226083,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 329 µs | 4,290.4 ops/sec | 4164 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.194166,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 333.38 µs | 4,962.89 ops/sec | 4620 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.353208,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 612.75 µs | 2,767.3 ops/sec | 2577 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.299542,
            "unit": "ms",
            "range": "±7.37%",
            "extra": "p95 839.17 µs | 3,049.22 ops/sec | 2447 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.188583,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 246.54 µs | 5,147.7 ops/sec | 5004 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.286458,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 338.21 µs | 3,416.66 ops/sec | 3392 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.180334,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 247.38 µs | 5,310.63 ops/sec | 5196 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.175833,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 189.5 µs | 5,600.39 ops/sec | 5561 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.519,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 6.75 ms | 177.94 ops/sec | 177 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.268583,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 325.04 µs | 3,647.36 ops/sec | 3606 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.132458,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 193.92 µs | 7,247.81 ops/sec | 6888 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.189271,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 243.42 µs | 5,150.41 ops/sec | 4966 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.175875,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 208.83 µs | 5,585.55 ops/sec | 5540 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.181708,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 219.92 µs | 5,366.61 ops/sec | 5307 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.268875,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 407.83 µs | 3,665.57 ops/sec | 3511 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.378042,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 463.83 µs | 2,638.54 ops/sec | 2599 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.148959,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 2.75 ms | 470.93 ops/sec | 460 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.782354,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 3.28 ms | 361.29 ops/sec | 358 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.315125,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 445.33 µs | 3,071.47 ops/sec | 2973 samples"
          }
        ],
        "release": {
          "ref": "0.20.1",
          "candidateVersion": "0.20.1",
          "previousVersion": "0.20.0",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "86d5b8acb2d342c7f5be36e7b757e68ceb9d62064f754f452f05f92d4f762dec"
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
            "value": 0.24325,
            "unit": "ms",
            "range": "±1.98%",
            "extra": "p95 522.5 µs | 3,876.23 ops/sec | 3393 samples"
          },
          {
            "name": "card",
            "value": 0.102417,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 217.58 µs | 9,408.81 ops/sec | 8369 samples"
          },
          {
            "name": "consts",
            "value": 0.0705,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 114.92 µs | 14,018.2 ops/sec | 12504 samples"
          },
          {
            "name": "counter",
            "value": 0.33975,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 460.25 µs | 2,925.54 ops/sec | 2823 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.409625,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 699.13 µs | 2,352.85 ops/sec | 2210 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.279958,
            "unit": "ms",
            "range": "±3.65%",
            "extra": "p95 3.02 ms | 726.26 ops/sec | 648 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.288125,
            "unit": "ms",
            "range": "±3.04%",
            "extra": "p95 1.19 ms | 3,100.89 ops/sec | 2344 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.435625,
            "unit": "ms",
            "range": "±2.75%",
            "extra": "p95 758.54 µs | 2,215.62 ops/sec | 2003 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.422208,
            "unit": "ms",
            "range": "±4.06%",
            "extra": "p95 1.89 ms | 2,131.98 ops/sec | 1643 samples"
          },
          {
            "name": "page",
            "value": 0.128937,
            "unit": "ms",
            "range": "±1.85%",
            "extra": "p95 349.25 µs | 7,349 ops/sec | 6272 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.312042,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 1.8 ms | 779.93 ops/sec | 749 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.264938,
            "unit": "ms",
            "range": "±1.72%",
            "extra": "p95 1.92 ms | 773.13 ops/sec | 744 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.358917,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 595.29 µs | 2,696.13 ops/sec | 2540 samples"
          },
          {
            "name": "typography",
            "value": 0.539917,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 693.5 µs | 1,876 ops/sec | 1802 samples"
          },
          {
            "name": "use-memo",
            "value": 0.135375,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 189.33 µs | 7,366 ops/sec | 7042 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.183,
            "unit": "ms",
            "range": "±2.23%",
            "extra": "p95 719.83 µs | 4,834.8 ops/sec | 3781 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.13977,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 272.5 µs | 6,678.08 ops/sec | 6182 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.937063,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 3.75 ms | 345.81 ops/sec | 336 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.121625,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 170.79 µs | 8,286.84 ops/sec | 7919 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.092728,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 1.32 ms | 903.43 ops/sec | 886 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 11.445209,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 13.13 ms | 90.1 ops/sec | 89 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1579.673688,
            "unit": "ms",
            "range": "±8.55%",
            "extra": "p95 1.91 s | 0.64 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.08225,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 7.05 ms | 163.32 ops/sec | 82 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.532375,
            "unit": "ms",
            "range": "±1.57%",
            "extra": "p95 877.54 µs | 1,816.19 ops/sec | 1716 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.739084,
            "unit": "ms",
            "range": "±1.48%",
            "extra": "p95 1.09 ms | 1,323.21 ops/sec | 1270 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.284666,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 387.25 µs | 3,374.1 ops/sec | 3279 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.384208,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 472.42 µs | 2,545.51 ops/sec | 2479 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.367333,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 490.46 µs | 2,642.54 ops/sec | 2581 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.519916,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 891.92 µs | 1,850.09 ops/sec | 1753 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.100105,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 1.42 ms | 886.34 ops/sec | 872 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.360146,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 446.92 µs | 2,717.85 ops/sec | 2686 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.1825,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 274.54 µs | 5,252.74 ops/sec | 5061 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.262792,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 321.37 µs | 3,743.19 ops/sec | 3701 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.131375,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 185.88 µs | 7,308.04 ops/sec | 7171 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.198395,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 235.21 µs | 4,932.74 ops/sec | 4890 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.194667,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 251.46 µs | 5,023.03 ops/sec | 4945 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.288208,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 466.25 µs | 3,284.66 ops/sec | 3165 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.268209,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 578.75 µs | 3,498.96 ops/sec | 3173 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.348667,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 469.13 µs | 2,820.68 ops/sec | 2741 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.1385,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 379.13 µs | 6,635.4 ops/sec | 5681 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.225125,
            "unit": "ms",
            "range": "±2.35%",
            "extra": "p95 688.96 µs | 4,085.24 ops/sec | 3482 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.099792,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 204.79 µs | 9,485.16 ops/sec | 8553 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.423459,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 686.63 µs | 2,283.06 ops/sec | 2164 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.195584,
            "unit": "ms",
            "range": "±2.08%",
            "extra": "p95 289.54 µs | 4,908.23 ops/sec | 4521 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.334167,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 609.46 µs | 2,822.42 ops/sec | 2659 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.310229,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 699.17 µs | 3,041.36 ops/sec | 2720 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.23375,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 514.13 µs | 3,975.98 ops/sec | 3585 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.245417,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 645.37 µs | 3,801.95 ops/sec | 3348 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.190125,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 300.83 µs | 5,081.98 ops/sec | 4913 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.323896,
            "unit": "ms",
            "range": "±2.65%",
            "extra": "p95 680.25 µs | 2,873.67 ops/sec | 2534 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.338208,
            "unit": "ms",
            "range": "±1.93%",
            "extra": "p95 687.17 µs | 2,806.92 ops/sec | 2542 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.229626,
            "unit": "ms",
            "range": "±3.15%",
            "extra": "p95 870.62 µs | 3,975.31 ops/sec | 3184 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.379479,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 789.83 µs | 2,490.59 ops/sec | 2278 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.1925,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 249.88 µs | 5,027.1 ops/sec | 4929 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.205562,
            "unit": "ms",
            "range": "±2.17%",
            "extra": "p95 452.25 µs | 4,566.93 ops/sec | 4012 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.888125,
            "unit": "ms",
            "range": "±4.62%",
            "extra": "p95 15.31 ms | 108.63 ops/sec | 105 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.326563,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 513.88 µs | 2,952.13 ops/sec | 2802 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.145209,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 306.33 µs | 6,306.69 ops/sec | 5805 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.201167,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 429.37 µs | 4,653.22 ops/sec | 4263 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.184604,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 251.42 µs | 5,198.29 ops/sec | 5058 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.208437,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 399.42 µs | 4,541.88 ops/sec | 4204 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.281021,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 443.42 µs | 3,462.66 ops/sec | 3286 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.436062,
            "unit": "ms",
            "range": "±1.66%",
            "extra": "p95 877.79 µs | 2,154.63 ops/sec | 1988 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.293417,
            "unit": "ms",
            "range": "±3.48%",
            "extra": "p95 4.54 ms | 424.67 ops/sec | 396 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.54502,
            "unit": "ms",
            "range": "±2.30%",
            "extra": "p95 3.15 ms | 404.01 ops/sec | 392 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.318333,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 571.5 µs | 2,968.5 ops/sec | 2714 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "5e2992d48797ae94bf966bb56b4f9f158e9151e89b78a777a6766b29cd4e9771"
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
            "value": 0.232292,
            "unit": "ms",
            "range": "±2.86%",
            "extra": "p95 895.75 µs | 3,866.11 ops/sec | 3079 samples"
          },
          {
            "name": "card",
            "value": 0.102021,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 333.96 µs | 8,815.39 ops/sec | 7162 samples"
          },
          {
            "name": "consts",
            "value": 0.072083,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 231.88 µs | 12,613.56 ops/sec | 10336 samples"
          },
          {
            "name": "counter",
            "value": 0.388458,
            "unit": "ms",
            "range": "±2.25%",
            "extra": "p95 1.09 ms | 2,373.31 ops/sec | 2045 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.460417,
            "unit": "ms",
            "range": "±2.63%",
            "extra": "p95 1.3 ms | 2,004.66 ops/sec | 1697 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.51025,
            "unit": "ms",
            "range": "±5.47%",
            "extra": "p95 4.42 ms | 622.79 ops/sec | 513 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.253292,
            "unit": "ms",
            "range": "±3.35%",
            "extra": "p95 909.33 µs | 3,572.89 ops/sec | 2778 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.417375,
            "unit": "ms",
            "range": "±2.23%",
            "extra": "p95 1.04 ms | 2,224.73 ops/sec | 1990 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.384833,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 624.87 µs | 2,472.02 ops/sec | 2305 samples"
          },
          {
            "name": "page",
            "value": 0.116792,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 255.33 µs | 8,028.89 ops/sec | 7268 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.135208,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 1.57 ms | 874.5 ops/sec | 845 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.030812,
            "unit": "ms",
            "range": "±1.56%",
            "extra": "p95 1.35 ms | 967.51 ops/sec | 936 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.2925,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 443.96 µs | 3,299.02 ops/sec | 3176 samples"
          },
          {
            "name": "typography",
            "value": 0.437375,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 669 µs | 2,213.73 ops/sec | 2152 samples"
          },
          {
            "name": "use-memo",
            "value": 0.131333,
            "unit": "ms",
            "range": "±1.58%",
            "extra": "p95 231.75 µs | 7,372.83 ops/sec | 6711 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.147583,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 237.96 µs | 6,534.33 ops/sec | 6247 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.136292,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 180.33 µs | 7,395.34 ops/sec | 7128 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.195167,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 2.71 ms | 458.23 ops/sec | 452 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.113291,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 171.12 µs | 8,736.84 ops/sec | 8244 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.903708,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.21 ms | 1,100.32 ops/sec | 1080 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 8.68025,
            "unit": "ms",
            "range": "±1.86%",
            "extra": "p95 10.69 ms | 115.45 ops/sec | 115 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1254.441542,
            "unit": "ms",
            "range": "±10.76%",
            "extra": "p95 1.88 s | 0.76 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.600041,
            "unit": "ms",
            "range": "±2.82%",
            "extra": "p95 6.8 ms | 178.75 ops/sec | 89 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.463375,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 710 µs | 2,075.71 ops/sec | 1993 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.642041,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 930.04 µs | 1,513.61 ops/sec | 1452 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.295875,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 456.25 µs | 3,234.21 ops/sec | 3083 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.3875,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 560.25 µs | 2,494.36 ops/sec | 2411 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.364729,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 515.67 µs | 2,650.55 ops/sec | 2562 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.465083,
            "unit": "ms",
            "range": "±2.23%",
            "extra": "p95 857.21 µs | 2,033.81 ops/sec | 1867 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.132125,
            "unit": "ms",
            "range": "±2.81%",
            "extra": "p95 2.74 ms | 835.46 ops/sec | 775 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.367916,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 460.08 µs | 2,663.7 ops/sec | 2633 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.177959,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 513.42 µs | 5,241.6 ops/sec | 4680 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.265875,
            "unit": "ms",
            "range": "±1.90%",
            "extra": "p95 794.29 µs | 3,503.9 ops/sec | 3149 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.128375,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 164.83 µs | 7,473.5 ops/sec | 7154 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.199875,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 241.04 µs | 4,863.79 ops/sec | 4728 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.189375,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 226.37 µs | 5,141.91 ops/sec | 5056 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.277646,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 328.37 µs | 3,522.16 ops/sec | 3462 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.224834,
            "unit": "ms",
            "range": "±3.80%",
            "extra": "p95 484.04 µs | 4,152.58 ops/sec | 3583 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.317084,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 560 µs | 2,979.16 ops/sec | 2727 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.125687,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 189.87 µs | 7,654.99 ops/sec | 7324 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.213625,
            "unit": "ms",
            "range": "±1.65%",
            "extra": "p95 447.42 µs | 4,385.49 ops/sec | 3962 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.085458,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 174.29 µs | 10,948.85 ops/sec | 9943 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.400375,
            "unit": "ms",
            "range": "±3.71%",
            "extra": "p95 638.25 µs | 2,370.47 ops/sec | 2207 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.206917,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 410.92 µs | 4,507.38 ops/sec | 4151 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.328375,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 413 µs | 2,978.53 ops/sec | 2928 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.31225,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 380.12 µs | 3,281.14 ops/sec | 3187 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.205375,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 330.08 µs | 4,630.13 ops/sec | 4359 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.23175,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 347.96 µs | 4,147.73 ops/sec | 3968 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.194167,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 244.33 µs | 5,001.95 ops/sec | 4897 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.343584,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 518.5 µs | 2,790.57 ops/sec | 2707 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.3475,
            "unit": "ms",
            "range": "±2.83%",
            "extra": "p95 700.5 µs | 2,719.22 ops/sec | 2382 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.212333,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 326.63 µs | 4,524.93 ops/sec | 4278 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.374375,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 559.17 µs | 2,624.23 ops/sec | 2511 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.247188,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 545.5 µs | 3,777.29 ops/sec | 3406 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.326917,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 560.46 µs | 3,051.54 ops/sec | 2825 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.694104,
            "unit": "ms",
            "range": "±6.54%",
            "extra": "p95 17.94 ms | 91.08 ops/sec | 86 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.37825,
            "unit": "ms",
            "range": "±3.00%",
            "extra": "p95 1.33 ms | 2,460.69 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.180792,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 607.92 µs | 5,187.76 ops/sec | 4220 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.266396,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 741.5 µs | 3,591.53 ops/sec | 3094 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.23975,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 521.33 µs | 3,946.63 ops/sec | 3503 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.199042,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 255.75 µs | 4,876.26 ops/sec | 4775 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.278021,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 436.83 µs | 3,468.51 ops/sec | 3292 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.431708,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 689.96 µs | 2,236.16 ops/sec | 2105 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.512833,
            "unit": "ms",
            "range": "±1.47%",
            "extra": "p95 3.25 ms | 396.58 ops/sec | 390 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.355959,
            "unit": "ms",
            "range": "±3.61%",
            "extra": "p95 6.13 ms | 284.38 ops/sec | 269 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.333479,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 473.79 µs | 2,914.25 ops/sec | 2810 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "203441af5bdadaa448ca823551783466b0c6dcc1a7245e7f09b95c63274ff45d"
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
            "value": 0.173833,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 221.75 µs | 5,801.24 ops/sec | 5659 samples"
          },
          {
            "name": "card",
            "value": 0.082416,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 120.46 µs | 12,045.89 ops/sec | 11400 samples"
          },
          {
            "name": "consts",
            "value": 0.05125,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 67.75 µs | 18,769.9 ops/sec | 18401 samples"
          },
          {
            "name": "counter",
            "value": 0.264667,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 340.79 µs | 3,660.7 ops/sec | 3602 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.290916,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 365.5 µs | 3,341.03 ops/sec | 3299 samples"
          },
          {
            "name": "global-tokens",
            "value": 0.945583,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 1.14 ms | 1,044.5 ops/sec | 1029 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.16325,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 209.21 µs | 5,912.19 ops/sec | 5826 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.315708,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 400.79 µs | 3,099.13 ops/sec | 3050 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.28225,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 368.5 µs | 3,428.92 ops/sec | 3358 samples"
          },
          {
            "name": "page",
            "value": 0.093042,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 118.71 µs | 10,378.29 ops/sec | 10177 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.796938,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 993.29 µs | 1,249.66 ops/sec | 1232 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.800209,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 1.05 ms | 1,226.39 ops/sec | 1209 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.268708,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 360.71 µs | 3,679.78 ops/sec | 3597 samples"
          },
          {
            "name": "typography",
            "value": 0.406959,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 527.75 µs | 2,413.77 ops/sec | 2370 samples"
          },
          {
            "name": "use-memo",
            "value": 0.101292,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 126.75 µs | 9,760.35 ops/sec | 9625 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.113708,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 152.63 µs | 8,354.56 ops/sec | 8233 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.114542,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 145.13 µs | 8,512.07 ops/sec | 8309 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.023292,
            "unit": "ms",
            "range": "±1.39%",
            "extra": "p95 2.61 ms | 488.38 ops/sec | 479 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.10175,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 128.17 µs | 9,946.18 ops/sec | 9625 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.91075,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 1.04 ms | 1,152.25 ops/sec | 1135 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 6.605125,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 8.32 ms | 145.99 ops/sec | 145 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1185.008354,
            "unit": "ms",
            "range": "±3.80%",
            "extra": "p95 1.3 s | 0.85 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.18498,
            "unit": "ms",
            "range": "±2.26%",
            "extra": "p95 4.82 ms | 232.58 ops/sec | 116 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.443479,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 612.83 µs | 2,234.51 ops/sec | 2184 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.494062,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 597.29 µs | 1,953.36 ops/sec | 1940 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.233,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 276.92 µs | 4,172.3 ops/sec | 4150 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.30525,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 388.25 µs | 3,167.65 ops/sec | 3129 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.281542,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 301.54 µs | 3,506.99 ops/sec | 3498 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.330625,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 349.96 µs | 2,993.48 ops/sec | 2992 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.812916,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 846.12 µs | 1,218.49 ops/sec | 1216 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.277834,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 293.12 µs | 3,571.52 ops/sec | 3568 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.136167,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 169.38 µs | 7,121.85 ops/sec | 7082 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.201042,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 265.58 µs | 4,757.72 ops/sec | 4704 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.101625,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 108.04 µs | 9,769.12 ops/sec | 9758 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.153833,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 165.46 µs | 6,454.58 ops/sec | 6448 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.177438,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 209.79 µs | 5,623.77 ops/sec | 5548 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.263,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 390.25 µs | 3,718.64 ops/sec | 3593 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.168166,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 184.67 µs | 5,843.37 ops/sec | 5836 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.247459,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 337.46 µs | 3,832 ops/sec | 3730 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.105167,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 139.29 µs | 9,042.04 ops/sec | 8801 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.182,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 224.12 µs | 5,499.68 ops/sec | 5383 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.069166,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 83.92 µs | 14,245.07 ops/sec | 14091 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.312917,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 473.71 µs | 3,062.39 ops/sec | 2987 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.159833,
            "unit": "ms",
            "range": "±2.01%",
            "extra": "p95 203.13 µs | 6,050.11 ops/sec | 5918 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.266875,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 336.25 µs | 3,645.52 ops/sec | 3590 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.231792,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 279.25 µs | 4,242.52 ops/sec | 4196 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.179125,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 238.46 µs | 5,469.52 ops/sec | 5346 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.200958,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 284.38 µs | 4,837.04 ops/sec | 4701 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.153834,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 205.12 µs | 6,125.84 ops/sec | 6043 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.284875,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 370.04 µs | 3,397.79 ops/sec | 3319 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.249834,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 287 µs | 3,914.93 ops/sec | 3881 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.168375,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 200.5 µs | 5,790.07 ops/sec | 5735 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.276917,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 302.87 µs | 3,563.91 ops/sec | 3557 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.16625,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 187.21 µs | 5,892.23 ops/sec | 5826 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.174583,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 200 µs | 5,597.32 ops/sec | 5559 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.871666,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 6.56 ms | 169.94 ops/sec | 170 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.253334,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 298.33 µs | 3,897.17 ops/sec | 3862 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.123166,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 148.12 µs | 8,057.62 ops/sec | 7927 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.172792,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 211.17 µs | 5,629.59 ops/sec | 5570 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.164166,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 185.12 µs | 6,035.21 ops/sec | 5995 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.162375,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 182 µs | 6,082.32 ops/sec | 6046 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.220125,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 249.96 µs | 4,477.71 ops/sec | 4420 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.295084,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 324.33 µs | 3,344.75 ops/sec | 3320 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.710041,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.93 ms | 580.5 ops/sec | 579 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.067209,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 2.51 ms | 477.71 ops/sec | 475 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.249875,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 299.04 µs | 3,911.16 ops/sec | 3872 samples"
          }
        ],
        "release": {
          "ref": "0.20.2",
          "candidateVersion": "0.20.2",
          "previousVersion": "0.20.1",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "4d8b08e51abce99c64ee3179633e176189d1506214bc549aa3bda8318c4d0b01"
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
            "value": 0.218792,
            "unit": "ms",
            "range": "±1.95%",
            "extra": "p95 509.13 µs | 4,305.1 ops/sec | 3746 samples"
          },
          {
            "name": "card",
            "value": 0.08675,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 130.25 µs | 11,023.3 ops/sec | 10599 samples"
          },
          {
            "name": "consts",
            "value": 0.05825,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 83.79 µs | 16,275.63 ops/sec | 15593 samples"
          },
          {
            "name": "counter",
            "value": 0.337542,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 521.83 µs | 2,864.48 ops/sec | 2744 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.409541,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 609.58 µs | 2,397.45 ops/sec | 2317 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.427854,
            "unit": "ms",
            "range": "±3.70%",
            "extra": "p95 3.6 ms | 655.71 ops/sec | 590 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.188563,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 271.5 µs | 5,116.89 ops/sec | 4954 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.347521,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 514.42 µs | 2,771.24 ops/sec | 2692 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.335125,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 485.38 µs | 2,882.35 ops/sec | 2773 samples"
          },
          {
            "name": "page",
            "value": 0.109459,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 146.08 µs | 8,860.2 ops/sec | 8599 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.859042,
            "unit": "ms",
            "range": "±1.09%",
            "extra": "p95 1.21 ms | 1,122.63 ops/sec | 1095 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.956375,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 1.41 ms | 1,033.7 ops/sec | 989 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.294667,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 528.33 µs | 3,237.22 ops/sec | 2987 samples"
          },
          {
            "name": "typography",
            "value": 0.432375,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 631.12 µs | 2,228.41 ops/sec | 2171 samples"
          },
          {
            "name": "use-memo",
            "value": 0.128625,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 225.29 µs | 7,575.02 ops/sec | 7069 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.143,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 212.88 µs | 6,749.78 ops/sec | 6517 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.123792,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 181.12 µs | 7,828.72 ops/sec | 7551 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.041875,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 2.86 ms | 474.39 ops/sec | 463 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.098125,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 121.75 µs | 9,982.03 ops/sec | 9806 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.765708,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 981.37 µs | 1,270.69 ops/sec | 1256 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 7.335917,
            "unit": "ms",
            "range": "±3.01%",
            "extra": "p95 10.72 ms | 131.16 ops/sec | 129 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1323.931375,
            "unit": "ms",
            "range": "±4.52%",
            "extra": "p95 1.53 s | 0.75 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 5.575458,
            "unit": "ms",
            "range": "±3.57%",
            "extra": "p95 7.05 ms | 185.76 ops/sec | 91 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.422375,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 599.87 µs | 2,298.78 ops/sec | 2245 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.589708,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 856.38 µs | 1,645.45 ops/sec | 1595 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.274833,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 403.62 µs | 3,500.63 ops/sec | 3388 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.342229,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 458.29 µs | 2,821.32 ops/sec | 2768 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.352042,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 438.83 µs | 2,795.33 ops/sec | 2762 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.421292,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 599.87 µs | 2,297.68 ops/sec | 2245 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.067,
            "unit": "ms",
            "range": "±1.79%",
            "extra": "p95 1.66 ms | 913.47 ops/sec | 873 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.363167,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 526.79 µs | 2,676.04 ops/sec | 2603 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.193625,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 380.83 µs | 4,896.5 ops/sec | 4385 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.301708,
            "unit": "ms",
            "range": "±1.67%",
            "extra": "p95 557.42 µs | 3,157.65 ops/sec | 2901 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.13925,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 205.17 µs | 7,004.35 ops/sec | 6755 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.205146,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 313.83 µs | 4,706.42 ops/sec | 4516 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.186167,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 234.83 µs | 5,248.98 ops/sec | 5173 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.31775,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 505.42 µs | 3,110.43 ops/sec | 2927 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.217167,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 410.92 µs | 4,351.66 ops/sec | 4012 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.305229,
            "unit": "ms",
            "range": "±3.12%",
            "extra": "p95 532.71 µs | 3,097.81 ops/sec | 2782 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.110958,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 131.33 µs | 8,875.32 ops/sec | 8796 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.195625,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 250.54 µs | 4,999.11 ops/sec | 4896 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.07825,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 101.75 µs | 12,255.98 ops/sec | 12037 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.339688,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 437.54 µs | 2,857.98 ops/sec | 2820 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.183208,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 214.04 µs | 5,358.74 ops/sec | 5307 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.290791,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 414.75 µs | 3,322.06 ops/sec | 3223 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.275542,
            "unit": "ms",
            "range": "±1.62%",
            "extra": "p95 471.42 µs | 3,470.49 ops/sec | 3217 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.198375,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 270.25 µs | 4,928.9 ops/sec | 4795 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.207834,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 284.21 µs | 4,688.84 ops/sec | 4586 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.189208,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 245.75 µs | 5,184.57 ops/sec | 5072 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.2925,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 381.12 µs | 3,311.5 ops/sec | 3268 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.290667,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 396.92 µs | 3,382.74 ops/sec | 3295 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.200271,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 302.58 µs | 4,810.49 ops/sec | 4646 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.318291,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 478.75 µs | 3,028.92 ops/sec | 2896 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.190417,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 263.67 µs | 5,096.81 ops/sec | 4977 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.191146,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 274.38 µs | 5,008.42 ops/sec | 4896 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.727708,
            "unit": "ms",
            "range": "±3.75%",
            "extra": "p95 9.69 ms | 164.52 ops/sec | 159 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.265,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 473.96 µs | 3,474.96 ops/sec | 3294 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.131,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 232.87 µs | 7,299.99 ops/sec | 6802 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.195375,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 294.42 µs | 4,950.66 ops/sec | 4775 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.207666,
            "unit": "ms",
            "range": "±2.51%",
            "extra": "p95 356.54 µs | 4,542.27 ops/sec | 4194 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.180416,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 231.25 µs | 5,445.1 ops/sec | 5364 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.25875,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 375.58 µs | 3,763.97 ops/sec | 3623 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.368041,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 516.67 µs | 2,691.13 ops/sec | 2621 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.38275,
            "unit": "ms",
            "range": "±1.18%",
            "extra": "p95 2.9 ms | 418.63 ops/sec | 414 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.431854,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 3.7 ms | 392.59 ops/sec | 380 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.363146,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 612.17 µs | 2,695.32 ops/sec | 2514 samples"
          }
        ],
        "release": {
          "ref": "0.20.3-rc.1",
          "candidateVersion": "0.20.3-rc.1",
          "previousVersion": "0.20.2",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "4caeceba08fc0739a3fe1a091c3eb40b91bd5b028d3f1be2c514e05402cd87e1"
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
            "value": 0.223916,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 293.62 µs | 4,426.98 ops/sec | 4298 samples"
          },
          {
            "name": "card",
            "value": 0.0925,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 111.33 µs | 10,816.11 ops/sec | 10533 samples"
          },
          {
            "name": "consts",
            "value": 0.066583,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 79.71 µs | 14,769.28 ops/sec | 14449 samples"
          },
          {
            "name": "counter",
            "value": 0.3435,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 609.92 µs | 2,781.97 ops/sec | 2552 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.3705,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 515.29 µs | 2,666.8 ops/sec | 2591 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.202459,
            "unit": "ms",
            "range": "±3.94%",
            "extra": "p95 3.32 ms | 777.58 ops/sec | 675 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.217625,
            "unit": "ms",
            "range": "±1.77%",
            "extra": "p95 448.88 µs | 4,392.79 ops/sec | 3959 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.394125,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 561.54 µs | 2,482.7 ops/sec | 2389 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.360166,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 448.04 µs | 2,749.35 ops/sec | 2656 samples"
          },
          {
            "name": "page",
            "value": 0.113,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 195.58 µs | 8,420.24 ops/sec | 7691 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.005041,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 1.31 ms | 984.98 ops/sec | 955 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.926958,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 1.19 ms | 1,064.77 ops/sec | 1037 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.318417,
            "unit": "ms",
            "range": "±4.54%",
            "extra": "p95 1.12 ms | 2,870.96 ops/sec | 2315 samples"
          },
          {
            "name": "typography",
            "value": 0.627958,
            "unit": "ms",
            "range": "±3.49%",
            "extra": "p95 1.87 ms | 1,437.99 ops/sec | 1201 samples"
          },
          {
            "name": "use-memo",
            "value": 0.137292,
            "unit": "ms",
            "range": "±2.13%",
            "extra": "p95 377.21 µs | 6,708.66 ops/sec | 5553 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.152542,
            "unit": "ms",
            "range": "±1.76%",
            "extra": "p95 278.12 µs | 6,268.16 ops/sec | 5701 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.137584,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 216.04 µs | 7,090.02 ops/sec | 6627 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.876563,
            "unit": "ms",
            "range": "±3.71%",
            "extra": "p95 5.91 ms | 323.2 ops/sec | 302 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.124605,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 352.62 µs | 7,609.46 ops/sec | 6780 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.076833,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 2.19 ms | 885.2 ops/sec | 823 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.406771,
            "unit": "ms",
            "range": "±4.79%",
            "extra": "p95 17.2 ms | 90.03 ops/sec | 88 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1445.063062,
            "unit": "ms",
            "range": "±20.13%",
            "extra": "p95 2.69 s | 0.64 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.398125,
            "unit": "ms",
            "range": "±6.77%",
            "extra": "p95 11.69 ms | 151.32 ops/sec | 71 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.526125,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 950.79 µs | 1,846.06 ops/sec | 1713 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.908667,
            "unit": "ms",
            "range": "±3.24%",
            "extra": "p95 2.28 ms | 1,042.08 ops/sec | 917 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.3615,
            "unit": "ms",
            "range": "±2.61%",
            "extra": "p95 995.17 µs | 2,606.23 ops/sec | 2245 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.429833,
            "unit": "ms",
            "range": "±1.81%",
            "extra": "p95 691.58 µs | 2,239.17 ops/sec | 2097 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.417313,
            "unit": "ms",
            "range": "±2.00%",
            "extra": "p95 742.92 µs | 2,275.55 ops/sec | 2122 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.465291,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 729.5 µs | 2,069.9 ops/sec | 1965 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.166937,
            "unit": "ms",
            "range": "±2.15%",
            "extra": "p95 1.92 ms | 813.55 ops/sec | 776 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.369958,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 572.5 µs | 2,605.01 ops/sec | 2509 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.183521,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 248.87 µs | 5,307.7 ops/sec | 5096 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.293062,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 439.12 µs | 3,295.34 ops/sec | 3180 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.135916,
            "unit": "ms",
            "range": "±1.55%",
            "extra": "p95 308.08 µs | 6,871.37 ops/sec | 6105 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.22475,
            "unit": "ms",
            "range": "±3.73%",
            "extra": "p95 1.14 ms | 3,896.34 ops/sec | 2871 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.209792,
            "unit": "ms",
            "range": "±2.99%",
            "extra": "p95 705.92 µs | 4,301.22 ops/sec | 3557 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.328687,
            "unit": "ms",
            "range": "±4.27%",
            "extra": "p95 1.7 ms | 2,695.12 ops/sec | 1980 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.253625,
            "unit": "ms",
            "range": "±4.55%",
            "extra": "p95 647.71 µs | 3,774.66 ops/sec | 3164 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.3395,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 494.58 µs | 2,884.33 ops/sec | 2793 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.122125,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 152.58 µs | 7,927.56 ops/sec | 7735 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.215333,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 300.62 µs | 4,539.6 ops/sec | 4385 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.093292,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 122.42 µs | 10,641.14 ops/sec | 10246 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.421625,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 561.38 µs | 2,391.43 ops/sec | 2327 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.205458,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 295.29 µs | 4,737.52 ops/sec | 4568 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.367791,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 503.5 µs | 2,681.87 ops/sec | 2621 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.323666,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 394.38 µs | 3,064.53 ops/sec | 3023 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.20025,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 281.29 µs | 4,809.95 ops/sec | 4645 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.216937,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 257.42 µs | 4,526.67 ops/sec | 4480 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.20252,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 291.37 µs | 4,773.76 ops/sec | 4672 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.34675,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 488.92 µs | 2,814.82 ops/sec | 2739 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.341042,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 495.96 µs | 2,853.42 ops/sec | 2789 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.220208,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 358.79 µs | 4,363.97 ops/sec | 4032 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.394584,
            "unit": "ms",
            "range": "±2.70%",
            "extra": "p95 1.21 ms | 2,312.93 ops/sec | 1956 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.210896,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 609.29 µs | 4,342.87 ops/sec | 3738 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.238875,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 557 µs | 3,888.8 ops/sec | 3423 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.737208,
            "unit": "ms",
            "range": "±4.50%",
            "extra": "p95 15.03 ms | 109.79 ops/sec | 106 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.321208,
            "unit": "ms",
            "range": "±2.42%",
            "extra": "p95 1.07 ms | 2,820.82 ops/sec | 2399 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.141375,
            "unit": "ms",
            "range": "±1.53%",
            "extra": "p95 292.13 µs | 6,483.03 ops/sec | 5844 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.235209,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 940.33 µs | 3,805.97 ops/sec | 3077 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.22452,
            "unit": "ms",
            "range": "±2.06%",
            "extra": "p95 667.92 µs | 4,038.35 ops/sec | 3432 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.227416,
            "unit": "ms",
            "range": "±2.36%",
            "extra": "p95 846.83 µs | 3,937.99 ops/sec | 3236 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.362917,
            "unit": "ms",
            "range": "±2.22%",
            "extra": "p95 842.08 µs | 2,643.7 ops/sec | 2310 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.621646,
            "unit": "ms",
            "range": "±3.87%",
            "extra": "p95 2.17 ms | 1,483.65 ops/sec | 1120 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.161583,
            "unit": "ms",
            "range": "±3.73%",
            "extra": "p95 5.84 ms | 305.01 ops/sec | 283 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.477708,
            "unit": "ms",
            "range": "±2.32%",
            "extra": "p95 4.86 ms | 281.07 ops/sec | 273 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.359667,
            "unit": "ms",
            "range": "±1.78%",
            "extra": "p95 678.75 µs | 2,643.86 ops/sec | 2423 samples"
          }
        ],
        "release": {
          "ref": "0.20.3",
          "candidateVersion": "0.20.3",
          "previousVersion": "0.20.2",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "4672564b444b0fe31ee22dd7f0e98cc639b08afcc6b1a6f79452031b08f2aff7"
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
            "value": 0.176167,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 245.96 µs | 5,432.18 ops/sec | 5219 samples"
          },
          {
            "name": "card",
            "value": 0.081667,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 103.29 µs | 11,785.26 ops/sec | 11574 samples"
          },
          {
            "name": "consts",
            "value": 0.059959,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 85.42 µs | 15,985.01 ops/sec | 15405 samples"
          },
          {
            "name": "counter",
            "value": 0.319875,
            "unit": "ms",
            "range": "±2.04%",
            "extra": "p95 653.87 µs | 2,979.54 ops/sec | 2699 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.402333,
            "unit": "ms",
            "range": "±2.12%",
            "extra": "p95 851.13 µs | 2,360.89 ops/sec | 2145 samples"
          },
          {
            "name": "global-tokens",
            "value": 0.995751,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 1.62 ms | 947.57 ops/sec | 900 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.178208,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 227.21 µs | 5,404.98 ops/sec | 5326 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.320042,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 397.54 µs | 3,026.62 ops/sec | 2994 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.290416,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 387 µs | 3,266.06 ops/sec | 3212 samples"
          },
          {
            "name": "page",
            "value": 0.09725,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 121.08 µs | 9,859.37 ops/sec | 9724 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.758875,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 957.25 µs | 1,263.61 ops/sec | 1251 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.847417,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 1.17 ms | 1,159.37 ops/sec | 1129 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.241584,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 262.37 µs | 4,071.56 ops/sec | 4062 samples"
          },
          {
            "name": "typography",
            "value": 0.411042,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 539.96 µs | 2,328.72 ops/sec | 2291 samples"
          },
          {
            "name": "use-memo",
            "value": 0.107916,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 117 µs | 9,174.72 ops/sec | 9155 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.136291,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 181.58 µs | 7,107.92 ops/sec | 6944 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.114042,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 123.79 µs | 8,685.2 ops/sec | 8666 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 1.857709,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 2.48 ms | 517.1 ops/sec | 511 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.099167,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 124.12 µs | 9,685.94 ops/sec | 9531 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.894792,
            "unit": "ms",
            "range": "±2.91%",
            "extra": "p95 1.51 ms | 1,073.32 ops/sec | 985 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 9.280209,
            "unit": "ms",
            "range": "±7.19%",
            "extra": "p95 20.26 ms | 97.99 ops/sec | 91 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1153.168,
            "unit": "ms",
            "range": "±4.92%",
            "extra": "p95 1.32 s | 0.84 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.18425,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 4.61 ms | 236.22 ops/sec | 119 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.442416,
            "unit": "ms",
            "range": "±2.45%",
            "extra": "p95 913.29 µs | 2,121.78 ops/sec | 1909 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.681792,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 956.87 µs | 1,434.2 ops/sec | 1374 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.2805,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 345.25 µs | 3,479.32 ops/sec | 3437 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.335,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 442.08 µs | 2,825.12 ops/sec | 2781 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.353146,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 483.67 µs | 2,787.85 ops/sec | 2710 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.38675,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 465.58 µs | 2,543.09 ops/sec | 2526 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.89475,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 965.96 µs | 1,106.48 ops/sec | 1105 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.310833,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 446.04 µs | 3,040.3 ops/sec | 2960 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.165875,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 251.42 µs | 5,738.15 ops/sec | 5536 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.233625,
            "unit": "ms",
            "range": "±1.63%",
            "extra": "p95 354.08 µs | 4,048.37 ops/sec | 3873 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.120958,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 156.79 µs | 7,914.49 ops/sec | 7738 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.201291,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 260.54 µs | 4,900.12 ops/sec | 4794 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.20175,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 257.33 µs | 4,902.03 ops/sec | 4784 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.2485,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 290.88 µs | 3,945.29 ops/sec | 3921 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.192916,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 254.12 µs | 4,952.28 ops/sec | 4872 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.274417,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 312.88 µs | 3,579.98 ops/sec | 3563 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.111834,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 148.12 µs | 8,596.37 ops/sec | 8401 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.2075,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 314.71 µs | 4,654.42 ops/sec | 4476 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.082459,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 110.96 µs | 11,738.32 ops/sec | 11307 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.346542,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 373.71 µs | 2,910.43 ops/sec | 2895 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.219,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 315.67 µs | 4,475.38 ops/sec | 4302 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.284624,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 377.08 µs | 3,382.18 ops/sec | 3334 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.234416,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 250.67 µs | 4,228.13 ops/sec | 4218 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.182,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 249.83 µs | 5,253.58 ops/sec | 5090 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.191625,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 260.92 µs | 5,016.24 ops/sec | 4961 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.174959,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 261.54 µs | 5,334.32 ops/sec | 5116 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.280792,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 295.12 µs | 3,524.62 ops/sec | 3515 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.263875,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 370.37 µs | 3,566.25 ops/sec | 3464 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.174125,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 183.54 µs | 5,712.12 ops/sec | 5703 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.376562,
            "unit": "ms",
            "range": "±1.19%",
            "extra": "p95 529.04 µs | 2,640.18 ops/sec | 2530 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.17425,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 189.33 µs | 5,652.3 ops/sec | 5610 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.189125,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 243.17 µs | 5,084.87 ops/sec | 4986 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 7.250875,
            "unit": "ms",
            "range": "±1.29%",
            "extra": "p95 8.35 ms | 137.4 ops/sec | 137 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.256125,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 332.92 µs | 3,771.09 ops/sec | 3696 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.118292,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 149.58 µs | 8,131.09 ops/sec | 8034 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.180917,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 246.21 µs | 5,296.59 ops/sec | 5160 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.171125,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 209.88 µs | 5,665.81 ops/sec | 5604 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.169542,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 179.21 µs | 5,859.87 ops/sec | 5844 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.291771,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 407.92 µs | 3,358.37 ops/sec | 3220 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.319042,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 401.67 µs | 3,025.64 ops/sec | 2982 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.63175,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 2.08 ms | 594.43 ops/sec | 589 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.010333,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 2.56 ms | 478.57 ops/sec | 474 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.247709,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 267.25 µs | 3,982.78 ops/sec | 3977 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.1",
          "candidateVersion": "0.20.4-rc.1",
          "previousVersion": "0.20.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "249d460f0543579ab7c74e643933b2980ab1706d761c9cbdb9b69da9cdfc1f67"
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
            "value": 0.186375,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 221 µs | 5,254.24 ops/sec | 5209 samples"
          },
          {
            "name": "card",
            "value": 0.083958,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 93.96 µs | 11,752.7 ops/sec | 11690 samples"
          },
          {
            "name": "consts",
            "value": 0.061541,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 68.12 µs | 16,099.64 ops/sec | 16010 samples"
          },
          {
            "name": "counter",
            "value": 0.300855,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 348.42 µs | 3,267.88 ops/sec | 3248 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.340542,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 468.75 µs | 2,807.18 ops/sec | 2747 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.014208,
            "unit": "ms",
            "range": "±1.42%",
            "extra": "p95 1.31 ms | 943.77 ops/sec | 920 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.19375,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 215.33 µs | 5,091.16 ops/sec | 5055 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.373084,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 467 µs | 2,654.95 ops/sec | 2626 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.316667,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 353.25 µs | 3,115.08 ops/sec | 3105 samples"
          },
          {
            "name": "page",
            "value": 0.105833,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 119.25 µs | 9,325.05 ops/sec | 9265 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.826292,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 930.25 µs | 1,194.65 ops/sec | 1192 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.818708,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 930.67 µs | 1,206.33 ops/sec | 1203 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.265833,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 298.17 µs | 3,705.13 ops/sec | 3691 samples"
          },
          {
            "name": "typography",
            "value": 0.444875,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 513.17 µs | 2,219.51 ops/sec | 2212 samples"
          },
          {
            "name": "use-memo",
            "value": 0.117667,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 132.13 µs | 8,376.67 ops/sec | 8332 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.140583,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 161.96 µs | 6,972.48 ops/sec | 6929 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.126125,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 152.08 µs | 7,678.06 ops/sec | 7605 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.050417,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 2.25 ms | 483.79 ops/sec | 483 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.101583,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 112.25 µs | 9,738.22 ops/sec | 9699 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 0.827292,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 958.62 µs | 1,187.61 ops/sec | 1181 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 7.510708,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 7.95 ms | 132.52 ops/sec | 133 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1188.972084,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 1.24 s | 0.84 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 4.674083,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 4.96 ms | 213.35 ops/sec | 107 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.4345,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 540.42 µs | 2,232.54 ops/sec | 2211 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.565625,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 639.21 µs | 1,749.16 ops/sec | 1744 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.271708,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 303.21 µs | 3,626.84 ops/sec | 3612 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.362584,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 409.33 µs | 2,723.91 ops/sec | 2713 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.343125,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 391.96 µs | 2,875.88 ops/sec | 2867 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.41075,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 465.75 µs | 2,406.16 ops/sec | 2399 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.984208,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 1.07 ms | 1,008.81 ops/sec | 1007 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.336417,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 379.58 µs | 2,936.17 ops/sec | 2927 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.177833,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 257.04 µs | 5,426.82 ops/sec | 5321 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.253709,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 279.42 µs | 3,885.23 ops/sec | 3869 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.127542,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 142.46 µs | 7,737.17 ops/sec | 7699 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.197125,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 218.33 µs | 5,004.27 ops/sec | 4983 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.185208,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 205.87 µs | 5,320.35 ops/sec | 5297 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.27175,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 333.96 µs | 3,585.98 ops/sec | 3543 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.209416,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 240.12 µs | 4,686.45 ops/sec | 4653 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.297,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 332.13 µs | 3,323.65 ops/sec | 3311 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.117292,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 133.17 µs | 8,393.95 ops/sec | 8350 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.19402,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 235.83 µs | 4,991.18 ops/sec | 4944 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.081708,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 90.75 µs | 12,103.34 ops/sec | 12042 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.356375,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 400.21 µs | 2,770.29 ops/sec | 2761 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.194583,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 215.37 µs | 5,069.15 ops/sec | 5045 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.29675,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 334.71 µs | 3,324.86 ops/sec | 3311 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.253375,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 286.12 µs | 3,885.26 ops/sec | 3871 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.187167,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 209.21 µs | 5,271.48 ops/sec | 5250 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.20825,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 230.33 µs | 4,739.67 ops/sec | 4722 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.197709,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 242.29 µs | 4,956.53 ops/sec | 4895 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.312208,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 355.96 µs | 3,155.76 ops/sec | 3140 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.286167,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 318.33 µs | 3,444.32 ops/sec | 3431 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.208166,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 307.96 µs | 4,657.23 ops/sec | 4456 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.313333,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 367.12 µs | 3,141.35 ops/sec | 3124 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.18825,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 209.21 µs | 5,230.12 ops/sec | 5205 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.195583,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 218.46 µs | 5,037.43 ops/sec | 5015 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 5.977437,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 6.24 ms | 167.48 ops/sec | 168 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.270625,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 326.42 µs | 3,598.93 ops/sec | 3574 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.12925,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 152.87 µs | 7,536.56 ops/sec | 7469 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.18825,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 214.29 µs | 5,213.86 ops/sec | 5183 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.184584,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 203.83 µs | 5,341.22 ops/sec | 5317 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.184875,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 213.88 µs | 5,294.44 ops/sec | 5258 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.239208,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 271.58 µs | 4,109.96 ops/sec | 4065 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.340791,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 387.25 µs | 2,890.12 ops/sec | 2868 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 1.792562,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.93 ms | 554.15 ops/sec | 554 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.199959,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 2.4 ms | 451.24 ops/sec | 451 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.288125,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 350.46 µs | 3,402.86 ops/sec | 3368 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.2",
          "candidateVersion": "0.20.4-rc.2",
          "previousVersion": "0.20.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "6f894c9031184b7e733ac1c6ed686a567df08f04b40b06ffe0bb8560ed5e0315"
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
            "value": 0.198875,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 648.58 µs | 4,662.36 ops/sec | 3827 samples"
          },
          {
            "name": "card",
            "value": 0.0745,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 164.21 µs | 12,821.34 ops/sec | 11372 samples"
          },
          {
            "name": "consts",
            "value": 0.043542,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 88.83 µs | 21,526.42 ops/sec | 19700 samples"
          },
          {
            "name": "counter",
            "value": 0.269708,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 405.5 µs | 3,572 ops/sec | 3419 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.332354,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 577.08 µs | 2,854.35 ops/sec | 2686 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.16077,
            "unit": "ms",
            "range": "±2.55%",
            "extra": "p95 2.13 ms | 822.71 ops/sec | 772 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.2095,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 457.79 µs | 4,474.41 ops/sec | 4011 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.265584,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 485.33 µs | 3,649.31 ops/sec | 3381 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.21425,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 378.75 µs | 4,394.92 ops/sec | 4171 samples"
          },
          {
            "name": "page",
            "value": 0.095625,
            "unit": "ms",
            "range": "±0.91%",
            "extra": "p95 184.17 µs | 9,978.44 ops/sec | 9208 samples"
          },
          {
            "name": "page-tsx",
            "value": 0.60375,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 723.58 µs | 1,627.54 ops/sec | 1617 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.607875,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 835.79 µs | 1,591.06 ops/sec | 1549 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.23498,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 338.71 µs | 4,062.4 ops/sec | 3972 samples"
          },
          {
            "name": "typography",
            "value": 0.426625,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 550.08 µs | 2,287.52 ops/sec | 2259 samples"
          },
          {
            "name": "use-memo",
            "value": 0.100958,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 154.62 µs | 9,420.09 ops/sec | 9118 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.140667,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 178.25 µs | 7,070.76 ops/sec | 6976 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.117667,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 184.92 µs | 8,246.21 ops/sec | 7883 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 2.916,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 3.79 ms | 345.76 ops/sec | 339 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.089875,
            "unit": "ms",
            "range": "±1.41%",
            "extra": "p95 312.62 µs | 9,835.97 ops/sec | 7990 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.002292,
            "unit": "ms",
            "range": "±1.46%",
            "extra": "p95 1.39 ms | 1,005.78 ops/sec | 967 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 9.928584,
            "unit": "ms",
            "range": "±4.99%",
            "extra": "p95 16.33 ms | 99.42 ops/sec | 95 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1491.761396,
            "unit": "ms",
            "range": "±6.27%",
            "extra": "p95 1.7 s | 0.67 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 6.723167,
            "unit": "ms",
            "range": "±8.05%",
            "extra": "p95 12.17 ms | 142.82 ops/sec | 67 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.506167,
            "unit": "ms",
            "range": "±4.00%",
            "extra": "p95 1.94 ms | 1,724.05 ops/sec | 1292 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.864959,
            "unit": "ms",
            "range": "±4.59%",
            "extra": "p95 2.88 ms | 1,089.46 ops/sec | 830 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.289,
            "unit": "ms",
            "range": "±2.16%",
            "extra": "p95 887.13 µs | 3,168.44 ops/sec | 2656 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.522708,
            "unit": "ms",
            "range": "±2.69%",
            "extra": "p95 1.45 ms | 1,810.49 ops/sec | 1497 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.156583,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 498.75 µs | 5,795.16 ops/sec | 4841 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.255208,
            "unit": "ms",
            "range": "±2.84%",
            "extra": "p95 850.54 µs | 3,628.47 ops/sec | 2915 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.382,
            "unit": "ms",
            "range": "±2.07%",
            "extra": "p95 1.05 ms | 2,455.76 ops/sec | 2162 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.375437,
            "unit": "ms",
            "range": "±1.69%",
            "extra": "p95 751.79 µs | 2,538.55 ops/sec | 2324 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.159833,
            "unit": "ms",
            "range": "±1.30%",
            "extra": "p95 361.75 µs | 5,795.03 ops/sec | 5224 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.342917,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 960.75 µs | 2,749.13 ops/sec | 2322 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.126583,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 449.33 µs | 7,079.28 ops/sec | 5846 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.214438,
            "unit": "ms",
            "range": "±1.98%",
            "extra": "p95 559.75 µs | 4,279.04 ops/sec | 3668 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.173437,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 376.92 µs | 5,375.47 ops/sec | 4858 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.2715,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 447.71 µs | 3,504.27 ops/sec | 3352 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.193334,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 326.71 µs | 4,942.95 ops/sec | 4667 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.269959,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 430.54 µs | 3,473.97 ops/sec | 3355 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.095292,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 131.79 µs | 9,970.13 ops/sec | 9663 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.195416,
            "unit": "ms",
            "range": "±1.02%",
            "extra": "p95 329.83 µs | 4,981.53 ops/sec | 4701 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.071292,
            "unit": "ms",
            "range": "±0.90%",
            "extra": "p95 122.37 µs | 13,734.84 ops/sec | 12636 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.364458,
            "unit": "ms",
            "range": "±2.41%",
            "extra": "p95 805.92 µs | 2,582.88 ops/sec | 2279 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.207541,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 384.63 µs | 4,594.2 ops/sec | 4275 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.320124,
            "unit": "ms",
            "range": "±1.92%",
            "extra": "p95 618.79 µs | 2,982.75 ops/sec | 2704 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.222584,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 312.33 µs | 4,323.16 ops/sec | 4201 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.166458,
            "unit": "ms",
            "range": "±1.33%",
            "extra": "p95 326.17 µs | 5,676.37 ops/sec | 5193 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.193958,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 384 µs | 4,836.48 ops/sec | 4420 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.188541,
            "unit": "ms",
            "range": "±1.83%",
            "extra": "p95 518.54 µs | 4,888.13 ops/sec | 4173 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.407667,
            "unit": "ms",
            "range": "±2.44%",
            "extra": "p95 1.12 ms | 2,333.52 ops/sec | 1981 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.36725,
            "unit": "ms",
            "range": "±3.33%",
            "extra": "p95 1.47 ms | 2,490.73 ops/sec | 1967 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.184417,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 334.63 µs | 5,116.31 ops/sec | 4719 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.355459,
            "unit": "ms",
            "range": "±3.16%",
            "extra": "p95 973.17 µs | 2,621.24 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.2245,
            "unit": "ms",
            "range": "±2.43%",
            "extra": "p95 781.42 µs | 4,129.54 ops/sec | 3373 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.20975,
            "unit": "ms",
            "range": "±1.74%",
            "extra": "p95 459.83 µs | 4,451.5 ops/sec | 3973 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 8.911292,
            "unit": "ms",
            "range": "±5.97%",
            "extra": "p95 15.91 ms | 108.75 ops/sec | 101 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.258041,
            "unit": "ms",
            "range": "±1.97%",
            "extra": "p95 738.21 µs | 3,603.39 ops/sec | 3119 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.124167,
            "unit": "ms",
            "range": "±1.82%",
            "extra": "p95 425.04 µs | 7,309.08 ops/sec | 6036 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.194895,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 349.83 µs | 4,861.46 ops/sec | 4518 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.223125,
            "unit": "ms",
            "range": "±2.63%",
            "extra": "p95 903.54 µs | 3,987.24 ops/sec | 3021 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.204645,
            "unit": "ms",
            "range": "±2.24%",
            "extra": "p95 666.96 µs | 4,480.6 ops/sec | 3740 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.272667,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 974.25 µs | 3,322.33 ops/sec | 2737 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.396167,
            "unit": "ms",
            "range": "±3.47%",
            "extra": "p95 1.51 ms | 2,255.65 ops/sec | 1787 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 2.477708,
            "unit": "ms",
            "range": "±4.58%",
            "extra": "p95 5.82 ms | 374.6 ops/sec | 333 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 2.974333,
            "unit": "ms",
            "range": "±4.75%",
            "extra": "p95 6.48 ms | 317.01 ops/sec | 289 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.251792,
            "unit": "ms",
            "range": "±1.89%",
            "extra": "p95 638.08 µs | 3,698.93 ops/sec | 3276 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.3",
          "candidateVersion": "0.20.4-rc.3",
          "previousVersion": "0.20.3",
          "target": "aarch64-apple-darwin",
          "nativeSha256": "23ff303b26bce55388ea2e29b05d498bb04f185e1a0f9c6217e34180820f8567"
        }
      }
    ]
  }
};
