import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, buildProject, writeFiles } from './build-project';
import type { BuildResult } from './build-project';
import { BASE, LAYOUT, onlySheetOf, styled } from './carrier-project';

const STAND_IN = pathToFileURL(path.join(__dirname, '__fixtures__', 'swc-core-stand-in.mjs')).href;

/** The mark of the page, by the class name in its HTML and the rule of that class. */
function markOnPage(result: BuildResult): number | undefined {
  const sheet = onlySheetOf(result);
  const html = readFileSync(
    path.join(result.projectDir, '.next', 'server', 'app', 'index.html'),
    'utf8'
  );
  const rules = Array.from(sheet.matchAll(/\.([\w-]+)[^{}]*\{z-index:(\d+)/g));

  expect(rules).toHaveLength(1);

  return rules
    .filter(([, name = '']) => new RegExp(`class="[^"]*\\b${name}\\b`).test(html))
    .map(([, , mark]) => Number(mark))[0];
}

const PAGE = styled(0).replace('zIndex: 0', 'zIndex: MARK');
const WITH_STAND_IN = { environment: { NODE_OPTIONS: `--import ${STAND_IN}` } };

// Turbopack keeps the result of a loader while the text and the options are the same. The
// file of a plugin can change and keep its path, for example after an update.
test(
  'a SWC plugin changes the JavaScript and the stylesheet, also with a new version and a warm cache',
  async () => {
    const settings: Settings = { rsOptions: { swcPlugins: [['./macros.wasm', {}]] } };
    const files = {
      ...BASE,
      'settings.json': JSON.stringify(settings),
      'macros.wasm': '7',
      'app/page.js': PAGE,
    };

    await buildProject(
      'carrier',
      files,
      async first => {
        expect(markOnPage(first)).toBe(7);

        writeFileSync(path.join(first.projectDir, 'macros.wasm'), '8');
        // This module needs a new compile, and the page does not.
        writeFileSync(path.join(first.projectDir, 'app', 'carrier.css'), '.own-content {}\n');
        expect(markOnPage(await first.rebuild())).toBe(8);
      },
      WITH_STAND_IN
    );
  },
  2 * BUILD_TEST_TIMEOUT
);

// The loader and the PostCSS plugin compile the page, each with its own cache.
test.each<[name: string, more: Record<string, string>]>([
  ['the file of the plugin', {}],
  ['the file of the plugin and a source file', { 'app/other.js': '// stylex' }],
])(
  'the PostCSS setup has equal names in the JavaScript and the stylesheet after a change of %s',
  async (_name, more) => {
    const rsOptions = { dev: false, swcPlugins: [['./macros.wasm', {}]] };
    const files = {
      'next.config.ts': [
        "import withStyleX from '../../../src/turbopack';",
        "import { turbopackOptions } from './count-runs';",
        `export default withStyleX(${JSON.stringify({ rsOptions })})({`,
        '  experimental: { turbopackFileSystemCacheForBuild: true },',
        '  turbopack: turbopackOptions,',
        '});',
      ].join('\n'),
      'postcss.config.js': `module.exports = { plugins: { '@stylexswc/postcss-plugin': ${JSON.stringify(
        { include: ['app/**/*.js'], rsOptions }
      )} } };`,
      'macros.wasm': '7',
      'app/global.css': '@stylex;',
      'app/layout.js': LAYOUT.replace('carrier.css', 'global.css'),
      'app/page.js': PAGE,
    };

    await buildProject(
      'loader-runs',
      files,
      async first => {
        expect(markOnPage(first)).toBe(7);

        writeFiles(first.projectDir, { 'macros.wasm': '8', ...more });
        expect(markOnPage(await first.rebuild())).toBe(8);
      },
      WITH_STAND_IN
    );
  },
  2 * BUILD_TEST_TIMEOUT
);
