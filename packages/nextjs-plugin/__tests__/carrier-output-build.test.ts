/** The carrier setup with the options of Next.js that move or serve the output of a build. */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import {
  BUILD_TEST_TIMEOUT,
  assertBuilt,
  buildProject,
  serveStandalone,
  withDevProject,
  writeFiles,
} from './build-project';
import type { ProjectFiles } from './build-project';
import { BASE, emittedCss, marksIn, styled } from './carrier-project';
import { FILES, WIDGETS, change, expectMissing, settings } from './missing-styles-project';
import { DEV_TEST_TIMEOUT, cssOf, waitForMarks } from './served-styles';

test(
  'the standalone server gives the full sheet on each route',
  async () => {
    const files: ProjectFiles = {
      ...BASE,
      ...settings({ output: 'standalone' }),
      'app/page.js': styled(1, ['../modules/client']),
      'app/dynamic/[id]/page.js': `export const dynamic = 'force-dynamic';\n${styled(2)}`,
      'app/edge/page.js': `export const runtime = 'edge';\n${styled(3)}`,
      'modules/client.js': styled(4, [], "'use client';"),
      'pages/_app.js': "import '../app/carrier.css';\nexport { default } from 'next/app';",
      'pages/legacy.js': styled(5),
    };

    await buildProject('carrier', files, async result => {
      assertBuilt(result);

      await serveStandalone(result, async address => {
        const marks: Record<string, number[]> = {};

        for (const route of ['/', '/dynamic/1', '/edge', '/legacy']) {
          marks[route] = marksIn(await cssOf({ address }, route));
        }

        expect(marks).toEqual({
          '/': [1, 2, 3, 4, 5],
          '/dynamic/1': [1, 2, 3, 4, 5],
          '/edge': [1, 2, 3, 4, 5],
          '/legacy': [1, 2, 3, 4, 5],
        });
      });
    });
  },
  2 * BUILD_TEST_TIMEOUT
);

test(
  'a custom distDir has all generated files, in a build and in dev',
  async () => {
    const distDir = 'build/web';
    const files: ProjectFiles = {
      ...BASE,
      ...settings({ distDir }),
      'app/page.js': styled(1, ['../modules/shared']),
      'modules/shared.js': styled(2),
    };

    await withDevProject('carrier', files, async (projectDir, develop, build) => {
      const hasState = (name: string): boolean => existsSync(path.join(projectDir, distDir, name));
      const cold = await build();

      assertBuilt(cold);
      expect(marksIn(emittedCss(cold, distDir))).toEqual([1, 2]);
      expect(hasState('cache/stylexswc/compile')).toBe(true);

      writeFiles(projectDir, { 'modules/shared.js': styled(20) });

      const warm = await build();

      assertBuilt(warm);
      expect(marksIn(emittedCss(warm, distDir))).toEqual([1, 20]);

      await develop(async server => {
        await waitForMarks(server, [1, 20]);
        writeFiles(projectDir, { 'modules/shared.js': styled(21) });
        await waitForMarks(server, [1, 21]);
      });
      expect(hasState('dev/cache/stylexswc/ledger')).toBe(true);
      expect(existsSync(path.join(projectDir, '.next'))).toBe(false);
    });
  },
  DEV_TEST_TIMEOUT
);

test(
  'the check for missing styles reads an output with a basePath and an assetPrefix',
  async () => {
    const options: Settings = {
      basePath: '/docs',
      assetPrefix: 'https://cdn.example.com/assets',
    };

    await buildProject('carrier', { ...FILES, ...settings(options) }, async first => {
      expectMissing(first, WIDGETS);

      const corrected = await change(
        first,
        settings({ ...options, extractionRoots: ['modules/widgets/*'] })
      );
      const page = readFileSync(
        path.join(corrected.projectDir, '.next/server/app/styled.html'),
        'utf8'
      );

      assertBuilt(corrected);
      // No message about the pages, and none about the version of Next.js.
      expect(corrected.output).not.toContain('@stylexswc/nextjs-plugin/turbopack:');
      expect(marksIn(emittedCss(corrected))).toEqual([1, 2, 3]);
      expect(page).toMatch(
        /href="https:\/\/cdn\.example\.com\/assets\/_next\/static\/[^"]+\.css[^"]*"/
      );
    });
  },
  2 * BUILD_TEST_TIMEOUT
);

