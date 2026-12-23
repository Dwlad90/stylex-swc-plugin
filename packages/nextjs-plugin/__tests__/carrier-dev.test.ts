/** The carrier setup in `next dev`. These tests load each page again, so they do not test HMR. */

import { existsSync, readFileSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, test, vi } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, developProject, writeFiles } from './build-project';
import type { DevServer, ProjectFiles } from './build-project';
import { BASE, marksIn, styled } from './carrier-project';

/** The first compile of a page is slow on a busy system. */
const PAGE = { timeout: 20_000, interval: 100 };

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

const stampOf = ({ projectDir }: DevServer): string =>
  readFileSync(path.join(projectDir, '.stylexswc', 'stamp'), 'utf8');

const page = async ({ address }: DevServer, route = '/'): Promise<string> =>
  (await fetch(address + route)).text();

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

          const stamp = stampOf(server);

          writeFiles(server.projectDir, { 'app/page.js': withText(1, 'second text') });
          await vi.waitFor(async () => {
            expect(await page(server)).toContain('second text');
          }, PAGE);
          expect(stampOf(server)).toBe(stamp);

          writeFiles(server.projectDir, { 'app/page.js': withText(2, 'second text') });
          await waitForMarks(server, [2]);
          expect(stampOf(server)).not.toBe(stamp);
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
        'pages/_app.page.js':
          "import '@stylexswc/turbopack-plugin/stylex.css';\nexport default function A({ Component }) { return <Component />; }",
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
});
