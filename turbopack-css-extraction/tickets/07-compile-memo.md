# 07 — One compile per module: the compile memo

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** The JavaScript loader and the rules variant loader share one
compile of each module. Whichever asks first compiles under a lock and saves the
result; the other waits and reads it. A test counter shows one compiler run per
module for a whole build.

**Blocked by:**

- 06 — Build skeleton: a carrier sheet from `next build` in App Router

**Read:**

- `../spec.md` — section "Compile memo"

**Acceptance criteria:**

- [ ] A build of the test application reports one compiler run per module
      through a counter that exists for tests
- [ ] Two loaders that ask for one module at the same time cause one compiler
      run
- [ ] A changed source text, changed loader options or a changed plugin version
      each cause a new compile
- [ ] A lock that is older than the fixed age is taken over, and the build
      completes
- [ ] A deleted memo changes no output; the build compiles again
- [ ] `cleanBeforeBuild` removes the memo before a build
- [ ] An entry is written by temp file and rename, so a reader never sees a
      partial entry
- [ ] A module that Turbopack compiles in more than one context (server, client,
      edge) causes one compiler run
- [ ] The lock holds with the default loader runtime and with the
      `workerThreads` runtime
- [ ] A test shows that the feature's build loads no glob library in JavaScript
      and does not load the PostCSS plugin
