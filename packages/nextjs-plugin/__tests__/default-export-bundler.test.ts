import { execFileSync } from 'node:child_process';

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

/** Reads the config in a new process after `prepare`, and gives all that the process prints. */
function outputOfConfig(prepare: string, environment: Record<string, string>): string {
  const script = `${prepare}; require('../dist/index')()({}); console.log('config read');`;

  return execFileSync('/bin/sh', ['-c', '"$0" -e "$1" 2>&1', process.execPath, script], {
    cwd: __dirname,
    encoding: 'utf8',
    env: { ...process.env, TURBOPACK: undefined, NEXT_RSPACK: undefined, ...environment },
  });
}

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
  const output = outputOfConfig(`require('next')({ ${options} })`, environment);

  expect(output).toContain('config read');
  expect(output.includes(WARNING)).toBe(isWarning);
});
