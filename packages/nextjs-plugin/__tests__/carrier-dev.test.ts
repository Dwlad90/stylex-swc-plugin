/** The carrier setup in `next dev`. These tests load each page again, so they do not test HMR. */

import {
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
} from 'node:fs';
import path from 'node:path';

import { describe, expect, test, vi } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, developProject, withDevProject, writeFiles } from './build-project';
import type { DevServer, ProjectFiles } from './build-project';
import { BASE, PAGES_APP, marksIn, styled } from './carrier-project';
import { LOG_ENVIRONMENT, compilerRuns, logFileOf, takeLogOf, threadsOf } from './compile-log';

/** The first compile of a page is slow on a busy system. */
const PAGE = { timeout: 60_000, interval: 100 };

/** The CSS that a page of the server gives to the browser. */
async function cssOf({ address }: DevServer, route = '/'): Promise<string> {
  const html = await (await fetch(address + route)).text();
  const links = new Set(
    Array.from(html.matchAll(/href="([^"]+\.css[^"]*)"/g), ([, link = '']) =>
      link.replaceAll('&amp;', '&')
    )
  );
  const sheets = await Promise.all(
    Array.from(links, async link => (await fetch(new URL(link, address))).text())
  );

  return sheets.join('\n');
}

/** Waits until the sheet of a page has these marks. The CSS comes after the JavaScript. */
const waitForMarks = (server: DevServer, marks: number[], route?: string): Promise<void> =>
  vi.waitFor(async () => {
    expect(marksIn(await cssOf(server, route))).toEqual(marks);
  }, PAGE);

