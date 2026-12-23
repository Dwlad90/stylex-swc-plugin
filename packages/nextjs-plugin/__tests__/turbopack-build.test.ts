import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

import { afterAll, beforeAll, describe, expect, test } from 'vitest';

const FIXTURE = path.join(__dirname, '__fixtures__', 'content-condition');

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

const MODULES = { ...SELECTED, ...IGNORED };

interface LoaderRun {
  loader: string;
  module: string;
}

/** Each run of a loader on a module of the lists above, in the order of the build. */
let runs: LoaderRun[];
let projectDir: string;

// Only a build shows that the engine of Turbopack reads the pattern as V8 does.
beforeAll(async () => {
  // The project must be inside this package, so that Next.js is found from it.
  projectDir = mkdtempSync(path.join(path.dirname(FIXTURE), '.build-'));
  cpSync(FIXTURE, projectDir, { recursive: true });
  mkdirSync(path.join(projectDir, 'app'));

  for (const [name, text] of Object.entries(MODULES)) {
    writeFileSync(path.join(projectDir, name), text);
  }

  const names = Object.keys(MODULES);

  writeFileSync(
    path.join(projectDir, 'app', 'layout.js'),
    'export default function L({ children }) { return <html><body>{children}</body></html>; }'
  );
  writeFileSync(
    path.join(projectDir, 'app', 'page.js'),
    [
      ...names.map((name, index) => `import { v as v${index} } from '../${name}';`),
      `export default function P() { return <p>{[${names.map((_n, index) => `v${index}`).join()}].length}</p>; }`,
    ].join('\n')
  );

  await promisify(execFile)(
    process.execPath,
    [require.resolve('next/dist/bin/next'), 'build', '--turbopack'],
    {
      cwd: projectDir,
      // Less than the time limit of this hook, so that no build stays behind.
      timeout: 110_000,
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: '1',
        NODE_ENV: 'production',
      },
    }
  );

  runs = readFileSync(path.join(projectDir, 'runs.log'), 'utf8')
    .split('\n')
    .map(line => {
      const [loader = '', module = ''] = line.split(' ');

      return { loader, module };
    })
    .filter(({ module }) => module in MODULES);
}, 120_000);

afterAll(() => {
  rmSync(projectDir, { recursive: true, force: true });
});

const loadersOf = (name: string): string[] =>
  runs.filter(run => run.module === name).map(run => run.loader);

describe('a build with the carrier setup', () => {
  test('gives the StyleX loader only the modules that can use StyleX, one time each', () => {
    const modules = runs.filter(run => run.loader === 'stylex').map(run => run.module);

    expect(modules.sort()).toEqual(Object.keys(SELECTED).sort());
  });

  test('runs each loader of the user one time, after StyleX', () => {
    expect(loadersOf('selected.mjs')).toEqual([
      'stylex',
      'user-same-glob',
      'user-other-glob',
      'user',
    ]);
    expect(loadersOf('ignored.mjs')).toEqual(['user']);
  });
});
