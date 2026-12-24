import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, assertBuilt, buildProject, writeFiles } from './build-project';
import type { BuildResult, ProjectFiles } from './build-project';
import { BASE, PAGES_APP, emittedCss, marksIn, styled } from './carrier-project';

const NOT_IN_SHEET = 'have styles that are not in the stylesheet';
const NO_SHEET = 'No page has the StyleX stylesheet';

const settings = (value: Settings): ProjectFiles => ({ 'settings.json': JSON.stringify(value) });

/** A layout that does not import the carrier stylesheet. */
const PLAIN_LAYOUT =
  'export default function L({ children }) { return <html><body>{children}</body></html>; }';

/** A route that shows a module of which only a part of the path is constant. */
const COMPUTED_ROUTE = [
  "export const dynamic = 'force-dynamic';",
  'export default async function P({ searchParams }) {',
  "  const { name = 'one' } = await searchParams;",
  '  const { default: Widget } = await import(`../modules/widgets/${name}.js`);',
  '  return <Widget />;',
  '}',
].join('\n');

const FILES: ProjectFiles = {
  ...BASE,
  'app/page.js': COMPUTED_ROUTE,
  'app/styled/page.js': styled(1),
  'modules/widgets/one.js': styled(2),
  'modules/widgets/two.js': styled(3, [], "'use client';"),
};

const change = (result: BuildResult, files: ProjectFiles): Promise<BuildResult> => {
  writeFiles(result.projectDir, files);

  return result.rebuild();
};

/** Deletes a part of the output, for example a cache. */
const remove = ({ projectDir }: BuildResult, name: string): void => {
  rmSync(path.join(projectDir, name), { recursive: true });
};

/** The build failed, and it named each of the modules and no other one. */
const expectMissing = ({ succeeded, output }: BuildResult, modules: string[]): void => {
  expect(output).toContain(NOT_IN_SHEET);
  expect(output).toContain('extractionRoots');
  expect(output).toContain('extractionPackages');
  // Next.js writes the message two times.
  expect(new Set(Array.from(output.matchAll(/^ {2}- (.+\.js)$/gm), ([, file]) => file))).toEqual(
    new Set(modules)
  );
  expect(succeeded).toBe(false);
};

const WIDGETS = ['modules/widgets/one.js', 'modules/widgets/two.js'];

describe('a build with a module that the rules graph does not reach', () => {
  test(
    'fails with a cold cache and with a warm cache, until the module is in extractionRoots',
    async () => {
      await buildProject('carrier', FILES, async cold => {
        expectMissing(cold, WIDGETS);
        // Turbopack runs no loader on these modules now.
        expectMissing(await cold.rebuild(), WIDGETS);

        // The record of the modules is lost, and Turbopack has its cache.
        remove(cold, '.next/cache/stylexswc');
        expectMissing(await cold.rebuild(), WIDGETS);

        // One of the two modules has a remedy.
        expectMissing(
          await change(cold, settings({ extractionRoots: ['modules/widgets/one.js'] })),
          ['modules/widgets/two.js']
        );

        const corrected = await change(cold, settings({ extractionRoots: ['modules/widgets/*'] }));

        assertBuilt(corrected);
        expect(corrected.output).not.toContain(NOT_IN_SHEET);
        expect(marksIn(emittedCss(corrected))).toEqual([1, 2, 3]);

        // The options are the same as in the first build.
        expectMissing(await change(cold, settings({})), WIDGETS);
      });
    },
    6 * BUILD_TEST_TIMEOUT
  );

  test(
    'passes after the module is not in the application',
    async () => {
      await buildProject('carrier', FILES, async first => {
        expectMissing(first, WIDGETS);

        // One module stays on the disk, and nobody imports it.
        rmSync(path.join(first.projectDir, 'modules/widgets/two.js'));

        const second = await change(first, { 'app/page.js': styled(4) });

        assertBuilt(second);
        expect(second.output).not.toContain(NOT_IN_SHEET);
      });
    },
    2 * BUILD_TEST_TIMEOUT
  );

  test(
    "gives a warning with missingStyles: 'warn', also without the compile memo",
    async () => {
      await buildProject(
        'carrier',
        // With this validation, the compile memo gives no result to a different loader.
        { ...FILES, ...settings({ missingStyles: 'warn', propertyValidationMode: 'warn' }) },
        async cold => {
          for (const result of [cold, await cold.rebuild()]) {
            assertBuilt(result);
            expect(result.output).toContain(NOT_IN_SHEET);
            expect(result.output).toContain(WIDGETS[0]);
          }
        }
      );
    },
    2 * BUILD_TEST_TIMEOUT
  );

  test(
    'names a package that is in no list',
    async () => {
      await buildProject(
        'carrier',
        {
          ...BASE,
          'app/page.js':
            "import Button from 'unlisted';\nexport default function P() { return <Button />; }",
          'node_modules/unlisted/package.json': JSON.stringify({ name: 'unlisted' }),
          // The warning for a package does not find styles behind this file.
          'node_modules/unlisted/index.js': "export { default } from './button.js';",
          // Next.js does not compile JSX in a package that is in no list.
          'node_modules/unlisted/button.js': [
            "import { createElement } from 'react';",
            "import * as stylex from '@stylexjs/stylex';",
            'const styles = stylex.create({ root: { zIndex: 5 } });',
            "export default () => createElement('b', stylex.props(styles.root));",
          ].join('\n'),
        },
        async result => {
          expect(result.succeeded).toBe(false);
          expect(result.output).toContain('node_modules/unlisted/button.js');

          assertBuilt(await change(result, settings({ extractionPackages: ['unlisted'] })));
        }
      );
    },
    2 * BUILD_TEST_TIMEOUT
  );
});

