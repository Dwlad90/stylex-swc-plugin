# Next.js with Turbopack and no PostCSS

This example uses the carrier setup of
[`@stylexswc/nextjs-plugin`](../../packages/nextjs-plugin/README.md#carrier-setup).
The loaders of the plugin compile each module one time and write the StyleX CSS
into one stylesheet. There is no PostCSS config and no list of source files.

- `next.config.ts` sets `cssExtraction: 'carrier'`.
- `app/layout.tsx` imports the carrier stylesheet. In your project, import
  `@stylexswc/nextjs-plugin/stylex.css`.

The pages are the same as in
[`nextjs-turbopack-example`](../nextjs-turbopack-example), which uses the PostCSS setup.

## Commands

```bash
pnpm dev
pnpm build
pnpm test:visual
```

`pnpm test:visual` needs a build.
