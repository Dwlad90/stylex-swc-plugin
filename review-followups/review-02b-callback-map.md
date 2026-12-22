# Item 2b: callback function map copied when a call binds a parameter

Measured on the release addon (`.scratch/perf-2b/cb.cjs`), whole-module
transform, `[...n items].map(x => x + 'px').join(' ')` (binds) vs
`.map(() => 'px')` (binds nothing):

| n | binds | binds nothing |
|---|---|---|
| 50 | 0.12 ms | 0.11 ms |
| 200 | 0.43 ms | 0.42 ms |
| 800 | 1.68 ms | 1.51 ms |

About 0.2 µs per element. An overlay map would change the FunctionMap layout
and its fingerprint across crates. Not done: the cost is not a bottleneck.
