# How other zero-runtime CSS tools emit CSS under Turbopack

Status: resolved
Type: research

## Question

Which mechanisms do other build-time CSS tools use to emit CSS under Next.js
with Turbopack, with one compile per module and HMR? Examples to read at the
source: next-yak, vanilla-extract, Pigment CSS, Linaria and wyw-in-js, Panda
CSS, Tailwind CSS, and any other tool that claims Turbopack support.

For each mechanism: how it works, which Next.js versions it supports, how HMR
behaves, how it handles server components, and its known defects.

Findings: `../research/02-prior-art-css-in-js-on-turbopack.md`

## Answer

Full findings: `../research/02-prior-art-css-in-js-on-turbopack.md`.

- Every tool uses one trick: the loader adds an `import` that Turbopack reads
  as CSS. No tool gets a hook, `emitFile` or the finished stylesheet.
- One compile, per-module CSS: yak (`data:text/css;base64` import, HMR e2e on
  both routers) and vanilla-extract (placeholder `.css` + `?ve-css=<rule>`,
  one module per rule, so the graph dedups; heavy at about 10k rules).
- wyw-in-js self-imports `./File.tsx?__wyw_css`; its loader runs twice.
- One sorted global sheet from one compile: only devup-ui (HTTP coordinator),
  and it needs a source pre-pass in production, because Turbopack gives no
  "all modules compiled" signal.
- Plumeria, StyleX official, Panda and Tailwind compile or scan a second
  time with a file walk. Pigment has no support. Griffel refused extraction.
- Transferable: per-rule query specifier, data URL, self-import query,
  recorded rules + versioned placeholder, dev/build hybrid. No winner picked.
