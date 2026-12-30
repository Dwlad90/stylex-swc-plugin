window.BENCHMARK_DATA = {
  "lastUpdate": 1798641432619,
  "repoUrl": "https://github.com/Dwlad90/stylex-swc-plugin",
  "entries": {
    "Benchmark": [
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
            "value": 0.868978,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 905.28 µs | 1,147.66 ops/sec | 1147 samples"
          },
          {
            "name": "card",
            "value": 0.393895,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 424.77 µs | 2,508.78 ops/sec | 2505 samples"
          },
          {
            "name": "consts",
            "value": 0.169367,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 202.16 µs | 5,765.94 ops/sec | 5729 samples"
          },
          {
            "name": "counter",
            "value": 1.529203,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.57 ms | 652.9 ops/sec | 653 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.039185,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.07 ms | 489.91 ops/sec | 490 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.352959,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.41 ms | 298 ops/sec | 298 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.800039,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 828.48 µs | 1,251.23 ops/sec | 1251 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.141763,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.18 ms | 873.17 ops/sec | 873 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.052688,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.08 ms | 947.36 ops/sec | 947 samples"
          },
          {
            "name": "page",
            "value": 0.517655,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 541.67 µs | 1,937.91 ops/sec | 1936 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.427632,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.48 ms | 291.47 ops/sec | 292 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.337466,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.39 ms | 299.35 ops/sec | 300 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.460821,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.5 ms | 682.82 ops/sec | 683 samples"
          },
          {
            "name": "typography",
            "value": 2.254338,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 2.31 ms | 442.63 ops/sec | 443 samples"
          },
          {
            "name": "use-memo",
            "value": 0.585058,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 604.39 µs | 1,720.89 ops/sec | 1720 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.576475,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 606.9 µs | 1,739.22 ops/sec | 1737 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.498541,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 521.11 µs | 2,009.51 ops/sec | 2008 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 10.081787,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 10.3 ms | 99.13 ops/sec | 100 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.536218,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 563.23 µs | 1,872.29 ops/sec | 1870 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.510307,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 6.63 ms | 153.41 ops/sec | 154 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3520.925344,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 3.54 s | 0.28 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 24.368999,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 25.06 ms | 40.98 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "fix_release-benchmarks",
          "candidateVersion": "0.18.3",
          "previousVersion": "0.18.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "265116db9b2633106d522bbfe82a1e1e9468a54fa78f9aa4bbd431a59c07c6d2"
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
            "value": 0.904666,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 936.17 µs | 1,104.22 ops/sec | 1104 samples"
          },
          {
            "name": "card",
            "value": 0.428437,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 459.29 µs | 2,325.1 ops/sec | 2322 samples"
          },
          {
            "name": "consts",
            "value": 0.175429,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 207.77 µs | 5,570.32 ops/sec | 5537 samples"
          },
          {
            "name": "counter",
            "value": 1.57948,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.62 ms | 631.94 ops/sec | 632 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.110992,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.17 ms | 473.5 ops/sec | 474 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.493938,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.56 ms | 286.27 ops/sec | 287 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.827557,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 850.23 µs | 1,210.03 ops/sec | 1210 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.16605,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 1.2 ms | 856.06 ops/sec | 856 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.074177,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.1 ms | 928.49 ops/sec | 929 samples"
          },
          {
            "name": "page",
            "value": 0.540897,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 560.06 µs | 1,861.27 ops/sec | 1860 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.497834,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.56 ms | 285.54 ops/sec | 286 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.400659,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.46 ms | 293.74 ops/sec | 294 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.491682,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.53 ms | 669.85 ops/sec | 670 samples"
          },
          {
            "name": "typography",
            "value": 2.226108,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 2.27 ms | 448.46 ops/sec | 449 samples"
          },
          {
            "name": "use-memo",
            "value": 0.586628,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 606.36 µs | 1,716.77 ops/sec | 1716 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.574348,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 599.62 µs | 1,748.84 ops/sec | 1747 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.497145,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 524.59 µs | 2,013.74 ops/sec | 2012 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.92203,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 10.02 ms | 100.74 ops/sec | 101 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.530744,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 556.55 µs | 1,890.46 ops/sec | 1889 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.393254,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 6.49 ms | 156.3 ops/sec | 157 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3442.904388,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 3.52 s | 0.29 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.98661,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 24.33 ms | 41.61 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "27493c0e69ee77a815707fe7b4c953663b46018ecf8f056a5e28a4b993e862df"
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
            "value": 0.907839,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 937.23 µs | 1,100.32 ops/sec | 1100 samples"
          },
          {
            "name": "card",
            "value": 0.417252,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 447.68 µs | 2,366.33 ops/sec | 2363 samples"
          },
          {
            "name": "consts",
            "value": 0.179638,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 213.21 µs | 5,443.17 ops/sec | 5407 samples"
          },
          {
            "name": "counter",
            "value": 1.584559,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.62 ms | 630.63 ops/sec | 631 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.106895,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.16 ms | 473.68 ops/sec | 474 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.491792,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 3.55 ms | 286.09 ops/sec | 287 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.837376,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 867.4 µs | 1,193.9 ops/sec | 1194 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.185794,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.22 ms | 841.06 ops/sec | 841 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.091728,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.12 ms | 913.86 ops/sec | 914 samples"
          },
          {
            "name": "page",
            "value": 0.549436,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 571 µs | 1,827.67 ops/sec | 1826 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.545343,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.6 ms | 282 ops/sec | 282 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.46262,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.52 ms | 288.87 ops/sec | 289 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.515884,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.56 ms | 658.8 ops/sec | 659 samples"
          },
          {
            "name": "typography",
            "value": 2.23211,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 2.28 ms | 447.5 ops/sec | 448 samples"
          },
          {
            "name": "use-memo",
            "value": 0.587018,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 606.97 µs | 1,709.47 ops/sec | 1708 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.575665,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 599.27 µs | 1,742.21 ops/sec | 1741 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.504055,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 527.57 µs | 1,991.75 ops/sec | 1990 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.887132,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 9.99 ms | 101.15 ops/sec | 102 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.531936,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 556.56 µs | 1,882.35 ops/sec | 1881 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.419121,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 6.5 ms | 155.59 ops/sec | 156 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3429.112824,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 3.47 s | 0.29 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.987496,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 24.15 ms | 41.68 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "27493c0e69ee77a815707fe7b4c953663b46018ecf8f056a5e28a4b993e862df"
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
            "value": 0.884226,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 914.51 µs | 1,129.88 ops/sec | 1130 samples"
          },
          {
            "name": "card",
            "value": 0.406044,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 441.29 µs | 2,431.85 ops/sec | 2427 samples"
          },
          {
            "name": "consts",
            "value": 0.175585,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 209.66 µs | 5,571.41 ops/sec | 5532 samples"
          },
          {
            "name": "counter",
            "value": 1.554047,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.6 ms | 642.86 ops/sec | 643 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.117488,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 2.16 ms | 471.9 ops/sec | 472 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.401482,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 3.45 ms | 293.8 ops/sec | 294 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.821477,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 850.89 µs | 1,218.42 ops/sec | 1218 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.173212,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.21 ms | 850.97 ops/sec | 851 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.083781,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.11 ms | 922.01 ops/sec | 922 samples"
          },
          {
            "name": "page",
            "value": 0.536136,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 559.16 µs | 1,872.77 ops/sec | 1872 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.51145,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 3.58 ms | 284.49 ops/sec | 285 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.409082,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 3.47 ms | 293.19 ops/sec | 294 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.497373,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.54 ms | 667.15 ops/sec | 667 samples"
          },
          {
            "name": "typography",
            "value": 2.237131,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 2.27 ms | 447.07 ops/sec | 448 samples"
          },
          {
            "name": "use-memo",
            "value": 0.581706,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 604 µs | 1,725.82 ops/sec | 1725 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.561349,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 588.06 µs | 1,787.53 ops/sec | 1786 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.493679,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 522.08 µs | 2,028.58 ops/sec | 2026 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.924947,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 10.11 ms | 100.74 ops/sec | 101 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.532088,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 559.33 µs | 1,882.69 ops/sec | 1881 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.392885,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 7.26 ms | 155.37 ops/sec | 156 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3504.710601,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 3.52 s | 0.29 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 24.481989,
            "unit": "ms",
            "range": "±1.64%",
            "extra": "p95 25.58 ms | 40.7 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "fd734d491e65688400f895e0d7c1826b9876d0a81591d4ba173e60cfedc48df3"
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
            "value": 0.871243,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 900.28 µs | 1,146.21 ops/sec | 1146 samples"
          },
          {
            "name": "card",
            "value": 0.408231,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 439.88 µs | 2,435.52 ops/sec | 2432 samples"
          },
          {
            "name": "consts",
            "value": 0.167276,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 195.64 µs | 5,855.29 ops/sec | 5826 samples"
          },
          {
            "name": "counter",
            "value": 1.528728,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 1.56 ms | 653.17 ops/sec | 654 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.0568,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 2.1 ms | 485.4 ops/sec | 486 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.385765,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 3.44 ms | 295.11 ops/sec | 296 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.807206,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 829.94 µs | 1,239.94 ops/sec | 1240 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.144207,
            "unit": "ms",
            "range": "±0.08%",
            "extra": "p95 1.17 ms | 872.84 ops/sec | 873 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.054301,
            "unit": "ms",
            "range": "±0.08%",
            "extra": "p95 1.08 ms | 948.42 ops/sec | 949 samples"
          },
          {
            "name": "page",
            "value": 0.515103,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 535.29 µs | 1,948.79 ops/sec | 1947 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.441479,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 3.49 ms | 290.44 ops/sec | 291 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.356202,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 3.41 ms | 297.88 ops/sec | 298 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.458667,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.5 ms | 685.38 ops/sec | 686 samples"
          },
          {
            "name": "typography",
            "value": 2.18515,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.23 ms | 457.36 ops/sec | 458 samples"
          },
          {
            "name": "use-memo",
            "value": 0.561187,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 584.14 µs | 1,787.01 ops/sec | 1786 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.564175,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 588.47 µs | 1,776.6 ops/sec | 1775 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.480277,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 505.74 µs | 2,082.25 ops/sec | 2081 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.711259,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 9.82 ms | 102.91 ops/sec | 103 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.497457,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 518.48 µs | 2,011.2 ops/sec | 2010 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.290239,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 6.38 ms | 158.89 ops/sec | 159 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3248.428896,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 3.27 s | 0.31 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.123969,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 23.27 ms | 43.22 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-dev.1",
          "candidateVersion": "0.18.4-dev.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "fd734d491e65688400f895e0d7c1826b9876d0a81591d4ba173e60cfedc48df3"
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
            "value": 0.831072,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 861.9 µs | 1,201.25 ops/sec | 1201 samples"
          },
          {
            "name": "card",
            "value": 0.385978,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 413.81 µs | 2,585.82 ops/sec | 2581 samples"
          },
          {
            "name": "consts",
            "value": 0.160399,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 188.49 µs | 6,101.79 ops/sec | 6069 samples"
          },
          {
            "name": "counter",
            "value": 1.472189,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 1.51 ms | 678.59 ops/sec | 679 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.960221,
            "unit": "ms",
            "range": "±0.08%",
            "extra": "p95 2 ms | 509.77 ops/sec | 510 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.185099,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 3.25 ms | 313.47 ops/sec | 314 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.753198,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 773.33 µs | 1,330.22 ops/sec | 1330 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.087398,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 1.12 ms | 918.01 ops/sec | 918 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.996571,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 1.02 ms | 1,002.23 ops/sec | 1002 samples"
          },
          {
            "name": "page",
            "value": 0.488276,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 513.35 µs | 2,042.59 ops/sec | 2041 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.289222,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.34 ms | 303.63 ops/sec | 304 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.204267,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.26 ms | 311.68 ops/sec | 312 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.386658,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.42 ms | 719.68 ops/sec | 720 samples"
          },
          {
            "name": "typography",
            "value": 2.052059,
            "unit": "ms",
            "range": "±0.08%",
            "extra": "p95 2.09 ms | 486.76 ops/sec | 487 samples"
          },
          {
            "name": "use-memo",
            "value": 0.53347,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 553.41 µs | 1,884.28 ops/sec | 1884 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.514619,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 538.9 µs | 1,947.35 ops/sec | 1946 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.450294,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 477.49 µs | 2,216.52 ops/sec | 2214 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.581457,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 9.67 ms | 104.45 ops/sec | 105 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.477701,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 507.02 µs | 2,087.79 ops/sec | 2086 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.021494,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 6.1 ms | 165.9 ops/sec | 166 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3373.246313,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 3.42 s | 0.3 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 22.709059,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 23.01 ms | 44 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.1",
          "candidateVersion": "0.18.4-rc.1",
          "previousVersion": "0.18.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "1af10fe997ecd838a61c1f8a7e201e62d6959223d332b02a4664a98f73ba5545"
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
            "value": 0.812556,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 843.29 µs | 1,231.24 ops/sec | 1231 samples"
          },
          {
            "name": "card",
            "value": 0.369696,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 401.78 µs | 2,704.81 ops/sec | 2698 samples"
          },
          {
            "name": "consts",
            "value": 0.168341,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 199.98 µs | 5,797.96 ops/sec | 5763 samples"
          },
          {
            "name": "counter",
            "value": 1.336033,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 1.37 ms | 747.2 ops/sec | 748 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 1.866732,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 1.9 ms | 535.82 ops/sec | 536 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.452724,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 3.51 ms | 289.24 ops/sec | 290 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.820831,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 843.02 µs | 1,219.6 ops/sec | 1220 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.252631,
            "unit": "ms",
            "range": "±0.08%",
            "extra": "p95 1.28 ms | 796.84 ops/sec | 797 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.159797,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.19 ms | 859.79 ops/sec | 860 samples"
          },
          {
            "name": "page",
            "value": 0.428772,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 460.34 µs | 2,303.25 ops/sec | 2301 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.221311,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 3.27 ms | 310.08 ops/sec | 311 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.149732,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 3.2 ms | 317.02 ops/sec | 317 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.255079,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.29 ms | 794.55 ops/sec | 795 samples"
          },
          {
            "name": "typography",
            "value": 2.003622,
            "unit": "ms",
            "range": "±0.07%",
            "extra": "p95 2.04 ms | 498.8 ops/sec | 499 samples"
          },
          {
            "name": "use-memo",
            "value": 0.509263,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 533.06 µs | 1,968.58 ops/sec | 1967 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.572675,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 596.63 µs | 1,752.91 ops/sec | 1752 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.493504,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 516.73 µs | 2,032.53 ops/sec | 2031 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.876261,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 9.96 ms | 101.2 ops/sec | 102 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.414022,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 444.02 µs | 2,390.98 ops/sec | 2389 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 5.796537,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 5.87 ms | 172.3 ops/sec | 173 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3275.599346,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 3.3 s | 0.31 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 22.432205,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 22.69 ms | 44.59 ops/sec | 23 samples"
          }
        ],
        "release": {
          "ref": "0.18.4-rc.2",
          "candidateVersion": "0.18.4-rc.2",
          "previousVersion": "0.18.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "4cc2011553899ded89c52b67cd7610320fb6593f396e4695c4a33f581fa631a0"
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
            "value": 0.886228,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 916.42 µs | 1,128.37 ops/sec | 1128 samples"
          },
          {
            "name": "card",
            "value": 0.413163,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 462.07 µs | 2,409.67 ops/sec | 2402 samples"
          },
          {
            "name": "consts",
            "value": 0.172902,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 204.76 µs | 5,681.72 ops/sec | 5647 samples"
          },
          {
            "name": "counter",
            "value": 1.565571,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.6 ms | 638.24 ops/sec | 639 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.109339,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 2.18 ms | 473.34 ops/sec | 474 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.524325,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 3.63 ms | 283.1 ops/sec | 284 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.791885,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 816.06 µs | 1,263.91 ops/sec | 1264 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.151876,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.19 ms | 866.17 ops/sec | 866 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.041159,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 1.07 ms | 959.33 ops/sec | 960 samples"
          },
          {
            "name": "page",
            "value": 0.518882,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 544.45 µs | 1,929.23 ops/sec | 1928 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.722822,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 3.84 ms | 268.37 ops/sec | 269 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.575583,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 3.7 ms | 280.23 ops/sec | 281 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.462698,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.51 ms | 682.22 ops/sec | 682 samples"
          },
          {
            "name": "typography",
            "value": 2.214131,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 2.29 ms | 450.9 ops/sec | 451 samples"
          },
          {
            "name": "use-memo",
            "value": 0.559937,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 585.93 µs | 1,787.67 ops/sec | 1787 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.547701,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 573.52 µs | 1,831.7 ops/sec | 1830 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.475437,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 507.66 µs | 2,097.74 ops/sec | 2094 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 10.92383,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 11.16 ms | 91.69 ops/sec | 92 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.501524,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 525.67 µs | 1,997.68 ops/sec | 1996 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 7.01136,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 7.16 ms | 142.53 ops/sec | 143 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3673.568592,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 3.71 s | 0.27 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 27.95737,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 28.81 ms | 35.67 ops/sec | 18 samples"
          }
        ],
        "release": {
          "ref": "0.18.4",
          "candidateVersion": "0.18.4",
          "previousVersion": "0.18.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "0f68b7c58c1b392d0b912d583e2509f19973817742aff2d06375d933836a301c"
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
            "value": 0.866835,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 895.03 µs | 1,153.05 ops/sec | 1153 samples"
          },
          {
            "name": "card",
            "value": 0.388916,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 419.15 µs | 2,544.54 ops/sec | 2540 samples"
          },
          {
            "name": "consts",
            "value": 0.168501,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 210.74 µs | 5,724.28 ops/sec | 5669 samples"
          },
          {
            "name": "counter",
            "value": 1.511903,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.54 ms | 660.66 ops/sec | 661 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.028816,
            "unit": "ms",
            "range": "±0.08%",
            "extra": "p95 2.06 ms | 492.36 ops/sec | 493 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.293419,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 3.34 ms | 303.22 ops/sec | 304 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.788593,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 815 µs | 1,269.15 ops/sec | 1269 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.118683,
            "unit": "ms",
            "range": "±0.08%",
            "extra": "p95 1.15 ms | 892.24 ops/sec | 893 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.036592,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.06 ms | 963.14 ops/sec | 963 samples"
          },
          {
            "name": "page",
            "value": 0.508352,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 530.98 µs | 1,971.77 ops/sec | 1970 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.39261,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.44 ms | 294.47 ops/sec | 295 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.321888,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.38 ms | 300.73 ops/sec | 301 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.430013,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.47 ms | 697.93 ops/sec | 698 samples"
          },
          {
            "name": "typography",
            "value": 2.141867,
            "unit": "ms",
            "range": "±0.08%",
            "extra": "p95 2.18 ms | 466.39 ops/sec | 467 samples"
          },
          {
            "name": "use-memo",
            "value": 0.554089,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 577.03 µs | 1,812.01 ops/sec | 1811 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.559218,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 584.57 µs | 1,793.25 ops/sec | 1792 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.475715,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 499.16 µs | 2,107.38 ops/sec | 2106 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.709952,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 9.82 ms | 102.98 ops/sec | 103 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.502371,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 524.07 µs | 1,997.82 ops/sec | 1996 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.180382,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 6.26 ms | 161.6 ops/sec | 162 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3393.499846,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 3.48 s | 0.29 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 23.479024,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 23.77 ms | 42.58 ops/sec | 22 samples"
          }
        ],
        "release": {
          "ref": "0.18.5-rc.1",
          "candidateVersion": "0.18.5-rc.1",
          "previousVersion": "0.18.4",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "4420f7449ccdd1b2fe3c7b886f63c70968eb66f6f7d74f025837f0459eab8566"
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
            "value": 0.928505,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 959.15 µs | 1,076.78 ops/sec | 1077 samples"
          },
          {
            "name": "card",
            "value": 0.442438,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 472.76 µs | 2,256.5 ops/sec | 2254 samples"
          },
          {
            "name": "consts",
            "value": 0.179637,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 211.98 µs | 5,450.35 ops/sec | 5417 samples"
          },
          {
            "name": "counter",
            "value": 1.620711,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.66 ms | 616.69 ops/sec | 617 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.159861,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 2.21 ms | 462.45 ops/sec | 463 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.513899,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 3.58 ms | 284.36 ops/sec | 285 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.849971,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 878.68 µs | 1,177.73 ops/sec | 1177 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.182927,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.22 ms | 843.77 ops/sec | 844 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.09271,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.13 ms | 913.02 ops/sec | 913 samples"
          },
          {
            "name": "page",
            "value": 0.547962,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 576.09 µs | 1,828.14 ops/sec | 1827 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.580781,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.63 ms | 278.98 ops/sec | 279 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.496095,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 3.55 ms | 285.71 ops/sec | 286 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.550022,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.59 ms | 644.81 ops/sec | 645 samples"
          },
          {
            "name": "typography",
            "value": 2.283165,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 2.33 ms | 437.48 ops/sec | 438 samples"
          },
          {
            "name": "use-memo",
            "value": 0.590785,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 613.58 µs | 1,702.76 ops/sec | 1702 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.594632,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 619.3 µs | 1,687.45 ops/sec | 1686 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.507366,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 535.69 µs | 1,976.64 ops/sec | 1975 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 10.019536,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 10.15 ms | 99.67 ops/sec | 100 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.555798,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 601.61 µs | 1,793.08 ops/sec | 1788 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.43207,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 6.51 ms | 155.42 ops/sec | 156 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3448.544805,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 3.48 s | 0.29 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 24.15034,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 24.39 ms | 41.45 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.5",
          "candidateVersion": "0.18.5",
          "previousVersion": "0.18.4",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "d259671f11f31c1f037a2e05552f414d08b675e5d3c4a698f0b95ba8ad780312"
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
            "value": 0.864293,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 895.96 µs | 1,155.71 ops/sec | 1155 samples"
          },
          {
            "name": "card",
            "value": 0.39948,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 430.04 µs | 2,493.28 ops/sec | 2489 samples"
          },
          {
            "name": "consts",
            "value": 0.166146,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 197.86 µs | 5,897.46 ops/sec | 5862 samples"
          },
          {
            "name": "counter",
            "value": 1.507601,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 1.54 ms | 662.41 ops/sec | 663 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.011251,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 2.06 ms | 496.11 ops/sec | 496 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.24861,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 3.34 ms | 307.07 ops/sec | 308 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.773571,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 796.38 µs | 1,294.4 ops/sec | 1294 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.103592,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.13 ms | 904.98 ops/sec | 905 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.02658,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.05 ms | 972.39 ops/sec | 973 samples"
          },
          {
            "name": "page",
            "value": 0.500755,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 521.79 µs | 2,004.03 ops/sec | 2003 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.395402,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 3.51 ms | 293.95 ops/sec | 294 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.312359,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 3.38 ms | 301.72 ops/sec | 302 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.434321,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 1.47 ms | 696.02 ops/sec | 696 samples"
          },
          {
            "name": "typography",
            "value": 2.093518,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 2.13 ms | 477.02 ops/sec | 477 samples"
          },
          {
            "name": "use-memo",
            "value": 0.543872,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 565.24 µs | 1,846.48 ops/sec | 1845 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.540168,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 565.9 µs | 1,852.68 ops/sec | 1851 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.465709,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 493.98 µs | 2,147.85 ops/sec | 2145 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 10.103451,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 10.46 ms | 98.88 ops/sec | 99 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.489867,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 516.9 µs | 2,038.1 ops/sec | 2036 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.661643,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 6.84 ms | 150.18 ops/sec | 151 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3600.846678,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 3.66 s | 0.28 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 26.697505,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 27.5 ms | 37.64 ops/sec | 19 samples"
          }
        ],
        "release": {
          "ref": "0.18.6-rc.1",
          "candidateVersion": "0.18.6-rc.1",
          "previousVersion": "0.18.5",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "b4a344b0dda0fafde06706fc968c7d40e64f208b7bde43718a434d69a5385341"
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
            "value": 0.874537,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 902.41 µs | 1,142.07 ops/sec | 1142 samples"
          },
          {
            "name": "card",
            "value": 0.412857,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 442.16 µs | 2,417.27 ops/sec | 2414 samples"
          },
          {
            "name": "consts",
            "value": 0.169071,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 198.72 µs | 5,802.69 ops/sec | 5771 samples"
          },
          {
            "name": "counter",
            "value": 1.527408,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 1.56 ms | 654.54 ops/sec | 655 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 2.027659,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 2.08 ms | 491.66 ops/sec | 492 samples"
          },
          {
            "name": "global-tokens",
            "value": 3.291703,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.35 ms | 303.54 ops/sec | 304 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.782087,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 803.24 µs | 1,279.8 ops/sec | 1280 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 1.128631,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 1.16 ms | 884.83 ops/sec | 885 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 1.038421,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.06 ms | 962.03 ops/sec | 962 samples"
          },
          {
            "name": "page",
            "value": 0.513531,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 539.62 µs | 1,944.38 ops/sec | 1943 samples"
          },
          {
            "name": "page-tsx",
            "value": 3.391093,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 3.45 ms | 294.8 ops/sec | 295 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 3.302338,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 3.35 ms | 302.59 ops/sec | 303 samples"
          },
          {
            "name": "spot-loader",
            "value": 1.452329,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.49 ms | 687.53 ops/sec | 688 samples"
          },
          {
            "name": "typography",
            "value": 2.150933,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 2.19 ms | 464.32 ops/sec | 465 samples"
          },
          {
            "name": "use-memo",
            "value": 0.556884,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 579.01 µs | 1,802.98 ops/sec | 1802 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.531785,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 560.05 µs | 1,880.75 ops/sec | 1879 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.466501,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 495.8 µs | 2,139.33 ops/sec | 2137 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 9.760104,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 9.93 ms | 102.37 ops/sec | 103 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.505231,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 533.14 µs | 1,975.75 ops/sec | 1974 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 6.208035,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 6.28 ms | 160.95 ops/sec | 161 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 3490.185119,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 3.52 s | 0.29 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 24.098118,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 24.47 ms | 41.52 ops/sec | 21 samples"
          }
        ],
        "release": {
          "ref": "0.18.6",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.5",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "d5f2a5157afb80abac00b4c23e6263be1f0bd0a8c2ba73173b383cb2ec2a34d6"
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
            "value": 0.48776,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 513.83 µs | 2,041.58 ops/sec | 2028 samples"
          },
          {
            "name": "card",
            "value": 0.227847,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 255.02 µs | 4,310.05 ops/sec | 4300 samples"
          },
          {
            "name": "consts",
            "value": 0.119907,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 144.06 µs | 8,136 ops/sec | 8078 samples"
          },
          {
            "name": "counter",
            "value": 0.738215,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 757.65 µs | 1,356.12 ops/sec | 1355 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.915892,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 930.34 µs | 1,090.83 ops/sec | 1091 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.141706,
            "unit": "ms",
            "range": "±1.08%",
            "extra": "p95 2.31 ms | 460.81 ops/sec | 457 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.492599,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 524.59 µs | 2,022.34 ops/sec | 2014 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.762875,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 783.91 µs | 1,311.9 ops/sec | 1312 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.711486,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 734.85 µs | 1,407.5 ops/sec | 1407 samples"
          },
          {
            "name": "page",
            "value": 0.277384,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 303.79 µs | 3,545.03 ops/sec | 3539 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.755432,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.79 ms | 568.3 ops/sec | 569 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.715178,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.76 ms | 581.49 ops/sec | 582 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.679406,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 696.69 µs | 1,476.4 ops/sec | 1476 samples"
          },
          {
            "name": "typography",
            "value": 0.998504,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.02 ms | 998.75 ops/sec | 999 samples"
          },
          {
            "name": "use-memo",
            "value": 0.319522,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 345.2 µs | 3,080.67 ops/sec | 3077 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.325679,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 356.15 µs | 3,027.99 ops/sec | 3021 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.303465,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 332.66 µs | 3,244.74 ops/sec | 3238 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.478662,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 5.59 ms | 182.29 ops/sec | 183 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.242263,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 270.41 µs | 4,066.78 ops/sec | 4057 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.936945,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 3 ms | 339.96 ops/sec | 340 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.09385,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 14.46 ms | 70.85 ops/sec | 71 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2186.781928,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 2.22 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.215811,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 13.49 ms | 75.55 ops/sec | 38 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.267942,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.3 ms | 787.21 ops/sec | 787 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.475157,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 1.52 ms | 675.67 ops/sec | 675 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.644931,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 668.97 µs | 1,552.68 ops/sec | 1551 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.809241,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 828.04 µs | 1,234.97 ops/sec | 1235 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.592333,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 613.33 µs | 1,691.36 ops/sec | 1690 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.710985,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 727.89 µs | 1,408.28 ops/sec | 1408 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.549923,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.58 ms | 643.88 ops/sec | 644 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.726707,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 746.59 µs | 1,377.37 ops/sec | 1377 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.451953,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 478.11 µs | 2,195.43 ops/sec | 2193 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.603622,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 624.79 µs | 1,660.21 ops/sec | 1660 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.314496,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 344.56 µs | 3,128.04 ops/sec | 3122 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.4402,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 467.43 µs | 2,248.24 ops/sec | 2246 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.440704,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 462.73 µs | 2,256.85 ops/sec | 2254 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.595117,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 620.34 µs | 1,680.71 ops/sec | 1680 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.494954,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 515.79 µs | 2,017.14 ops/sec | 2015 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.647423,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 667.22 µs | 1,545.81 ops/sec | 1545 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.314667,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 341.72 µs | 3,128.46 ops/sec | 3124 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.4504,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 476.85 µs | 2,200.44 ops/sec | 2199 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.19387,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 222.06 µs | 5,061.96 ops/sec | 5045 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.784585,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 803.9 µs | 1,274.73 ops/sec | 1275 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.440254,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 470.62 µs | 2,257.87 ops/sec | 2256 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.652829,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 672.09 µs | 1,533.53 ops/sec | 1533 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.635028,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 652.04 µs | 1,579.97 ops/sec | 1579 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.442471,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 467.77 µs | 2,254.58 ops/sec | 2251 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.482117,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 505.06 µs | 2,067.39 ops/sec | 2066 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.519794,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 542.62 µs | 1,924.92 ops/sec | 1923 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.711737,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 730.98 µs | 1,405.57 ops/sec | 1405 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.711813,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 730.26 µs | 1,408.01 ops/sec | 1408 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.526718,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 548.27 µs | 1,901.85 ops/sec | 1900 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.757579,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 783.04 µs | 1,318.19 ops/sec | 1318 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.519868,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 543.27 µs | 1,924.11 ops/sec | 1922 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.540109,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 616.59 µs | 1,840 ops/sec | 1836 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.611147,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 631.15 µs | 1,639.1 ops/sec | 1638 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.307146,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 334.81 µs | 3,208.47 ops/sec | 3202 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.528809,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 550.77 µs | 1,893.69 ops/sec | 1893 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.520824,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 544.95 µs | 1,921.12 ops/sec | 1919 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.514192,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 536.59 µs | 1,947.23 ops/sec | 1946 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.554908,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 579.52 µs | 1,799.12 ops/sec | 1789 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.739779,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 763.22 µs | 1,349.95 ops/sec | 1345 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.085203,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 5.23 ms | 196.49 ops/sec | 197 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.71673,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 5.86 ms | 174.67 ops/sec | 175 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.623118,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 644.53 µs | 1,605.35 ops/sec | 1604 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "89e582badff0ca48fc1ced6b930514f6473f91d1e0d95b9b9a52b68fb002497f"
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
            "value": 0.482827,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 505.26 µs | 2,067.19 ops/sec | 2055 samples"
          },
          {
            "name": "card",
            "value": 0.224586,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 248.44 µs | 4,377.43 ops/sec | 4367 samples"
          },
          {
            "name": "consts",
            "value": 0.120537,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 143.17 µs | 8,132.84 ops/sec | 8080 samples"
          },
          {
            "name": "counter",
            "value": 0.730504,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 745.89 µs | 1,372.29 ops/sec | 1372 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.911374,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 929.06 µs | 1,096.2 ops/sec | 1096 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.120657,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 2.98 ms | 460.33 ops/sec | 455 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.486179,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 514.63 µs | 2,050.49 ops/sec | 2045 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.760995,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 782.99 µs | 1,315.45 ops/sec | 1315 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.711445,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 737.2 µs | 1,406.97 ops/sec | 1407 samples"
          },
          {
            "name": "page",
            "value": 0.272987,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 297.65 µs | 3,600.06 ops/sec | 3594 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.720465,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.76 ms | 580.19 ops/sec | 581 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.685364,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.72 ms | 592.44 ops/sec | 593 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.675952,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 692.86 µs | 1,485.1 ops/sec | 1485 samples"
          },
          {
            "name": "typography",
            "value": 1.005624,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.03 ms | 991.73 ops/sec | 992 samples"
          },
          {
            "name": "use-memo",
            "value": 0.315773,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 340.17 µs | 3,119.08 ops/sec | 3115 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.323513,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 351.72 µs | 3,049.13 ops/sec | 3044 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.299263,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 325.68 µs | 3,296.08 ops/sec | 3290 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.455548,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 5.55 ms | 183.04 ops/sec | 184 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.241082,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 266.78 µs | 4,084.78 ops/sec | 4074 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.921267,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.96 ms | 342.03 ops/sec | 342 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.037971,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 14.33 ms | 71.17 ops/sec | 72 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2077.586673,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 2.09 s | 0.48 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.274526,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 13.37 ms | 75.36 ops/sec | 38 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.279808,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.31 ms | 781.47 ops/sec | 782 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.475364,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.51 ms | 676.55 ops/sec | 676 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.650041,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 676.4 µs | 1,537.66 ops/sec | 1537 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.822711,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 838.52 µs | 1,216.95 ops/sec | 1217 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.606467,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 623.26 µs | 1,655.61 ops/sec | 1655 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.723577,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 739.09 µs | 1,385.64 ops/sec | 1386 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.563435,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.59 ms | 638.55 ops/sec | 639 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.733949,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 753.14 µs | 1,365.09 ops/sec | 1365 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.453881,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 476.56 µs | 2,187.3 ops/sec | 2186 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.614187,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 629.66 µs | 1,636.02 ops/sec | 1636 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.312981,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 338.38 µs | 3,142.98 ops/sec | 3139 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.441542,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 465.83 µs | 2,240.68 ops/sec | 2239 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.44913,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 471.97 µs | 2,211.98 ops/sec | 2210 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.603692,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 618.35 µs | 1,663.61 ops/sec | 1663 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.499322,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 518.3 µs | 2,004.83 ops/sec | 2004 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.658353,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 678.27 µs | 1,521.56 ops/sec | 1521 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.312558,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 339.84 µs | 3,147.25 ops/sec | 3143 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.450765,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 476.01 µs | 2,195.39 ops/sec | 2194 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.195496,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 216.87 µs | 5,039.91 ops/sec | 5028 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.798145,
            "unit": "ms",
            "range": "±0.09%",
            "extra": "p95 813.06 µs | 1,254.94 ops/sec | 1255 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.437286,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 459.96 µs | 2,266.24 ops/sec | 2265 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.658305,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 675.17 µs | 1,522.58 ops/sec | 1522 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.642274,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 657.54 µs | 1,563.26 ops/sec | 1563 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.446957,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 468.89 µs | 2,223.13 ops/sec | 2221 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.499718,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 516.62 µs | 2,006.58 ops/sec | 2006 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.537144,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 552.13 µs | 1,874.71 ops/sec | 1874 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.732709,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 752.9 µs | 1,367.12 ops/sec | 1367 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.732596,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 748.58 µs | 1,368.67 ops/sec | 1369 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.543339,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 557.97 µs | 1,852.7 ops/sec | 1852 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.779522,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 794.82 µs | 1,285.45 ops/sec | 1285 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.534352,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 552.54 µs | 1,881.31 ops/sec | 1880 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.552976,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 572.53 µs | 1,816.01 ops/sec | 1815 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.630759,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 647.95 µs | 1,592.6 ops/sec | 1592 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.315269,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 339.7 µs | 3,120.96 ops/sec | 3117 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.54344,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 559.85 µs | 1,850.39 ops/sec | 1849 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.533424,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 549.66 µs | 1,884.67 ops/sec | 1884 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.529137,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 547.11 µs | 1,900.45 ops/sec | 1899 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.573298,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 598.28 µs | 1,742.31 ops/sec | 1734 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.770602,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 792.15 µs | 1,295.95 ops/sec | 1292 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.052959,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 5.15 ms | 197.89 ops/sec | 198 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.74149,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 5.88 ms | 174.02 ops/sec | 174 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.637858,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 686.21 µs | 1,562.52 ops/sec | 1560 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "f0e63dd1d5bbb93ba026abaae5c669e32f59b35af921f55638c4701707f6f454"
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
            "value": 0.470115,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 494.91 µs | 2,116.96 ops/sec | 2115 samples"
          },
          {
            "name": "card",
            "value": 0.213667,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 238.76 µs | 4,596.82 ops/sec | 4585 samples"
          },
          {
            "name": "consts",
            "value": 0.116849,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 143.16 µs | 8,337.39 ops/sec | 8274 samples"
          },
          {
            "name": "counter",
            "value": 0.719223,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 736.42 µs | 1,392.57 ops/sec | 1392 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.902621,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 918.52 µs | 1,106.39 ops/sec | 1106 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.091403,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 2.2 ms | 473.23 ops/sec | 470 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.47539,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 504.68 µs | 2,097.12 ops/sec | 2092 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.749689,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 770.21 µs | 1,335.61 ops/sec | 1335 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.703356,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 722.96 µs | 1,424.4 ops/sec | 1424 samples"
          },
          {
            "name": "page",
            "value": 0.263784,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 290.03 µs | 3,721.74 ops/sec | 3713 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.719534,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.75 ms | 580.55 ops/sec | 581 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.68364,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.73 ms | 592.98 ops/sec | 593 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.663975,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 685.45 µs | 1,510.07 ops/sec | 1509 samples"
          },
          {
            "name": "typography",
            "value": 0.989966,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.01 ms | 1,007.86 ops/sec | 1008 samples"
          },
          {
            "name": "use-memo",
            "value": 0.301709,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 327.48 µs | 3,259.63 ops/sec | 3255 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.313941,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 340.45 µs | 3,140.1 ops/sec | 3135 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.290406,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 316.99 µs | 3,390.43 ops/sec | 3384 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.449197,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 5.54 ms | 183.47 ops/sec | 184 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.231298,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 256.78 µs | 4,247.56 ops/sec | 4236 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.914762,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 2.97 ms | 342.7 ops/sec | 343 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.830766,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 14.09 ms | 72.17 ops/sec | 73 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2134.017003,
            "unit": "ms",
            "range": "±1.04%",
            "extra": "p95 2.21 s | 0.47 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 12.998607,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 13.19 ms | 76.87 ops/sec | 39 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.246745,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.28 ms | 801.54 ops/sec | 802 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.444924,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.48 ms | 690.4 ops/sec | 690 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.633773,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 662.45 µs | 1,579.16 ops/sec | 1578 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.792403,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 811.19 µs | 1,262.16 ops/sec | 1262 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.575314,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 595.22 µs | 1,742.63 ops/sec | 1742 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.692121,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 711.87 µs | 1,445.76 ops/sec | 1445 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.539001,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.57 ms | 647.97 ops/sec | 648 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.713058,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 733.46 µs | 1,403.02 ops/sec | 1403 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.434461,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 461.7 µs | 2,279.36 ops/sec | 2277 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.585753,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 604.65 µs | 1,712.36 ops/sec | 1712 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.300768,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 330.06 µs | 3,270.14 ops/sec | 3264 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.424737,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 448.02 µs | 2,335.01 ops/sec | 2333 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.434669,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 459.73 µs | 2,285.57 ops/sec | 2283 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.578755,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 597.41 µs | 1,729.85 ops/sec | 1729 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.479846,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 506.22 µs | 2,075.69 ops/sec | 2074 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.629834,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 646.89 µs | 1,591.48 ops/sec | 1591 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.30351,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 328.33 µs | 3,250 ops/sec | 3245 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.435566,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 459.64 µs | 2,280.88 ops/sec | 2279 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.186837,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 218.05 µs | 5,242.62 ops/sec | 5220 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.764339,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 782.19 µs | 1,309.47 ops/sec | 1309 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.418999,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 442.84 µs | 2,362.61 ops/sec | 2360 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.634312,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 650.03 µs | 1,581.66 ops/sec | 1581 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.6231,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 640.92 µs | 1,608.44 ops/sec | 1608 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.436781,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 461.06 µs | 2,278.65 ops/sec | 2276 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.481206,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 499.57 µs | 2,079.36 ops/sec | 2078 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.511268,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 530.41 µs | 1,961.05 ops/sec | 1960 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.698928,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 714.79 µs | 1,434.33 ops/sec | 1434 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.700288,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 715.96 µs | 1,431.92 ops/sec | 1432 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.517503,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 536.81 µs | 1,937.81 ops/sec | 1937 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.745425,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 761.44 µs | 1,343.4 ops/sec | 1343 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.505217,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 524.95 µs | 1,980.42 ops/sec | 1979 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.525583,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 542.68 µs | 1,910.41 ops/sec | 1909 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.603262,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 622.92 µs | 1,660.61 ops/sec | 1660 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.301117,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 328.5 µs | 3,270.4 ops/sec | 3265 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.514207,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 532.87 µs | 1,948.97 ops/sec | 1947 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.50508,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 525.29 µs | 1,982.83 ops/sec | 1981 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.500552,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 518.23 µs | 2,008.44 ops/sec | 2007 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.553713,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 577.92 µs | 1,803.16 ops/sec | 1794 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.739293,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 763.88 µs | 1,350.6 ops/sec | 1346 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.079278,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 5.2 ms | 196.83 ops/sec | 197 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.687276,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 5.83 ms | 175.63 ops/sec | 176 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.622065,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 639.9 µs | 1,611.91 ops/sec | 1611 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "04b5663da10e9d1a7ccf683d42309ccd8fd9bd04a9793d66b8c09695ab9db202"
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
            "value": 0.473128,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 499.95 µs | 2,101.7 ops/sec | 2099 samples"
          },
          {
            "name": "card",
            "value": 0.221919,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 252.07 µs | 4,421.8 ops/sec | 4408 samples"
          },
          {
            "name": "consts",
            "value": 0.117892,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 144.23 µs | 8,286.24 ops/sec | 8224 samples"
          },
          {
            "name": "counter",
            "value": 0.725128,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 743.23 µs | 1,381.63 ops/sec | 1380 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.90647,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 927.16 µs | 1,101.42 ops/sec | 1101 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.113183,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 2.28 ms | 466.69 ops/sec | 463 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.493981,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 549.1 µs | 2,012.87 ops/sec | 2002 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.793203,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 819.98 µs | 1,260.42 ops/sec | 1260 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.733801,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 757.47 µs | 1,365.38 ops/sec | 1365 samples"
          },
          {
            "name": "page",
            "value": 0.284257,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 317.24 µs | 3,448.59 ops/sec | 3441 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.791805,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.83 ms | 557.08 ops/sec | 557 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.753332,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.8 ms | 569.08 ops/sec | 569 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.70624,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 724.81 µs | 1,420.63 ops/sec | 1420 samples"
          },
          {
            "name": "typography",
            "value": 1.047544,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.07 ms | 951.8 ops/sec | 952 samples"
          },
          {
            "name": "use-memo",
            "value": 0.324043,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 352.53 µs | 3,032.06 ops/sec | 3027 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.334788,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 363.66 µs | 2,942.34 ops/sec | 2936 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.312883,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 344.49 µs | 3,141.41 ops/sec | 3134 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.61477,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 5.82 ms | 177.64 ops/sec | 178 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.247409,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 275.5 µs | 3,978.46 ops/sec | 3968 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 3.055591,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 3.15 ms | 326.85 ops/sec | 327 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 15.999715,
            "unit": "ms",
            "range": "±0.78%",
            "extra": "p95 16.72 ms | 62.62 ops/sec | 64 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2298.371281,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 2.36 s | 0.43 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 14.075443,
            "unit": "ms",
            "range": "±10.98%",
            "extra": "p95 14.76 ms | 69.49 ops/sec | 34 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.296844,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.34 ms | 768.85 ops/sec | 769 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.513579,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.56 ms | 659.24 ops/sec | 660 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.658807,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 688.19 µs | 1,515.9 ops/sec | 1515 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.835196,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 855.68 µs | 1,197.23 ops/sec | 1197 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.611093,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 632.4 µs | 1,639.6 ops/sec | 1638 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.736329,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 760.7 µs | 1,356.77 ops/sec | 1356 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.59131,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.62 ms | 626.97 ops/sec | 627 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.748509,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 766.47 µs | 1,338 ops/sec | 1338 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.458527,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 485.56 µs | 2,165.91 ops/sec | 2163 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.624669,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 652.36 µs | 1,599.89 ops/sec | 1599 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.318039,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 348.76 µs | 3,090.76 ops/sec | 3084 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.456503,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 481.93 µs | 2,181.18 ops/sec | 2179 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.450335,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 477.29 µs | 2,203.31 ops/sec | 2201 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.613957,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 639.81 µs | 1,627.94 ops/sec | 1627 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.503221,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 526.59 µs | 1,987.8 ops/sec | 1986 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.641582,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 666.34 µs | 1,557.53 ops/sec | 1556 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.301166,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 331.81 µs | 3,264.07 ops/sec | 3258 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.444032,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 467.5 µs | 2,242.15 ops/sec | 2240 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.18731,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 213.92 µs | 5,244.5 ops/sec | 5227 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.773594,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 800.58 µs | 1,291.85 ops/sec | 1291 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.426142,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 455.49 µs | 2,324.78 ops/sec | 2322 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.642406,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 667.73 µs | 1,555.72 ops/sec | 1555 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.627257,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 645.53 µs | 1,598.66 ops/sec | 1598 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.42999,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 456.02 µs | 2,303.71 ops/sec | 2301 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.485001,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 509.88 µs | 2,054.04 ops/sec | 2052 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.517018,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 540.66 µs | 1,935.75 ops/sec | 1934 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.715632,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 735.41 µs | 1,400.81 ops/sec | 1401 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.712904,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 734.2 µs | 1,404.96 ops/sec | 1405 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.523985,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 545.56 µs | 1,913.51 ops/sec | 1912 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.760522,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 784.04 µs | 1,315.84 ops/sec | 1316 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.514414,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 537.77 µs | 1,946.17 ops/sec | 1944 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.533398,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 553.83 µs | 1,880.96 ops/sec | 1880 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.609697,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 626.84 µs | 1,647.2 ops/sec | 1646 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.303738,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 330.66 µs | 3,237.62 ops/sec | 3233 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.521786,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 543.06 µs | 1,922.09 ops/sec | 1921 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.514409,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 535.27 µs | 1,948.8 ops/sec | 1947 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.510097,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 536.34 µs | 1,960.32 ops/sec | 1958 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.559971,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 587.71 µs | 1,781.25 ops/sec | 1770 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.755075,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 788.75 µs | 1,319.64 ops/sec | 1313 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.151667,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 5.32 ms | 193.66 ops/sec | 194 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.866356,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 6.05 ms | 170.21 ops/sec | 171 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.622894,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 643.31 µs | 1,609.92 ops/sec | 1609 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "6ab31f4cdcb12eb76789b018da3c23fa83ce99242ab6709330ab0083f99363b7"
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
            "value": 0.486823,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 513.11 µs | 2,046.79 ops/sec | 2044 samples"
          },
          {
            "name": "card",
            "value": 0.225021,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 254.13 µs | 4,356.15 ops/sec | 4343 samples"
          },
          {
            "name": "consts",
            "value": 0.118323,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 144.51 µs | 8,223.32 ops/sec | 8161 samples"
          },
          {
            "name": "counter",
            "value": 0.736281,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 758.19 µs | 1,358.68 ops/sec | 1358 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.910204,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 928.43 µs | 1,096.85 ops/sec | 1097 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.139993,
            "unit": "ms",
            "range": "±1.14%",
            "extra": "p95 2.31 ms | 460.83 ops/sec | 457 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.488899,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 520.37 µs | 2,036.71 ops/sec | 2028 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.760533,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 782.14 µs | 1,316.56 ops/sec | 1316 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.710688,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 730.39 µs | 1,411.27 ops/sec | 1411 samples"
          },
          {
            "name": "page",
            "value": 0.276454,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 306.72 µs | 3,545.05 ops/sec | 3537 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.732968,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.77 ms | 575.81 ops/sec | 576 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.701479,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.73 ms | 586.43 ops/sec | 587 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.675256,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 693.88 µs | 1,486.29 ops/sec | 1486 samples"
          },
          {
            "name": "typography",
            "value": 1.002118,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.02 ms | 994.61 ops/sec | 995 samples"
          },
          {
            "name": "use-memo",
            "value": 0.313887,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 344.5 µs | 3,126.49 ops/sec | 3121 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.3269,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 354.62 µs | 3,028.48 ops/sec | 3022 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.30051,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 329.47 µs | 3,273.1 ops/sec | 3266 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.484076,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 5.63 ms | 182.07 ops/sec | 183 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.238661,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 267.53 µs | 4,112.64 ops/sec | 4101 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.976639,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 3.05 ms | 335.4 ops/sec | 336 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.171196,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 14.52 ms | 70.55 ops/sec | 71 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2225.096125,
            "unit": "ms",
            "range": "±1.34%",
            "extra": "p95 2.32 s | 0.45 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.44757,
            "unit": "ms",
            "range": "±10.38%",
            "extra": "p95 13.84 ms | 72.99 ops/sec | 36 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.296109,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.34 ms | 770.41 ops/sec | 771 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.493865,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 1.55 ms | 667.4 ops/sec | 667 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.664995,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 693.07 µs | 1,503.02 ops/sec | 1502 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.83585,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 851.85 µs | 1,197.18 ops/sec | 1197 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.614777,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 632.33 µs | 1,631.01 ops/sec | 1630 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.731905,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 751.2 µs | 1,366.1 ops/sec | 1366 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.651582,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.68 ms | 604.4 ops/sec | 605 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.747297,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 765.76 µs | 1,339.05 ops/sec | 1339 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.458595,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 488.09 µs | 2,156.71 ops/sec | 2154 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.61811,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 635.58 µs | 1,622.01 ops/sec | 1622 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.311359,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 338.34 µs | 3,163.71 ops/sec | 3159 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.445362,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 467.77 µs | 2,229.25 ops/sec | 2228 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.449074,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 471.99 µs | 2,211.82 ops/sec | 2210 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.602849,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 626.47 µs | 1,658.97 ops/sec | 1658 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.496511,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 517.74 µs | 2,007.56 ops/sec | 2006 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.656087,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 673.92 µs | 1,527.11 ops/sec | 1527 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.311455,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 339.03 µs | 3,160.16 ops/sec | 3156 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.458794,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 485.04 µs | 2,167.12 ops/sec | 2165 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.194712,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 219.53 µs | 5,044.26 ops/sec | 5030 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.798154,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 815.95 µs | 1,252.79 ops/sec | 1253 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.442041,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 467.84 µs | 2,247.85 ops/sec | 2246 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.656982,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 676.61 µs | 1,523.59 ops/sec | 1523 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.64495,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 664.98 µs | 1,552.28 ops/sec | 1552 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.451545,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 475.7 µs | 2,201.64 ops/sec | 2199 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.497898,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 517.41 µs | 2,007.64 ops/sec | 2006 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.539176,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 561.37 µs | 1,857.48 ops/sec | 1856 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.741296,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 761.65 µs | 1,350.82 ops/sec | 1351 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.73968,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 764.6 µs | 1,351.07 ops/sec | 1351 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.547209,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 567.57 µs | 1,833.11 ops/sec | 1832 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.785818,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 806.11 µs | 1,272.82 ops/sec | 1273 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.53668,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 556.49 µs | 1,867.93 ops/sec | 1866 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.557068,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 578.52 µs | 1,798.24 ops/sec | 1797 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.634157,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 656.18 µs | 1,578.65 ops/sec | 1577 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.312035,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 339.81 µs | 3,152.81 ops/sec | 3148 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.538491,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 559.68 µs | 1,860.73 ops/sec | 1859 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.52882,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 548.73 µs | 1,896.36 ops/sec | 1895 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.523763,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 547.88 µs | 1,910.29 ops/sec | 1909 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.567252,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 599.2 µs | 1,755.45 ops/sec | 1744 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.758217,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 787.74 µs | 1,315.03 ops/sec | 1309 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.184929,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 5.32 ms | 192.67 ops/sec | 193 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.839952,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 5.99 ms | 170.81 ops/sec | 171 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.636122,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 653.73 µs | 1,576.74 ops/sec | 1576 samples"
          }
        ],
        "release": {
          "ref": "feat_split-transform-crate",
          "candidateVersion": "0.18.6",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "499c3ea7c5591dfe29c66aa5e0f8445520c52c46c188b2c042af272f03b38711"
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
            "value": 0.482826,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 512.08 µs | 2,062.92 ops/sec | 2060 samples"
          },
          {
            "name": "card",
            "value": 0.226452,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 256.15 µs | 4,324.79 ops/sec | 4312 samples"
          },
          {
            "name": "consts",
            "value": 0.119234,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 147.22 µs | 8,188.46 ops/sec | 8117 samples"
          },
          {
            "name": "counter",
            "value": 0.720901,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 741.21 µs | 1,388.57 ops/sec | 1388 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.894092,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 912.51 µs | 1,118 ops/sec | 1118 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.072573,
            "unit": "ms",
            "range": "±1.21%",
            "extra": "p95 2.22 ms | 475.18 ops/sec | 471 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.475375,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 506.91 µs | 2,095.57 ops/sec | 2089 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.738825,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 772.48 µs | 1,351.64 ops/sec | 1351 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.691024,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 711.43 µs | 1,452.8 ops/sec | 1452 samples"
          },
          {
            "name": "page",
            "value": 0.274266,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 305.1 µs | 3,571.52 ops/sec | 3563 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.683496,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.72 ms | 593.01 ops/sec | 593 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.635313,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.67 ms | 610.48 ops/sec | 611 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.661928,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 682.16 µs | 1,516.96 ops/sec | 1516 samples"
          },
          {
            "name": "typography",
            "value": 0.980564,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1 ms | 1,017.73 ops/sec | 1018 samples"
          },
          {
            "name": "use-memo",
            "value": 0.311272,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 340.55 µs | 3,154.37 ops/sec | 3149 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.319646,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 350.26 µs | 3,077.85 ops/sec | 3071 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.295832,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 324.6 µs | 3,329.48 ops/sec | 3321 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.047266,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 5.21 ms | 197.64 ops/sec | 198 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.244835,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 275.22 µs | 4,014.45 ops/sec | 4002 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 2.856683,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 2.91 ms | 349.7 ops/sec | 350 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.58903,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 14.02 ms | 73.42 ops/sec | 74 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2402.46082,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 2.43 s | 0.42 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 13.874207,
            "unit": "ms",
            "range": "±0.80%",
            "extra": "p95 14.41 ms | 72.24 ops/sec | 37 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 1.247663,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.29 ms | 799.59 ops/sec | 800 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.459556,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.52 ms | 682.98 ops/sec | 682 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.630209,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 661.05 µs | 1,587.85 ops/sec | 1586 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.794819,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 821.64 µs | 1,257.38 ops/sec | 1257 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.590187,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 614.01 µs | 1,697.58 ops/sec | 1696 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.707504,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 731.24 µs | 1,414 ops/sec | 1413 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.523795,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.56 ms | 654.27 ops/sec | 654 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.720036,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 740.3 µs | 1,392.21 ops/sec | 1391 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.463739,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 494.26 µs | 2,143.21 ops/sec | 2140 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.627249,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 649.85 µs | 1,600.04 ops/sec | 1599 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.322464,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 354.27 µs | 3,045.99 ops/sec | 3040 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.459076,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 490.35 µs | 2,162.59 ops/sec | 2160 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.451018,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 481.01 µs | 2,202.78 ops/sec | 2199 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.61624,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 641.13 µs | 1,625.75 ops/sec | 1624 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.497572,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 521.85 µs | 2,008.18 ops/sec | 2006 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.656961,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 676.71 µs | 1,526.98 ops/sec | 1526 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.319011,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 349.6 µs | 3,080.97 ops/sec | 3076 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.465354,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 492.53 µs | 2,140.8 ops/sec | 2139 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.200835,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 230.44 µs | 4,891.88 ops/sec | 4875 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.784644,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 806.26 µs | 1,274.86 ops/sec | 1275 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.452226,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 480.94 µs | 2,194.74 ops/sec | 2193 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.663277,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 684.69 µs | 1,512.07 ops/sec | 1511 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.641926,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 665.06 µs | 1,559.83 ops/sec | 1559 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.452482,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 481.35 µs | 2,192.4 ops/sec | 2189 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.498775,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 523.21 µs | 2,003.46 ops/sec | 2002 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.545696,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 568.84 µs | 1,838.29 ops/sec | 1836 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.751999,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 773.47 µs | 1,332.72 ops/sec | 1332 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.754679,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 776.61 µs | 1,326.6 ops/sec | 1326 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.553365,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 576.07 µs | 1,814.46 ops/sec | 1813 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.796688,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 819.48 µs | 1,256.51 ops/sec | 1256 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.544005,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 565.67 µs | 1,845.12 ops/sec | 1843 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.56154,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 587.81 µs | 1,784.42 ops/sec | 1783 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.62412,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 646.62 µs | 1,608.1 ops/sec | 1607 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.322072,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 353.38 µs | 3,046.89 ops/sec | 3042 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.550093,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 575.88 µs | 1,820.16 ops/sec | 1818 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.542049,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 565.04 µs | 1,851.22 ops/sec | 1850 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.534934,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 557.96 µs | 1,875.5 ops/sec | 1874 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.590275,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 620.81 µs | 1,692.55 ops/sec | 1679 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.784006,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 814.59 µs | 1,272.7 ops/sec | 1267 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 5.377073,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 5.6 ms | 185.32 ops/sec | 186 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 6.000706,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 6.17 ms | 166.32 ops/sec | 167 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.635099,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 653.12 µs | 1,582.81 ops/sec | 1582 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.1",
          "candidateVersion": "0.19.0-rc.1",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "f2150abc1ff7007c2c01d11bbc4bbb684bdd93b016b3f6b121bd787394df833a"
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
            "value": 0.498207,
            "unit": "ms",
            "range": "±0.88%",
            "extra": "p95 524.9 µs | 2,006.79 ops/sec | 1997 samples"
          },
          {
            "name": "card",
            "value": 0.230711,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 262.12 µs | 4,241.58 ops/sec | 4229 samples"
          },
          {
            "name": "consts",
            "value": 0.118627,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 147.78 µs | 8,200.9 ops/sec | 8132 samples"
          },
          {
            "name": "counter",
            "value": 0.712982,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 735.34 µs | 1,403.35 ops/sec | 1402 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.792296,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 815.86 µs | 1,263.6 ops/sec | 1263 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.13172,
            "unit": "ms",
            "range": "±1.32%",
            "extra": "p95 2.29 ms | 462.62 ops/sec | 457 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.486867,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 520.34 µs | 2,045.29 ops/sec | 2036 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.748678,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 774.64 µs | 1,337.73 ops/sec | 1337 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.698893,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 721.97 µs | 1,436.12 ops/sec | 1435 samples"
          },
          {
            "name": "page",
            "value": 0.281224,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 313.23 µs | 3,487.42 ops/sec | 3479 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.558255,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.6 ms | 639.43 ops/sec | 640 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.531114,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.57 ms | 651.68 ops/sec | 652 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.644884,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 669.54 µs | 1,553.98 ops/sec | 1553 samples"
          },
          {
            "name": "typography",
            "value": 0.933212,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 957.57 µs | 1,069.11 ops/sec | 1069 samples"
          },
          {
            "name": "use-memo",
            "value": 0.321017,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 352.03 µs | 3,052.74 ops/sec | 3047 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.325062,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 354.05 µs | 3,030.78 ops/sec | 3024 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.299805,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 333.87 µs | 3,279.79 ops/sec | 3270 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 5.148426,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 5.3 ms | 193.71 ops/sec | 194 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.240823,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 273.98 µs | 4,066.02 ops/sec | 4052 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.684962,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.73 ms | 592.57 ops/sec | 593 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 14.082835,
            "unit": "ms",
            "range": "±0.55%",
            "extra": "p95 14.84 ms | 70.59 ops/sec | 71 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2315.503228,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 2.37 s | 0.43 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.289833,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 9.49 ms | 107.61 ops/sec | 54 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.948652,
            "unit": "ms",
            "range": "±2.97%",
            "extra": "p95 968.48 µs | 1,052.96 ops/sec | 1038 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.204036,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 1.26 ms | 827.31 ops/sec | 826 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.647199,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 671.69 µs | 1,547.24 ops/sec | 1546 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.792904,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 822.73 µs | 1,259.47 ops/sec | 1259 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.608611,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 633.73 µs | 1,643.54 ops/sec | 1642 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.734798,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 758.93 µs | 1,359.39 ops/sec | 1358 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.54859,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.58 ms | 644.46 ops/sec | 645 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.703829,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 723.38 µs | 1,422.38 ops/sec | 1421 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.457901,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 489.43 µs | 2,160.44 ops/sec | 2158 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.62829,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 648.44 µs | 1,595.69 ops/sec | 1595 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.31541,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 344.87 µs | 3,118.24 ops/sec | 3113 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.454014,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 480.15 µs | 2,189.17 ops/sec | 2187 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.424345,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 454.38 µs | 2,333.45 ops/sec | 2330 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.592786,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 622.15 µs | 1,684.19 ops/sec | 1683 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.465454,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 493.17 µs | 2,134.11 ops/sec | 2132 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.637138,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 660.84 µs | 1,569.86 ops/sec | 1569 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.321582,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 352.3 µs | 3,056.58 ops/sec | 3052 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.469462,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 495.59 µs | 2,121.71 ops/sec | 2120 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.196078,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 227.15 µs | 5,001.22 ops/sec | 4981 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.778263,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 798.33 µs | 1,286.05 ops/sec | 1286 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.449661,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 477.77 µs | 2,202.41 ops/sec | 2200 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.635483,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 657.62 µs | 1,575.29 ops/sec | 1575 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.567401,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 587.18 µs | 1,768.07 ops/sec | 1766 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.430397,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 459.67 µs | 2,305.61 ops/sec | 2302 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.471918,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 500.97 µs | 2,106.34 ops/sec | 2104 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.526359,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 550.56 µs | 1,902.13 ops/sec | 1901 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.762734,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 782.49 µs | 1,312.32 ops/sec | 1312 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.731053,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 758.2 µs | 1,368.38 ops/sec | 1368 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.533688,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 559.37 µs | 1,873.88 ops/sec | 1872 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.766055,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 793.35 µs | 1,303.3 ops/sec | 1303 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.530323,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 555.45 µs | 1,885.63 ops/sec | 1884 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.546416,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 570.25 µs | 1,832.61 ops/sec | 1831 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.617257,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 638.23 µs | 1,626.97 ops/sec | 1626 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.319481,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 349.27 µs | 3,081.87 ops/sec | 3077 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.535152,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 562.01 µs | 1,868.76 ops/sec | 1867 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.523827,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 551.04 µs | 1,907.4 ops/sec | 1906 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.518663,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 543.46 µs | 1,928.63 ops/sec | 1926 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.580249,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 609.49 µs | 1,721.05 ops/sec | 1709 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.780895,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 810.7 µs | 1,276.9 ops/sec | 1271 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.665363,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 4.08 ms | 270.11 ops/sec | 270 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.382089,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 4.54 ms | 227.62 ops/sec | 228 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.615194,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 636.71 µs | 1,629.41 ops/sec | 1629 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.2",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "750018c088276acb41938703ab6aad93fba86a19b5effcafee16726b737b78c8"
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
            "value": 0.475911,
            "unit": "ms",
            "range": "±0.94%",
            "extra": "p95 509.13 µs | 2,097.97 ops/sec | 2084 samples"
          },
          {
            "name": "card",
            "value": 0.238857,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 274.23 µs | 4,168.54 ops/sec | 4145 samples"
          },
          {
            "name": "consts",
            "value": 0.116441,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 146.31 µs | 8,336.13 ops/sec | 8262 samples"
          },
          {
            "name": "counter",
            "value": 0.695022,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 716.23 µs | 1,442.39 ops/sec | 1442 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.768857,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 790.3 µs | 1,301.97 ops/sec | 1301 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.077964,
            "unit": "ms",
            "range": "±1.36%",
            "extra": "p95 2.28 ms | 473.91 ops/sec | 468 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.478363,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 510.64 µs | 2,082.62 ops/sec | 2075 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.756357,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 777.51 µs | 1,324.28 ops/sec | 1324 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.711716,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 736.26 µs | 1,407.61 ops/sec | 1407 samples"
          },
          {
            "name": "page",
            "value": 0.275863,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 306.14 µs | 3,554.34 ops/sec | 3545 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.567231,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.61 ms | 636.41 ops/sec | 637 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.538131,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.57 ms | 648.97 ops/sec | 649 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.640641,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 660.83 µs | 1,568.42 ops/sec | 1567 samples"
          },
          {
            "name": "typography",
            "value": 0.927527,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 948.16 µs | 1,076.23 ops/sec | 1076 samples"
          },
          {
            "name": "use-memo",
            "value": 0.317324,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 347.61 µs | 3,090.01 ops/sec | 3084 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.324116,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 354.76 µs | 3,048.46 ops/sec | 3042 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.297374,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 329.79 µs | 3,309.04 ops/sec | 3301 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.420372,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 4.6 ms | 225.36 ops/sec | 226 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.237814,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 270.89 µs | 4,120.19 ops/sec | 4106 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.707188,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.77 ms | 584.24 ops/sec | 584 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.423522,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 14.03 ms | 74.02 ops/sec | 75 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2302.031685,
            "unit": "ms",
            "range": "±1.70%",
            "extra": "p95 2.38 s | 0.43 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.577857,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 9.85 ms | 104.59 ops/sec | 53 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.926032,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 944.9 µs | 1,079.05 ops/sec | 1079 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.161837,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 1.21 ms | 858.56 ops/sec | 858 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.627233,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 649.89 µs | 1,598.39 ops/sec | 1598 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.773553,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 806.55 µs | 1,291.85 ops/sec | 1291 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.59822,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 618.69 µs | 1,677.23 ops/sec | 1675 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.734587,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 761.74 µs | 1,360.02 ops/sec | 1359 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.548595,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.58 ms | 644.23 ops/sec | 644 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.694509,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 712.69 µs | 1,442.38 ops/sec | 1441 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.451992,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 488.53 µs | 2,181.66 ops/sec | 2178 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.63192,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 661.87 µs | 1,585.22 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.310693,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 343.95 µs | 3,163.46 ops/sec | 3157 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.444485,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 474.62 µs | 2,231.1 ops/sec | 2229 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.403519,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 433.34 µs | 2,444.05 ops/sec | 2441 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.568821,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 591.56 µs | 1,761.06 ops/sec | 1759 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.452449,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 478.11 µs | 2,203.15 ops/sec | 2200 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.616355,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 636.87 µs | 1,625.83 ops/sec | 1625 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.305318,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 336.89 µs | 3,214.49 ops/sec | 3208 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.45088,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 480.26 µs | 2,196.37 ops/sec | 2194 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.186052,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 217.26 µs | 5,264.63 ops/sec | 5242 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.748299,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 770.07 µs | 1,336.59 ops/sec | 1336 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.429638,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 458.92 µs | 2,301.38 ops/sec | 2299 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.618498,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 640.82 µs | 1,619.28 ops/sec | 1618 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.544598,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 565.93 µs | 1,840.87 ops/sec | 1839 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.410871,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 440.37 µs | 2,405.14 ops/sec | 2401 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.449037,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 478.75 µs | 2,204.28 ops/sec | 2201 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.500817,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 523.38 µs | 2,001.13 ops/sec | 1999 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.733583,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 753.27 µs | 1,366.28 ops/sec | 1366 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.701201,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 722.12 µs | 1,430.08 ops/sec | 1430 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.503105,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 524.41 µs | 1,994.04 ops/sec | 1992 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.734623,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 755.39 µs | 1,362.49 ops/sec | 1362 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.499645,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 524.19 µs | 1,999.98 ops/sec | 1998 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.515191,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 541.97 µs | 1,939.18 ops/sec | 1937 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.59571,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 622.36 µs | 1,679.26 ops/sec | 1678 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.305464,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 337.85 µs | 3,211.2 ops/sec | 3204 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.504328,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 529.21 µs | 1,982.37 ops/sec | 1981 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.49506,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 518.16 µs | 2,019.76 ops/sec | 2018 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.489314,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 513.42 µs | 2,042.47 ops/sec | 2041 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.567229,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 597.05 µs | 1,759.8 ops/sec | 1744 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.772821,
            "unit": "ms",
            "range": "±0.67%",
            "extra": "p95 805.07 µs | 1,292.3 ops/sec | 1288 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.509921,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 3.61 ms | 284.44 ops/sec | 285 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.295425,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 4.44 ms | 232.39 ops/sec | 233 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.613435,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 644.72 µs | 1,630.81 ops/sec | 1629 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "41347540068d89895657e2f169749d1957e24418fe56511f7eb728d198aa29e9"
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
            "value": 0.473374,
            "unit": "ms",
            "range": "±0.85%",
            "extra": "p95 504.95 µs | 2,098.29 ops/sec | 2087 samples"
          },
          {
            "name": "card",
            "value": 0.222887,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 254.8 µs | 4,394.38 ops/sec | 4379 samples"
          },
          {
            "name": "consts",
            "value": 0.115868,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 145.17 µs | 8,418.57 ops/sec | 8343 samples"
          },
          {
            "name": "counter",
            "value": 0.687676,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 712.06 µs | 1,454.5 ops/sec | 1453 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.757875,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 778.17 µs | 1,320.54 ops/sec | 1320 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.023477,
            "unit": "ms",
            "range": "±1.26%",
            "extra": "p95 2.19 ms | 486.22 ops/sec | 481 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.467838,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 500.09 µs | 2,126.71 ops/sec | 2117 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.735727,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 761.53 µs | 1,360.99 ops/sec | 1360 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.687578,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 713.41 µs | 1,456.69 ops/sec | 1456 samples"
          },
          {
            "name": "page",
            "value": 0.270132,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 302.61 µs | 3,624.66 ops/sec | 3614 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.542328,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.58 ms | 646.91 ops/sec | 647 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.523719,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.56 ms | 654.77 ops/sec | 655 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.627092,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 653.36 µs | 1,598.39 ops/sec | 1597 samples"
          },
          {
            "name": "typography",
            "value": 0.916148,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 938.04 µs | 1,090.82 ops/sec | 1091 samples"
          },
          {
            "name": "use-memo",
            "value": 0.307777,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 338.69 µs | 3,184.21 ops/sec | 3177 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.310037,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 342.19 µs | 3,176.77 ops/sec | 3168 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.286464,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 316.57 µs | 3,431.78 ops/sec | 3423 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.362155,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 4.47 ms | 228.82 ops/sec | 229 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.232135,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 263.82 µs | 4,225.17 ops/sec | 4211 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.645618,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.7 ms | 606.14 ops/sec | 606 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.606787,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 14.5 ms | 73.1 ops/sec | 74 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2273.992563,
            "unit": "ms",
            "range": "±0.93%",
            "extra": "p95 2.33 s | 0.44 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.075479,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 9.24 ms | 110.16 ops/sec | 56 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.905192,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 930.09 µs | 1,103.73 ops/sec | 1104 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.144355,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 1.19 ms | 872.07 ops/sec | 871 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.615698,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 642.08 µs | 1,623.84 ops/sec | 1623 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.753663,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 783.02 µs | 1,325.79 ops/sec | 1325 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.58327,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 607.53 µs | 1,716.19 ops/sec | 1714 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.704557,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 727.08 µs | 1,419.88 ops/sec | 1419 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.495917,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.53 ms | 666.82 ops/sec | 667 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.671021,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 693.27 µs | 1,492.37 ops/sec | 1491 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.433037,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 464.15 µs | 2,281.81 ops/sec | 2279 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.601735,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 623.04 µs | 1,667.92 ops/sec | 1667 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.298907,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 330.79 µs | 3,286.12 ops/sec | 3280 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.432533,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 460.93 µs | 2,289.54 ops/sec | 2287 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.401168,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 432.73 µs | 2,465.67 ops/sec | 2462 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.567853,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 597.55 µs | 1,759.7 ops/sec | 1758 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.448693,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 477.6 µs | 2,209.43 ops/sec | 2207 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.616659,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 636.39 µs | 1,626.6 ops/sec | 1626 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.303265,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 332.96 µs | 3,241.71 ops/sec | 3236 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.452878,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 482.79 µs | 2,190.92 ops/sec | 2188 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.184685,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 215.31 µs | 5,312.15 ops/sec | 5291 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.744655,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 764.17 µs | 1,346.42 ops/sec | 1346 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.429449,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 461.14 µs | 2,304.48 ops/sec | 2302 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.617911,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 641.39 µs | 1,619.62 ops/sec | 1618 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.539945,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 563.49 µs | 1,855.1 ops/sec | 1853 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.405804,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 435.44 µs | 2,438.27 ops/sec | 2434 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.449525,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 476.19 µs | 2,211 ops/sec | 2208 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.499247,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 521.1 µs | 2,006.28 ops/sec | 2005 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.73131,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 754.55 µs | 1,367.63 ops/sec | 1367 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.698293,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 723.01 µs | 1,433.27 ops/sec | 1433 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.504779,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 529.55 µs | 1,979.78 ops/sec | 1978 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.73363,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 753.34 µs | 1,365.81 ops/sec | 1366 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.500856,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 522.29 µs | 2,001.6 ops/sec | 2000 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.516608,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 541.11 µs | 1,939.83 ops/sec | 1938 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.586042,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 608.79 µs | 1,711.18 ops/sec | 1710 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.300145,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 328.69 µs | 3,271.57 ops/sec | 3264 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.5028,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 524.98 µs | 1,991.14 ops/sec | 1989 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.497007,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 517.41 µs | 2,018.38 ops/sec | 2017 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.489342,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 515.49 µs | 2,036.3 ops/sec | 2033 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.560469,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 590.55 µs | 1,780.98 ops/sec | 1770 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.761784,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 790.51 µs | 1,310.56 ops/sec | 1305 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.523075,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 3.66 ms | 283.34 ops/sec | 284 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.224652,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 4.35 ms | 236 ops/sec | 236 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.590874,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 616.6 µs | 1,693.69 ops/sec | 1692 samples"
          }
        ],
        "release": {
          "ref": "fix_reprice-the-addon-ci-and-budget",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "621e19d5a0160df717aeee2349a9dc30c9fa839e9c78b03b92f571a01acff7dd"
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
            "value": 0.486594,
            "unit": "ms",
            "range": "±0.92%",
            "extra": "p95 514.56 µs | 2,049.13 ops/sec | 2038 samples"
          },
          {
            "name": "card",
            "value": 0.229096,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 262.14 µs | 4,266.52 ops/sec | 4253 samples"
          },
          {
            "name": "consts",
            "value": 0.115872,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 145.26 µs | 8,389.21 ops/sec | 8310 samples"
          },
          {
            "name": "counter",
            "value": 0.704832,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 726.59 µs | 1,421.22 ops/sec | 1420 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.780791,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 800.1 µs | 1,281.46 ops/sec | 1281 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.072377,
            "unit": "ms",
            "range": "±1.23%",
            "extra": "p95 2.23 ms | 475.65 ops/sec | 471 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.480941,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 516.84 µs | 2,062.97 ops/sec | 2055 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.774764,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 800.33 µs | 1,291.8 ops/sec | 1291 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.725794,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 750.92 µs | 1,380.27 ops/sec | 1380 samples"
          },
          {
            "name": "page",
            "value": 0.276872,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 309.43 µs | 3,539.21 ops/sec | 3528 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.637175,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.67 ms | 609.54 ops/sec | 610 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.564719,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.61 ms | 638.3 ops/sec | 639 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.630139,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 653.3 µs | 1,591.33 ops/sec | 1590 samples"
          },
          {
            "name": "typography",
            "value": 0.922344,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 942.56 µs | 1,083.05 ops/sec | 1083 samples"
          },
          {
            "name": "use-memo",
            "value": 0.314034,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 345.97 µs | 3,125.02 ops/sec | 3119 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.318198,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 350.09 µs | 3,101.16 ops/sec | 3094 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.292899,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 321.26 µs | 3,359.89 ops/sec | 3353 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.419309,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 4.52 ms | 225.86 ops/sec | 226 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.231656,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 262.35 µs | 4,233.89 ops/sec | 4221 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.695739,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.74 ms | 588.64 ops/sec | 589 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.720212,
            "unit": "ms",
            "range": "±0.48%",
            "extra": "p95 14.37 ms | 72.49 ops/sec | 73 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2281.194828,
            "unit": "ms",
            "range": "±1.17%",
            "extra": "p95 2.32 s | 0.44 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.130024,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 9.37 ms | 109.17 ops/sec | 55 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.909548,
            "unit": "ms",
            "range": "±3.13%",
            "extra": "p95 934.6 µs | 1,097.44 ops/sec | 1081 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.15118,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.21 ms | 866.16 ops/sec | 865 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.625148,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 649.01 µs | 1,601.98 ops/sec | 1601 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.762569,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 785.18 µs | 1,312.17 ops/sec | 1312 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.588726,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 613.22 µs | 1,701.03 ops/sec | 1699 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.711525,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 734.61 µs | 1,405.5 ops/sec | 1404 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.499653,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.54 ms | 664.91 ops/sec | 665 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.681323,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 701.42 µs | 1,470.11 ops/sec | 1469 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.442519,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 471.8 µs | 2,240.18 ops/sec | 2238 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.610775,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 634.85 µs | 1,639.36 ops/sec | 1638 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.306248,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 335.01 µs | 3,213.02 ops/sec | 3208 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.445415,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 477.7 µs | 2,241.13 ops/sec | 2238 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.405574,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 436.19 µs | 2,437.63 ops/sec | 2434 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.575458,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 606.82 µs | 1,733.19 ops/sec | 1731 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.45657,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 485.22 µs | 2,179.08 ops/sec | 2176 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.625041,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 650.28 µs | 1,599.69 ops/sec | 1598 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.310178,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 340.52 µs | 3,168.96 ops/sec | 3164 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.45708,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 484.54 µs | 2,173.74 ops/sec | 2171 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.189995,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 221.8 µs | 5,153.89 ops/sec | 5132 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.75158,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 775.35 µs | 1,329.73 ops/sec | 1329 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.437258,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 469.01 µs | 2,267.43 ops/sec | 2265 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.624657,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 645.56 µs | 1,602.76 ops/sec | 1602 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.548671,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 569.67 µs | 1,827.78 ops/sec | 1826 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.421475,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 455.68 µs | 2,372.06 ops/sec | 2367 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.477584,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 504.33 µs | 2,089.58 ops/sec | 2087 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.537891,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 562.19 µs | 1,866.64 ops/sec | 1864 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.777423,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 798.01 µs | 1,288.19 ops/sec | 1288 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.745314,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 767.24 µs | 1,343.03 ops/sec | 1342 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.54078,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 564.64 µs | 1,856.45 ops/sec | 1855 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.782004,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 804.09 µs | 1,279.7 ops/sec | 1279 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.536876,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 561.67 µs | 1,868.99 ops/sec | 1867 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.549571,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 570.46 µs | 1,828.26 ops/sec | 1827 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.619591,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 639.33 µs | 1,621.45 ops/sec | 1620 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.326883,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 356.98 µs | 3,013.87 ops/sec | 3009 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.539579,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 560.7 µs | 1,863.66 ops/sec | 1862 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.530297,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 556 µs | 1,891.9 ops/sec | 1890 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.52591,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 550.05 µs | 1,908.44 ops/sec | 1907 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.587177,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 615.38 µs | 1,701.35 ops/sec | 1689 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.796434,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 826.4 µs | 1,252.36 ops/sec | 1247 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.692112,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 3.86 ms | 269.96 ops/sec | 270 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.50808,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 4.64 ms | 221.34 ops/sec | 222 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.631781,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 652.7 µs | 1,588.93 ops/sec | 1588 samples"
          }
        ],
        "release": {
          "ref": "fix_sx-prop-is-skipped-for-compiled-jsx-shorthand",
          "candidateVersion": "0.19.0-rc.2",
          "previousVersion": "0.19.0-rc.2",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "a3f9138e26a8d68db08c604135933773f03acedbaf140f9ea313a4f6beaa66a3"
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
            "value": 0.471717,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 503.98 µs | 2,106.08 ops/sec | 2095 samples"
          },
          {
            "name": "card",
            "value": 0.222739,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 252.85 µs | 4,395.02 ops/sec | 4382 samples"
          },
          {
            "name": "consts",
            "value": 0.116961,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 143.86 µs | 8,354.39 ops/sec | 8289 samples"
          },
          {
            "name": "counter",
            "value": 0.69416,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 712.38 µs | 1,443.43 ops/sec | 1443 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.766369,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 784.95 µs | 1,306.56 ops/sec | 1306 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.019822,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 2.17 ms | 488.75 ops/sec | 484 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.476137,
            "unit": "ms",
            "range": "±0.46%",
            "extra": "p95 508.95 µs | 2,092.71 ops/sec | 2084 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.741171,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 761.52 µs | 1,352.41 ops/sec | 1352 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.693746,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 718.58 µs | 1,443.7 ops/sec | 1443 samples"
          },
          {
            "name": "page",
            "value": 0.273273,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 302.79 µs | 3,587.98 ops/sec | 3580 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.556026,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.6 ms | 640.6 ops/sec | 641 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.522315,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 1.74 ms | 649.6 ops/sec | 649 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.636764,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 657.89 µs | 1,576.76 ops/sec | 1576 samples"
          },
          {
            "name": "typography",
            "value": 0.932411,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 953.23 µs | 1,070.72 ops/sec | 1071 samples"
          },
          {
            "name": "use-memo",
            "value": 0.310703,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 339.79 µs | 3,157.89 ops/sec | 3152 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.319062,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 347.35 µs | 3,087.36 ops/sec | 3081 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.292279,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 322.13 µs | 3,364.85 ops/sec | 3356 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.329053,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 4.46 ms | 230.61 ops/sec | 231 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.233531,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 262.64 µs | 4,203.07 ops/sec | 4191 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.69029,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.74 ms | 590.51 ops/sec | 591 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.166047,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 13.87 ms | 75.48 ops/sec | 76 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2203.00791,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 2.23 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.949896,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 9.14 ms | 111.58 ops/sec | 56 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.909292,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 927.9 µs | 1,099.73 ops/sec | 1100 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.141043,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 1.18 ms | 874.87 ops/sec | 874 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.62838,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 651.71 µs | 1,592.16 ops/sec | 1591 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.759297,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 780.44 µs | 1,318.07 ops/sec | 1318 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.589335,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 609.03 µs | 1,701.72 ops/sec | 1700 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.707592,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 728.79 µs | 1,413.73 ops/sec | 1413 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.50041,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.54 ms | 664.79 ops/sec | 665 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.682465,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 700.77 µs | 1,467.79 ops/sec | 1467 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.442795,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 467.6 µs | 2,240.17 ops/sec | 2238 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.605886,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 627.52 µs | 1,652.98 ops/sec | 1652 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.302887,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 329.61 µs | 3,249.37 ops/sec | 3245 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.439119,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 468.36 µs | 2,263.38 ops/sec | 2261 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.410929,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 437.37 µs | 2,409.43 ops/sec | 2406 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.574744,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 598.37 µs | 1,740.82 ops/sec | 1739 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.45647,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 485.36 µs | 2,173.39 ops/sec | 2171 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.620937,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 643.98 µs | 1,611.04 ops/sec | 1610 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.309238,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 338.97 µs | 3,178.9 ops/sec | 3174 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.462702,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 530.82 µs | 2,142.38 ops/sec | 2135 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.18739,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 215.96 µs | 5,232.38 ops/sec | 5215 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.753005,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 775.8 µs | 1,328.39 ops/sec | 1328 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.433424,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 459.74 µs | 2,287.05 ops/sec | 2285 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.621445,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 648.18 µs | 1,608.42 ops/sec | 1607 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.551133,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 569.57 µs | 1,819.61 ops/sec | 1818 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.416321,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 443.82 µs | 2,372.52 ops/sec | 2369 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.457374,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 482.31 µs | 2,177.17 ops/sec | 2175 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.506211,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 530.02 µs | 1,974.85 ops/sec | 1973 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.731594,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 754.17 µs | 1,368.09 ops/sec | 1368 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.70402,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 724.55 µs | 1,422.2 ops/sec | 1422 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.515803,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 537.18 µs | 1,941.95 ops/sec | 1940 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.735838,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 756.36 µs | 1,360.04 ops/sec | 1360 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.506124,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 529.33 µs | 1,975.68 ops/sec | 1973 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.525794,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 547.11 µs | 1,905.18 ops/sec | 1903 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.597154,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 616.72 µs | 1,680.64 ops/sec | 1680 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.306471,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 336.24 µs | 3,208.78 ops/sec | 3203 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.511299,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 533.64 µs | 1,959 ops/sec | 1958 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.504004,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 525.27 µs | 1,988.65 ops/sec | 1987 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.49614,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 519.98 µs | 2,010.4 ops/sec | 2009 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.56268,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 588.96 µs | 1,775.53 ops/sec | 1765 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.758717,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 788.32 µs | 1,314.98 ops/sec | 1309 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.488614,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 3.6 ms | 285.98 ops/sec | 286 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.260574,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 4.38 ms | 234.43 ops/sec | 235 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.598814,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 618.14 µs | 1,675.93 ops/sec | 1675 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.3",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "304902ba47a4a41fc346f6afe69e0da192094ce7b06652f5318f417740ef7aef"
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
            "value": 0.481122,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 513.95 µs | 2,072.46 ops/sec | 2061 samples"
          },
          {
            "name": "card",
            "value": 0.224858,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 255.68 µs | 4,350.98 ops/sec | 4337 samples"
          },
          {
            "name": "consts",
            "value": 0.118025,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 146.22 µs | 8,261.1 ops/sec | 8191 samples"
          },
          {
            "name": "counter",
            "value": 0.709787,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 730.23 µs | 1,411.51 ops/sec | 1411 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.794494,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 817.99 µs | 1,258.82 ops/sec | 1258 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.218732,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 2.44 ms | 443.59 ops/sec | 437 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.487273,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 520.14 µs | 2,045.47 ops/sec | 2036 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.755444,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 784.13 µs | 1,324.57 ops/sec | 1324 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.699192,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 725.27 µs | 1,432.88 ops/sec | 1432 samples"
          },
          {
            "name": "page",
            "value": 0.27659,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 306.98 µs | 3,549.79 ops/sec | 3541 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.589905,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.63 ms | 627.69 ops/sec | 628 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.522381,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.56 ms | 655.1 ops/sec | 655 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.63293,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 653.78 µs | 1,583.37 ops/sec | 1582 samples"
          },
          {
            "name": "typography",
            "value": 0.92502,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 944.1 µs | 1,080.29 ops/sec | 1080 samples"
          },
          {
            "name": "use-memo",
            "value": 0.309077,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 334.69 µs | 3,181.47 ops/sec | 3177 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.316288,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 345.71 µs | 3,116.62 ops/sec | 3110 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.268423,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 296.93 µs | 3,662.91 ops/sec | 3653 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.984349,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 4.11 ms | 250.51 ops/sec | 251 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.235217,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 266.1 µs | 4,170.43 ops/sec | 4156 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.680294,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.72 ms | 593.96 ops/sec | 594 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.454136,
            "unit": "ms",
            "range": "±1.15%",
            "extra": "p95 15.89 ms | 73.61 ops/sec | 74 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2297.19782,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 2.36 s | 0.43 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.108065,
            "unit": "ms",
            "range": "±7.77%",
            "extra": "p95 9.45 ms | 108.08 ops/sec | 53 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.906357,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 927.48 µs | 1,103.09 ops/sec | 1103 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.146447,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 1.19 ms | 870.69 ops/sec | 869 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.622685,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 646.35 µs | 1,608.25 ops/sec | 1607 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.760229,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 783.59 µs | 1,316.39 ops/sec | 1316 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.59323,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 616.2 µs | 1,687.01 ops/sec | 1685 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.718479,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 744.99 µs | 1,390.11 ops/sec | 1389 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.510674,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.55 ms | 660.26 ops/sec | 661 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.679778,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 705 µs | 1,470.62 ops/sec | 1469 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.445159,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 474.53 µs | 2,218.83 ops/sec | 2217 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.614486,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 637.18 µs | 1,630.86 ops/sec | 1630 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.303906,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 332.28 µs | 3,238.86 ops/sec | 3234 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.43851,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 466.82 µs | 2,257.2 ops/sec | 2255 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.411017,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 439.69 µs | 2,405.51 ops/sec | 2402 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.574359,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 598.32 µs | 1,740.3 ops/sec | 1739 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.45071,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 477.34 µs | 2,199.6 ops/sec | 2197 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.624004,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 641 µs | 1,607.88 ops/sec | 1607 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.309274,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 337.09 µs | 3,180.77 ops/sec | 3176 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.458366,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 485.89 µs | 2,173.5 ops/sec | 2171 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.187565,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 216.96 µs | 5,228.09 ops/sec | 5209 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.748477,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 768.88 µs | 1,337.49 ops/sec | 1337 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.434287,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 462.39 µs | 2,280.62 ops/sec | 2279 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.621473,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 642.6 µs | 1,611.54 ops/sec | 1610 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.547125,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 569.63 µs | 1,829.36 ops/sec | 1828 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.413336,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 441.56 µs | 2,392.89 ops/sec | 2389 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.454222,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 479.85 µs | 2,189.97 ops/sec | 2188 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.505755,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 583.77 µs | 1,966.84 ops/sec | 1961 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.726554,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 754.16 µs | 1,376.35 ops/sec | 1376 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.698392,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 725.61 µs | 1,429.68 ops/sec | 1429 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.508178,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 531.27 µs | 1,968.35 ops/sec | 1967 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.732854,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 754.95 µs | 1,365.65 ops/sec | 1365 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.504875,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 528.02 µs | 1,978.87 ops/sec | 1977 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.518833,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 542.61 µs | 1,930.06 ops/sec | 1928 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.589962,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 610.52 µs | 1,700.89 ops/sec | 1700 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.307158,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 339.3 µs | 3,198.61 ops/sec | 3191 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.508227,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 531.09 µs | 1,970.69 ops/sec | 1969 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.49869,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 519.11 µs | 2,008.48 ops/sec | 2007 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.487984,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 516.27 µs | 2,034.12 ops/sec | 2032 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.564168,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 593.67 µs | 1,768.12 ops/sec | 1758 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.7653,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 794.67 µs | 1,303.11 ops/sec | 1297 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.521632,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 3.64 ms | 283.47 ops/sec | 284 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.306391,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 4.42 ms | 232.01 ops/sec | 232 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.602981,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 626.39 µs | 1,662.37 ops/sec | 1661 samples"
          }
        ],
        "release": {
          "ref": "fix_benchmarks",
          "candidateVersion": "0.19.0-rc.3",
          "previousVersion": "0.19.0-rc.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "aafe9b90d1c1ab9be2fc8a85e66a72b88dacf97276464847a2aaec4acee3185c"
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
            "value": 0.45802,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 494.22 µs | 2,166.57 ops/sec | 2156 samples"
          },
          {
            "name": "card",
            "value": 0.212896,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 244.44 µs | 4,604.26 ops/sec | 4587 samples"
          },
          {
            "name": "consts",
            "value": 0.110804,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 139.5 µs | 8,787.67 ops/sec | 8706 samples"
          },
          {
            "name": "counter",
            "value": 0.641167,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 663.57 µs | 1,562.23 ops/sec | 1561 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.710798,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 733.99 µs | 1,408.23 ops/sec | 1408 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.856996,
            "unit": "ms",
            "range": "±1.49%",
            "extra": "p95 1.99 ms | 530.44 ops/sec | 522 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.411503,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 444.58 µs | 2,413.34 ops/sec | 2401 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.702838,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 725.28 µs | 1,426.32 ops/sec | 1426 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.65756,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 680.21 µs | 1,525.95 ops/sec | 1525 samples"
          },
          {
            "name": "page",
            "value": 0.259666,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 289.85 µs | 3,772.21 ops/sec | 3763 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.398323,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.43 ms | 713.93 ops/sec | 714 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.379215,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.42 ms | 723.54 ops/sec | 724 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.584617,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 606.61 µs | 1,717.07 ops/sec | 1716 samples"
          },
          {
            "name": "typography",
            "value": 0.863768,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 887.71 µs | 1,158.11 ops/sec | 1158 samples"
          },
          {
            "name": "use-memo",
            "value": 0.305395,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 337.21 µs | 3,214.54 ops/sec | 3208 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.277486,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 316.27 µs | 3,561.49 ops/sec | 3546 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.245597,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 275.39 µs | 4,004 ops/sec | 3992 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.941529,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 4.06 ms | 253.33 ops/sec | 254 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.22494,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 256.95 µs | 4,353.71 ops/sec | 4338 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.448237,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.5 ms | 688.47 ops/sec | 689 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.943184,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 13.57 ms | 77.02 ops/sec | 77 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2025.806573,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 2.05 s | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.386921,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 8.65 ms | 119.21 ops/sec | 60 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.840247,
            "unit": "ms",
            "range": "±2.71%",
            "extra": "p95 866.23 µs | 1,188.56 ops/sec | 1173 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.085135,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.13 ms | 921.76 ops/sec | 922 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.594222,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 619.57 µs | 1,686.92 ops/sec | 1685 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.735635,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 759.68 µs | 1,359.24 ops/sec | 1359 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.602389,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 625.89 µs | 1,663.66 ops/sec | 1662 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.717458,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 741.5 µs | 1,393.89 ops/sec | 1393 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.550049,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.58 ms | 644.17 ops/sec | 645 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.647176,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 671.39 µs | 1,549.67 ops/sec | 1548 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.399871,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 430.76 µs | 2,467.89 ops/sec | 2465 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.571068,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 601.91 µs | 1,750.29 ops/sec | 1749 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.287514,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 318.22 µs | 3,419.27 ops/sec | 3413 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.435176,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 468.18 µs | 2,278.26 ops/sec | 2275 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.406867,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 435.73 µs | 2,434.95 ops/sec | 2432 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.573469,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 596.84 µs | 1,747.32 ops/sec | 1746 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.449588,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 476.99 µs | 2,212.68 ops/sec | 2210 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.618486,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 639.17 µs | 1,621.62 ops/sec | 1621 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.281586,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 312.6 µs | 3,491.71 ops/sec | 3483 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.430599,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 461.76 µs | 2,301.54 ops/sec | 2299 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.180374,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 210.5 µs | 5,426.66 ops/sec | 5403 samples"
          },
          {
            "name": "Feature - debug class names over many namespaces",
            "value": 0.745543,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 768.24 µs | 1,342.29 ops/sec | 1342 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.435208,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 466.85 µs | 2,273.72 ops/sec | 2271 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.620047,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 644.65 µs | 1,612.97 ops/sec | 1612 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.53618,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 560.24 µs | 1,866.57 ops/sec | 1865 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.408003,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 434.82 µs | 2,431.04 ops/sec | 2428 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.450329,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 475.18 µs | 2,216.05 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.500122,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 523.36 µs | 2,000.31 ops/sec | 1999 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.718538,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 745.15 µs | 1,392.01 ops/sec | 1391 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.687153,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 709.48 µs | 1,458.63 ops/sec | 1458 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.50365,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 532.21 µs | 1,979.81 ops/sec | 1978 samples"
          },
          {
            "name": "Feature - debug and dev class names",
            "value": 0.72001,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 743.64 µs | 1,390.03 ops/sec | 1389 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.49523,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 521.54 µs | 2,015.78 ops/sec | 2014 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.515102,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 539.72 µs | 1,941.71 ops/sec | 1940 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.230423,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 11.63 ms | 89.26 ops/sec | 90 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.570052,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 593.25 µs | 1,759.08 ops/sec | 1758 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.300767,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 332.98 µs | 3,267.36 ops/sec | 3260 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.503355,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 525.69 µs | 1,990.47 ops/sec | 1989 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.495342,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 522.57 µs | 2,014.05 ops/sec | 2012 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.487345,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 514.84 µs | 2,046.18 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.556108,
            "unit": "ms",
            "range": "±0.86%",
            "extra": "p95 582.46 µs | 1,795.31 ops/sec | 1779 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.750708,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 781.53 µs | 1,329.79 ops/sec | 1323 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.619607,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 3.76 ms | 276.16 ops/sec | 276 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.502883,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 4.66 ms | 221.78 ops/sec | 222 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.569237,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 593.61 µs | 1,760.19 ops/sec | 1759 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.4",
          "candidateVersion": "0.19.0-rc.4",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "64e0d2ab0eb3486abdc12b9281289d5e60e57586e4ff822997623df08c92b2b1"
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
            "value": 0.489379,
            "unit": "ms",
            "range": "±0.74%",
            "extra": "p95 516.8 µs | 2,044.46 ops/sec | 2034 samples"
          },
          {
            "name": "card",
            "value": 0.23854,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 274.28 µs | 4,092.76 ops/sec | 4075 samples"
          },
          {
            "name": "consts",
            "value": 0.120762,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 150.11 µs | 8,083.35 ops/sec | 8011 samples"
          },
          {
            "name": "counter",
            "value": 0.691988,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 715.48 µs | 1,447.87 ops/sec | 1447 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.761249,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 784.34 µs | 1,315.26 ops/sec | 1315 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.966962,
            "unit": "ms",
            "range": "±1.51%",
            "extra": "p95 2.11 ms | 500.79 ops/sec | 493 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.450169,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 482.58 µs | 2,215.75 ops/sec | 2207 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.744201,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 771.31 µs | 1,345 ops/sec | 1344 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.701933,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 725.05 µs | 1,427.96 ops/sec | 1427 samples"
          },
          {
            "name": "page",
            "value": 0.289242,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 320.21 µs | 3,390.07 ops/sec | 3383 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.484668,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.52 ms | 672.82 ops/sec | 673 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.460581,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.51 ms | 682.44 ops/sec | 683 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.625968,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 649.54 µs | 1,602.65 ops/sec | 1601 samples"
          },
          {
            "name": "typography",
            "value": 0.925105,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 950.97 µs | 1,079.73 ops/sec | 1080 samples"
          },
          {
            "name": "use-memo",
            "value": 0.333159,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 364.28 µs | 2,947.87 ops/sec | 2943 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.297415,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 329.69 µs | 3,311.19 ops/sec | 3302 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.268273,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 297.18 µs | 3,669.62 ops/sec | 3660 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.983957,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 4.07 ms | 250.52 ops/sec | 251 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.248566,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 280.11 µs | 3,958.2 ops/sec | 3946 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.532167,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.58 ms | 651.49 ops/sec | 652 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.365184,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 14 ms | 74.72 ops/sec | 75 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2047.253186,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 2.08 s | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.488674,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 8.74 ms | 117.8 ops/sec | 59 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.90132,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 928.76 µs | 1,109.01 ops/sec | 1109 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.194152,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 1.26 ms | 835.9 ops/sec | 835 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.626806,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 658.09 µs | 1,598.14 ops/sec | 1597 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.778799,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 806.33 µs | 1,285.22 ops/sec | 1285 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.621047,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 646.05 µs | 1,614.74 ops/sec | 1613 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.751567,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 776.45 µs | 1,332.48 ops/sec | 1332 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.51395,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.55 ms | 659.04 ops/sec | 659 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.66214,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 683.25 µs | 1,513.99 ops/sec | 1513 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.428937,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 457.67 µs | 2,307.78 ops/sec | 2305 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.611671,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 829.46 µs | 1,597.08 ops/sec | 1578 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.311967,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 341.4 µs | 3,152.53 ops/sec | 3147 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.454824,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 484.81 µs | 2,173.6 ops/sec | 2172 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.412098,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 443.41 µs | 2,394.4 ops/sec | 2391 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.590888,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 611.18 µs | 1,697.83 ops/sec | 1697 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.467906,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 496.15 µs | 2,128.91 ops/sec | 2126 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.634902,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 662.34 µs | 1,576.01 ops/sec | 1575 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.29588,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 326.29 µs | 3,324.88 ops/sec | 3318 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.452576,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 483.26 µs | 2,191.5 ops/sec | 2189 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.192334,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 223.48 µs | 5,099.17 ops/sec | 5079 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.758487,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 787.7 µs | 1,317.26 ops/sec | 1317 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.450643,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 477.28 µs | 2,203.55 ops/sec | 2202 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.637949,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 662.94 µs | 1,570.96 ops/sec | 1570 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.546345,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 568.22 µs | 1,836.85 ops/sec | 1835 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.418477,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 448.05 µs | 2,363.32 ops/sec | 2360 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.466766,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 492.69 µs | 2,135.8 ops/sec | 2134 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.508852,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 531.78 µs | 1,970.86 ops/sec | 1969 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.734904,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 752.54 µs | 1,365 ops/sec | 1365 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.702506,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 720.45 µs | 1,427.62 ops/sec | 1427 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.515524,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 536.17 µs | 1,948.48 ops/sec | 1947 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.739432,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 766.57 µs | 1,351.72 ops/sec | 1351 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.503957,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 525.16 µs | 1,989.68 ops/sec | 1988 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.524032,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 550.1 µs | 1,913.68 ops/sec | 1912 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.070071,
            "unit": "ms",
            "range": "±2.33%",
            "extra": "p95 14.93 ms | 87.52 ops/sec | 87 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.594843,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 618.06 µs | 1,688.24 ops/sec | 1687 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.316417,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 349.52 µs | 3,100.73 ops/sec | 3094 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.51648,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 540.58 µs | 1,939.07 ops/sec | 1937 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.506645,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 532.66 µs | 1,973.75 ops/sec | 1972 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.502876,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 530.36 µs | 1,987.18 ops/sec | 1985 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.58556,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 613.62 µs | 1,707.62 ops/sec | 1695 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.792276,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 822.47 µs | 1,259.78 ops/sec | 1253 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.567314,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 3.72 ms | 279.62 ops/sec | 280 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.350915,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 4.51 ms | 229.51 ops/sec | 230 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.598951,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 621.11 µs | 1,677.89 ops/sec | 1677 samples"
          }
        ],
        "release": {
          "ref": "0.19.0-rc.5",
          "candidateVersion": "0.19.0-rc.5",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "e8cb022ab868ea190d490cd82164a99ac4f1abb5c6e534d55d31a7778832aa30"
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
            "value": 0.439502,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 467.69 µs | 2,263.26 ops/sec | 2254 samples"
          },
          {
            "name": "card",
            "value": 0.200718,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 228.57 µs | 4,881.24 ops/sec | 4866 samples"
          },
          {
            "name": "consts",
            "value": 0.1089,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 131.25 µs | 8,983.21 ops/sec | 8921 samples"
          },
          {
            "name": "counter",
            "value": 0.621575,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 640.97 µs | 1,613.56 ops/sec | 1612 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.68795,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 706.52 µs | 1,456.33 ops/sec | 1456 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.772862,
            "unit": "ms",
            "range": "±1.05%",
            "extra": "p95 1.88 ms | 556.55 ops/sec | 552 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.39504,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 423.58 µs | 2,514.47 ops/sec | 2504 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.681669,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 704.14 µs | 1,469.81 ops/sec | 1469 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.636819,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 660.17 µs | 1,572.67 ops/sec | 1572 samples"
          },
          {
            "name": "page",
            "value": 0.25456,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 281.89 µs | 3,854.24 ops/sec | 3845 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.362985,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.4 ms | 731.83 ops/sec | 732 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.337712,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.37 ms | 745.72 ops/sec | 746 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.565657,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 584.94 µs | 1,774.55 ops/sec | 1773 samples"
          },
          {
            "name": "typography",
            "value": 0.842522,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 862.76 µs | 1,186.98 ops/sec | 1187 samples"
          },
          {
            "name": "use-memo",
            "value": 0.291841,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 320.08 µs | 3,363.83 ops/sec | 3358 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.262872,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 292.08 µs | 3,737.69 ops/sec | 3727 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.233943,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 261.14 µs | 4,199.24 ops/sec | 4189 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.787722,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 3.88 ms | 263.74 ops/sec | 264 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.214141,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 243.3 µs | 4,583.36 ops/sec | 4569 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.418087,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.46 ms | 703.83 ops/sec | 704 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 11.734298,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 12.13 ms | 85.16 ops/sec | 86 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1887.15654,
            "unit": "ms",
            "range": "±0.49%",
            "extra": "p95 1.92 s | 0.53 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.495895,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 7.67 ms | 133.22 ops/sec | 67 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.822624,
            "unit": "ms",
            "range": "±2.34%",
            "extra": "p95 846.48 µs | 1,215.38 ops/sec | 1202 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.038799,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.07 ms | 965.19 ops/sec | 965 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.550797,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 583.45 µs | 1,812.84 ops/sec | 1810 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.694853,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 715.21 µs | 1,441.02 ops/sec | 1441 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.559333,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 580.65 µs | 1,789.41 ops/sec | 1788 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.672324,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 692.46 µs | 1,488.78 ops/sec | 1488 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.428654,
            "unit": "ms",
            "range": "±0.10%",
            "extra": "p95 1.46 ms | 698.01 ops/sec | 698 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.603474,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 622.96 µs | 1,659.19 ops/sec | 1659 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.376867,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 405.36 µs | 2,614.86 ops/sec | 2611 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.541144,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 567.74 µs | 1,844.39 ops/sec | 1843 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.273624,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 302.74 µs | 3,594.29 ops/sec | 3587 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.402396,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 429.81 µs | 2,455.58 ops/sec | 2453 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.370163,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 397.44 µs | 2,670.18 ops/sec | 2666 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.527476,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 547.74 µs | 1,897.11 ops/sec | 1896 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.415808,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 442.88 µs | 2,380 ops/sec | 2378 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.56748,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 588.78 µs | 1,764.93 ops/sec | 1764 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.257611,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 286.77 µs | 3,814.21 ops/sec | 3806 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.397531,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 425.62 µs | 2,486.57 ops/sec | 2484 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.169277,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 198.23 µs | 5,795.64 ops/sec | 5774 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.683675,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 703.85 µs | 1,465.14 ops/sec | 1465 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.397235,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 423.43 µs | 2,487.28 ops/sec | 2485 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.567968,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 592.98 µs | 1,760.37 ops/sec | 1759 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.493103,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 516.7 µs | 2,021.05 ops/sec | 2020 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.373723,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 400.73 µs | 2,647.86 ops/sec | 2645 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.409532,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 436.73 µs | 2,412.1 ops/sec | 2409 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.452965,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 479.59 µs | 2,187.2 ops/sec | 2185 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.660732,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 680.84 µs | 1,516.89 ops/sec | 1517 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.630619,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 647.87 µs | 1,591.25 ops/sec | 1591 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.45899,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 482.93 µs | 2,163.42 ops/sec | 2162 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.661412,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 678.52 µs | 1,516.18 ops/sec | 1516 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.44819,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 474.68 µs | 2,205.29 ops/sec | 2203 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.46927,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 497.27 µs | 2,116.45 ops/sec | 2115 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.893812,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 10.2 ms | 100.84 ops/sec | 101 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.530436,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 551.66 µs | 1,889.46 ops/sec | 1888 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.27798,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 307.38 µs | 3,540.03 ops/sec | 3534 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.460394,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 489.09 µs | 2,151.8 ops/sec | 2150 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.448642,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 478.46 µs | 2,199.75 ops/sec | 2198 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.445089,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 473.65 µs | 2,223.95 ops/sec | 2222 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.518639,
            "unit": "ms",
            "range": "±0.73%",
            "extra": "p95 545.81 µs | 1,923.96 ops/sec | 1911 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.703009,
            "unit": "ms",
            "range": "±0.60%",
            "extra": "p95 730.32 µs | 1,420.53 ops/sec | 1414 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.273641,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 3.41 ms | 304.54 ops/sec | 305 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.942273,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 4.05 ms | 253.47 ops/sec | 254 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.538592,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 560.77 µs | 1,859.55 ops/sec | 1858 samples"
          }
        ],
        "release": {
          "ref": "0.19.0",
          "candidateVersion": "0.19.0",
          "previousVersion": "0.18.6",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "6855ac7914ab9c7da482c2472f657fb588eb149f7b75c987e6b7cccf0ebadef9"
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
            "value": 0.45099,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 480.79 µs | 2,205.42 ops/sec | 2195 samples"
          },
          {
            "name": "card",
            "value": 0.210139,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 239.38 µs | 4,665.97 ops/sec | 4650 samples"
          },
          {
            "name": "consts",
            "value": 0.110947,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 137.72 µs | 8,814.71 ops/sec | 8742 samples"
          },
          {
            "name": "counter",
            "value": 0.63594,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 655.72 µs | 1,576.41 ops/sec | 1575 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.70115,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 720.65 µs | 1,429.7 ops/sec | 1429 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.824921,
            "unit": "ms",
            "range": "±1.20%",
            "extra": "p95 1.94 ms | 541.09 ops/sec | 535 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.412293,
            "unit": "ms",
            "range": "±0.39%",
            "extra": "p95 443.52 µs | 2,413.59 ops/sec | 2405 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.689523,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 708.77 µs | 1,453.21 ops/sec | 1452 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.645818,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 668.02 µs | 1,551.41 ops/sec | 1550 samples"
          },
          {
            "name": "page",
            "value": 0.258921,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 288.21 µs | 3,787.51 ops/sec | 3779 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.381119,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.42 ms | 721.97 ops/sec | 722 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.355662,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.39 ms | 735.4 ops/sec | 736 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.578658,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 600.23 µs | 1,732.24 ops/sec | 1731 samples"
          },
          {
            "name": "typography",
            "value": 0.866187,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 889.41 µs | 1,154.76 ops/sec | 1155 samples"
          },
          {
            "name": "use-memo",
            "value": 0.30277,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 330.8 µs | 3,247.71 ops/sec | 3242 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.273177,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 302.03 µs | 3,601.89 ops/sec | 3593 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.243088,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 270.42 µs | 4,047.55 ops/sec | 4037 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.791543,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 3.89 ms | 263.23 ops/sec | 264 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.223071,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 250.34 µs | 4,407.38 ops/sec | 4394 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.419804,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.47 ms | 702.41 ops/sec | 703 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 11.972467,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 12.27 ms | 83.88 ops/sec | 84 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1946.457309,
            "unit": "ms",
            "range": "±1.06%",
            "extra": "p95 1.99 s | 0.51 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.658304,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 7.83 ms | 130.37 ops/sec | 66 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.82933,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 851.82 µs | 1,204.65 ops/sec | 1205 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.061845,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.1 ms | 942.46 ops/sec | 942 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.560045,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 587.04 µs | 1,783.85 ops/sec | 1782 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.706902,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 729.9 µs | 1,414.98 ops/sec | 1415 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.569966,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 593.88 µs | 1,754.33 ops/sec | 1752 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.686766,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 718.83 µs | 1,454.17 ops/sec | 1453 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.42502,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.45 ms | 699.58 ops/sec | 700 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.609378,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 629.74 µs | 1,643.79 ops/sec | 1643 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.391484,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 418.55 µs | 2,521.67 ops/sec | 2519 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.55795,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 581.41 µs | 1,793.4 ops/sec | 1792 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.283225,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 312.38 µs | 3,472.09 ops/sec | 3465 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.41164,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 437.04 µs | 2,403.63 ops/sec | 2402 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.381208,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 410.17 µs | 2,590.06 ops/sec | 2586 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.541193,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 563.79 µs | 1,849.53 ops/sec | 1848 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.427394,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 453.34 µs | 2,322.82 ops/sec | 2320 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.587595,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 608.34 µs | 1,704.77 ops/sec | 1704 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.268364,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 297.3 µs | 3,665.4 ops/sec | 3658 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.412993,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 442.33 µs | 2,396.46 ops/sec | 2394 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.171886,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 200.61 µs | 5,705.54 ops/sec | 5681 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.698259,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 718.78 µs | 1,434.09 ops/sec | 1434 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.412805,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 442.31 µs | 2,397.68 ops/sec | 2395 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.584523,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 609.78 µs | 1,709.63 ops/sec | 1709 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.501976,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 525.14 µs | 1,993.18 ops/sec | 1991 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.384212,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 411.71 µs | 2,573.66 ops/sec | 2570 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.427765,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 453.65 µs | 2,317.09 ops/sec | 2315 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.467083,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 493.06 µs | 2,131.66 ops/sec | 2130 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.68291,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 705.23 µs | 1,465.77 ops/sec | 1465 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.652773,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 672.52 µs | 1,536.48 ops/sec | 1536 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.471435,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 498.18 µs | 2,108.1 ops/sec | 2106 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.683981,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 703.93 µs | 1,464.44 ops/sec | 1464 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.462886,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 487.51 µs | 2,149.46 ops/sec | 2148 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.479975,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 505.4 µs | 2,074.27 ops/sec | 2072 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.838299,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 10.01 ms | 101.63 ops/sec | 102 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.540818,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 560.5 µs | 1,854.09 ops/sec | 1853 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.285389,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 313.61 µs | 3,446.64 ops/sec | 3440 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.472034,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 497.73 µs | 2,109.25 ops/sec | 2108 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.464506,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 489.26 µs | 2,143.89 ops/sec | 2142 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.456351,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 483.14 µs | 2,174.82 ops/sec | 2173 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.527408,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 553.3 µs | 1,892.09 ops/sec | 1879 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.719651,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 749.69 µs | 1,386.33 ops/sec | 1380 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.265801,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 3.36 ms | 305.64 ops/sec | 306 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.977496,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 4.08 ms | 251.25 ops/sec | 252 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.554361,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 576.98 µs | 1,807.77 ops/sec | 1807 samples"
          }
        ],
        "release": {
          "ref": "0.19.1-rc.1",
          "candidateVersion": "0.19.1-rc.1",
          "previousVersion": "0.19.0",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "371cc0637b3f07fe0bfbfeecc050c7a9b6ba987007f0b4dd9b1bf2cdf602ff23"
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
            "value": 0.475122,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 506.1 µs | 2,094.03 ops/sec | 2085 samples"
          },
          {
            "name": "card",
            "value": 0.227346,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 259.96 µs | 4,302.08 ops/sec | 4287 samples"
          },
          {
            "name": "consts",
            "value": 0.118445,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 147.18 µs | 8,223.91 ops/sec | 8154 samples"
          },
          {
            "name": "counter",
            "value": 0.677871,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 700.42 µs | 1,479.19 ops/sec | 1478 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.746091,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 770.4 µs | 1,343.85 ops/sec | 1343 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.924687,
            "unit": "ms",
            "range": "±1.43%",
            "extra": "p95 2.05 ms | 512.9 ops/sec | 506 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.434798,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 466.35 µs | 2,291.74 ops/sec | 2283 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.732587,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 756.84 µs | 1,367.67 ops/sec | 1367 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.690814,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 713.17 µs | 1,455.05 ops/sec | 1454 samples"
          },
          {
            "name": "page",
            "value": 0.277327,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 307.64 µs | 3,535.99 ops/sec | 3528 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.460142,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.49 ms | 683.32 ops/sec | 684 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.436991,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.47 ms | 694.56 ops/sec | 695 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.603579,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 622.39 µs | 1,666.08 ops/sec | 1665 samples"
          },
          {
            "name": "typography",
            "value": 0.908092,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 928.64 µs | 1,101.79 ops/sec | 1102 samples"
          },
          {
            "name": "use-memo",
            "value": 0.319356,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 350.09 µs | 3,068.7 ops/sec | 3063 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.288295,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 320.38 µs | 3,403.54 ops/sec | 3394 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.256172,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 288.64 µs | 3,828.48 ops/sec | 3816 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.900744,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 4 ms | 256.02 ops/sec | 256 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.242145,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 270.98 µs | 4,060.99 ops/sec | 4049 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.503295,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.55 ms | 663.46 ops/sec | 664 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.995746,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 13.72 ms | 77.02 ops/sec | 78 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2028.650992,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 2.05 s | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.223734,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 8.4 ms | 121.44 ops/sec | 61 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.868907,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 896.34 µs | 1,150.81 ops/sec | 1151 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.113963,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.16 ms | 896.26 ops/sec | 896 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.612146,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 635.12 µs | 1,637.44 ops/sec | 1637 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.766672,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 794.26 µs | 1,305.23 ops/sec | 1305 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.606762,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 630.4 µs | 1,652.2 ops/sec | 1651 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.733747,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 762.13 µs | 1,363.23 ops/sec | 1363 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.508127,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.55 ms | 661.56 ops/sec | 662 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.647316,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 672.29 µs | 1,547.56 ops/sec | 1546 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.414038,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 443.94 µs | 2,381.42 ops/sec | 2378 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.599059,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 623.43 µs | 1,674.05 ops/sec | 1673 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.301317,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 333.22 µs | 3,258.24 ops/sec | 3252 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.445156,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 475.86 µs | 2,224.03 ops/sec | 2221 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.405191,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 437.55 µs | 2,439.55 ops/sec | 2436 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.584944,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 606.71 µs | 1,715.22 ops/sec | 1714 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.45158,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 482.15 µs | 2,196.82 ops/sec | 2194 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.621913,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 642.95 µs | 1,613.48 ops/sec | 1613 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.284375,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 314.4 µs | 3,455.46 ops/sec | 3449 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.441921,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 472.87 µs | 2,241.38 ops/sec | 2238 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.184828,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 217.17 µs | 5,289.72 ops/sec | 5267 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.754125,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 777.13 µs | 1,330.04 ops/sec | 1330 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.440197,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 470.77 µs | 2,244.78 ops/sec | 2243 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.630777,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 655.28 µs | 1,588.43 ops/sec | 1587 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.535695,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 556.9 µs | 1,874.7 ops/sec | 1873 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.407023,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 437.73 µs | 2,428.45 ops/sec | 2425 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.452924,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 479.97 µs | 2,197.27 ops/sec | 2194 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.497393,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 523.38 µs | 2,005.37 ops/sec | 2004 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.726211,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 748.03 µs | 1,379.69 ops/sec | 1379 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.697053,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 727.3 µs | 1,435.28 ops/sec | 1435 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.505485,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 535.02 µs | 1,968.65 ops/sec | 1966 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.726127,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 747.22 µs | 1,380.48 ops/sec | 1380 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.493462,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 518.8 µs | 2,021.64 ops/sec | 2020 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.513989,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 537.01 µs | 1,949.57 ops/sec | 1948 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.653513,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 10.98 ms | 93.76 ops/sec | 94 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.577285,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 624.73 µs | 1,731.06 ops/sec | 1728 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.30341,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 335.96 µs | 3,234.15 ops/sec | 3228 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.499993,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 525.17 µs | 2,000.5 ops/sec | 1999 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.490674,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 519.94 µs | 2,034.1 ops/sec | 2031 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.48415,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 513.98 µs | 2,052.17 ops/sec | 2050 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.561245,
            "unit": "ms",
            "range": "±0.81%",
            "extra": "p95 590.53 µs | 1,778.22 ops/sec | 1763 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.76472,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 792.59 µs | 1,305.72 ops/sec | 1300 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.561665,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 3.73 ms | 279.9 ops/sec | 280 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.375949,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 4.56 ms | 228.41 ops/sec | 229 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.595883,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 624.14 µs | 1,682.14 ops/sec | 1681 samples"
          }
        ],
        "release": {
          "ref": "0.19.1",
          "candidateVersion": "0.19.1",
          "previousVersion": "0.19.0",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "cd5ec147ea9ce350130863504f8b485f6e5526643276248415218e4891cd0eae"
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
            "value": 0.465246,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 495.23 µs | 2,134.33 ops/sec | 2125 samples"
          },
          {
            "name": "card",
            "value": 0.22242,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 254.33 µs | 4,405.32 ops/sec | 4391 samples"
          },
          {
            "name": "consts",
            "value": 0.115657,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 144.42 µs | 8,423.49 ops/sec | 8349 samples"
          },
          {
            "name": "counter",
            "value": 0.664875,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 685.99 µs | 1,509.08 ops/sec | 1508 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.734411,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 758.37 µs | 1,362.54 ops/sec | 1362 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.892917,
            "unit": "ms",
            "range": "±1.35%",
            "extra": "p95 2.02 ms | 519.97 ops/sec | 513 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.435868,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 464.25 µs | 2,284.26 ops/sec | 2276 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.733687,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 763.8 µs | 1,363.37 ops/sec | 1363 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.678482,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 704.1 µs | 1,476.43 ops/sec | 1476 samples"
          },
          {
            "name": "page",
            "value": 0.274329,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 306.7 µs | 3,575.35 ops/sec | 3567 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.457895,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.49 ms | 684.7 ops/sec | 685 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.434455,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.47 ms | 695.87 ops/sec | 696 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.60653,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 629.59 µs | 1,655.33 ops/sec | 1654 samples"
          },
          {
            "name": "typography",
            "value": 0.888446,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 909.28 µs | 1,124.65 ops/sec | 1125 samples"
          },
          {
            "name": "use-memo",
            "value": 0.316014,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 346.22 µs | 3,108.04 ops/sec | 3103 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.283504,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 315.02 µs | 3,463.78 ops/sec | 3454 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.25457,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 284.43 µs | 3,858.9 ops/sec | 3848 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.91819,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 4 ms | 255.13 ops/sec | 256 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.235323,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 266.37 µs | 4,174.19 ops/sec | 4161 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.473486,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.53 ms | 676.57 ops/sec | 677 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.679966,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 13.32 ms | 78.78 ops/sec | 79 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2006.435536,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 2.03 s | 0.5 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.041549,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 8.22 ms | 124.24 ops/sec | 63 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.856121,
            "unit": "ms",
            "range": "±2.64%",
            "extra": "p95 878.41 µs | 1,168 ops/sec | 1153 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.092206,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.13 ms | 916.37 ops/sec | 916 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.591944,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 617.66 µs | 1,691.71 ops/sec | 1690 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.744784,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 766.21 µs | 1,345.25 ops/sec | 1345 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.593888,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 619.5 µs | 1,684.12 ops/sec | 1682 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.721185,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 743.56 µs | 1,387.4 ops/sec | 1387 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.475781,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.51 ms | 676.15 ops/sec | 676 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.636272,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 655.62 µs | 1,576.55 ops/sec | 1576 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.409133,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 439.04 µs | 2,413.97 ops/sec | 2411 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.58944,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 612.8 µs | 1,700.97 ops/sec | 1700 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.301002,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 332.07 µs | 3,264.87 ops/sec | 3259 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.448475,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 482.27 µs | 2,223.72 ops/sec | 2221 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.398126,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 426.37 µs | 2,483.9 ops/sec | 2481 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.569674,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 593.3 µs | 1,758.52 ops/sec | 1757 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.445688,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 469.79 µs | 2,234.4 ops/sec | 2232 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.611636,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 635.62 µs | 1,636.57 ops/sec | 1636 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.282505,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 312.6 µs | 3,478.99 ops/sec | 3471 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.434561,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 462.56 µs | 2,282.78 ops/sec | 2281 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.181971,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 213.7 µs | 5,378.48 ops/sec | 5352 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.734585,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 758.3 µs | 1,363.1 ops/sec | 1363 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.437605,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 468.56 µs | 2,254.3 ops/sec | 2252 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.612016,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 632.92 µs | 1,638.67 ops/sec | 1638 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.522492,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 546.32 µs | 1,915.07 ops/sec | 1913 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.40069,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 430.21 µs | 2,467.09 ops/sec | 2464 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.442953,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 467.62 µs | 2,245.08 ops/sec | 2242 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.48457,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 506.26 µs | 2,063.83 ops/sec | 2062 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.705502,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 725.56 µs | 1,422.21 ops/sec | 1422 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.676836,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 701 µs | 1,477.67 ops/sec | 1477 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.488702,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 516.19 µs | 2,038.41 ops/sec | 2037 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.706066,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 729.26 µs | 1,417.67 ops/sec | 1417 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.480766,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 503.43 µs | 2,079.8 ops/sec | 2078 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.499278,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 524.56 µs | 2,002.12 ops/sec | 2001 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.377413,
            "unit": "ms",
            "range": "±0.33%",
            "extra": "p95 10.68 ms | 96.27 ops/sec | 97 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.563673,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 587.13 µs | 1,776.65 ops/sec | 1775 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.303831,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 333.61 µs | 3,236.86 ops/sec | 3231 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.495076,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 518.38 µs | 2,022.27 ops/sec | 2021 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.482089,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 508.92 µs | 2,065.28 ops/sec | 2064 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.478901,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 505.28 µs | 2,083.9 ops/sec | 2081 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.551637,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 579.77 µs | 1,812 ops/sec | 1800 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.756599,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 782.72 µs | 1,321.1 ops/sec | 1315 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.384981,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 3.49 ms | 295.1 ops/sec | 296 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.143812,
            "unit": "ms",
            "range": "±1.16%",
            "extra": "p95 4.28 ms | 240.34 ops/sec | 240 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.594812,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 616.08 µs | 1,686.44 ops/sec | 1686 samples"
          }
        ],
        "release": {
          "ref": "0.19.2-rc.1",
          "candidateVersion": "0.19.2-rc.1",
          "previousVersion": "0.19.1",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "5b5ab9f85aafab87c6e481cea3c1eaf5aee333fccef554b297ae504fc8fb1343"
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
            "value": 0.459987,
            "unit": "ms",
            "range": "±0.76%",
            "extra": "p95 490.32 µs | 2,169.45 ops/sec | 2158 samples"
          },
          {
            "name": "card",
            "value": 0.221038,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 254.47 µs | 4,408.36 ops/sec | 4390 samples"
          },
          {
            "name": "consts",
            "value": 0.114121,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 144.68 µs | 8,521.08 ops/sec | 8439 samples"
          },
          {
            "name": "counter",
            "value": 0.656839,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 678.36 µs | 1,526.67 ops/sec | 1525 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.724458,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 745.27 µs | 1,383.32 ops/sec | 1383 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.875888,
            "unit": "ms",
            "range": "±1.40%",
            "extra": "p95 2 ms | 525.73 ops/sec | 519 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.422877,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 455.44 µs | 2,354.22 ops/sec | 2343 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.723846,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 749.98 µs | 1,382.77 ops/sec | 1382 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.674581,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 700.31 µs | 1,484.13 ops/sec | 1483 samples"
          },
          {
            "name": "page",
            "value": 0.269663,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 298.63 µs | 3,639.21 ops/sec | 3632 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.430687,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.47 ms | 697.47 ops/sec | 698 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.413645,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.45 ms | 705.58 ops/sec | 706 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.597773,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 617.51 µs | 1,679.31 ops/sec | 1678 samples"
          },
          {
            "name": "typography",
            "value": 0.889582,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 907.57 µs | 1,123.99 ops/sec | 1124 samples"
          },
          {
            "name": "use-memo",
            "value": 0.312708,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 343.48 µs | 3,137 ops/sec | 3131 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.28163,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 310.74 µs | 3,494.34 ops/sec | 3486 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.253327,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 285.36 µs | 3,870.26 ops/sec | 3858 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.890344,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 4 ms | 256.55 ops/sec | 257 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.229376,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 260.98 µs | 4,274.28 ops/sec | 4261 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.487795,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.54 ms | 670.98 ops/sec | 671 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.409928,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 13.84 ms | 74.78 ops/sec | 75 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2015.584216,
            "unit": "ms",
            "range": "±0.98%",
            "extra": "p95 2.08 s | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.206463,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 8.54 ms | 121.37 ops/sec | 61 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.858737,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 883.02 µs | 1,164.63 ops/sec | 1165 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.097422,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 1.14 ms | 910.97 ops/sec | 910 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.593644,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 619.46 µs | 1,687.16 ops/sec | 1686 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.741005,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 762.31 µs | 1,351.21 ops/sec | 1351 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.591276,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 614.75 µs | 1,695.84 ops/sec | 1694 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.708056,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 734.2 µs | 1,411.72 ops/sec | 1411 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.48038,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.52 ms | 674.27 ops/sec | 675 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.63017,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 652.68 µs | 1,588.83 ops/sec | 1588 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.404256,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 435.75 µs | 2,437.17 ops/sec | 2434 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.58194,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 605.05 µs | 1,724.84 ops/sec | 1724 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.299552,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 330.26 µs | 3,280.25 ops/sec | 3274 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.43469,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 463.81 µs | 2,273.71 ops/sec | 2272 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.393405,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 421.13 µs | 2,513.31 ops/sec | 2510 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.561402,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 583.26 µs | 1,783.8 ops/sec | 1783 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.437523,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 467.95 µs | 2,264.55 ops/sec | 2262 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.602927,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 623.15 µs | 1,662.26 ops/sec | 1662 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.278117,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 307.97 µs | 3,532.27 ops/sec | 3524 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.424243,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 450.14 µs | 2,335.2 ops/sec | 2333 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.181347,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 212.78 µs | 5,397.15 ops/sec | 5374 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.725999,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 749.61 µs | 1,378.76 ops/sec | 1379 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.431947,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 458.75 µs | 2,294.65 ops/sec | 2293 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.603891,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 626.09 µs | 1,659.13 ops/sec | 1658 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.521256,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 544.27 µs | 1,920.32 ops/sec | 1918 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.395997,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 421.2 µs | 2,499.79 ops/sec | 2497 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.436679,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 465.08 µs | 2,269.47 ops/sec | 2266 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.480088,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 503.69 µs | 2,076.63 ops/sec | 2075 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.709848,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 741.59 µs | 1,408.81 ops/sec | 1408 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.670947,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 696.19 µs | 1,491.63 ops/sec | 1491 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.491031,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 516.85 µs | 2,032.21 ops/sec | 2030 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.70512,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 728.68 µs | 1,420.03 ops/sec | 1419 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.477223,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 503.17 µs | 2,086.64 ops/sec | 2084 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.497614,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 520.51 µs | 2,012.76 ops/sec | 2011 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.594623,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 10.94 ms | 94.3 ops/sec | 95 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.565202,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 590.18 µs | 1,772.24 ops/sec | 1771 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.303356,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 334.69 µs | 3,240.48 ops/sec | 3233 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.489664,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 513.6 µs | 2,040.95 ops/sec | 2039 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.476033,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 502.73 µs | 2,086.59 ops/sec | 2085 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.473172,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 498.58 µs | 2,104.5 ops/sec | 2102 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.550043,
            "unit": "ms",
            "range": "±0.79%",
            "extra": "p95 578.11 µs | 1,818.44 ops/sec | 1804 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.749917,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 779.85 µs | 1,330.35 ops/sec | 1323 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.391521,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 3.55 ms | 293.21 ops/sec | 293 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.104569,
            "unit": "ms",
            "range": "±0.64%",
            "extra": "p95 4.25 ms | 242.83 ops/sec | 243 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.567041,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 590.83 µs | 1,767.58 ops/sec | 1766 samples"
          }
        ],
        "release": {
          "ref": "0.19.2",
          "candidateVersion": "0.19.2",
          "previousVersion": "0.19.1",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "e53907d62285e76e4da828a7d6d82cb42425f937af18de78c643152a245a8cc7"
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
            "value": 0.45876,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 492.62 µs | 2,164.27 ops/sec | 2151 samples"
          },
          {
            "name": "card",
            "value": 0.209277,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 244.71 µs | 4,656.87 ops/sec | 4636 samples"
          },
          {
            "name": "consts",
            "value": 0.112091,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 143.46 µs | 8,659.04 ops/sec | 8574 samples"
          },
          {
            "name": "counter",
            "value": 0.654307,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 673.56 µs | 1,540.18 ops/sec | 1539 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.712617,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 729.57 µs | 1,411.53 ops/sec | 1411 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.836311,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 1.96 ms | 536.79 ops/sec | 531 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.40967,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 444.63 µs | 2,414.85 ops/sec | 2405 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.708261,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 730.99 µs | 1,418.5 ops/sec | 1418 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.654936,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 681.49 µs | 1,535.6 ops/sec | 1534 samples"
          },
          {
            "name": "page",
            "value": 0.26068,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 295.18 µs | 3,742.61 ops/sec | 3730 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.388693,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.42 ms | 718.37 ops/sec | 719 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.377269,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.41 ms | 725.06 ops/sec | 725 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.585231,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 603.14 µs | 1,723.04 ops/sec | 1721 samples"
          },
          {
            "name": "typography",
            "value": 0.868308,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 887.65 µs | 1,151.66 ops/sec | 1151 samples"
          },
          {
            "name": "use-memo",
            "value": 0.300201,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 334.02 µs | 3,251.21 ops/sec | 3243 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.277891,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 309.98 µs | 3,529.61 ops/sec | 3519 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.245112,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 278.15 µs | 3,993.24 ops/sec | 3980 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.881241,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 4.01 ms | 256.93 ops/sec | 257 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.220445,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 253.36 µs | 4,435.04 ops/sec | 4418 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.423461,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.46 ms | 700.71 ops/sec | 701 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.657606,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 13.07 ms | 79.07 ops/sec | 80 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2008.195526,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 2.02 s | 0.5 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.717581,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 7.9 ms | 129.09 ops/sec | 65 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.849184,
            "unit": "ms",
            "range": "±1.73%",
            "extra": "p95 871.3 µs | 1,179.96 ops/sec | 1170 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.086721,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.12 ms | 925.8 ops/sec | 926 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.577525,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 606.28 µs | 1,734.12 ops/sec | 1732 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.726598,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 749.43 µs | 1,381.91 ops/sec | 1381 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.576793,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 597.09 µs | 1,741.7 ops/sec | 1740 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.702123,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 719.98 µs | 1,431 ops/sec | 1430 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.467644,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.5 ms | 679.69 ops/sec | 680 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.636988,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 725.11 µs | 1,557.7 ops/sec | 1551 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.391455,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 422.54 µs | 2,504.69 ops/sec | 2501 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.567552,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 587.69 µs | 1,774.64 ops/sec | 1773 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.287724,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 322.34 µs | 3,397.69 ops/sec | 3388 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.420758,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 452.22 µs | 2,339.78 ops/sec | 2337 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.382079,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 415.5 µs | 2,571.57 ops/sec | 2567 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.54452,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 565.92 µs | 1,843.06 ops/sec | 1842 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.422045,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 453.8 µs | 2,332.93 ops/sec | 2329 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.594182,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 620.05 µs | 1,686.33 ops/sec | 1685 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.268005,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 302.17 µs | 3,648.26 ops/sec | 3637 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.412934,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 446.92 µs | 2,380.06 ops/sec | 2377 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.175808,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 207.82 µs | 5,563.48 ops/sec | 5539 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.719047,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 740.93 µs | 1,395.62 ops/sec | 1395 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.419,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 452.78 µs | 2,351.04 ops/sec | 2348 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.595309,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 616.73 µs | 1,688.02 ops/sec | 1687 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.510969,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 537.34 µs | 1,956.01 ops/sec | 1953 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.386662,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 419.65 µs | 2,542.78 ops/sec | 2538 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.422494,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 456.42 µs | 2,325.78 ops/sec | 2322 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.465929,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 499.56 µs | 2,113.67 ops/sec | 2110 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.690156,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 714.45 µs | 1,451.13 ops/sec | 1451 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.659181,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 679.64 µs | 1,523.65 ops/sec | 1523 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.473461,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 503.97 µs | 2,089.57 ops/sec | 2087 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.692516,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 714.93 µs | 1,450.11 ops/sec | 1450 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.467579,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 495.95 µs | 2,123.88 ops/sec | 2121 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.483946,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 511.81 µs | 2,055.63 ops/sec | 2053 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.272589,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 10.49 ms | 97.48 ops/sec | 98 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.543955,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 565.88 µs | 1,845.58 ops/sec | 1844 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.290079,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 323.44 µs | 3,375.41 ops/sec | 3368 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.468683,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 501.1 µs | 2,105.84 ops/sec | 2103 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.463539,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 493.65 µs | 2,137.64 ops/sec | 2135 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.453005,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 486.8 µs | 2,169.07 ops/sec | 2167 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.535098,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 564.24 µs | 1,871.27 ops/sec | 1859 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.74952,
            "unit": "ms",
            "range": "±0.83%",
            "extra": "p95 810.33 µs | 1,325.22 ops/sec | 1313 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.969425,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 4.5 ms | 256.26 ops/sec | 255 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 5.137036,
            "unit": "ms",
            "range": "±1.37%",
            "extra": "p95 6.25 ms | 191.59 ops/sec | 190 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.561472,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 583.65 µs | 1,789.08 ops/sec | 1787 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.1",
          "candidateVersion": "0.20.0-rc.1",
          "previousVersion": "0.19.2",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "8cb66374842e942f7234f066def22b3937626285b914079367013f5e64e4dbe9"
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
            "value": 0.488036,
            "unit": "ms",
            "range": "±0.68%",
            "extra": "p95 517.52 µs | 2,041.29 ops/sec | 2033 samples"
          },
          {
            "name": "card",
            "value": 0.233971,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 267.21 µs | 4,182.15 ops/sec | 4168 samples"
          },
          {
            "name": "consts",
            "value": 0.119713,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 149.77 µs | 8,136.05 ops/sec | 8063 samples"
          },
          {
            "name": "counter",
            "value": 0.691384,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 713.07 µs | 1,450.11 ops/sec | 1449 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.753821,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 774.09 µs | 1,328.14 ops/sec | 1328 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.919835,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 2.04 ms | 513.22 ops/sec | 507 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.452282,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 484.82 µs | 2,202.17 ops/sec | 2194 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.775836,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 806.51 µs | 1,296.28 ops/sec | 1295 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.696864,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 720.87 µs | 1,437.74 ops/sec | 1437 samples"
          },
          {
            "name": "page",
            "value": 0.269969,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 299.86 µs | 3,636.4 ops/sec | 3627 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.464705,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.5 ms | 681.7 ops/sec | 682 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.442366,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.48 ms | 691.68 ops/sec | 692 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.612765,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 633.79 µs | 1,637.39 ops/sec | 1636 samples"
          },
          {
            "name": "typography",
            "value": 0.896181,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 918.84 µs | 1,115.63 ops/sec | 1116 samples"
          },
          {
            "name": "use-memo",
            "value": 0.31299,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 342.22 µs | 3,136.94 ops/sec | 3131 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.288743,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 320.83 µs | 3,402.32 ops/sec | 3393 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.253613,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 284.38 µs | 3,873.38 ops/sec | 3862 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.934936,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 4.06 ms | 253.57 ops/sec | 254 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.231962,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 263.7 µs | 4,224.64 ops/sec | 4211 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.482082,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.54 ms | 672.85 ops/sec | 673 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.883928,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 13.28 ms | 77.97 ops/sec | 78 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2039.720059,
            "unit": "ms",
            "range": "±1.24%",
            "extra": "p95 2.09 s | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.336237,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 8.5 ms | 119.95 ops/sec | 60 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.884359,
            "unit": "ms",
            "range": "±2.68%",
            "extra": "p95 907.01 µs | 1,130 ops/sec | 1116 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.130883,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 1.18 ms | 881.33 ops/sec | 880 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.613854,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 638.21 µs | 1,631.73 ops/sec | 1631 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.772531,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 798.35 µs | 1,294.89 ops/sec | 1295 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.617038,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 641.76 µs | 1,624.47 ops/sec | 1623 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.745772,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 765.77 µs | 1,342.8 ops/sec | 1342 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.513402,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.55 ms | 659.55 ops/sec | 660 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.659562,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 680.38 µs | 1,518.74 ops/sec | 1518 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.42637,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 457.74 µs | 2,316.46 ops/sec | 2314 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.607366,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 629.48 µs | 1,649.87 ops/sec | 1649 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.316314,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 347.34 µs | 3,106.02 ops/sec | 3101 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.463489,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 490.29 µs | 2,143.77 ops/sec | 2141 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.413692,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 441.56 µs | 2,395.6 ops/sec | 2393 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.594721,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 617.29 µs | 1,685.85 ops/sec | 1684 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.460177,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 486.48 µs | 2,163.16 ops/sec | 2161 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.636821,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 659.17 µs | 1,572.39 ops/sec | 1571 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.295325,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 330.66 µs | 3,322.66 ops/sec | 3315 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.45524,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 481.8 µs | 2,185.14 ops/sec | 2183 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.193314,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 226.34 µs | 5,074.08 ops/sec | 5052 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.761181,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 782.76 µs | 1,315.31 ops/sec | 1315 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.459377,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 486.69 µs | 2,162.65 ops/sec | 2161 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.637141,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 658.64 µs | 1,573.32 ops/sec | 1573 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.54462,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 568.42 µs | 1,839.23 ops/sec | 1838 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.419168,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 447.55 µs | 2,363.59 ops/sec | 2360 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.461344,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 488.2 µs | 2,158.68 ops/sec | 2156 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.507882,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 533.03 µs | 1,969.8 ops/sec | 1967 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.736852,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 761.57 µs | 1,357.22 ops/sec | 1357 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.704824,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 728.13 µs | 1,420.22 ops/sec | 1420 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.51081,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 533.71 µs | 1,961.94 ops/sec | 1960 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.737016,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 843.3 µs | 1,348.71 ops/sec | 1346 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.501206,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 528.76 µs | 1,989.05 ops/sec | 1987 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.522101,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 543.91 µs | 1,920.3 ops/sec | 1919 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.64851,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 10.92 ms | 93.78 ops/sec | 94 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.585855,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 606.92 µs | 1,714.46 ops/sec | 1713 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.319586,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 351.44 µs | 3,076.24 ops/sec | 3071 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.513053,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 542.02 µs | 1,943.43 ops/sec | 1941 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.504327,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 526.45 µs | 1,984.51 ops/sec | 1983 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.501039,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 523.61 µs | 1,998.94 ops/sec | 1997 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.577818,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 607.77 µs | 1,727.22 ops/sec | 1716 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.784596,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 812.39 µs | 1,272.39 ops/sec | 1266 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.496151,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 3.6 ms | 285.84 ops/sec | 286 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.212476,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 4.34 ms | 237.17 ops/sec | 238 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.5922,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 615.62 µs | 1,691.94 ops/sec | 1691 samples"
          }
        ],
        "release": {
          "ref": "0.20.0-rc.2",
          "candidateVersion": "0.20.0-rc.2",
          "previousVersion": "0.19.2",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "92c0cef2e0c248da4c4639305ba173c95924c70b96248ca97de5ca430ceb2380"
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
            "value": 0.446032,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 475.9 µs | 2,227.02 ops/sec | 2218 samples"
          },
          {
            "name": "card",
            "value": 0.206227,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 237.03 µs | 4,742.25 ops/sec | 4725 samples"
          },
          {
            "name": "consts",
            "value": 0.1108,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 136.54 µs | 8,809.47 ops/sec | 8743 samples"
          },
          {
            "name": "counter",
            "value": 0.638962,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 656.49 µs | 1,571.06 ops/sec | 1570 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.703777,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 720.25 µs | 1,425.44 ops/sec | 1425 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.807789,
            "unit": "ms",
            "range": "±1.03%",
            "extra": "p95 1.92 ms | 545.86 ops/sec | 541 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.405777,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 436.77 µs | 2,451.9 ops/sec | 2443 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.699433,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 724.37 µs | 1,432.54 ops/sec | 1432 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.649442,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 675.47 µs | 1,545.98 ops/sec | 1545 samples"
          },
          {
            "name": "page",
            "value": 0.258591,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 287.79 µs | 3,794.59 ops/sec | 3787 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.38489,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.42 ms | 721.3 ops/sec | 722 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.363556,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.39 ms | 731.81 ops/sec | 732 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.575698,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 595 µs | 1,744 ops/sec | 1743 samples"
          },
          {
            "name": "typography",
            "value": 0.86032,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 879.43 µs | 1,162.38 ops/sec | 1162 samples"
          },
          {
            "name": "use-memo",
            "value": 0.298621,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 327.04 µs | 3,282.8 ops/sec | 3277 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.276412,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 304.46 µs | 3,566.31 ops/sec | 3558 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.24447,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 266.66 µs | 4,031.53 ops/sec | 4022 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.797324,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 3.88 ms | 263 ops/sec | 263 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.220085,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 245.75 µs | 4,467.14 ops/sec | 4455 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.427315,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.48 ms | 698.8 ops/sec | 699 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.077495,
            "unit": "ms",
            "range": "±0.43%",
            "extra": "p95 12.39 ms | 83.18 ops/sec | 84 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1847.699459,
            "unit": "ms",
            "range": "±1.27%",
            "extra": "p95 1.9 s | 0.54 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.67061,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 7.88 ms | 130.16 ops/sec | 66 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.84195,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 864.6 µs | 1,187.22 ops/sec | 1187 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.081777,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.12 ms | 924.63 ops/sec | 925 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.563863,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 591.55 µs | 1,769.34 ops/sec | 1767 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.713367,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 733.13 µs | 1,403.66 ops/sec | 1403 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.574186,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 592.89 µs | 1,746.86 ops/sec | 1746 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.690899,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 711.79 µs | 1,448.37 ops/sec | 1448 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.468591,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.5 ms | 679.58 ops/sec | 680 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.620122,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 639.45 µs | 1,617.39 ops/sec | 1617 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.388713,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 416.14 µs | 2,542.82 ops/sec | 2539 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.555629,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 576.54 µs | 1,804.35 ops/sec | 1804 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.285679,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 314.22 µs | 3,443.52 ops/sec | 3438 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.420268,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 445.96 µs | 2,361.25 ops/sec | 2359 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.38006,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 409.71 µs | 2,593.58 ops/sec | 2590 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.546706,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 567.22 µs | 1,831.68 ops/sec | 1831 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.429015,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 454.32 µs | 2,310.77 ops/sec | 2308 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.587427,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 607.67 µs | 1,705.67 ops/sec | 1705 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.265572,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 292.48 µs | 3,699.83 ops/sec | 3692 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.411353,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 441.31 µs | 2,403.64 ops/sec | 2401 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.172095,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 201.07 µs | 5,691.36 ops/sec | 5666 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.704594,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 726.78 µs | 1,421.32 ops/sec | 1421 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.412399,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 439.84 µs | 2,397.31 ops/sec | 2395 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.58723,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 607.56 µs | 1,706.4 ops/sec | 1706 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.506954,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 528.94 µs | 1,976.49 ops/sec | 1975 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.384122,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 413.51 µs | 2,570.91 ops/sec | 2567 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.427781,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 453.62 µs | 2,317.21 ops/sec | 2315 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.461827,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 488.31 µs | 2,147.03 ops/sec | 2145 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.67763,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 693.13 µs | 1,480.71 ops/sec | 1480 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.647676,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 665.18 µs | 1,548.49 ops/sec | 1548 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.468495,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 492.05 µs | 2,121.97 ops/sec | 2120 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.679794,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 701.4 µs | 1,473.59 ops/sec | 1473 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.460659,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 486.86 µs | 2,156.19 ops/sec | 2155 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.47873,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 500.03 µs | 2,085.3 ops/sec | 2083 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 9.98164,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 10.13 ms | 100.12 ops/sec | 101 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.538894,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 561.61 µs | 1,857.64 ops/sec | 1856 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.287932,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 317.03 µs | 3,412.03 ops/sec | 3405 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.469931,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 492.07 µs | 2,121.73 ops/sec | 2120 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.458655,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 484.4 µs | 2,162.64 ops/sec | 2161 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.452004,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 479.34 µs | 2,190.09 ops/sec | 2188 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.526263,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 551.45 µs | 1,899.9 ops/sec | 1888 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.710456,
            "unit": "ms",
            "range": "±0.53%",
            "extra": "p95 737.68 µs | 1,404.61 ops/sec | 1399 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.275832,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 3.39 ms | 305.06 ops/sec | 305 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.927589,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 4.02 ms | 254.42 ops/sec | 255 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.560357,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 578.59 µs | 1,793.9 ops/sec | 1793 samples"
          }
        ],
        "release": {
          "ref": "0.20.0",
          "candidateVersion": "0.20.0",
          "previousVersion": "0.19.2",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "9a952c44614c1b40302e5207d0fac6d1b2f7d919461b1132be45ceb536f45d48"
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
            "value": 0.457,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 489.16 µs | 2,184.25 ops/sec | 2171 samples"
          },
          {
            "name": "card",
            "value": 0.213089,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 247.43 µs | 4,586.34 ops/sec | 4568 samples"
          },
          {
            "name": "consts",
            "value": 0.112672,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 144.3 µs | 8,615.53 ops/sec | 8533 samples"
          },
          {
            "name": "counter",
            "value": 0.64714,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 669.16 µs | 1,550.74 ops/sec | 1550 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.7073,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 728.79 µs | 1,416.9 ops/sec | 1416 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.842123,
            "unit": "ms",
            "range": "±1.12%",
            "extra": "p95 1.99 ms | 535.26 ops/sec | 530 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.412804,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 445.19 µs | 2,399.54 ops/sec | 2391 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.706212,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 726.99 µs | 1,422.16 ops/sec | 1422 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.665258,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 687.99 µs | 1,510.11 ops/sec | 1509 samples"
          },
          {
            "name": "page",
            "value": 0.264662,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 295.15 µs | 3,698.07 ops/sec | 3689 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.415735,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.47 ms | 703.84 ops/sec | 704 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.381798,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.42 ms | 722.2 ops/sec | 722 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.58712,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 607.13 µs | 1,714.79 ops/sec | 1713 samples"
          },
          {
            "name": "typography",
            "value": 0.881499,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 899.65 µs | 1,135.29 ops/sec | 1135 samples"
          },
          {
            "name": "use-memo",
            "value": 0.303995,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 336.19 µs | 3,218.31 ops/sec | 3211 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.276589,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 311.37 µs | 3,535.9 ops/sec | 3525 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.248015,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 281.79 µs | 3,941.27 ops/sec | 3926 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.873086,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 3.98 ms | 257.67 ops/sec | 258 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.225344,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 259.54 µs | 4,338.02 ops/sec | 4321 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.450641,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.5 ms | 687.46 ops/sec | 688 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.31937,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 12.61 ms | 81.37 ops/sec | 82 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1986.098482,
            "unit": "ms",
            "range": "±1.68%",
            "extra": "p95 2.02 s | 0.51 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.731575,
            "unit": "ms",
            "range": "±5.02%",
            "extra": "p95 7.9 ms | 127.96 ops/sec | 63 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.844194,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 865.89 µs | 1,185.96 ops/sec | 1186 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.080967,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.12 ms | 925.86 ops/sec | 926 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.576841,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 607.9 µs | 1,731.42 ops/sec | 1729 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.727678,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 747.41 µs | 1,378.87 ops/sec | 1379 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.586256,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 607.23 µs | 1,715.56 ops/sec | 1713 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.70196,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 723.83 µs | 1,427.42 ops/sec | 1427 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.458492,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.49 ms | 684.03 ops/sec | 684 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.622629,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 643.54 µs | 1,611.7 ops/sec | 1611 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.391837,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 424.82 µs | 2,503.03 ops/sec | 2499 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.570713,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 589.86 µs | 1,762.54 ops/sec | 1761 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.291364,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 324.45 µs | 3,365.72 ops/sec | 3357 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.427634,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 457.89 µs | 2,311.3 ops/sec | 2309 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.385754,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 416.15 µs | 2,553.32 ops/sec | 2550 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.55685,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 580.19 µs | 1,797.11 ops/sec | 1793 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.429683,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 459.36 µs | 2,298.76 ops/sec | 2295 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.594055,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 617.01 µs | 1,686.1 ops/sec | 1685 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.271729,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 305.82 µs | 3,606.1 ops/sec | 3596 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.417651,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 448.83 µs | 2,362.1 ops/sec | 2360 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.177652,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 210.8 µs | 5,497.61 ops/sec | 5470 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.713047,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 736.27 µs | 1,402.79 ops/sec | 1402 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.425707,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 454.99 µs | 2,322.25 ops/sec | 2319 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.602275,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 624.41 µs | 1,666.9 ops/sec | 1666 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.512373,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 540.94 µs | 1,944.6 ops/sec | 1942 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.38901,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 422.72 µs | 2,523.71 ops/sec | 2520 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.431482,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 461.97 µs | 2,288.15 ops/sec | 2285 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.469548,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 498.61 µs | 2,111.15 ops/sec | 2108 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.690681,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 711.97 µs | 1,451.01 ops/sec | 1451 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.657759,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 683.55 µs | 1,519.11 ops/sec | 1518 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.472091,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 502.21 µs | 2,095.87 ops/sec | 2094 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.690321,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 714.26 µs | 1,450.45 ops/sec | 1450 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.464856,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 495.34 µs | 2,129.17 ops/sec | 2127 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.484411,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 514.11 µs | 2,049.65 ops/sec | 2048 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.053704,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 10.25 ms | 99.26 ops/sec | 100 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.548572,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 570.1 µs | 1,830.14 ops/sec | 1829 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.293965,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 327.63 µs | 3,335.83 ops/sec | 3329 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.47432,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 500.34 µs | 2,097.49 ops/sec | 2095 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.464865,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 494.82 µs | 2,132.9 ops/sec | 2131 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.459221,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 489.08 µs | 2,154.65 ops/sec | 2152 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.533252,
            "unit": "ms",
            "range": "±0.58%",
            "extra": "p95 562.62 µs | 1,870.63 ops/sec | 1860 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.730486,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 756.7 µs | 1,369.24 ops/sec | 1364 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.266952,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 3.39 ms | 305.39 ops/sec | 306 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.944505,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 4.06 ms | 253.84 ops/sec | 254 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.560513,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 582.78 µs | 1,790.86 ops/sec | 1789 samples"
          }
        ],
        "release": {
          "ref": "0.20.1-rc.1",
          "candidateVersion": "0.20.1-rc.1",
          "previousVersion": "0.20.0",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "7c12b17ddac0bddeb700b08f2ac5ebba1ed2a0fa30619df2786bfe81372134b2"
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
            "value": 0.48348,
            "unit": "ms",
            "range": "±1.00%",
            "extra": "p95 517.02 µs | 2,055.39 ops/sec | 2043 samples"
          },
          {
            "name": "card",
            "value": 0.22776,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 262.59 µs | 4,288.21 ops/sec | 4271 samples"
          },
          {
            "name": "consts",
            "value": 0.118412,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 150.16 µs | 8,197.73 ops/sec | 8119 samples"
          },
          {
            "name": "counter",
            "value": 0.683335,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 705.92 µs | 1,469.46 ops/sec | 1468 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.746785,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 767.11 µs | 1,343.84 ops/sec | 1343 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.894692,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 2.02 ms | 520.21 ops/sec | 514 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.433703,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 467.38 µs | 2,292.05 ops/sec | 2283 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.725289,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 750.47 µs | 1,383.23 ops/sec | 1382 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.678151,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 703.4 µs | 1,479.71 ops/sec | 1479 samples"
          },
          {
            "name": "page",
            "value": 0.278434,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 310.53 µs | 3,519.26 ops/sec | 3510 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.455897,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.5 ms | 684.79 ops/sec | 685 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.435009,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 1.47 ms | 695.77 ops/sec | 696 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.622997,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 648.29 µs | 1,612.79 ops/sec | 1611 samples"
          },
          {
            "name": "typography",
            "value": 0.90787,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 936.38 µs | 1,101.18 ops/sec | 1101 samples"
          },
          {
            "name": "use-memo",
            "value": 0.323603,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 355.73 µs | 3,030.4 ops/sec | 3024 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.286489,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 323.53 µs | 3,410.9 ops/sec | 3400 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.259313,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 295.48 µs | 3,772.78 ops/sec | 3758 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.914652,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 4.02 ms | 255.06 ops/sec | 256 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.23856,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 273.02 µs | 4,110.54 ops/sec | 4097 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.489614,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.54 ms | 669.95 ops/sec | 670 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.687907,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 13.04 ms | 79.2 ops/sec | 80 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2009.498972,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 2.03 s | 0.5 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.105713,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 8.23 ms | 123.42 ops/sec | 62 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.896986,
            "unit": "ms",
            "range": "±2.56%",
            "extra": "p95 920.34 µs | 1,115.43 ops/sec | 1102 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.137327,
            "unit": "ms",
            "range": "±0.47%",
            "extra": "p95 1.19 ms | 877.08 ops/sec | 876 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.617373,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 642.43 µs | 1,622.95 ops/sec | 1622 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.76737,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 788.32 µs | 1,306.14 ops/sec | 1306 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.60734,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 632.27 µs | 1,652.06 ops/sec | 1651 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.733144,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 762.59 µs | 1,362.97 ops/sec | 1362 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.510083,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.55 ms | 660.67 ops/sec | 661 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.65235,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 676.96 µs | 1,537.19 ops/sec | 1536 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.418022,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 450.1 µs | 2,354.82 ops/sec | 2352 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.603229,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 626.2 µs | 1,663.38 ops/sec | 1662 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.309018,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 343.12 µs | 3,177.88 ops/sec | 3171 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.452807,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 483.94 µs | 2,192.18 ops/sec | 2189 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.40635,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 437.46 µs | 2,431.16 ops/sec | 2428 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.586052,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 607.73 µs | 1,713.3 ops/sec | 1712 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.449363,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 480.66 µs | 2,201.19 ops/sec | 2198 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.627421,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 651.93 µs | 1,598.6 ops/sec | 1597 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.287229,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 321.86 µs | 3,408.09 ops/sec | 3400 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.442375,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 475.98 µs | 2,231.4 ops/sec | 2228 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.187887,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 222.3 µs | 5,202.12 ops/sec | 5178 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.756493,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 778.48 µs | 1,324.67 ops/sec | 1324 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.448735,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 482.97 µs | 2,201.79 ops/sec | 2199 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.625345,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 649.96 µs | 1,603.4 ops/sec | 1602 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.53373,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 556.82 µs | 1,881.01 ops/sec | 1879 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.409618,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 444.26 µs | 2,408.84 ops/sec | 2404 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.450135,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 481.23 µs | 2,200.09 ops/sec | 2197 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.498793,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 522.89 µs | 2,004.37 ops/sec | 2002 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.727437,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 750.28 µs | 1,378.19 ops/sec | 1378 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.696831,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 724.59 µs | 1,437.91 ops/sec | 1437 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.503553,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 529.17 µs | 1,985.3 ops/sec | 1983 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.727464,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 758.16 µs | 1,376.03 ops/sec | 1376 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.496032,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 519.71 µs | 2,017.99 ops/sec | 2016 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.513546,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 538.24 µs | 1,949.08 ops/sec | 1947 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.398641,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 10.66 ms | 96 ops/sec | 96 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.578163,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 605.19 µs | 1,734.94 ops/sec | 1733 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.312155,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 346.66 µs | 3,139.7 ops/sec | 3133 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.505217,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 531.97 µs | 1,978.88 ops/sec | 1977 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.496793,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 525.08 µs | 2,005.61 ops/sec | 2004 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.489028,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 517.65 µs | 2,034.59 ops/sec | 2032 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.561435,
            "unit": "ms",
            "range": "±0.65%",
            "extra": "p95 588.59 µs | 1,783.23 ops/sec | 1772 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.767506,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 798.46 µs | 1,301.02 ops/sec | 1295 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.400224,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 3.5 ms | 294 ops/sec | 294 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.134086,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 4.24 ms | 241.11 ops/sec | 241 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.586724,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 611.58 µs | 1,712.55 ops/sec | 1711 samples"
          }
        ],
        "release": {
          "ref": "0.20.1",
          "candidateVersion": "0.20.1",
          "previousVersion": "0.20.0",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "67566c33f5ed6ca48f129e5c874f8264ebbaf6d9a644a20dd95ce63bdd23770a"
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
            "value": 0.493674,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 522.9 µs | 2,025.13 ops/sec | 2023 samples"
          },
          {
            "name": "card",
            "value": 0.25557,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 288.39 µs | 3,877.81 ops/sec | 3865 samples"
          },
          {
            "name": "consts",
            "value": 0.123421,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 158.65 µs | 7,879.97 ops/sec | 7804 samples"
          },
          {
            "name": "counter",
            "value": 0.679537,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 703.5 µs | 1,476.71 ops/sec | 1475 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.747707,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 770.65 µs | 1,342.06 ops/sec | 1341 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.950647,
            "unit": "ms",
            "range": "±1.61%",
            "extra": "p95 2.1 ms | 504.25 ops/sec | 497 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.449752,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 489.38 µs | 2,213.09 ops/sec | 2199 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.770652,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 797.2 µs | 1,301.92 ops/sec | 1301 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.722771,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 747.65 µs | 1,387.26 ops/sec | 1386 samples"
          },
          {
            "name": "page",
            "value": 0.28889,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 323.4 µs | 3,381.34 ops/sec | 3373 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.49413,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.53 ms | 667.76 ops/sec | 668 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.471218,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.51 ms | 677.88 ops/sec | 678 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.635895,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 659.73 µs | 1,581.56 ops/sec | 1580 samples"
          },
          {
            "name": "typography",
            "value": 0.94479,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 968.27 µs | 1,058.1 ops/sec | 1058 samples"
          },
          {
            "name": "use-memo",
            "value": 0.336981,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 371.75 µs | 2,905.89 ops/sec | 2899 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.303411,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 336.65 µs | 3,237.38 ops/sec | 3227 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.268338,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 302.23 µs | 3,651.59 ops/sec | 3640 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.957552,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 4.06 ms | 252.18 ops/sec | 253 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.243873,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 273.68 µs | 4,023.37 ops/sec | 4010 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.497495,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.58 ms | 664.79 ops/sec | 665 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.878528,
            "unit": "ms",
            "range": "±0.52%",
            "extra": "p95 14.44 ms | 72.2 ops/sec | 73 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2226.295672,
            "unit": "ms",
            "range": "±1.54%",
            "extra": "p95 2.34 s | 0.45 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 10.41773,
            "unit": "ms",
            "range": "±0.99%",
            "extra": "p95 11.27 ms | 95.35 ops/sec | 48 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.916518,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 950.21 µs | 1,088.68 ops/sec | 1088 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.177927,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.22 ms | 845.61 ops/sec | 846 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.601077,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 626.14 µs | 1,670.87 ops/sec | 1669 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.786981,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 822.1 µs | 1,269.57 ops/sec | 1269 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.675576,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 704.86 µs | 1,483.36 ops/sec | 1482 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.800493,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 828.11 µs | 1,248.61 ops/sec | 1248 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.603626,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.65 ms | 622.26 ops/sec | 623 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.667253,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 690.65 µs | 1,503.14 ops/sec | 1502 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.438548,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 473.6 µs | 2,254.33 ops/sec | 2250 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.616605,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 637.94 µs | 1,629.12 ops/sec | 1628 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.323583,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 359.14 µs | 3,031.61 ops/sec | 3024 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.468972,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 498.16 µs | 2,126.44 ops/sec | 2124 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.425602,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 456.37 µs | 2,329.32 ops/sec | 2326 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.60847,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 640.27 µs | 1,644.63 ops/sec | 1643 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.47965,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 507.96 µs | 2,082.99 ops/sec | 2080 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.66,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 686.89 µs | 1,517.59 ops/sec | 1517 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.305715,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 340.8 µs | 3,208.63 ops/sec | 3199 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.469329,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 499.29 µs | 2,124.56 ops/sec | 2121 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.198791,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 236 µs | 4,911.12 ops/sec | 4885 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.773884,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 800.24 µs | 1,294 ops/sec | 1293 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.471345,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 503.83 µs | 2,109.79 ops/sec | 2107 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.655072,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 681.18 µs | 1,529.8 ops/sec | 1529 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.556127,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 582.82 µs | 1,802.55 ops/sec | 1800 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.425638,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 459.62 µs | 2,318.34 ops/sec | 2314 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.468904,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 496.51 µs | 2,124.83 ops/sec | 2122 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.529018,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 554.05 µs | 1,898.99 ops/sec | 1896 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.761226,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 783.06 µs | 1,315.96 ops/sec | 1315 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.739703,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 774.13 µs | 1,350.83 ops/sec | 1350 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.542747,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 568 µs | 1,852.73 ops/sec | 1851 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.76934,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 796.38 µs | 1,301 ops/sec | 1301 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.528268,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 552.2 µs | 1,901.57 ops/sec | 1899 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.548612,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 574.69 µs | 1,829.88 ops/sec | 1828 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 12.001771,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 12.39 ms | 83.08 ops/sec | 84 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.59715,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 621.38 µs | 1,682.61 ops/sec | 1681 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.328556,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 362.84 µs | 2,990.51 ops/sec | 2983 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.537175,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 559.38 µs | 1,872.7 ops/sec | 1870 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.526827,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 550.87 µs | 1,907.8 ops/sec | 1905 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.517003,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 540.47 µs | 1,944.1 ops/sec | 1942 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.583381,
            "unit": "ms",
            "range": "±0.75%",
            "extra": "p95 614.18 µs | 1,715.43 ops/sec | 1703 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.790453,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 826.53 µs | 1,261.59 ops/sec | 1255 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.703323,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 3.85 ms | 269.65 ops/sec | 270 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.555725,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 5.08 ms | 217.17 ops/sec | 217 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.598714,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 623.93 µs | 1,680.1 ops/sec | 1678 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "01d5c433cd274f8af1a91cf6f0c6befbf3c31d9a1fd5ca1da457a75c59918153"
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
            "value": 0.490648,
            "unit": "ms",
            "range": "±0.96%",
            "extra": "p95 515.2 µs | 2,038.97 ops/sec | 2028 samples"
          },
          {
            "name": "card",
            "value": 0.256415,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 286.71 µs | 3,872.02 ops/sec | 3860 samples"
          },
          {
            "name": "consts",
            "value": 0.120504,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 152.36 µs | 8,074.45 ops/sec | 8002 samples"
          },
          {
            "name": "counter",
            "value": 0.670108,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 688 µs | 1,499.29 ops/sec | 1497 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.737872,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 758.3 µs | 1,359.39 ops/sec | 1359 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.894436,
            "unit": "ms",
            "range": "±1.31%",
            "extra": "p95 2.04 ms | 519.65 ops/sec | 513 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.434084,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 466.15 µs | 2,286.49 ops/sec | 2278 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.749824,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 772.59 µs | 1,338.83 ops/sec | 1338 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.700503,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 725.05 µs | 1,432.9 ops/sec | 1432 samples"
          },
          {
            "name": "page",
            "value": 0.279278,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 312.78 µs | 3,499.53 ops/sec | 3491 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.46363,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.5 ms | 681.88 ops/sec | 682 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.433104,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.47 ms | 695.8 ops/sec | 696 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.614468,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 635.92 µs | 1,635.62 ops/sec | 1634 samples"
          },
          {
            "name": "typography",
            "value": 0.90243,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 925.92 µs | 1,107.62 ops/sec | 1107 samples"
          },
          {
            "name": "use-memo",
            "value": 0.322859,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 355.56 µs | 3,030.92 ops/sec | 3026 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.294285,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 328.84 µs | 3,322.83 ops/sec | 3313 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.258703,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 293.51 µs | 3,783.41 ops/sec | 3771 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.887404,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 4 ms | 256.7 ops/sec | 257 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.237865,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 271.91 µs | 4,120.18 ops/sec | 4105 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.496943,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.55 ms | 666.36 ops/sec | 667 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.727357,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 13.04 ms | 78.68 ops/sec | 79 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2074.266918,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 2.11 s | 0.48 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.922369,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 9.08 ms | 112.07 ops/sec | 57 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.87064,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 892.58 µs | 1,149.06 ops/sec | 1149 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.121599,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.16 ms | 888.99 ops/sec | 889 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.569375,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 593.47 µs | 1,761.67 ops/sec | 1760 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.748735,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 771.67 µs | 1,339.38 ops/sec | 1339 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.644726,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 666.68 µs | 1,557.24 ops/sec | 1556 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.762695,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 786.01 µs | 1,313.81 ops/sec | 1313 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.546,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.58 ms | 645.6 ops/sec | 646 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.638554,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 660.39 µs | 1,571.46 ops/sec | 1570 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.413849,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 448.18 µs | 2,371.8 ops/sec | 2368 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.590682,
            "unit": "ms",
            "range": "±0.30%",
            "extra": "p95 614.29 µs | 1,696.14 ops/sec | 1693 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.307324,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 340.59 µs | 3,193.75 ops/sec | 3187 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.445635,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 476.91 µs | 2,216.31 ops/sec | 2213 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.404343,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 434.74 µs | 2,444.22 ops/sec | 2441 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.578267,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 602.73 µs | 1,731.01 ops/sec | 1729 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.450723,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 479.54 µs | 2,201.39 ops/sec | 2199 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.619225,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 643.86 µs | 1,617.02 ops/sec | 1616 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.286133,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 320.23 µs | 3,425.57 ops/sec | 3417 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.434204,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 466.19 µs | 2,273.16 ops/sec | 2270 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.188532,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 223.81 µs | 5,180.56 ops/sec | 5156 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.73556,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 757.9 µs | 1,362.43 ops/sec | 1362 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.442243,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 472.15 µs | 2,237.62 ops/sec | 2235 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.617592,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 639.09 µs | 1,623.27 ops/sec | 1622 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.533522,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 554.66 µs | 1,881.83 ops/sec | 1880 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.40847,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 441.38 µs | 2,413.34 ops/sec | 2409 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.449571,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 477.15 µs | 2,207.68 ops/sec | 2205 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.492888,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 516.14 µs | 2,035.39 ops/sec | 2034 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.719002,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 738.05 µs | 1,395.98 ops/sec | 1395 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.68878,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 708.65 µs | 1,457.14 ops/sec | 1457 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.499796,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 524.59 µs | 2,004.19 ops/sec | 2002 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.720307,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 745.27 µs | 1,389.72 ops/sec | 1389 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.48569,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 513.39 µs | 2,046.34 ops/sec | 2044 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.511937,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 536.41 µs | 1,954.94 ops/sec | 1953 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.711268,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 10.95 ms | 93.34 ops/sec | 94 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.568253,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 592.29 µs | 1,764.34 ops/sec | 1763 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.311197,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 342.74 µs | 3,156.8 ops/sec | 3151 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.498348,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 523.69 µs | 2,006.21 ops/sec | 2004 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.48908,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 516.66 µs | 2,038.14 ops/sec | 2035 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.481861,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 511.1 µs | 2,064.26 ops/sec | 2062 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.548049,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 574.64 µs | 1,823.76 ops/sec | 1814 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.7456,
            "unit": "ms",
            "range": "±0.54%",
            "extra": "p95 773.88 µs | 1,338.7 ops/sec | 1334 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.525868,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 3.63 ms | 283.29 ops/sec | 284 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.203446,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 4.31 ms | 237.71 ops/sec | 238 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.575551,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 599.72 µs | 1,746.4 ops/sec | 1744 samples"
          }
        ],
        "release": {
          "ref": "0.20.2-rc.1",
          "candidateVersion": "0.20.2-rc.1",
          "previousVersion": "0.20.1",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "d0d05683e543ff4404d6e545bbfef56393d8563083e830159b57fc9c63c1fa1b"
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
            "value": 0.489847,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 516.38 µs | 2,034.69 ops/sec | 2025 samples"
          },
          {
            "name": "card",
            "value": 0.257592,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 286.27 µs | 3,856.85 ops/sec | 3847 samples"
          },
          {
            "name": "consts",
            "value": 0.120612,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 147.64 µs | 8,080.64 ops/sec | 8023 samples"
          },
          {
            "name": "counter",
            "value": 0.679777,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 699.1 µs | 1,476.94 ops/sec | 1476 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.746887,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 766.95 µs | 1,343.31 ops/sec | 1343 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.892931,
            "unit": "ms",
            "range": "±1.01%",
            "extra": "p95 2.03 ms | 521.3 ops/sec | 517 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.444478,
            "unit": "ms",
            "range": "±0.36%",
            "extra": "p95 474.04 µs | 2,242.08 ops/sec | 2235 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.752663,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 777.54 µs | 1,330.86 ops/sec | 1330 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.707174,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 729.62 µs | 1,419.61 ops/sec | 1419 samples"
          },
          {
            "name": "page",
            "value": 0.284528,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 311.59 µs | 3,447.13 ops/sec | 3441 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.496479,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.54 ms | 667.1 ops/sec | 667 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.460101,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.5 ms | 683.34 ops/sec | 684 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.620063,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 640.43 µs | 1,619.06 ops/sec | 1618 samples"
          },
          {
            "name": "typography",
            "value": 0.914725,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 934.14 µs | 1,092.93 ops/sec | 1093 samples"
          },
          {
            "name": "use-memo",
            "value": 0.328394,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 352.86 µs | 2,998.94 ops/sec | 2996 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.292073,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 323.14 µs | 3,366.58 ops/sec | 3358 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.264952,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 298.5 µs | 3,705.02 ops/sec | 3695 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.891659,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 3.99 ms | 256.57 ops/sec | 257 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.239967,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 272.18 µs | 4,084.58 ops/sec | 4072 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.498607,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.55 ms | 665.38 ops/sec | 666 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.624186,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 12.9 ms | 79.29 ops/sec | 80 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1993.34161,
            "unit": "ms",
            "range": "±1.60%",
            "extra": "p95 2.09 s | 0.5 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 8.803564,
            "unit": "ms",
            "range": "±5.95%",
            "extra": "p95 8.89 ms | 112.32 ops/sec | 56 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.870156,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 892.23 µs | 1,149.1 ops/sec | 1149 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.135179,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.17 ms | 880.17 ops/sec | 880 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.572497,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 592 µs | 1,754.15 ops/sec | 1753 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.754191,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 776.38 µs | 1,327.26 ops/sec | 1327 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.646683,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 668.24 µs | 1,551.62 ops/sec | 1551 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.77452,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 799.34 µs | 1,292.17 ops/sec | 1292 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.534647,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.57 ms | 650.39 ops/sec | 651 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.637476,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 662.37 µs | 1,569.62 ops/sec | 1568 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.422149,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 454.87 µs | 2,333.69 ops/sec | 2331 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.602531,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 626.08 µs | 1,663.15 ops/sec | 1662 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.312049,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 343.08 µs | 3,150.47 ops/sec | 3145 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.436198,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 478.92 µs | 2,294.2 ops/sec | 2287 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.377448,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 405.24 µs | 2,617.39 ops/sec | 2614 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.570866,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 604.48 µs | 1,760.18 ops/sec | 1757 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.449442,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 478.01 µs | 2,206.28 ops/sec | 2204 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.617979,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 645.91 µs | 1,618.42 ops/sec | 1617 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.293161,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 325.74 µs | 3,350.3 ops/sec | 3343 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.445569,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 476.2 µs | 2,229.42 ops/sec | 2226 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.188258,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 220.53 µs | 5,197.5 ops/sec | 5176 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.744967,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 766.69 µs | 1,345.86 ops/sec | 1345 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.450512,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 480.47 µs | 2,207.57 ops/sec | 2206 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.619799,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 645.35 µs | 1,615.11 ops/sec | 1614 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.529577,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 553.18 µs | 1,891.88 ops/sec | 1891 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.407837,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 436.15 µs | 2,430.23 ops/sec | 2427 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.449918,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 476.32 µs | 2,210.52 ops/sec | 2209 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.502115,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 528.74 µs | 1,990.02 ops/sec | 1988 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.737683,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 757.08 µs | 1,358.12 ops/sec | 1358 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.70819,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 729.5 µs | 1,415.29 ops/sec | 1415 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.507823,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 531.8 µs | 1,969.28 ops/sec | 1967 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.737566,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 756.4 µs | 1,358.69 ops/sec | 1359 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.500431,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 525.05 µs | 1,997.24 ops/sec | 1995 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.522311,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 547.1 µs | 1,917.74 ops/sec | 1916 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.657351,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 10.8 ms | 93.75 ops/sec | 94 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.572193,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 593.51 µs | 1,752.94 ops/sec | 1751 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.314193,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 342.53 µs | 3,134.93 ops/sec | 3130 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.510879,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 538.39 µs | 1,955.87 ops/sec | 1954 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.505911,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 533.65 µs | 1,975.51 ops/sec | 1973 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.496791,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 521.98 µs | 2,012.59 ops/sec | 2011 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.571201,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 606.39 µs | 1,747.81 ops/sec | 1735 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.786496,
            "unit": "ms",
            "range": "±0.70%",
            "extra": "p95 820.21 µs | 1,268.82 ops/sec | 1262 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.685912,
            "unit": "ms",
            "range": "±0.32%",
            "extra": "p95 3.86 ms | 270.3 ops/sec | 271 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.442775,
            "unit": "ms",
            "range": "±0.45%",
            "extra": "p95 4.86 ms | 223.52 ops/sec | 224 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.585146,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 608.03 µs | 1,714.92 ops/sec | 1713 samples"
          }
        ],
        "release": {
          "ref": "0.20.2",
          "candidateVersion": "0.20.2",
          "previousVersion": "0.20.1",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "7c54ad27ec14eda35e3076eec87295e2cb517a1bcd925acd01fabb21ce6ce4dc"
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
            "value": 0.490746,
            "unit": "ms",
            "range": "±0.89%",
            "extra": "p95 518.48 µs | 2,033.36 ops/sec | 2023 samples"
          },
          {
            "name": "card",
            "value": 0.258565,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 289.93 µs | 3,835.97 ops/sec | 3824 samples"
          },
          {
            "name": "consts",
            "value": 0.122883,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 155.12 µs | 7,932.04 ops/sec | 7861 samples"
          },
          {
            "name": "counter",
            "value": 0.684201,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 707.84 µs | 1,466.04 ops/sec | 1465 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.755435,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 777.53 µs | 1,327.53 ops/sec | 1327 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.90579,
            "unit": "ms",
            "range": "±1.11%",
            "extra": "p95 2.03 ms | 517.3 ops/sec | 513 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.445819,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 478.03 µs | 2,232.58 ops/sec | 2224 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.752701,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 783.15 µs | 1,330.3 ops/sec | 1330 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.705094,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 732.55 µs | 1,422.32 ops/sec | 1421 samples"
          },
          {
            "name": "page",
            "value": 0.284504,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 317.35 µs | 3,440.38 ops/sec | 3432 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.480618,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.52 ms | 674.18 ops/sec | 674 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.459793,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.5 ms | 683.98 ops/sec | 684 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.624469,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 646.48 µs | 1,608.86 ops/sec | 1608 samples"
          },
          {
            "name": "typography",
            "value": 0.914426,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 939.61 µs | 1,093.52 ops/sec | 1093 samples"
          },
          {
            "name": "use-memo",
            "value": 0.327458,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 360.82 µs | 2,995.21 ops/sec | 2990 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.29049,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 342.07 µs | 3,358.64 ops/sec | 3342 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.259752,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 293.56 µs | 3,775.25 ops/sec | 3764 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.923835,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 4.01 ms | 254.48 ops/sec | 255 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.243901,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 274.37 µs | 4,030.27 ops/sec | 4016 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.531985,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.59 ms | 651.36 ops/sec | 652 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.957082,
            "unit": "ms",
            "range": "±0.41%",
            "extra": "p95 13.28 ms | 77.3 ops/sec | 78 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2047.080049,
            "unit": "ms",
            "range": "±0.72%",
            "extra": "p95 2.09 s | 0.49 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.062938,
            "unit": "ms",
            "range": "±0.28%",
            "extra": "p95 9.22 ms | 110.31 ops/sec | 56 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.873777,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 903.38 µs | 1,142.96 ops/sec | 1143 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.142576,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.18 ms | 872.89 ops/sec | 873 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.587232,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 613.07 µs | 1,709.33 ops/sec | 1707 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.762005,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 788.28 µs | 1,313.67 ops/sec | 1313 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.655426,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 679.93 µs | 1,530.42 ops/sec | 1529 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.776794,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 801.62 µs | 1,288.84 ops/sec | 1288 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.571923,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.61 ms | 634.24 ops/sec | 635 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.650856,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 673.53 µs | 1,541.33 ops/sec | 1540 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.426779,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 460.25 µs | 2,306.6 ops/sec | 2304 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.604678,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 629.93 µs | 1,656.66 ops/sec | 1655 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.314428,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 350.7 µs | 3,115.69 ops/sec | 3108 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.455713,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 488.1 µs | 2,179.76 ops/sec | 2176 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.408884,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 440 µs | 2,419.46 ops/sec | 2416 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.580795,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 603.6 µs | 1,723.98 ops/sec | 1722 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.45054,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 477.71 µs | 2,205.97 ops/sec | 2204 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.630713,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 656.27 µs | 1,588.23 ops/sec | 1587 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.291599,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 324.17 µs | 3,371.36 ops/sec | 3364 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.44366,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 473.27 µs | 2,238.03 ops/sec | 2235 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.192053,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 223.53 µs | 5,100.71 ops/sec | 5079 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.753696,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 779.74 µs | 1,328.12 ops/sec | 1327 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.454161,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 485.25 µs | 2,196.28 ops/sec | 2194 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.627073,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 652.97 µs | 1,598.49 ops/sec | 1598 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.541625,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 607.76 µs | 1,843.97 ops/sec | 1840 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.415711,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 446.5 µs | 2,384.29 ops/sec | 2380 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.452644,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 483.43 µs | 2,195.11 ops/sec | 2193 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.509838,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 534.94 µs | 1,965.53 ops/sec | 1963 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.73461,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 758.57 µs | 1,364.02 ops/sec | 1364 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.70296,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 726.99 µs | 1,425.38 ops/sec | 1425 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.514516,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 539.4 µs | 1,947.37 ops/sec | 1945 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.735348,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 762 µs | 1,361.35 ops/sec | 1361 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.506942,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 533.77 µs | 1,973.32 ops/sec | 1971 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.528318,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 549.7 µs | 1,902.79 ops/sec | 1901 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.933543,
            "unit": "ms",
            "range": "±0.29%",
            "extra": "p95 11.2 ms | 91.32 ops/sec | 92 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.582226,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 604.48 µs | 1,725.7 ops/sec | 1724 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.315784,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 351.32 µs | 3,103.94 ops/sec | 3098 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.511057,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 536.21 µs | 1,960.03 ops/sec | 1958 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.504288,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 530.58 µs | 1,986.04 ops/sec | 1984 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.495513,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 523.85 µs | 2,012.97 ops/sec | 2010 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.564227,
            "unit": "ms",
            "range": "±0.57%",
            "extra": "p95 593.47 µs | 1,771.08 ops/sec | 1762 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.764386,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 794.18 µs | 1,305.28 ops/sec | 1300 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.570356,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 3.69 ms | 279.46 ops/sec | 280 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.299847,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 4.42 ms | 232.6 ops/sec | 233 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.588783,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 614.64 µs | 1,704.15 ops/sec | 1703 samples"
          }
        ],
        "release": {
          "ref": "0.20.3-rc.1",
          "candidateVersion": "0.20.3-rc.1",
          "previousVersion": "0.20.2",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "898dd8a5ec42468243954e5963cedc505a3158f9cf059492b8a8f7efb469e098"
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
            "value": 0.476357,
            "unit": "ms",
            "range": "±0.84%",
            "extra": "p95 508.07 µs | 2,083.93 ops/sec | 2074 samples"
          },
          {
            "name": "card",
            "value": 0.24898,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 278.03 µs | 3,989.19 ops/sec | 3978 samples"
          },
          {
            "name": "consts",
            "value": 0.119824,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 150.86 µs | 8,131.59 ops/sec | 8060 samples"
          },
          {
            "name": "counter",
            "value": 0.669749,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 686.09 µs | 1,504.59 ops/sec | 1503 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.732836,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 750.92 µs | 1,370.23 ops/sec | 1369 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.900461,
            "unit": "ms",
            "range": "±1.28%",
            "extra": "p95 2.03 ms | 518.72 ops/sec | 513 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.43558,
            "unit": "ms",
            "range": "±0.42%",
            "extra": "p95 466.73 µs | 2,282.55 ops/sec | 2273 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.737965,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 761.39 µs | 1,360.19 ops/sec | 1359 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.688667,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 744.8 µs | 1,449.84 ops/sec | 1447 samples"
          },
          {
            "name": "page",
            "value": 0.275385,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 307.42 µs | 3,553.1 ops/sec | 3544 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.445389,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.5 ms | 688.34 ops/sec | 688 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.416512,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 1.45 ms | 704 ops/sec | 704 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.60461,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 628.14 µs | 1,660.79 ops/sec | 1659 samples"
          },
          {
            "name": "typography",
            "value": 0.894308,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 918.11 µs | 1,117.79 ops/sec | 1118 samples"
          },
          {
            "name": "use-memo",
            "value": 0.319882,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 353.43 µs | 3,061.26 ops/sec | 3055 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.285641,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 319.75 µs | 3,432.89 ops/sec | 3423 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.256328,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 287.14 µs | 3,824.97 ops/sec | 3813 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.911342,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 4.03 ms | 255.24 ops/sec | 256 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.235104,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 267.72 µs | 4,176.52 ops/sec | 4163 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.494027,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.54 ms | 668.18 ops/sec | 668 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 12.875137,
            "unit": "ms",
            "range": "±0.63%",
            "extra": "p95 13.36 ms | 78.08 ops/sec | 79 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2120.280395,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 2.13 s | 0.47 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.010836,
            "unit": "ms",
            "range": "±0.40%",
            "extra": "p95 9.32 ms | 110.72 ops/sec | 56 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.855563,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 874.58 µs | 1,170.63 ops/sec | 1171 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.103835,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.14 ms | 903.03 ops/sec | 903 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.569042,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 594.2 µs | 1,759.94 ops/sec | 1758 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.745024,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 766.38 µs | 1,346.04 ops/sec | 1346 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.641428,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 673.12 µs | 1,561.81 ops/sec | 1559 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.755296,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 777.93 µs | 1,327.31 ops/sec | 1327 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.534901,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.57 ms | 649.84 ops/sec | 650 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.631541,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 656.29 µs | 1,585.22 ops/sec | 1584 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.410882,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 444.02 µs | 2,395.48 ops/sec | 2392 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.586919,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 616.2 µs | 1,704.93 ops/sec | 1704 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.304714,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 339.33 µs | 3,212.5 ops/sec | 3205 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.451307,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 482.27 µs | 2,207.61 ops/sec | 2204 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.398142,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 430.6 µs | 2,477.6 ops/sec | 2474 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.574746,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 601.68 µs | 1,741.11 ops/sec | 1739 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.442906,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 471.71 µs | 2,241.28 ops/sec | 2238 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.617652,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 642.17 µs | 1,623 ops/sec | 1622 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.281945,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 315.99 µs | 3,478.73 ops/sec | 3471 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.436374,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 464.88 µs | 2,275.4 ops/sec | 2272 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.18643,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 222.05 µs | 5,237.02 ops/sec | 5210 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.739262,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 762.9 µs | 1,355.56 ops/sec | 1355 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.437882,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 469.21 µs | 2,257.56 ops/sec | 2255 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.612817,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 638.39 µs | 1,634.1 ops/sec | 1633 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.523941,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 551.26 µs | 1,906.69 ops/sec | 1905 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.402045,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 430.17 µs | 2,459.54 ops/sec | 2455 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.439118,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 472.04 µs | 2,246.3 ops/sec | 2243 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.487872,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 514.56 µs | 2,042.12 ops/sec | 2040 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.720647,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 741.16 µs | 1,392.27 ops/sec | 1392 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.688758,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 707.15 µs | 1,457.9 ops/sec | 1457 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.495248,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 522.61 µs | 2,015.55 ops/sec | 2013 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.720727,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 741.46 µs | 1,393.72 ops/sec | 1393 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.484899,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 515.3 µs | 2,048.46 ops/sec | 2046 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.505985,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 531.74 µs | 1,975.7 ops/sec | 1973 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.785219,
            "unit": "ms",
            "range": "±0.26%",
            "extra": "p95 11.03 ms | 92.63 ops/sec | 93 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.571586,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 592.61 µs | 1,758.33 ops/sec | 1757 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.306286,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 338.67 µs | 3,198.75 ops/sec | 3192 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.495915,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 519.24 µs | 2,017.18 ops/sec | 2016 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.489424,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 513.49 µs | 2,044.41 ops/sec | 2042 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.480207,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 510.25 µs | 2,065.87 ops/sec | 2064 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.552201,
            "unit": "ms",
            "range": "±0.69%",
            "extra": "p95 581.84 µs | 1,809.71 ops/sec | 1797 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.75012,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 777.86 µs | 1,332.46 ops/sec | 1327 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.54476,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 3.63 ms | 282.05 ops/sec | 283 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.252006,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 4.39 ms | 234.97 ops/sec | 235 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.567106,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 591.2 µs | 1,767.61 ops/sec | 1765 samples"
          }
        ],
        "release": {
          "ref": "0.20.3",
          "candidateVersion": "0.20.3",
          "previousVersion": "0.20.2",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "9c640fbad63f0f101f6707a1c72dbcd4930981f928c5499c43900b592b4e5255"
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
            "value": 0.487897,
            "unit": "ms",
            "range": "±0.95%",
            "extra": "p95 515.31 µs | 2,044.01 ops/sec | 2033 samples"
          },
          {
            "name": "card",
            "value": 0.255392,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 285.51 µs | 3,889.25 ops/sec | 3878 samples"
          },
          {
            "name": "consts",
            "value": 0.123611,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 152.19 µs | 7,896.96 ops/sec | 7837 samples"
          },
          {
            "name": "counter",
            "value": 0.67611,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 697.25 µs | 1,484.57 ops/sec | 1484 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.744905,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 764.28 µs | 1,345.77 ops/sec | 1345 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.943843,
            "unit": "ms",
            "range": "±1.44%",
            "extra": "p95 2.08 ms | 507.12 ops/sec | 500 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.44883,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 482.17 µs | 2,221.94 ops/sec | 2211 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.750905,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 771.86 µs | 1,335.28 ops/sec | 1335 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.710406,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 730.7 µs | 1,415.34 ops/sec | 1415 samples"
          },
          {
            "name": "page",
            "value": 0.282882,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 314.53 µs | 3,461.61 ops/sec | 3454 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.464356,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.5 ms | 681.54 ops/sec | 682 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.436382,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.47 ms | 694.92 ops/sec | 695 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.618075,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 637.1 µs | 1,627.08 ops/sec | 1626 samples"
          },
          {
            "name": "typography",
            "value": 0.925841,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 946.68 µs | 1,079.96 ops/sec | 1080 samples"
          },
          {
            "name": "use-memo",
            "value": 0.333124,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 363.87 µs | 2,940.15 ops/sec | 2936 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.295218,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 327.68 µs | 3,329.35 ops/sec | 3321 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.262971,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 296.08 µs | 3,732.15 ops/sec | 3721 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.94509,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 4.06 ms | 252.9 ops/sec | 253 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.243044,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 270.52 µs | 4,044.61 ops/sec | 4033 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.505515,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 1.54 ms | 663.21 ops/sec | 663 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.381622,
            "unit": "ms",
            "range": "±0.56%",
            "extra": "p95 13.86 ms | 74.79 ops/sec | 75 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2179.899245,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 2.19 s | 0.46 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.262904,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 9.48 ms | 107.87 ops/sec | 54 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.856848,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 882.17 µs | 1,167.17 ops/sec | 1167 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.101637,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 1.13 ms | 905.28 ops/sec | 905 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.570509,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 591.56 µs | 1,760.6 ops/sec | 1759 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.74295,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 763.48 µs | 1,348.97 ops/sec | 1349 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.645402,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 667.42 µs | 1,554.24 ops/sec | 1553 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.765453,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 784.32 µs | 1,309.19 ops/sec | 1309 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.554024,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.58 ms | 642.53 ops/sec | 643 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.638915,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 657.59 µs | 1,574.49 ops/sec | 1573 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.414477,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 445.57 µs | 2,373.55 ops/sec | 2370 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.587165,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 611.11 µs | 1,706.83 ops/sec | 1706 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.311778,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 342.66 µs | 3,148.4 ops/sec | 3143 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.453859,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 484.18 µs | 2,186.28 ops/sec | 2183 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.400966,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 432.14 µs | 2,454.7 ops/sec | 2451 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.574173,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 596.13 µs | 1,746.8 ops/sec | 1745 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.447291,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 476.4 µs | 2,209.39 ops/sec | 2207 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.618755,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 638.34 µs | 1,623.65 ops/sec | 1622 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.289194,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 321.08 µs | 3,394.24 ops/sec | 3387 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.439139,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 470.08 µs | 2,259.32 ops/sec | 2256 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.19396,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 225.77 µs | 5,053.58 ops/sec | 5033 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.735876,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 755.47 µs | 1,363.05 ops/sec | 1362 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.445552,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 473.65 µs | 2,224.35 ops/sec | 2222 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.621252,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 644.64 µs | 1,616.29 ops/sec | 1615 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.531856,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 558.11 µs | 1,880.6 ops/sec | 1879 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.40503,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 437.48 µs | 2,429.17 ops/sec | 2425 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.447736,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 474.41 µs | 2,216.88 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.495678,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 522.53 µs | 2,011 ops/sec | 2009 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.715542,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 737.35 µs | 1,401.57 ops/sec | 1401 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.687446,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 710.16 µs | 1,459.15 ops/sec | 1459 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.501257,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 529.29 µs | 1,989.53 ops/sec | 1987 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.714967,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 733.85 µs | 1,403.6 ops/sec | 1403 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.493037,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 515.23 µs | 2,027.29 ops/sec | 2026 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.511613,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 533.26 µs | 1,959.38 ops/sec | 1958 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.131458,
            "unit": "ms",
            "range": "±0.38%",
            "extra": "p95 11.46 ms | 89.74 ops/sec | 90 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.561164,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 585.32 µs | 1,784.41 ops/sec | 1782 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.312834,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 344.35 µs | 3,134.62 ops/sec | 3129 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.49461,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 520.98 µs | 2,013.24 ops/sec | 2012 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.492529,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 516.57 µs | 2,027.26 ops/sec | 2025 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.487617,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 518.61 µs | 2,031.35 ops/sec | 2029 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.552267,
            "unit": "ms",
            "range": "±0.77%",
            "extra": "p95 578.64 µs | 1,810.49 ops/sec | 1796 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.751612,
            "unit": "ms",
            "range": "±0.62%",
            "extra": "p95 779.33 µs | 1,329.93 ops/sec | 1324 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.502836,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 3.63 ms | 284.96 ops/sec | 285 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.215332,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 4.33 ms | 236.99 ops/sec | 237 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.575383,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 598.27 µs | 1,745.42 ops/sec | 1743 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.1",
          "candidateVersion": "0.20.4-rc.1",
          "previousVersion": "0.20.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "cc43d9fc374002bfc18857e024a2665415fa8138c4c8866418522ae3922f6dcf"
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
            "value": 0.527455,
            "unit": "ms",
            "range": "±0.87%",
            "extra": "p95 563.7 µs | 1,903.17 ops/sec | 1893 samples"
          },
          {
            "name": "card",
            "value": 0.279024,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 317.05 µs | 3,543.71 ops/sec | 3528 samples"
          },
          {
            "name": "consts",
            "value": 0.131372,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 173.13 µs | 7,340.17 ops/sec | 7238 samples"
          },
          {
            "name": "counter",
            "value": 0.72434,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 773.57 µs | 1,384.09 ops/sec | 1383 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.795359,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 848.83 µs | 1,258.51 ops/sec | 1258 samples"
          },
          {
            "name": "global-tokens",
            "value": 2.013304,
            "unit": "ms",
            "range": "±1.22%",
            "extra": "p95 2.19 ms | 489.86 ops/sec | 485 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.472197,
            "unit": "ms",
            "range": "±0.44%",
            "extra": "p95 508.84 µs | 2,114.9 ops/sec | 2106 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.816419,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 870.94 µs | 1,225.01 ops/sec | 1224 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.760025,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 808.77 µs | 1,317.3 ops/sec | 1316 samples"
          },
          {
            "name": "page",
            "value": 0.304728,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 344.34 µs | 3,187.66 ops/sec | 3178 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.528595,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 1.6 ms | 651.41 ops/sec | 652 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 1.508106,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.58 ms | 660.51 ops/sec | 661 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.653411,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 685.63 µs | 1,538.92 ops/sec | 1537 samples"
          },
          {
            "name": "typography",
            "value": 0.965147,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.02 ms | 1,031.18 ops/sec | 1031 samples"
          },
          {
            "name": "use-memo",
            "value": 0.349745,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 390.71 µs | 2,774.06 ops/sec | 2767 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.305353,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 345.1 µs | 3,212.53 ops/sec | 3201 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.277359,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 318.34 µs | 3,514.33 ops/sec | 3500 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 4.034056,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 4.13 ms | 247.69 ops/sec | 248 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.251383,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 291.89 µs | 3,883.86 ops/sec | 3865 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.571304,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 1.65 ms | 633.78 ops/sec | 634 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 13.520992,
            "unit": "ms",
            "range": "±0.50%",
            "extra": "p95 14.11 ms | 73.73 ops/sec | 74 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 2227.486647,
            "unit": "ms",
            "range": "±0.82%",
            "extra": "p95 2.3 s | 0.45 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 9.528769,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 9.8 ms | 104.8 ops/sec | 53 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.92341,
            "unit": "ms",
            "range": "±2.60%",
            "extra": "p95 981.64 µs | 1,079.21 ops/sec | 1065 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 1.190873,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 1.25 ms | 834.37 ops/sec | 834 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.615153,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 646.9 µs | 1,634.7 ops/sec | 1632 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.802414,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 853.44 µs | 1,245.22 ops/sec | 1245 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.684939,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 736.15 µs | 1,464.95 ops/sec | 1463 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.814286,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 869.69 µs | 1,225.14 ops/sec | 1224 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 1.642222,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 1.71 ms | 606.7 ops/sec | 607 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.679382,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 733.01 µs | 1,474.14 ops/sec | 1472 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.439728,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 486.65 µs | 2,219.05 ops/sec | 2214 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.636514,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 685.27 µs | 1,575.78 ops/sec | 1574 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.327873,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 365.5 µs | 2,979.64 ops/sec | 2971 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.48423,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 533.58 µs | 2,054.97 ops/sec | 2051 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.429708,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 476.6 µs | 2,290.97 ops/sec | 2285 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.617105,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 665.68 µs | 1,627.15 ops/sec | 1626 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.479173,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 525.92 µs | 2,077.96 ops/sec | 2073 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.663023,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 707.82 µs | 1,511.46 ops/sec | 1510 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.307156,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 346.49 µs | 3,175.34 ops/sec | 3164 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.474242,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 515.05 µs | 2,107.94 ops/sec | 2104 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.202773,
            "unit": "ms",
            "range": "±0.27%",
            "extra": "p95 242.71 µs | 4,796.2 ops/sec | 4765 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.790614,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 842.37 µs | 1,265.02 ops/sec | 1265 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.483269,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 517.24 µs | 2,071.97 ops/sec | 2069 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.659399,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 698.28 µs | 1,519.17 ops/sec | 1518 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.570096,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 602.45 µs | 1,764.21 ops/sec | 1762 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.439441,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 474.37 µs | 2,266.15 ops/sec | 2262 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.487302,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 513.05 µs | 2,073.79 ops/sec | 2070 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.534606,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 558.99 µs | 1,894.67 ops/sec | 1892 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.773753,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 824.07 µs | 1,292.8 ops/sec | 1292 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.737972,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 785.56 µs | 1,358.52 ops/sec | 1358 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.539235,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 567.64 µs | 1,875.88 ops/sec | 1872 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.767225,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 811.59 µs | 1,304.64 ops/sec | 1304 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.530299,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 556.53 µs | 1,904.59 ops/sec | 1902 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.550839,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 577.78 µs | 1,834.59 ops/sec | 1832 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 11.485584,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 11.83 ms | 86.99 ops/sec | 88 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.597641,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 652.02 µs | 1,682.35 ops/sec | 1679 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.329826,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 364.95 µs | 2,967.34 ops/sec | 2959 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.527347,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 563.4 µs | 1,911.21 ops/sec | 1908 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.523574,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 565.52 µs | 1,926.51 ops/sec | 1923 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.520647,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 567.88 µs | 1,937.17 ops/sec | 1934 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.581624,
            "unit": "ms",
            "range": "±0.71%",
            "extra": "p95 630.59 µs | 1,720.89 ops/sec | 1708 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.80035,
            "unit": "ms",
            "range": "±0.66%",
            "extra": "p95 846.69 µs | 1,245.85 ops/sec | 1240 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.67599,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 3.79 ms | 271.68 ops/sec | 272 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 4.413123,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 4.54 ms | 226.68 ops/sec | 227 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.606909,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 655.89 µs | 1,659.11 ops/sec | 1656 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.2",
          "candidateVersion": "0.20.4-rc.2",
          "previousVersion": "0.20.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "df33d6cd76205b388794271ec6d0f15891d48c65a5d4f8e9e59e86fc943e5c35"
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
            "value": 0.410839,
            "unit": "ms",
            "range": "±0.59%",
            "extra": "p95 444.41 µs | 2,397.27 ops/sec | 2388 samples"
          },
          {
            "name": "card",
            "value": 0.189565,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 223.99 µs | 5,163.38 ops/sec | 5137 samples"
          },
          {
            "name": "consts",
            "value": 0.076679,
            "unit": "ms",
            "range": "±0.31%",
            "extra": "p95 109.53 µs | 12,427.52 ops/sec | 12183 samples"
          },
          {
            "name": "counter",
            "value": 0.551424,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 570.1 µs | 1,828.03 ops/sec | 1827 samples"
          },
          {
            "name": "counter-with-dynamic-styles",
            "value": 0.616097,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 633.53 µs | 1,636.88 ops/sec | 1636 samples"
          },
          {
            "name": "global-tokens",
            "value": 1.921121,
            "unit": "ms",
            "range": "±1.25%",
            "extra": "p95 2.03 ms | 512.89 ops/sec | 507 samples"
          },
          {
            "name": "global-tokens-xs",
            "value": 0.387688,
            "unit": "ms",
            "range": "±0.35%",
            "extra": "p95 423.05 µs | 2,555.53 ops/sec | 2546 samples"
          },
          {
            "name": "namespace-cleaning",
            "value": 0.492891,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 517.81 µs | 2,029.18 ops/sec | 2027 samples"
          },
          {
            "name": "namespace-cleaning-no-unused",
            "value": 0.45516,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 488.39 µs | 2,160.64 ops/sec | 2158 samples"
          },
          {
            "name": "page",
            "value": 0.21897,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 254.35 µs | 4,444.69 ops/sec | 4429 samples"
          },
          {
            "name": "page-tsx",
            "value": 1.006157,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.03 ms | 991.62 ops/sec | 992 samples"
          },
          {
            "name": "page-with-keyframes",
            "value": 0.993596,
            "unit": "ms",
            "range": "±0.11%",
            "extra": "p95 1.01 ms | 1,005.55 ops/sec | 1006 samples"
          },
          {
            "name": "spot-loader",
            "value": 0.50647,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 529.02 µs | 1,981.1 ops/sec | 1979 samples"
          },
          {
            "name": "typography",
            "value": 0.791872,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 809.79 µs | 1,267.72 ops/sec | 1268 samples"
          },
          {
            "name": "use-memo",
            "value": 0.26846,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 301.63 µs | 3,640.4 ops/sec | 3632 samples"
          },
          {
            "name": "Performance - Colors StyleX transformation",
            "value": 0.25548,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 290.45 µs | 3,831.99 ops/sec | 3818 samples"
          },
          {
            "name": "Performance - Basic theme transformation",
            "value": 0.219029,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 256.19 µs | 4,461.56 ops/sec | 4442 samples"
          },
          {
            "name": "Performance - Complex theme transformation",
            "value": 3.877717,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 3.96 ms | 257.5 ops/sec | 258 samples"
          },
          {
            "name": "Performance - Basic create transformation",
            "value": 0.165589,
            "unit": "ms",
            "range": "±0.25%",
            "extra": "p95 200.92 µs | 5,864.81 ops/sec | 5826 samples"
          },
          {
            "name": "Performance - Complex create transformation",
            "value": 1.183353,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 1.22 ms | 844.25 ops/sec | 845 samples"
          },
          {
            "name": "Debug data - lotsOfStyles.js (100 creates, dev)",
            "value": 10.516191,
            "unit": "ms",
            "range": "±0.37%",
            "extra": "p95 10.86 ms | 94.9 ops/sec | 95 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStyles.js",
            "value": 1613.668233,
            "unit": "ms",
            "range": "±0.97%",
            "extra": "p95 1.64 s | 0.62 ops/sec | 10 samples"
          },
          {
            "name": "Rollup plugin - lotsOfStylesDynamic.js",
            "value": 7.194734,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 7.31 ms | 138.97 ops/sec | 70 samples"
          },
          {
            "name": "Feature - dynamic styles",
            "value": 0.696539,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 718.77 µs | 1,440.15 ops/sec | 1440 samples"
          },
          {
            "name": "Feature - dynamic styles (dev)",
            "value": 0.925174,
            "unit": "ms",
            "range": "±0.12%",
            "extra": "p95 948.11 µs | 1,080.15 ops/sec | 1080 samples"
          },
          {
            "name": "Feature - nested conditions",
            "value": 0.423288,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 454.82 µs | 2,322.33 ops/sec | 2318 samples"
          },
          {
            "name": "Feature - nested conditions (dev)",
            "value": 0.579298,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 610.16 µs | 1,729.46 ops/sec | 1728 samples"
          },
          {
            "name": "Feature - media queries",
            "value": 0.258355,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 290.58 µs | 3,792.21 ops/sec | 3781 samples"
          },
          {
            "name": "Feature - media queries (dev)",
            "value": 0.365281,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 395.88 µs | 2,691.61 ops/sec | 2687 samples"
          },
          {
            "name": "Feature - media query order",
            "value": 0.558098,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 580.46 µs | 1,799.74 ops/sec | 1798 samples"
          },
          {
            "name": "Feature - media query order off",
            "value": 0.521879,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 547.46 µs | 1,922.23 ops/sec | 1920 samples"
          },
          {
            "name": "Feature - keyframes and animations",
            "value": 0.314291,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 346.35 µs | 3,116.16 ops/sec | 3111 samples"
          },
          {
            "name": "Feature - keyframes and animations (dev)",
            "value": 0.475751,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 502.34 µs | 2,091.88 ops/sec | 2089 samples"
          },
          {
            "name": "Feature - theme tokens",
            "value": 0.245803,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 279.31 µs | 3,980.52 ops/sec | 3969 samples"
          },
          {
            "name": "Feature - theme tokens (dev)",
            "value": 0.37276,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 404.82 µs | 2,643.05 ops/sec | 2640 samples"
          },
          {
            "name": "Feature - logical and RTL",
            "value": 0.30481,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 339.72 µs | 3,220.14 ops/sec | 3212 samples"
          },
          {
            "name": "Feature - logical and RTL (dev)",
            "value": 0.464859,
            "unit": "ms",
            "range": "±0.16%",
            "extra": "p95 495.82 µs | 2,146.31 ops/sec | 2144 samples"
          },
          {
            "name": "Feature - CSS value normalization",
            "value": 0.343257,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 376.55 µs | 2,865.96 ops/sec | 2861 samples"
          },
          {
            "name": "Feature - CSS value normalization (dev)",
            "value": 0.514343,
            "unit": "ms",
            "range": "±0.21%",
            "extra": "p95 540.32 µs | 1,943.38 ops/sec | 1941 samples"
          },
          {
            "name": "Feature - view transitions",
            "value": 0.226623,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 261.04 µs | 4,314.93 ops/sec | 4300 samples"
          },
          {
            "name": "Feature - view transitions (dev)",
            "value": 0.366185,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 395.86 µs | 2,695.12 ops/sec | 2691 samples"
          },
          {
            "name": "Feature - token definitions",
            "value": 0.140357,
            "unit": "ms",
            "range": "±0.24%",
            "extra": "p95 172.49 µs | 6,941.17 ops/sec | 6891 samples"
          },
          {
            "name": "Feature - debug mode over many namespaces",
            "value": 0.578845,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 598.51 µs | 1,735.98 ops/sec | 1735 samples"
          },
          {
            "name": "Feature - unminified debug keys",
            "value": 0.366961,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 398.33 µs | 2,678.72 ops/sec | 2675 samples"
          },
          {
            "name": "Feature - source text read from disk",
            "value": 0.504294,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 531 µs | 1,981.87 ops/sec | 1981 samples"
          },
          {
            "name": "Feature - legacy shorthand expansion",
            "value": 0.395942,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 426.29 µs | 2,491.54 ops/sec | 2487 samples"
          },
          {
            "name": "Feature - legacy value flipping",
            "value": 0.306231,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 342.16 µs | 3,202.53 ops/sec | 3195 samples"
          },
          {
            "name": "Feature - font size px to rem",
            "value": 0.342951,
            "unit": "ms",
            "range": "±0.17%",
            "extra": "p95 376.35 µs | 2,868.16 ops/sec | 2863 samples"
          },
          {
            "name": "Feature - props and attrs",
            "value": 0.415964,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 447.82 µs | 2,356.01 ops/sec | 2352 samples"
          },
          {
            "name": "Feature - props and attrs (dev)",
            "value": 0.632916,
            "unit": "ms",
            "range": "±0.14%",
            "extra": "p95 655.17 µs | 1,587.3 ops/sec | 1587 samples"
          },
          {
            "name": "Feature - debug data prop",
            "value": 0.613788,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 631.77 µs | 1,639.04 ops/sec | 1638 samples"
          },
          {
            "name": "Feature - debug without the data prop",
            "value": 0.418764,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 451.26 µs | 2,339.66 ops/sec | 2337 samples"
          },
          {
            "name": "Feature - debug mode and dev class names",
            "value": 0.630263,
            "unit": "ms",
            "range": "±0.13%",
            "extra": "p95 655.61 µs | 1,588.12 ops/sec | 1588 samples"
          },
          {
            "name": "Feature - inlined conditional merge off",
            "value": 0.413665,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 447.26 µs | 2,368.08 ops/sec | 2365 samples"
          },
          {
            "name": "Feature - runtime injection",
            "value": 0.447052,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 481.9 µs | 2,195.06 ops/sec | 2192 samples"
          },
          {
            "name": "Feature - runtime injection at scale",
            "value": 10.235892,
            "unit": "ms",
            "range": "±0.22%",
            "extra": "p95 10.48 ms | 97.66 ops/sec | 98 samples"
          },
          {
            "name": "Feature - readable test class names",
            "value": 0.422649,
            "unit": "ms",
            "range": "±0.20%",
            "extra": "p95 454.95 µs | 2,328.89 ops/sec | 2325 samples"
          },
          {
            "name": "Feature - stylex side effects injected",
            "value": 0.247336,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 280.6 µs | 3,951.3 ops/sec | 3940 samples"
          },
          {
            "name": "Feature - source maps inline",
            "value": 0.418481,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 451.1 µs | 2,338.39 ops/sec | 2335 samples"
          },
          {
            "name": "Feature - source maps without columns",
            "value": 0.413713,
            "unit": "ms",
            "range": "±0.19%",
            "extra": "p95 446 µs | 2,367.4 ops/sec | 2364 samples"
          },
          {
            "name": "Feature - source maps without source text",
            "value": 0.411405,
            "unit": "ms",
            "range": "±0.15%",
            "extra": "p95 446.1 µs | 2,376.8 ops/sec | 2374 samples"
          },
          {
            "name": "Feature - engine fold",
            "value": 0.469005,
            "unit": "ms",
            "range": "±0.61%",
            "extra": "p95 498.1 µs | 2,128.64 ops/sec | 2114 samples"
          },
          {
            "name": "Feature - engine fold (dev)",
            "value": 0.651973,
            "unit": "ms",
            "range": "±0.51%",
            "extra": "p95 678.55 µs | 1,533.69 ops/sec | 1528 samples"
          },
          {
            "name": "Feature - calls that do not fold",
            "value": 3.033153,
            "unit": "ms",
            "range": "±0.34%",
            "extra": "p95 3.19 ms | 329.68 ops/sec | 330 samples"
          },
          {
            "name": "Feature - calls that do not fold (dev)",
            "value": 3.805033,
            "unit": "ms",
            "range": "±0.23%",
            "extra": "p95 3.92 ms | 262.79 ops/sec | 263 samples"
          },
          {
            "name": "Feature - class name prefix",
            "value": 0.443186,
            "unit": "ms",
            "range": "±0.18%",
            "extra": "p95 471.58 µs | 2,232.36 ops/sec | 2229 samples"
          }
        ],
        "release": {
          "ref": "0.20.4-rc.3",
          "candidateVersion": "0.20.4-rc.3",
          "previousVersion": "0.20.3",
          "target": "aarch64-unknown-linux-gnu",
          "nativeSha256": "12407cd87d1258429cd35279e3d69cfd0809601ba7d91d59ff3c2ac318230319"
        }
      }
    ]
  }
};
