import { spawnSync } from 'node:child_process';

import { describe, expect, test } from 'vitest';

import { BUILD_TEST_TIMEOUT, buildProject } from './build-project';
import type { BuildOptions, BuildResult, ProjectFiles } from './build-project';

const PLAIN_PAGE = 'export default function P() { return <p>page</p>; }';

const STYLED_PAGE = `
  import * as stylex from '@stylexjs/stylex';

  const styles = stylex.create({ root: { color: 'red' } });

  export default function P() { return <p {...stylex.props(styles.root)}>page</p>; }
`;

const projectWith = (page: string, turbopack = '{}'): ProjectFiles => ({
  'app/layout.js':
    'export default function L({ children }) { return <html><body>{children}</body></html>; }',
  'app/page.js': page,
  'next.config.ts': `
    import withStyleX from '../../../src/index';

    // This value stops the error of Next.js about a webpack config.
    export default withStyleX({ extractCSS: false })({
      turbopack: ${turbopack},
      typescript: { ignoreBuildErrors: true },
    });
  `,
});

const run = (files: ProjectFiles, options: BuildOptions): Promise<BuildResult> =>
  buildProject('carrier', files, result => result, options);

const WARNING = 'Next.js uses Turbopack now';

describe('the default export under Turbopack', () => {
  // Next.js 16 uses Turbopack with no flag.
  test.each(['no-flag', 'turbopack'] as const)(
    'warns in a build, and names each remedy: %s',
    async bundler => {
      const { succeeded, output } = await run(projectWith(PLAIN_PAGE), { bundler });

      expect(succeeded).toBe(true);
      expect(output).toContain(WARNING);
      expect(output).toContain('--webpack');
      expect(output).toContain('next({ webpack: true })');
      expect(output).toContain('@stylexswc/nextjs-plugin/turbopack');
    },
    BUILD_TEST_TIMEOUT
  );

  test(
    'a page with StyleX does not build without the compiler',
    async () => {
      const { succeeded, output } = await run(projectWith(STYLED_PAGE), { bundler: 'no-flag' });

      expect(output).toContain(WARNING);
      expect(succeeded).toBe(false);
      expect(output).toContain("Unexpected 'stylex.create' call at runtime");
    },
    BUILD_TEST_TIMEOUT
  );

  test(
    'says nothing if the project has its own rules for Turbopack',
    async () => {
      const rules = `{ rules: { '*.svg': { loaders: ['own-loader'], as: '*.js' } } }`;
      const result = await run(projectWith(PLAIN_PAGE, rules), { bundler: 'no-flag' });

      expect(result.succeeded).toBe(true);
      expect(result.output).not.toContain(WARNING);
    },
    BUILD_TEST_TIMEOUT
  );

  test(
    'says nothing in a build with webpack',
    async () => {
      const { succeeded, output } = await run(projectWith(PLAIN_PAGE), { bundler: 'webpack' });

      expect(succeeded).toBe(true);
      expect(output).not.toContain(WARNING);
    },
    BUILD_TEST_TIMEOUT
  );

  // This command compiles nothing, but it sets the variable of Turbopack.
  test(
    'says nothing in `next typegen`',
    async () => {
      const { succeeded, output } = await run(projectWith(PLAIN_PAGE), {
        bundler: 'no-flag',
        command: 'typegen',
      });

      expect(succeeded).toBe(true);
      expect(output).not.toContain(WARNING);
    },
    BUILD_TEST_TIMEOUT
  );
});

/** Runs the code in a new process, and gives all that the process prints. */
function outputOf(code: string, environment: Record<string, string>): string {
  const { stdout, stderr } = spawnSync(
    process.execPath,
    ['-e', `${code}; console.log('config read');`],
    {
      cwd: __dirname,
      encoding: 'utf8',
      env: { ...process.env, TURBOPACK: undefined, NEXT_RSPACK: undefined, ...environment },
    }
  );

  return stdout + stderr;
}

const READ_CONFIG = "require('../dist/index')()({})";

// `next()` of a custom server sets the variable of Turbopack if it gets no bundler.
test.each([
  ['a custom server in production', 'dev: false', { NODE_ENV: 'production' }, false],
  ['a custom server in development', 'dev: true', { NODE_ENV: 'development' }, true],
  [
    'a custom server in development with webpack',
    'dev: true, webpack: true',
    { NODE_ENV: 'development' },
    false,
  ],
  [
    'a custom server in development with Rspack',
    'dev: true',
    { NODE_ENV: 'development', NEXT_RSPACK: 'true' },
    false,
  ],
])('%s: { %s }', (_name, options, environment, isWarning) => {
  const output = outputOf(`require('next')({ ${options} }); ${READ_CONFIG}`, environment);

  expect(output).toContain('config read');
  expect(output.includes(WARNING)).toBe(isWarning);
});

// Each bundler then uses its own entry.
test.each([
  ['the entry for Turbopack is the outermost one', 'turbopack({})(webpack({})({}))'],
  ['the entry for webpack is the outermost one', 'webpack({})(turbopack({})({}))'],
  ['the carrier setup', "turbopack({ cssExtraction: 'carrier' })(webpack({})({}))"],
  [
    'the entry for webpack is in an earlier statement',
    'const config = webpack({})({}); turbopack({})(config)',
  ],
  [
    'the entry for webpack is in an earlier step of an async function',
    '(async () => { const config = webpack({})({}); await null; turbopack({})(config); })()',
  ],
])('a config with both entries gives no warning: %s', (_name, config) => {
  const output = outputOf(
    `const webpack = require('../dist/index'); const turbopack = require('../dist/turbopack'); ${config}`,
    { NODE_ENV: 'development', TURBOPACK: 'auto' }
  );

  expect(output).toContain('config read');
  expect(output).not.toContain(WARNING);
});

// Nothing compiles StyleX then. A config can import both entries and select one of them.
test.each([
  ['one time', READ_CONFIG],
  ['many times', `for (let i = 0; i < 100; i += 1) ${READ_CONFIG}`],
])(
  'a config that only imports the entry for Turbopack gives one warning, read %s',
  (_name, code) => {
    const output = outputOf(`require('../dist/turbopack'); ${code}`, {
      NODE_ENV: 'development',
      TURBOPACK: 'auto',
    });

    expect(output.split(WARNING)).toHaveLength(2);
  }
);
