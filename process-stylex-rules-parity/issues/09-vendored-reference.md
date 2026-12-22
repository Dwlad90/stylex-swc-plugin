# 09 — The vendored reference and the media query hook

**Status:** in-review

- `parity/vendor-reference.ts` (`pnpm vendor:reference`) copies the
  reference functions out of the installed `@stylexjs/babel-plugin` bundle
  into `src/process-stylex-rules/reference.ts`, with the MIT notice.
- `mediaQueryWidthSortKey` calls the addon's `mediaQueryWidthBound`; the two
  upstream declarations it replaces stay in the file as a comment.
- `__test__/vendoredReference.spec.ts` writes the copy again and fails on a
  difference (CRLF made LF), runs every recorded case through the copy, and
  checks preludes with a lone surrogate and with U+FFFD against the plugin.

Commits: `59226c725`, `78eb8a064`.
