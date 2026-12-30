/** The carrier setup in `next dev`. These tests load each page again, so they do not test HMR. */

import {
  cpSync,
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
} from 'node:fs';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import { describe, expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { assertBuilt, developProject, withDevProject, writeFiles } from './build-project';
import type { DevServer, ProjectFiles } from './build-project';
import { BASE, LAYOUT, PAGES_APP, emittedCss, marksIn, styled } from './carrier-project';
import { LOG_ENVIRONMENT, compilerRuns, logFileOf, takeLogOf, threadsOf } from './compile-log';
import { DEV_TEST_TIMEOUT, cssOf, pageOf, waitFor, waitForMarks } from './served-styles';

/** The names of the variables that the sheet uses, and of those that it sets. */
const variablesOf = (css: string): { used: string[]; set: string[] } => ({
  used: Array.from(css.matchAll(/var\((--[\w-]+)/g), ([, name = '']) => name).sort(),
  set: Array.from(css.matchAll(/(--[\w-]+)\s*:/g), ([, name = '']) => name),
});

/** The text of a file that the loaders watch. */
const watchedText = ({ projectDir }: DevServer, name: 'id' | 'stamp'): string =>
  readFileSync(path.join(projectDir, '.stylexswc', name), 'utf8');

/**
 * What `waitForDiskCache` needs. Turbopack writes its disk cache only after some seconds of
 * work. A small project can have less work than that, and then its last compiles are never
 * written.
 */
const CACHE_ENVIRONMENT = {
  ...LOG_ENVIRONMENT,
  TURBO_ENGINE_SNAPSHOT_MIN_ACTIVE_TIME_MILLIS: '0',
};

/**
 * Waits until the disk cache of Turbopack has the last compile. The server must run with
 * `CACHE_ENVIRONMENT`.
 *
 * Turbopack writes the cache about 2 seconds after its work stops, and replaces the file
 * `CURRENT` at the end. If the server stops earlier, the next one runs each loader again.
 * A write in the first second can be one that started before the compile.
 */
async function waitForDiskCache(server: DevServer): Promise<void> {
  const cacheDir = path.join(server.projectDir, '.next', 'dev', 'cache', 'turbopack');
  const lastCompile = statSync(logFileOf(server.projectDir)).mtimeMs;

  await waitFor(
    'write of the disk cache of Turbopack',
    async () => {
      const times = globSync('*/CURRENT', { cwd: cacheDir }).map(
        file => statSync(path.join(cacheDir, file)).mtimeMs
      );

      // Turbopack does not always write after its last work, so each check gives it some more.
      await pageOf(server);
      expect(Math.max(0, ...times)).toBeGreaterThan(lastCompile + 1000);
    },
    { timeout: 40_000, interval: 3000 }
  );
}

/** The runs of the compiler for `APP`, which has two files with the name `page.js`. */
const ONE_RUN_EACH = { 'client.js': 1, 'page.js': 2, 'server-only.js': 1 };

const APP: ProjectFiles = {
  ...BASE,
  'app/page.js': styled(1, ['../modules/client', '../modules/server-only']),
  'app/other/page.js': styled(4),
  'modules/client.js': styled(2, [], "'use client';"),
  'modules/server-only.js': styled(3),
};

/** A token file whose constant gives a mark, and whose variables have a value to find. */
const tokenFile = (mark: number, color: string, imports = ''): string =>
  [
    "import * as stylex from '@stylexjs/stylex';",
    imports,
    `export const constants = stylex.defineConsts({ top: '${mark}' });`,
    `export const tokens = stylex.defineVars({ ink: '${color}' });`,
    `export const theme = stylex.createTheme(tokens, { ink: '${color}-theme' });`,
  ].join('\n');

/** A module that uses a token file only in `stylex.create`. */
const withTokens = (specifier: string): string =>
  [
    "import * as stylex from '@stylexjs/stylex';",
    `import { constants, tokens } from ${JSON.stringify(specifier)};`,
    'const styles = stylex.create({ root: { color: tokens.ink, zIndex: constants.top } });',
    'export const props = stylex.props(styles.root);',
  ].join('\n');

describe.concurrent('the carrier setup in next dev', () => {
  test(
    'gives the styles of the App Router, and follows each edit',
    async () => {
      await developProject('carrier', APP, async server => {
        await waitForMarks(server, [1, 2, 3]);
        expect(await cssOf(server)).toContain('.own-content');

        // A route that opens later, with no new start.
        await waitForMarks(server, [1, 2, 3, 4], '/other');

        writeFiles(server.projectDir, { 'modules/client.js': styled(20, [], "'use client';") });
        await waitForMarks(server, [1, 3, 4, 20]);

        // No loader runs on these two files now, and their old styles must not stay.
        writeFiles(server.projectDir, {
          'app/page.js': styled(5, ['../modules/client']),
          'modules/client.js': "'use client';\nexport default function C() { return null; }",
        });
        rmSync(path.join(server.projectDir, 'modules', 'server-only.js'));
        await waitForMarks(server, [4, 5]);

        // The text from before comes back.
        writeFiles(server.projectDir, { 'modules/client.js': styled(20, [], "'use client';") });
        await waitForMarks(server, [4, 5, 20]);
      });
    },
    DEV_TEST_TIMEOUT
  );

  test(
    'writes no change stamp after an edit that changes no style',
    async () => {
      const withText = (mark: number, text: string): string =>
        styled(mark).replace('{children}', text);

      await withDevProject(
        'carrier',
        { ...BASE, 'app/page.js': withText(1, 'first text') },
        (_projectDir, develop) =>
          develop(async server => {
            await waitForMarks(server, [1]);

            const stamp = watchedText(server, 'stamp');

            writeFiles(server.projectDir, { 'app/page.js': withText(1, 'second text') });
            await waitFor('page with the second text', async () => {
              expect(await pageOf(server)).toContain('second text');
            });
            // The page can come before the last loader ran. Turbopack writes its cache only
            // after all work stops.
            await waitForDiskCache(server);
            expect(watchedText(server, 'stamp')).toBe(stamp);

            writeFiles(server.projectDir, { 'app/page.js': withText(2, 'second text') });
            await waitForMarks(server, [2]);
            expect(watchedText(server, 'stamp')).not.toBe(stamp);
          }),
        CACHE_ENVIRONMENT
      );
    },
    DEV_TEST_TIMEOUT
  );

  test(
    'gives the styles of the Pages Router, with no app directory',
    async () => {
      const files: ProjectFiles = {
        // A longer name shows that the plugin knows the `pageExtensions` of the user.
        'settings.json': JSON.stringify({ pageExtensions: ['page.js'] } satisfies Settings),
        'pages/_app.page.js': PAGES_APP,
        'pages/index.page.js': styled(1, ['../modules/shared']),
        'pages/later.page.js': styled(3),
        'modules/shared.js': styled(2),
      };

      await developProject('carrier', files, async server => {
        await waitForMarks(server, [1, 2]);
        await waitForMarks(server, [1, 2, 3], '/later');

        writeFiles(server.projectDir, { 'modules/shared.js': styled(20) });
        await waitForMarks(server, [1, 3, 20]);
        expect(existsSync(path.join(server.projectDir, 'app'))).toBe(false);

        // The browser gets the code that corrects the first load of a page.
        const scripts = Array.from(
          (await pageOf(server)).matchAll(/src="([^"]+\.js[^"]*)"/g),
          ([, source = '']) => fetch(new URL(source, server.address)).then(body => body.text())
        );

        expect((await Promise.all(scripts)).join('\n')).toContain('refreshStylesheets');
      });
    },
    DEV_TEST_TIMEOUT
  );

  test(
    'gives an edit of a shared module to the routes of both routers',
    async () => {
      const files: ProjectFiles = {
        ...BASE,
        // With this feature, Next.js sometimes keeps the old page on a busy system, also with
        // no StyleX in the project.
        'settings.json': JSON.stringify({ serverFastRefresh: false } satisfies Settings),
        'app/page.js': `export { default } from '../modules/shared';\n${styled(1).replace('default ', '')}`,
        'pages/_app.js': "import '../app/carrier.css';\nexport { default } from 'next/app';",
        'pages/legacy.js': `export { default } from '../modules/shared';\n${styled(2).replace('default ', '')}`,
        'modules/shared.js': styled(3),
      };

      await developProject('carrier', files, async server => {
        await waitForMarks(server, [1, 3]);
        await waitForMarks(server, [1, 2, 3], '/legacy');

        writeFiles(server.projectDir, { 'modules/shared.js': styled(30) });
        await waitForMarks(server, [1, 2, 30]);
        await waitForMarks(server, [1, 2, 30], '/legacy');

        const newClass = /\.([\w-]+)\s*\{\s*z-index:\s*30/.exec(await cssOf(server))?.[1];

        expect(newClass).toBeDefined();
        // Each router compiles the module for itself. The sheet is new after the first
        // compile, so a page can have the old class for a moment.
        for (const route of ['/', '/legacy']) {
          await waitFor(`new class on ${route}`, async () => {
            expect(await pageOf(server, route)).toContain(newClass);
          });
        }
      });
    },
    DEV_TEST_TIMEOUT
  );

  // No page imports the module when it comes back, so no loader runs on it. Only the loader
  // of the stylesheet can see that the file is there again.
  test(
    'gives the rule of a deleted module again when the same text comes back',
    async () => {
      const deleted = { 'modules/deleted.js': styled(2) };
      const files: ProjectFiles = {
        ...BASE,
        ...deleted,
        'app/page.js': styled(1, ['../modules/deleted']),
      };

      await developProject('carrier', files, async server => {
        await waitForMarks(server, [1, 2]);

        writeFiles(server.projectDir, { 'app/page.js': styled(10) });
        rmSync(path.join(server.projectDir, 'modules', 'deleted.js'));
        await waitForMarks(server, [10]);

        writeFiles(server.projectDir, deleted);
        await waitForMarks(server, [2, 10]);
        expect(await cssOf(server)).toContain('.own-content');
      });
    },
    DEV_TEST_TIMEOUT
  );

  test(
    'gives one warning if no module imports the stylesheet, and none after the correction',
    async () => {
      const files: ProjectFiles = {
        ...APP,
        'app/layout.js': LAYOUT.replace("import './carrier.css';", ''),
      };

      await withDevProject('carrier', files, async (projectDir, develop) => {
        const warning =
          /No compiled page has the StyleX stylesheet.*carrier\.css in your root layout/g;

        await develop(async server => {
          await pageOf(server);
          await waitFor('warning', () => {
            expect(server.warningsOf()).toMatch(warning);
          });

          writeFiles(projectDir, { 'app/layout.js': LAYOUT });
          await waitForMarks(server, [1, 2, 3]);
          expect(server.warningsOf().match(warning)).toHaveLength(1);
        });

        // More than the time of two checks.
        await develop(async server => {
          await waitForMarks(server, [1, 2, 3]);
          await wait(25_000);
          expect(server.warningsOf()).not.toMatch(warning);
        });
      });
    },
    DEV_TEST_TIMEOUT
  );

  // A build also deletes its own state here, and this must not be the state of dev.
  test(
    'keeps all styles when a build runs in the same project',
    async () => {
      const files: ProjectFiles = {
        ...APP,
        'settings.json': JSON.stringify({ cleanBeforeBuild: true } satisfies Settings),
      };

      await withDevProject('carrier', files, (projectDir, develop, build) =>
        develop(async server => {
          await waitForMarks(server, [1, 2, 3]);

          const id = watchedText(server, 'id');
          const result = await build();

          assertBuilt(result);
          expect(marksIn(emittedCss(result))).toEqual([1, 2, 3, 4]);
          expect(marksIn(await cssOf(server))).toEqual([1, 2, 3]);

          // The new sheet must have the modules that have no edit too.
          writeFiles(projectDir, { 'modules/client.js': styled(20, [], "'use client';") });
          await waitForMarks(server, [1, 3, 20]);
          // A lost ledger gets a new id, and its styles come back only after more work.
          expect(watchedText(server, 'id')).toBe(id);
        })
      );
    },
    DEV_TEST_TIMEOUT
  );

  test(
    'gives the rules of token files that only stylex.create uses, and follows their edits',
    async () => {
      const files: ProjectFiles = {
        ...BASE,
        'app/page.js': [
          "import { props as a } from '../modules/card';",
          "import { props as b } from 'ui/button';",
          'export default function P() { return <main {...a}><p {...b} /></main>; }',
        ].join('\n'),
        'modules/card.tsx': withTokens('./tokens.stylex'),
        'modules/tokens.stylex.ts': tokenFile(11, 'one'),
        'node_modules/ui/package.json':
          '{ "name": "ui", "version": "1.0.0", "sideEffects": false }',
        'node_modules/ui/button.js': withTokens('./tokens.stylex.js'),
        'node_modules/ui/tokens.stylex.js': tokenFile(
          22,
          'two',
          "import { deep } from './deep.stylex.js';\nexport const more = stylex.defineVars({ a: deep.ink });"
        ),
        // Only a token file imports this one.
        'node_modules/ui/deep.stylex.js':
          "import * as stylex from '@stylexjs/stylex';\nexport const deep = stylex.defineVars({ ink: 'three' });",
      };

      await developProject('carrier', files, async server => {
        const tokens = path.join(server.projectDir, 'modules', 'tokens.stylex.ts');

        await waitForMarks(server, [11, 22]);

        const css = await cssOf(server);

        for (const color of ['one', 'one-theme', 'two', 'two-theme', 'three']) {
          expect(css).toMatch(new RegExp(`:\\s*${color}\\s*[;}]`));
        }

        writeFiles(server.projectDir, { 'modules/tokens.stylex.ts': tokenFile(33, 'four') });
        await waitForMarks(server, [22, 33]);
        expect(await cssOf(server)).toMatch(/:\s*four\s*[;}]/);

        // An error must not stay after its correction.
        writeFiles(server.projectDir, {
          'modules/tokens.stylex.ts': "import '@stylexjs/stylex'; (",
        });
        await waitFor('page with the error of the token file', async () => {
          expect(await pageOf(server)).toContain('tokens.stylex.ts');
        });
        writeFiles(server.projectDir, { 'modules/tokens.stylex.ts': tokenFile(44, 'five') });
        await waitForMarks(server, [22, 44]);

        // The name of the package is a part of the names of the variables too.
        const namesOfPackage = variablesOf(await cssOf(server));

        writeFiles(server.projectDir, { 'package.json': '{ "name": "renamed-app" }' });
        await waitFor('new name of the package in the variables', async () => {
          const names = variablesOf(await cssOf(server));

          expect(names.used).not.toEqual(namesOfPackage.used);
          expect(names.set).toEqual(expect.arrayContaining(names.used));
        });

        // The path is a part of the names of the variables, so the code and the sheet must
        // both change.
        const oldNames = variablesOf(await cssOf(server));

        renameSync(tokens, tokens.replace('.ts', '.js'));
        await waitFor('new name of the token file in the variables', async () => {
          const names = variablesOf(await cssOf(server));

          expect(names.used).not.toEqual(oldNames.used);
          expect(names.set).toEqual(expect.arrayContaining(names.used));
        });
        await waitForMarks(server, [22, 44]);
      });
    },
    DEV_TEST_TIMEOUT
  );

  test(
    'gives all styles after the ledger is lost and the cache of Turbopack stays',
    async () => {
      const oldCache = ['.next', 'dev', 'cache', 'turbopack', 'v0.0.0-old'];

      await withDevProject(
        'carrier',
        APP,
        async (projectDir, develop) => {
          const state = path.join(projectDir, '.next', 'dev', 'cache', 'stylexswc');
          // After a server stops, Next.js reads the config again in a separate process, which
          // can write into this directory.
          const remove = (directory: string): void => {
            rmSync(directory, { recursive: true, maxRetries: 5 });
          };
          // Next.js has a large file with the text `sx`, which must not get to the compiler.
          const takeRuns = (): Record<string, number> => compilerRuns(takeLogOf(projectDir));

          await develop(async server => {
            await waitForMarks(server, [1, 2, 3]);
            await waitForMarks(server, [1, 2, 3, 4], '/other');
            await waitForDiskCache(server);
          });
          expect(takeRuns()).toEqual(ONE_RUN_EACH);

          // This shows that the cache is good: no loader runs. Without the compile memo, each
          // run would compile. Turbopack removes the caches of its old versions, and the state
          // of this plugin must not be one of them.
          remove(path.join(state, 'compile'));
          mkdirSync(path.join(projectDir, ...oldCache), { recursive: true });
          await develop(async server => {
            await waitForMarks(server, [1, 2, 3, 4]);
            await waitFor('removal of the old cache', () => {
              expect(existsSync(path.join(projectDir, ...oldCache))).toBe(false);
            });
          });
          expect(takeRuns()).toEqual({});
          expect(existsSync(path.join(state, 'ledger'))).toBe(true);

          remove(state);
          await develop(async server => {
            // Next.js 16.4 also runs the loaders of the other route now, and 16.5 does not.
            await waitFor('sheet with the styles of the first route', async () => {
              expect(marksIn(await cssOf(server))).toEqual(expect.arrayContaining([1, 2, 3]));
            });
            await waitForMarks(server, [1, 2, 3, 4], '/other');

            expect(takeRuns()).toEqual(ONE_RUN_EACH);

            // Turbopack can take the first sheet from its cache. An edit makes a new sheet, in
            // which the modules with no edit must stay.
            writeFiles(projectDir, { 'modules/client.js': styled(20, [], "'use client';") });
            await waitForMarks(server, [1, 3, 4, 20]);
          });
        },
        CACHE_ENVIRONMENT
      );
    },
    DEV_TEST_TIMEOUT
  );

  // The copy of the cache is what stays if the second server stops before Turbopack saves it.
  test(
    'gives the styles of a restored text when the cache of Turbopack is older than the ledger',
    async () => {
      const shared = (mark: number): ProjectFiles => ({ 'modules/shared.js': styled(mark) });

      await withDevProject(
        'carrier',
        { ...BASE, ...shared(2), 'app/page.js': styled(1, ['../modules/shared']) },
        async (projectDir, develop) => {
          const cache = path.join(projectDir, '.next', 'dev', 'cache', 'turbopack');
          const copy = path.join(projectDir, 'old-cache');

          await develop(async server => {
            await waitForMarks(server, [1, 2]);
            await waitForDiskCache(server);
          });
          cpSync(cache, copy, { recursive: true });

          writeFiles(projectDir, shared(20));
          await develop(server => waitForMarks(server, [1, 20]));

          rmSync(cache, { recursive: true, maxRetries: 5 });
          renameSync(copy, cache);
          writeFiles(projectDir, shared(2));
          await develop(async server => {
            await waitForMarks(server, [1, 2]);
            expect(await cssOf(server)).toContain('.own-content');
          });
        },
        CACHE_ENVIRONMENT
      );
    },
    DEV_TEST_TIMEOUT
  );

  test(
    'gives all styles after the ledger is deleted while the server runs',
    async () => {
      await developProject('carrier', APP, async server => {
        const state = path.join('.next', 'dev', 'cache', 'stylexswc');
        /** Deletes the state, makes an edit, and waits for all styles. */
        const loseLedger = async (
          directories: string[],
          edit: ProjectFiles,
          expected: { clientMark: number; content: string }
        ): Promise<void> => {
          const lostId = watchedText(server, 'id');

          for (const directory of directories) {
            rmSync(path.join(server.projectDir, directory), { recursive: true, maxRetries: 5 });
          }

          writeFiles(server.projectDir, edit);
          await waitFor('complete sheet after the ledger was lost', async () => {
            expect(watchedText(server, 'id')).not.toBe(lostId);
            // Next.js 16.5 runs only the loaders of a route that the browser requests.
            expect(marksIn(await cssOf(server, '/other'))).toContain(4);

            const css = await cssOf(server);

            // The sheet from before the edit does not have both.
            expect(css).toContain(expected.content);
            expect(marksIn(css)).toEqual([1, 3, 4, expected.clientMark]);
          });
        };

        await waitForMarks(server, [1, 2, 3]);
        await waitForMarks(server, [1, 2, 3, 4], '/other');

        const clientFile = (mark: number): ProjectFiles => ({
          'modules/client.js': styled(mark, [], "'use client';"),
        });

        await loseLedger([state], clientFile(20), { clientMark: 20, content: '.own-content' });
        // Only the loader of the carrier runs after this edit.
        await loseLedger(
          [state],
          { 'app/carrier.css': '.new-content { color: red; }' },
          { clientMark: 20, content: '.new-content' }
        );
        // The files that the loaders watch are deleted too.
        await loseLedger([state, '.stylexswc'], clientFile(21), {
          clientMark: 21,
          content: '.new-content',
        });
      });
    },
    DEV_TEST_TIMEOUT
  );

  test.each([undefined, 'forceWorkerThreads'] as const)(
    'gives the styles of 200 modules that compile together, with the loader runtime %s',
    async loaderRuntime => {
      const marks = Array.from({ length: 200 }, (_, index) => index + 1);
      const files: ProjectFiles = {
        ...BASE,
        'settings.json': JSON.stringify({ loaderRuntime } satisfies Settings),
        'app/page.js': [
          ...marks.map(mark => `import '../many/${mark}';`),
          'export default function P() { return null; }',
        ].join('\n'),
        ...Object.fromEntries(marks.map(mark => [`many/${mark}.js`, styled(mark)])),
      };

      await withDevProject(
        'carrier',
        files,
        async (projectDir, develop) => {
          await develop(server => waitForMarks(server, marks));
          expect(threadsOf(takeLogOf(projectDir))).toEqual(
            new Set([loaderRuntime === undefined ? 'main' : 'worker'])
          );
        },
        LOG_ENVIRONMENT
      );
    },
    DEV_TEST_TIMEOUT
  );
});
