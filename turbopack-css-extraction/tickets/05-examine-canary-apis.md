# 05 — Examine `this.emitFile` and `text/css+isolated` on the Next.js canary

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** A research ticket. Two additions are on the Next.js canary
and not in 16.5.3: `this.emitFile` for loaders, and the `text/css+isolated`
content type for `data:` imports. Next.js 17 removes webpack and is the release
this feature must live on, so we must know what the two additions permit and if
either removes a cost of the present design: the second loader visit in a build,
or the second pass in dev. The answer is a findings file. No package changes.

**Blocked by:** None — can start immediately.

**Read:**

- `../research/01-turbopack-loader-surface.md` — first; it has what was read
  about `text/css+isolated`
- `../research/09-collect-rules-through-the-module-graph.md` — its last section
  names the pull request that added `emitFile`
- `../adr-draft.md` — for the reasons the present design was chosen, so a
  finding is judged against them

**Acceptance criteria:**

- [ ] The findings state what `emitFile` can emit under Turbopack, if the output
      enters the CSS pipeline, and how the disk cache treats it, each with its
      source file and line
- [ ] The findings state which stable release has each addition, or that none is
      announced
- [ ] The findings state, for each addition, if it permits one sorted sheet from
      one compile with no second pass, and why or why not
- [ ] Each finding is marked as read at the source or as not verified
- [ ] The findings file is beside the other research files, and this ticket has
      a summary of at most 15 lines