// The names of the scripts for the browser get a query. The scripts of the server have the styles
// of most modules too, and no query.
test(
  'the check for missing styles finds a module that only the browser loads, with a deploymentId',
  async () => {
    const files: ProjectFiles = {
      ...BASE,
      ...settings({
        deploymentId: 'dpl_1',
        // The prefix has the name of a directory of the output.
        assetPrefix: 'https://cdn.example.com/static/app',
      }),
      'app/page.js':
        "'use client';\nimport Ui from 'ui';\nimport Styled from '../modules/styled';\nexport default function P() { return <Styled><Ui /></Styled>; }",
      'modules/styled.js': styled(1),
      'node_modules/ui/package.json': JSON.stringify({
        name: 'ui',
        exports: { browser: './browser.js', default: './server.js' },
      }),
      // Next.js reads no JSX in this file.
      'node_modules/ui/browser.js':
        "import * as stylex from '@stylexjs/stylex';\nconst styles = stylex.create({ root: { zIndex: 2 } });\nexport default function B() { return stylex.props(styles.root).className; }",
      'node_modules/ui/server.js': 'export default function S() { return null; }',
    };

    await buildProject('carrier', files, result => {
      expectMissing(result, ['node_modules/ui/browser.js']);
      expect(result.output).toContain('The package "ui" has styles');
    });
  },
  BUILD_TEST_TIMEOUT
);

test(
  'an MDX route gives a warning, and has its styles with extractionRoots',
  async () => {
    const options: Settings = { pageExtensions: ['js', 'mdx'] };
    const files: ProjectFiles = {
      ...BASE,
      ...settings(options),
      'app/page.js': styled(1),
      'app/text/page.mdx': "import Card from '../../modules/card.js'\n\n<Card>text</Card>\n",
      'modules/card.js': styled(2),
    };

    await buildProject('carrier', files, async first => {
      expect(first.output).toMatch(/StyleX cannot read the imports of \S+page\.mdx/);
      expectMissing(first, ['modules/card.js']);

      const corrected = await change(
        first,
        settings({ ...options, extractionRoots: ['modules/*.js'] })
      );

      assertBuilt(corrected);
      expect(marksIn(emittedCss(corrected))).toEqual([1, 2]);
    });
  },
  2 * BUILD_TEST_TIMEOUT
);

// Each other project has a stand-in for the runtime.
test(
  'each class name that the real runtime gives has its rule',
  async () => {
    const files: ProjectFiles = {
      ...BASE,
      ...settings({ useRealRuntime: true }),
      'app/page.js': [
        "import * as stylex from '@stylexjs/stylex';",
        "import Client from '../modules/client';",
        "import { theme, tokens } from '../modules/tokens.stylex';",
        'const styles = stylex.create({',
        "  base: { color: tokens.ink, display: 'flex', ':hover': { color: 'red' } },",
        "  wide: { color: 'blue', zIndex: 7 },",
        '  sized: height => ({ height }),',
        '});',
        'export default function P() {',
        '  return (',
        '    <main {...stylex.props(theme, styles.base)}>',
        '      <Client style={styles.wide} />',
        '      <p {...stylex.props(styles.base, styles.sized(3))} />',
        '    </main>',
        '  );',
        '}',
      ].join('\n'),
      // Only the runtime can join these styles, because one of them is a prop.
      'modules/client.js': [
        "'use client';",
        "import * as stylex from '@stylexjs/stylex';",
        "const styles = stylex.create({ root: { zIndex: 6, display: 'grid' } });",
        'export default function C({ style }) {',
        '  return <div id="joined" {...stylex.props(styles.root, style)} />;',
        '}',
      ].join('\n'),
      'modules/tokens.stylex.js': [
        "import * as stylex from '@stylexjs/stylex';",
        "export const tokens = stylex.defineVars({ ink: 'green' });",
        "export const theme = stylex.createTheme(tokens, { ink: 'pink' });",
      ].join('\n'),
    };

    await buildProject('carrier', files, result => {
      assertBuilt(result);

      const css = emittedCss(result);
      const html = readFileSync(
        path.join(result.projectDir, '.next/server/app/index.html'),
        'utf8'
      );
      const elements = Array.from(html.matchAll(/ class="([^"]+)"/g), ([, names = '']) =>
        names.split(' ')
      );

      expect(elements).toHaveLength(3);
      expect(elements.flat().filter(name => !css.includes(`.${name}`))).toEqual([]);
    });
  },
  BUILD_TEST_TIMEOUT
);
