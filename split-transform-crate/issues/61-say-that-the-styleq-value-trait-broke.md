# 61 — Say in the release notes that `StyleqValue` broke

**What to build:** One line in the release notes for the next `stylex_styleq`
release. `StyleqValue::is_undefined` is a new method on a `pub trait` with no
default body, so every implementation outside this workspace stops compiling
until it adds one. That is a semver break, and nothing says so yet.

**The method stays as it is.** Its rustdoc
(`crates/stylex-styleq/src/types.rs:13-23`) argues the case and the argument
holds: a default of `false` is the right answer for a value type that has no
such state and the wrong one for a type that has it and forgot to say so, and
the two read the same from inside the merge -- the property is written, and held
against every style after it. Asking every type makes the answer a decision
rather than an omission. So this ticket adds a note, not a default.

**What the note has to carry**, so a reader can fix a build from it alone:

- The trait and the method: `StyleqValue::is_undefined`.
- What it answers: whether the value stands for a property that was not given.
  An inline style skips such a property completely -- it writes nothing, defines
  nothing, and leaves the property for a later style to declare.
- What an implementer does: answer `true` for the type's own "not given" state,
  or `false` if the type has none.

**Where it goes.** The repo keeps no changelog file, so the note belongs
wherever the release for this crate is written up. `crates/stylex-styleq/README.md`
is the fallback if the release notes have no home yet.

**Found by:** the review of `fix_benchmarks`.

**Blocked by:** None.

**Status:** resolved

- [x] The next `stylex_styleq` release note names `is_undefined` as a breaking
      change on a `pub trait`
- [x] The note says what the method answers and what an implementer writes
- [x] The method keeps no default body

## Comments

### Where it landed

`crates/stylex-styleq/README.md`, under **Caveats a caller answers**, in
`09a1c59aa docs(stylex-styleq): say what the merger costs and what a caller
owes`. The bullet names the method, calls it a breaking change for any external
`StyleqValue` implementation, says what the method answers -- a property that
was not given, which an inline style skips completely -- and says what an
implementer writes: `true` for the type's own "not given" state, `false` for a
type that has none.

### Why the README is the home

The repo writes no changelog file. `release.yml` drafts the release with
`generate_release_notes: true`, so the notes are built from the commits in the
range and approved by a person at the `changlog-approval` gate; there is no
checked-in file for a note to be added to ahead of time. That is the fallback
the ticket named, and the README is where a reader of the crate looks.

### The method

Unchanged. `crates/stylex-styleq/src/types.rs` still declares
`fn is_undefined(&self) -> bool;` with no body, and its rustdoc carries the
same argument the README bullet does.
