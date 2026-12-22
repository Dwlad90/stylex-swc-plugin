# 49 — The gnu build covers an older glibc

**Status:** needs-triage

**What to build:** A linux-gnu addon that loads on glibc 2.31 (Debian 11,
Ubuntu 20.04), which issue #1338 names. The current floor is 2.34 (Amazon
Linux 2023), and only the `hypot` shim and the release floor check hold it.

- [ ] Build the gnu targets with `napi build --use-napi-cross` or with zig and
      a `.2.17` target. `debian-aarch64.Dockerfile` forces the cross linker of
      Debian, so Debian sets that floor now.
- [ ] Lower `GLIBC_FLOOR` in `.github/scripts/check-glibc-floor.mjs` and the
      glibc floor in both READMEs and the rs-compiler `CONTEXT.md`.
- [ ] Keep the shim and the floor check as a second guard.
- [ ] Pin `debian.Dockerfile` and `debian-aarch64.Dockerfile` by digest. This
      is a guard only: a moved tag did not cause #1338. Without a pin, a new
      image can add a symbol, for example the `__isoc23_strtol` redirect of
      glibc 2.38, and only the release finds it.

**Blocked by:** None.

Source: the code review of `fix_cannot-find-native-binding`, item P3.
