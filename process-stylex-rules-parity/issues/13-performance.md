# 13 — Performance

**Status:** in-review

Rust bench (`crates/stylex-stylesheet/benches/process_bench.rs`), 10k / 50k
rules, before and after:

| Shape     | Before         | After         |
| --------- | -------------- | ------------- |
| plain     | 17.1 / 128 ms  | 6.5 / 54 ms   |
| constants | 38.9 / 636 ms  | 7.4 / 58 ms   |
| rtl       | 18.1 / 140 ms  | 7.4 / 57 ms   |
| legacy    | 6.9 / 46 ms    | 4.2 / 36 ms   |

JS bench (`pnpm bench:process-stylex-rules`), 10k / 50k rules: the reference
42 / 207 ms, the export 10.5 / 60 ms, of which the gate is 4.5 / 24 ms. A
stress text that reads 8,000 references to 4,000 constants takes 95 ms (the
reference: 149 ms); the automaton stops after four rounds per text. The
plan's budget, a gate at most 10% of the native time, assumed a napi reader
that read every value. With the packed input, the gate is the reader. It
costs about 40% of the export, which is three times faster than the
reference. The remaining cost is the descriptor reads that soundness needs.

Commits: `2c6759bbd`, `e39fec6f0`, `a6c1df256`, `f1130e0cd`.

Follow-up: substitutions are written into the result with no string per
match (`d6f2f2801`, no measured change), and a sort text is tested for
printable ASCII once (`17a8afee9`, plain 2-11% faster).
