/** The options `carrierContent` and `transformCss` in a real build and in `next dev`. */

import { describe, expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, developProject, writeFiles } from './build-project';
import type { ProjectFiles } from './build-project';
import { BASE, buildWith, marksIn, onlySheetOf, styled } from './carrier-project';
import { DEV_TEST_TIMEOUT, cssOf, waitFor, waitForMarks } from './served-styles';

/** Adds a number to each mark, so a test can see that the function ran. */
const addToMarks = (number: number): string =>
  `css.replace(/z-index:(\\d+)/g, (_, mark) => 'z-index:' + (Number(mark) + ${number}))`;

const FILES: ProjectFiles = {
  ...BASE,
  'app/page.js': styled(1, ['../modules/shared', '@my-org/ui', '@my-org/icons', 'my-org']),
  'modules/shared.js': styled(2),
  'node_modules/@my-org/ui/package.json': '{ "name": "@my-org/ui" }',
  'node_modules/@my-org/ui/index.js': styled(3),
  'node_modules/@my-org/icons/package.json': '{ "name": "@my-org/icons" }',
  'node_modules/@my-org/icons/index.js': styled(4),
  // The glob does not select this one, which has no style.
  'node_modules/my-org/package.json': '{ "name": "my-org" }',
  'node_modules/my-org/index.js': 'export default 1;',
  'transform.mjs': `export default async css => ${addToMarks(100)};`,
};

const SETTINGS: Settings = {
  carrierContent: '@layer reset, stylex;',
  extractionPackages: ['@my-org/*'],
  transformCss: './transform.mjs',
};

describe.concurrent('carrierContent and transformCss', () => {
  // The build also has the check for missing styles, which must accept a changed sheet.
  test(
    'change the sheet of a build, also after an edit of the module with a warm cache',
    () =>
      buildWith('turbopack', FILES, SETTINGS, async first => {
        const css = onlySheetOf(first);
        const places = ['.own-content', '@layer', 'z-index'].map(text => css.indexOf(text));

        expect(marksIn(css)).toEqual([101, 102, 103, 104]);
        expect(css).toMatch(/@layer reset,\s*stylex/);
        expect(places).not.toContain(-1);
        expect(places).toEqual([...places].sort((a, b) => a - b));

        writeFiles(first.projectDir, {
          'transform.mjs': `export default css => Buffer.from(${addToMarks(200)});`,
        });
        expect(marksIn(onlySheetOf(await first.rebuild()))).toEqual([201, 202, 203, 204]);
      }),
    2 * BUILD_TEST_TIMEOUT
  );

  test(
    'an error of the module stops the build, and the message names the module',
    () =>
      buildWith(
        'turbopack',
        { ...FILES, 'transform.mjs': "export default () => { throw new Error('no sheet'); };" },
        SETTINGS,
        ({ output, succeeded }) => {
          expect(succeeded).toBe(false);
          expect(output).toMatch(/transformCss module \S*transform\.mjs failed/);
          expect(output).toContain('no sheet');
        }
      ),
    BUILD_TEST_TIMEOUT
  );

  test(
    'a module that changes the class names stops the build, and the message tells it',
    () =>
      buildWith(
        'turbopack',
        { ...FILES, 'transform.cjs': "module.exports = css => css.replace(/\\.x/g, '.other-x');" },
        { ...SETTINGS, transformCss: 'transform.cjs' },
        ({ output, succeeded }) => {
          expect(succeeded).toBe(false);
          expect(output).toContain('the module transform.cjs must keep the class names');
        }
      ),
    BUILD_TEST_TIMEOUT
  );

  test.each(['transform.mjs', 'transform.cjs'])(
    'follow an edit of a style and of %s in dev',
    async transformCss => {
      const moduleOf = (number: number): string =>
        `${transformCss.endsWith('.cjs') ? 'module.exports =' : 'export default'} css => ${addToMarks(number)};`;

      await developProject(
        'carrier',
        {
          ...BASE,
          'app/page.js': styled(1, ['../modules/shared']),
          'modules/shared.js': styled(2),
          [transformCss]: moduleOf(100),
          'settings.json': JSON.stringify({ ...SETTINGS, transformCss } satisfies Settings),
        },
        async server => {
          await waitForMarks(server, [101, 102]);
          expect(await cssOf(server)).toMatch(/@layer reset,\s*stylex/);

          writeFiles(server.projectDir, { 'modules/shared.js': styled(3) });
          await waitForMarks(server, [101, 103]);

          writeFiles(server.projectDir, { [transformCss]: moduleOf(200) });
          await waitForMarks(server, [201, 203]);

          writeFiles(server.projectDir, { 'modules/shared.js': styled(4) });
          await waitForMarks(server, [201, 204]);

          // An error of the module goes away after the correction.
          writeFiles(server.projectDir, { [transformCss]: 'export default (' });
          await waitFor('error', async () => {
            expect(marksIn(await cssOf(server))).not.toEqual([201, 204]);
          });
          writeFiles(server.projectDir, { [transformCss]: moduleOf(300) });
          await waitForMarks(server, [301, 304]);
        }
      );
    },
    DEV_TEST_TIMEOUT
  );
});
