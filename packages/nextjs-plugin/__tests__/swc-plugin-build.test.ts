import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, buildProject } from './build-project';
import type { BuildResult } from './build-project';
import { BASE, onlySheetOf, styled } from './carrier-project';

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
      'app/page.js': styled(0).replace('zIndex: 0', 'zIndex: MARK'),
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
      { environment: { NODE_OPTIONS: `--import ${STAND_IN}` } }
    );
  },
  2 * BUILD_TEST_TIMEOUT
);
