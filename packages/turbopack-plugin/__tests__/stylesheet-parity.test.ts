/** Compares the sheet that the loaders make from saved rules with the one of the official plugin. */

import { createRequire } from 'node:module';

import { writeConstantAsText } from '@stylexswc/plugin-shared/rules-json';
import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import type { StylesheetOptions } from '@stylexswc/plugin-shared/stylesheet';
import { transform } from '@stylexswc/rs-compiler';
import type { StyleXRule } from '@stylexswc/rs-compiler';
import { expect, test } from 'vitest';

interface OfficialPlugin {
  processStylexRules(rules: readonly StyleXRule[], options: StylesheetOptions): string;
}

// The compiler has the version of the official plugin that it follows.
const officialPlugin = createRequire(require.resolve('@stylexswc/rs-compiler'))(
  '@stylexjs/babel-plugin'
) as OfficialPlugin;

/** A rule that no source gives, for a key or a text that JSON must keep. */
const rawRule = (key: string, text: string, priority: number): StyleXRule => [
  key,
  { ltr: `.${key}{${text}}`, rtl: null },
  priority,
];

const modulesOf = (): StyleXRule[][] => {
  const sources = [
    `export const c = stylex.defineConsts({ wide: '@media (min-width: 777px)', most: Infinity, none: NaN, zero: -0, big: 1e21, small: 1e-7, text: 'a "b" \\\\ \\u2028' });`,
    `export const t = stylex.defineVars({ ink: { default: 'red', '@media print': 'black' }, paper: 'white' });`,
    `const fade = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 0.123456789 } });
     export const s = stylex.create({
       a: {
         animationName: fade,
         color: { default: 'red', ':hover': 'blue', ':active': 'green', '@media (max-width: 500px)': 'teal' },
         float: 'inline-start', marginInlineStart: 10, padding: '4px 8px', paddingTop: 2,
         height: stylex.firstThatWorks('100dvh', '100vh'),
         '::before': { content: '"\\u{1F600}"', color: { default: 'purple', ':hover': 'pink' } },
       },
     });`,
    // The same rule in two modules.
    `export const s = stylex.create({ a: { paddingTop: 2, color: 'red' }, b: { textAlign: 'start' } });`,
  ];
  const compiled = sources.map(
    (source, index) =>
      transform(
        `/project/${index}.stylex.js`,
        `import * as stylex from '@stylexjs/stylex';\n${source}`,
        { dev: false, runtimeInjection: false }
      ).metadata.stylex
  );
  // The rules of a module name a constant by its key.
  const users = (compiled[0] ?? []).map(([key], index) =>
    rawRule(`xuser${index}`, `z-index:var(--${key})`, 3000 + index / 10)
  );

  return [...compiled, users, [rawRule('xk', 'content:"\u00FC\u{1F600}"', 3000.1)], []];
};

/** What the loaders do between two processes. */
const throughDisk = (modules: StyleXRule[][]): StyleXRule[][] =>
  JSON.parse(JSON.stringify(modules, writeConstantAsText)) as StyleXRule[][];

test.each<StylesheetOptions>([
  {},
  { useLayers: true },
  { legacyDisableLayers: true },
  { enableLTRRTLComments: true },
  { useLegacyClassnamesSort: true },
])('saved rules give the sheet of the official plugin, with %j', options => {
  const modules = modulesOf();
  const expected = officialPlugin.processStylexRules(modules.flat(), options);

  expect(expected).toContain('Infinity');
  expect(buildStylesheet(throughDisk(modules), options)).toBe(expected);
});