/** The names of the variables that the sheet uses, and of those that it sets. */
const variablesOf = (css: string): { used: string[]; set: string[] } => ({
  used: Array.from(css.matchAll(/var\((--[\w-]+)/g), ([, name = '']) => name).sort(),
  set: Array.from(css.matchAll(/(--[\w-]+)\s*:/g), ([, name = '']) => name),
});

/** The text of a file that the loaders watch. */
const watchedText = ({ projectDir }: DevServer, name: 'id' | 'stamp'): string =>
  readFileSync(path.join(projectDir, '.stylexswc', name), 'utf8');

const page = async ({ address }: DevServer, route = '/'): Promise<string> =>
  (await fetch(address + route)).text();

/**
 * Turbopack writes its disk cache only after some seconds of work. A small project can
 * have less work than that, and then its last compiles are never written.
 */
const WRITE_CACHE_SOON = { TURBO_ENGINE_SNAPSHOT_MIN_ACTIVE_TIME_MILLIS: '0' };

/**
 * Waits until the disk cache of Turbopack has the last compile. The server must run with
 * `LOG_ENVIRONMENT` and `WRITE_CACHE_SOON`.
 *
 * Turbopack writes the cache about 2 seconds after its work stops, and replaces the file
 * `CURRENT` at the end. If the server stops earlier, the next one runs each loader again.
 * A write in the first second can be one that started before the compile.
 */
async function waitForDiskCache(server: DevServer): Promise<void> {
  const cacheDir = path.join(server.projectDir, '.next', 'dev', 'cache', 'turbopack');
  const lastCompile = statSync(logFileOf(server.projectDir)).mtimeMs;

  await vi.waitFor(
    async () => {
      const times = globSync('*/CURRENT', { cwd: cacheDir }).map(
        file => statSync(path.join(cacheDir, file)).mtimeMs
      );

      // Turbopack does not always write after its last work, so each check gives it some more.
      await page(server);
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
    BUILD_TEST_TIMEOUT
  );

  test(
    'writes no change stamp after an edit that changes no style',
    async () => {
      const withText = (mark: number, text: string): string =>
        styled(mark).replace('{children}', text);

      await developProject(
        'carrier',
        { ...BASE, 'app/page.js': withText(1, 'first text') },
        async server => {
          await waitForMarks(server, [1]);

          const stamp = watchedText(server, 'stamp');

          writeFiles(server.projectDir, { 'app/page.js': withText(1, 'second text') });
          await vi.waitFor(async () => {
            expect(await page(server)).toContain('second text');
          }, PAGE);
          expect(watchedText(server, 'stamp')).toBe(stamp);

          writeFiles(server.projectDir, { 'app/page.js': withText(2, 'second text') });
          await waitForMarks(server, [2]);
          expect(watchedText(server, 'stamp')).not.toBe(stamp);
        }
      );
    },
    BUILD_TEST_TIMEOUT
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
          (await page(server)).matchAll(/src="([^"]+\.js[^"]*)"/g),
          ([, source = '']) => fetch(new URL(source, server.address)).then(body => body.text())
        );

        expect((await Promise.all(scripts)).join('\n')).toContain('refreshStylesheets');
      });
    },
    BUILD_TEST_TIMEOUT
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
        await vi.waitFor(async () => {
          expect(await page(server)).toContain('tokens.stylex.ts');
        }, PAGE);
        writeFiles(server.projectDir, { 'modules/tokens.stylex.ts': tokenFile(44, 'five') });
        await waitForMarks(server, [22, 44]);

        // The name of the package is a part of the names of the variables too.
        const namesOfPackage = variablesOf(await cssOf(server));

        writeFiles(server.projectDir, { 'package.json': '{ "name": "renamed-app" }' });
        await vi.waitFor(async () => {
          const names = variablesOf(await cssOf(server));

          expect(names.used).not.toEqual(namesOfPackage.used);
          expect(names.set).toEqual(expect.arrayContaining(names.used));
        }, PAGE);

        // The path is a part of the names of the variables, so the code and the sheet must
        // both change.
        const oldNames = variablesOf(await cssOf(server));

        renameSync(tokens, tokens.replace('.ts', '.js'));
        await vi.waitFor(async () => {
          const names = variablesOf(await cssOf(server));

          expect(names.used).not.toEqual(oldNames.used);
          expect(names.set).toEqual(expect.arrayContaining(names.used));
        }, PAGE);
        await waitForMarks(server, [22, 44]);
      });
    },
    BUILD_TEST_TIMEOUT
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
          // The loader also compiles a file of Next.js that has the text `sx`.
          const takeRuns = (): Record<string, number> =>
            compilerRuns(
              takeLogOf(projectDir).filter(({ compiled }) => compiled?.startsWith(projectDir))
            );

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
            await vi.waitFor(() => {
              expect(existsSync(path.join(projectDir, ...oldCache))).toBe(false);
            }, PAGE);
          });
          expect(takeRuns()).toEqual({});
          expect(existsSync(path.join(state, 'ledger'))).toBe(true);

          remove(state);
          await develop(async server => {
            // Next.js 16.4 also runs the loaders of the other route now, and 16.5 does not.
            await vi.waitFor(async () => {
              expect(marksIn(await cssOf(server))).toEqual(expect.arrayContaining([1, 2, 3]));
            }, PAGE);
            await waitForMarks(server, [1, 2, 3, 4], '/other');

            expect(takeRuns()).toEqual(ONE_RUN_EACH);

            // Turbopack can take the first sheet from its cache. An edit makes a new sheet, in
            // which the modules with no edit must stay.
            writeFiles(projectDir, { 'modules/client.js': styled(20, [], "'use client';") });
            await waitForMarks(server, [1, 3, 4, 20]);
          });
        },
        { ...LOG_ENVIRONMENT, ...WRITE_CACHE_SOON }
      );
    },
    BUILD_TEST_TIMEOUT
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
          await vi.waitFor(async () => {
            expect(watchedText(server, 'id')).not.toBe(lostId);
            // Next.js 16.5 runs only the loaders of a route that the browser requests.
            expect(marksIn(await cssOf(server, '/other'))).toContain(4);

            const css = await cssOf(server);

            // The sheet from before the edit does not have both.
            expect(css).toContain(expected.content);
            expect(marksIn(css)).toEqual([1, 3, 4, expected.clientMark]);
          }, PAGE);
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
    BUILD_TEST_TIMEOUT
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
    BUILD_TEST_TIMEOUT
  );
});
