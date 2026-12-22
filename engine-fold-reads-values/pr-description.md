# fix(stylex_rs_compiler): load the linux-gnu addon on glibc 2.34

Fixes #1338.

## Summary

This pull request has three parts.

1. **glibc fix.** The 0.19.0 linux-gnu addon needs `GLIBC_2.35`, so it does
   not load on Amazon Linux 2023 (Vercel, AWS CodeBuild), which has glibc
   2.34. The cause is `hypot`: the JavaScript engine (boa, new in 0.19.0)
   links it, and glibc 2.35 gave it a new symbol version.
   `glibc_compat.rs` binds `hypot` to its old version.
   `check-glibc-floor.mjs` stops the release when a binding needs a glibc
   newer than 2.34. A new step loads each gnu binding in `amazonlinux:2023`.
   A new PR job runs the shim tests on x86_64.
2. **Math parity.** 20 engine `Math` statics and `Math.hypot` are now ports
   of the fdlibm of V8, so a fold gives the value of x64 Node on every host.
   `Math.pow` and `**` compute an exponent of 2 as one multiplication and an
   exponent of one half as a square root, as Node does. `**` in the source
   that the engine runs now goes through the same steps. Before, Boa used
   repeated multiplication for an integer exponent.
3. **Turbo.** `agentGuidance` in `turbo.json` and the managed block in
   `AGENTS.md`.

## Changes that users can see

- **Class names change** for styles that fold one of these `Math` statics or
  `**` to a different last bit. The new class names are those of the
  reference compiler on x64 Node. This change is the fix.
- `js_exponentiate` is now public, and the evaluator also uses it for `**`
  outside the engine. On hosts whose C `pow` rounds `x ** 2` or `x ** 0.5`
  differently (arm64 macOS, and likely MSVC on Windows), those class names
  change too.
- The glibc floor is **2.34** (Amazon Linux 2023), not 2.17 or 2.31. Debian 11
  and Ubuntu 20.04 (glibc 2.31) are not covered yet.
- The `turbo.json` change invalidates every turbo cache once.

## Test plan

- [ ] `npm.yml` `workflow_dispatch` with `dry-run: true` on this branch is
      green. The floor check prints `needs glibc 2.34` or lower, and the
      Amazon Linux 2023 load step passes on both gnu architectures.
- [x] `pnpm typecheck`, `pnpm format:check`, `pnpm lint:check`, `pnpm test`,
      `pnpm test:crates:workspace`.
- [x] The fdlibm fuzz harness: 0 mismatches with x64 Node.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
