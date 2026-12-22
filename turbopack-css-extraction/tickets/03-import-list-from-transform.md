# 03 — Return the import list from `transform()`

**Status:** needs-triage

Intended status: `ready-for-agent`. This file is a draft.

**What to build:** A caller of the compiler addon gets, with the compiled code,
the list of modules that the source imports after the TypeScript strip. The
rules variant loader needs this list and must not parse the module a second
time.

**Blocked by:** None — can start immediately.

**Read:**

- `../spec.md` — section "Addon"
- `guidelines/coding/TESTING.md` in the repository — before you run a JavaScript
  suite after a crate edit; the suite reads the built addon

**Acceptance criteria:**

- [ ] The result of `transform()` has each static import specifier and each
      dynamic import with a literal specifier
- [ ] A type-only import, and an import that the TypeScript strip removes
      because only types use it, are not in the list
- [ ] A re-export from another module is in the list
- [ ] A dynamic import with a computed specifier is not in the list
- [ ] A module with no StyleX import still returns its list
- [ ] Existing callers that do not read the field see no change, and the
      generated type declarations of the addon have the field
- [ ] Rust tests cover each case above, and one test through the built addon
      reads the field
