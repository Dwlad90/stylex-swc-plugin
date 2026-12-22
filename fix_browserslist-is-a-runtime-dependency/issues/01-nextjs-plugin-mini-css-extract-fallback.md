# nextjs-plugin requires an undeclared `mini-css-extract-plugin`

Status: needs-triage

Found during GitHub issue #1375 (`browserslist` missing from the rollup-plugin
dependencies). An audit of the runtime imports in every package found one more
undeclared runtime import.

## Problem

`packages/nextjs-plugin/src/index.ts` falls back to
`require('mini-css-extract-plugin')` in development when
`next/dist/compiled/mini-css-extract-plugin/hmr/hotModuleReplacement` does not
resolve (the built-in plugin in Next.js 10.2.1 to 12.1.6 has no HMR file).
`mini-css-extract-plugin` is not in `dependencies` or `peerDependencies`, so a
project on those Next.js versions gets "Cannot find module" in that path.

## Options

- Declare it as an optional peer dependency (`peerDependenciesMeta`).
- Remove the fallback if the supported `next` peer range excludes Next.js
  versions earlier than 12.1.7. Check the `next` peer range first.

## Acceptance criteria

- [ ] The fallback path either has a declared dependency or is removed.
