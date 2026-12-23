import { beforeAll, describe, expect, test } from 'vitest';

import { BUILD_TEST_TIMEOUT, buildAndCountRuns, loadersOf } from './build-project';
import type { LoaderRun } from './build-project';

/** Modules that StyleX must read. */
const SELECTED: Record<string, string> = {
  'imports.js':
    "import * as stylex from '@stylexjs/stylex';\nexport const v = stylex.create({ a: { color: 'red' } });",
  'comment.js': '// This text names stylex.\nexport const v = 1;',
  'custom-source.js': "export const v = '@acme/design.system';",
  'custom-name.js': 'const acmeStyles = 1;\nexport const v = acmeStyles;',
  'sx-attribute.jsx': 'export const v = a => <b sx = {a} />;',
  'sx-shorthand.js': 'const sx = 1;\nexport const v = { sx };',
  'sx-computed.js': "export const v = { ['sx']: 1 };",
  'sx-newline.js': 'export const v = {\n  sx\n  : 1 };',
  // The white space of Rust does not have this character.
  'sx-before-bom.js': 'export const v = { sx\uFEFF: 1 };',
  'sx-after-bom.js': '\uFEFFlet sx, v = 1;\nexport { v };',
  'selected.mjs': 'export const v = { sx: 1 };',
  // Each name is different: an import of `a.cjs` finds `a.cts` first.
  'cjs-file.cjs': 'exports.v = { sx: 1 };',
  'ts-file.ts': 'export const v = { sx: 1 };',
  'tsx-file.tsx': 'export const v = { sx: 1 };',
  'mts-file.mts': 'export const v = { sx: 1 };',
  'cts-file.cts': 'exports.v = { sx: 1 };',
};

/** Modules that StyleX must not read. */
const IGNORED: Record<string, string> = {
  'plain.js': 'export const v = 1;',
  'jsx-runtime.js': 'const jsx = 1;\nexport const v = { jsx };',
  'sx-arrow.js': 'export const v = sx => sx;',
  'sx-in-word.js': 'const ésx = 1, $sx = 1;\nexport const v = [{ ésx }, { $sx }];',
  'other-source.js': "export const v = '@acme/designXsystem';",
  'ignored.mjs': 'export const v = 1;',
};

describe('a build with the carrier setup', () => {
  let runs: LoaderRun[];

  // Only a build shows that the engine of Turbopack reads the pattern as V8 does.
  beforeAll(async () => {
    runs = await buildAndCountRuns("export { default } from './carrier.config';", {
      ...SELECTED,
      ...IGNORED,
    });
  }, BUILD_TEST_TIMEOUT);

  test('gives the StyleX loader only the modules that can use StyleX, one time each', () => {
    const modules = runs.filter(run => run.loader === 'stylex').map(run => run.module);

    expect(modules.sort()).toEqual(Object.keys(SELECTED).sort());
  });

  test('runs each loader of the user one time, after StyleX', () => {
    expect(loadersOf(runs, 'selected.mjs')).toEqual([
      'stylex',
      'user-same-glob',
      'user-other-glob',
      'user',
    ]);
    expect(loadersOf(runs, 'ignored.mjs')).toEqual(['user']);
  });
});
