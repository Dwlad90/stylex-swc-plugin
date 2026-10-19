# 06 — The bundler plugins use the native processStylexRules

**Status:** backlog

The plugins of this repository still import `processStylexRules` from
`@stylexjs/babel-plugin`. With the parity work above, the native export writes
the same sheet. Switching is a separate change, with its own bench.

- [ ] Each plugin imports `processStylexRules` from `@stylexswc/rs-compiler`
- [ ] A bench of the stylesheet step on a large rule set, before and after
