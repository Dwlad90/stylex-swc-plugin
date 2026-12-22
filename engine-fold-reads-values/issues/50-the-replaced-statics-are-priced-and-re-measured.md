# 50 — The replaced statics are priced and measured again

**Status:** needs-triage

**What to build:** A cost and a parity check for the `Math` statics and the
`**` native that `engine_fold/math.rs` installs.

- [ ] Add a `Math.sin` and a `Math.pow` leg to `LEGS` in
      `engine_fold_bench.rs`, each with an assertion on the folded value.
- [ ] The cold-start bench uses `Context::default()`, not `Engine::new`, so
      the install cost is not measured. Bench `Engine::new` instead.
- [ ] The ports match V8 12.4 and 13.6 (Node 22 and 24). V8 main uses the
      `libm` of LLVM. Add a step to the Node-bump process: run the fuzz harness
      in `.scratch/engine-fold-reads-values/fdlibm-fuzz/` against x64 Node of
      the new major, then keep, replace or remove each port (ADR 0008).

**Blocked by:** None.

Source: the code review of `fix_cannot-find-native-binding`, item P3.
