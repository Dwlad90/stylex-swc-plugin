import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { describe, expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, buildProject } from './build-project';
import type { BuildEnvironment, BuildResult, ProjectFiles } from './build-project';
import { BASE, emittedCss, marksIn, styled } from './carrier-project';

const PRELOAD = pathToFileURL(path.join(__dirname, '__fixtures__', 'log-compiles.mjs')).href;

const ENVIRONMENT: BuildEnvironment = { NODE_OPTIONS: `--import ${PRELOAD}` };

/** Without the cache of Turbopack, each build runs each loader. */
const settings = (more: Settings = {}): string =>
  JSON.stringify({ turbopackCache: false, ...more } satisfies Settings);

const FILES: ProjectFiles = {
  ...BASE,
  'settings.json': settings(),
  'app/page.js': `import '../modules/client';\n${styled(1, ['../modules/shared', '../modules/skipped', '../modules/plain'])}`,
  'app/edge/route.js':
    "import '../../modules/shared';\nexport const runtime = 'edge';\nexport const GET = () => new Response('');",
  // The server, the client and the edge runtime each compile `shared`.
  'modules/client.js': styled(2, ['./shared'], "'use client';"),
  'modules/shared.js': styled(3),
  'modules/skipped.js': "import './after-skipped';\nexport const v = '@stylexjs/stylex';",
  'modules/after-skipped.js': styled(4),
  'modules/plain.js': 'export const v = 1;',
};

interface LogEntry {
  compiled?: string;
  package?: string;
  thread?: string;
}

/** Reads and removes the log of a good build, so that the next build starts a new one. */
function takeLog({ projectDir, succeeded, output }: BuildResult): LogEntry[] {
  if (!succeeded) {
    throw new Error(output);
  }

  const file = path.join(projectDir, 'compiles.log');
  const lines = existsSync(file) ? readFileSync(file, 'utf8').trim().split('\n') : [];

  rmSync(file, { force: true });

  return lines.map(line => JSON.parse(line) as LogEntry);
}

/** How many times the compiler ran on each file. */
function compilerRuns(log: LogEntry[]): Record<string, number> {
  const runs: Record<string, number> = {};

  for (const { compiled } of log) {
    if (compiled !== undefined) {
      const name = path.basename(compiled);

      runs[name] = (runs[name] ?? 0) + 1;
    }
  }

  return runs;
}

const ONE_RUN_EACH = {
  'page.js': 1,
  'client.js': 1,
  'shared.js': 1,
  'after-skipped.js': 1,
  'gather.js': 1,
  // One run shows that `exclude` skips the file, and one gives its imports.
  'skipped.js': 2,
};
/** The compiler reads the imports of these files in each build. */
const NOT_SAVED = {
  'plain.js': 1,
  'route.js': 1,
  'layout.js': 1,
  // The alias of the config makes this file a part of the application.
  'stylex-runtime.js': 1,
};

describe('the compile memo', () => {
  test(
    'gives one compiler run for each module, and none for a module that did not change',
    async () => {
      await buildProject(
        'carrier',
        FILES,
        async first => {
          const memo = path.join(first.projectDir, '.next', 'cache', 'stylexswc');
          const log = takeLog(first);
          const css = emittedCss(first);

          expect(marksIn(css)).toEqual([1, 2, 3, 4]);
          expect(compilerRuns(log)).toEqual({ ...ONE_RUN_EACH, ...NOT_SAVED });

          const packages = log.map(entry => entry.package ?? '').join('\n');

          expect(packages).toContain('@stylexswc/rs-compiler');
          expect(packages).not.toMatch(/glob|match|postcss/);

          const second = await first.rebuild();

          expect(compilerRuns(takeLog(second))).toEqual({ ...NOT_SAVED, 'skipped.js': 1 });
          expect(emittedCss(second)).toBe(css);

          rmSync(memo, { recursive: true });

          const third = await first.rebuild();

          expect(compilerRuns(takeLog(third))).toEqual({ ...ONE_RUN_EACH, ...NOT_SAVED });
          expect(emittedCss(third)).toBe(css);
        },
        ENVIRONMENT
      );
    },
    3 * BUILD_TEST_TIMEOUT
  );

  // This shows what the other tests prove: without the memo, the server, the client,
  // the edge runtime and the stylesheet each compile the shared module.
  test(
    'is not used when the compiler can give warnings, so each context compiles',
    async () => {
      await buildProject(
        'carrier',
        { ...FILES, 'settings.json': settings({ propertyValidationMode: 'warn' }) },
        result => {
          const runs = compilerRuns(takeLog(result));

          expect(runs['shared.js']).toBeGreaterThanOrEqual(4);
          expect(marksIn(emittedCss(result))).toEqual([1, 2, 3, 4]);
        },
        ENVIRONMENT
      );
    },
    BUILD_TEST_TIMEOUT
  );

  test(
    'is not used after cleanBeforeBuild',
    async () => {
      await buildProject(
        'carrier',
        FILES,
        async first => {
          takeLog(first);
          writeFileSync(
            path.join(first.projectDir, 'settings.json'),
            settings({ cleanBeforeBuild: true })
          );

          const second = await first.rebuild();

          expect(compilerRuns(takeLog(second))).toEqual({ ...ONE_RUN_EACH, ...NOT_SAVED });
          expect(marksIn(emittedCss(second))).toEqual([1, 2, 3, 4]);
        },
        ENVIRONMENT
      );
    },
    2 * BUILD_TEST_TIMEOUT
  );

  test(
    'gives one compiler run for each module when the loaders run in worker threads',
    async () => {
      await buildProject(
        'carrier',
        { ...FILES, 'settings.json': settings({ loaderRuntime: 'forceWorkerThreads' }) },
        result => {
          const log = takeLog(result);

          expect(new Set(log.flatMap(({ thread }) => thread ?? []))).toEqual(new Set(['worker']));
          expect(compilerRuns(log)).toEqual({ ...ONE_RUN_EACH, ...NOT_SAVED });
          expect(marksIn(emittedCss(result))).toEqual([1, 2, 3, 4]);
        },
        ENVIRONMENT
      );
    },
    BUILD_TEST_TIMEOUT
  );
});
