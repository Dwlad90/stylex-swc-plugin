# fdlibm fuzz harness

Compares the fdlibm ports of `engine_fold/math/fdlibm/` with x64 Node.
`node-x64/` is Node 24.16 for x64 (about 200 MB), which runs through Rosetta
on an arm64 Mac. Do not commit it to the `scratch` branch.

- `build.sh <worktree> <binary>` builds the ports of a worktree into a fuzz
  binary, with overflow checks.
- `node diff.mjs <a> <b> [count]` gives the same inputs to two binaries and
  counts different bits. Use it to prove that a refactor changes no result.
- `node-x64/bin/node gen.mjs [count]` compares `fz/fz` with x64 Node on random
  inputs. `gen2.mjs` uses the thresholds of the C code and their neighbours.
  `gen-after.mjs` and `gen2-after.mjs` do the same for `fz-after`.
- `consts.py` and `rows.mjs` check the constants and the test rows.

Last run (2026-10-05, after the shared-constant refactor): 4,000,000 inputs
with 0 different bits between `fz-before` and `fz-after`, and 0 mismatches
with x64 Node on 1,147,980 threshold inputs and 600,000 random inputs.