describe('a build in which no module imports the carrier stylesheet', () => {
  test(
    'fails with a cold cache and with a warm cache, until a layout imports it',
    async () => {
      const files = { 'app/layout.js': PLAIN_LAYOUT, 'app/page.js': styled(1) };

      await buildProject('carrier', files, async cold => {
        for (const result of [cold, await cold.rebuild()]) {
          expect(result.output).toContain(NO_SHEET);
          expect(result.output).toContain('@stylexswc/turbopack-plugin/stylex.css');
          expect(result.succeeded).toBe(false);
        }

        const corrected = await change(cold, {
          'app/layout.js': `import '@stylexswc/turbopack-plugin/stylex.css';\n${PLAIN_LAYOUT}`,
        });

        assertBuilt(corrected);
        expect(marksIn(emittedCss(corrected))).toEqual([1]);

        // Turbopack has a correct sheet in its cache, but no page has it.
        const broken = await change(cold, { 'app/layout.js': PLAIN_LAYOUT });

        expect(broken.output).toContain(NO_SHEET);
        expect(broken.succeeded).toBe(false);
      });
    },
    4 * BUILD_TEST_TIMEOUT
  );

  test(
    'passes when the application has no styles',
    async () => {
      const files = { 'app/layout.js': PLAIN_LAYOUT, 'app/page.js': 'export default () => null;' };

      await buildProject('carrier', files, ({ succeeded }) => {
        expect(succeeded).toBe(true);
      });
    },
    BUILD_TEST_TIMEOUT
  );

  // Next.js builds in `.next`, and deletes the custom output directory when it exports.
  test(
    "fails with output: 'export' and a custom output directory",
    async () => {
      const files = {
        ...BASE,
        'app/layout.js': PLAIN_LAYOUT,
        'app/page.js': styled(1),
        ...settings({ output: 'export', distDir: 'site' }),
      };

      await buildProject('carrier', files, async first => {
        expect(first.output).toContain(NO_SHEET);
        expect(first.succeeded).toBe(false);

        const corrected = await change(first, BASE);
        const memo = path.join(first.projectDir, '.next', 'cache', 'stylexswc');

        assertBuilt(corrected);
        expect(marksIn(emittedCss(corrected))).toEqual([1]);
        expect(existsSync(path.join(first.projectDir, 'site', 'index.html'))).toBe(true);
        expect(existsSync(memo)).toBe(true);
      });
    },
    2 * BUILD_TEST_TIMEOUT
  );

  test(
    'fails in the Pages Router too',
    async () => {
      await buildProject('carrier', { 'pages/index.js': styled(1) }, async result => {
        expect(result.output).toContain(NO_SHEET);
        expect(result.succeeded).toBe(false);

        assertBuilt(await change(result, { 'pages/_app.js': PAGES_APP }));
      });
    },
    2 * BUILD_TEST_TIMEOUT
  );
});
