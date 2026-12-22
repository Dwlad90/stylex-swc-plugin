# Turbopack loader surface and the webpack deprecation schedule

Status: resolved
Type: research

## Question

What can a Turbopack loader do in a released Next.js (16.x and the version that
deprecates webpack), and what is the schedule for webpack removal?

- Which loader context APIs are available (`emitFile`, `addDependency`,
  `importModule`, `resolve`, `getOptions`, source maps, others) and which are
  not?
- How do `turbopack.rules` and their conditions work? Can a rule match a
  virtual resource, a query string or a `data:` URL? Can a loader return
  JavaScript that imports CSS which the loader made?
- How does Turbopack chunk, order and deduplicate CSS, in dev and in build?
- What does the persistent cache do to a loader with side effects?
- Is there a difference between App Router and Pages Router, or between the
  server and client module graphs, that a loader can see?

Findings: `../research/01-turbopack-loader-surface.md`

## Answer

Findings with sources: `../research/01-turbopack-loader-surface.md`.

- Next.js 17 removes webpack in "early 2027"; 16 is LTS "through late 2028".
  Turbopack has no plugin API and none is announced.
- Loader API (16.4.6, 16.5.3): `getOptions`, `addDependency` family,
  `resolve`, `importModule`, source maps, `target`, `mode`. No `emitFile`,
  `loadModule`, `_compiler`; `cacheable(false)` is ignored.
- Rules match glob, `path`, `content`, `query`, `contentType`: a query string
  and a `data:` URL can match, a virtual module cannot.
- A loader can return JS with `import "data:text/css,..."`: a tested Next.js
  path, exempt from the Pages global CSS check. Canary adds
  `text/css+isolated` for compile-time CSS-in-JS (PR 103692, not released).
- CSS order follows JS import order; dedup is per module, not per rule.
- Loaders run in a child-process pool (no shared state), once per context.
  A warm disk cache skips the loader, so side effects are lost.
- Not run: HMR of data-URL CSS, rule order, duplicate rules.
