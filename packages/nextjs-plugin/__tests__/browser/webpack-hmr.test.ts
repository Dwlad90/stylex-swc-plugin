/** What a user of `next dev` sees with the webpack plugin and with the Rspack plugin. */

import { chromium } from 'playwright';
import type { Browser } from 'playwright';
import { afterAll, beforeAll, test } from 'vitest';

import { BUILD_TEST_TIMEOUT, developProject, writeFiles } from '../build-project';
import type { Bundler, ProjectFiles } from '../build-project';
import { UPDATE, openDevPage } from './dev-page';

/** A page with one styled text, and a link to a different page. */
const pageWith = (id: string, padding: number, href: string): string =>
  [
    "'use client';",
    "import Link from 'next/link';",
    "import * as stylex from '@stylexjs/stylex';",
    `const styles = stylex.create({ root: { paddingLeft: ${padding} } });`,
    'export default function P() {',
    `  return <><main><p id="${id}" {...stylex.props(styles.root)} /></main><Link id="link" href="${href}">go</Link></>;`,
    '}',
  ].join('\n');

const projectFor = (entry: string, carrier: string): ProjectFiles => ({
  'app/layout.js': [
    `import '${carrier}';`,
    'export default function L({ children }) { return <html><body>{children}</body></html>; }',
  ].join('\n'),
  'app/page.js': pageWith('home', 11, '/other'),
  'app/other/page.js': pageWith('other', 12, '/'),
  'next.config.ts': `
    import path from 'node:path';

    import withStyleX from '../../../src/${entry}';

    export default withStyleX({})({
      webpack(config) {
        config.resolve.alias['@stylexjs/stylex'] = path.join(__dirname, 'stylex-runtime.js');

        return config;
      },
    });
  `,
});

const SETUPS: Array<[name: string, bundler: Bundler, files: ProjectFiles]> = [
  ['webpack', 'webpack', projectFor('index', '@stylexswc/webpack-plugin/stylex.css')],
  ['Rspack', 'no-flag', projectFor('rspack', '@stylexswc/rspack-plugin/stylex.css')],
];

let browser: Browser;

beforeAll(async () => {
  browser = await chromium.launch();
}, BUILD_TEST_TIMEOUT);

afterAll(async () => {
  await browser.close();
}, BUILD_TEST_TIMEOUT);

test.for(SETUPS)(
  'shows an edit of a style on the open page and after a client navigation with %s',
  { timeout: BUILD_TEST_TIMEOUT },
  async ([, bundler, files], { expect, onTestFinished }) => {
    await developProject(
      'carrier',
      files,
      async ({ address, projectDir }) => {
        const page = await openDevPage(browser, address, onTestFinished);

        await expect.poll(page.paddings, UPDATE).toEqual({ home: '11px' });

        // The edited page is compiled before the edit, so its old modules are in the cache.
        await page.click('link');
        await expect.poll(page.paddings, UPDATE).toEqual({ other: '12px' });
        writeFiles(projectDir, { 'app/other/page.js': pageWith('other', 22, '/') });
        await expect.poll(page.paddings, UPDATE).toEqual({ other: '22px' });

        await page.click('link');
        await expect.poll(page.paddings, UPDATE).toEqual({ home: '11px' });
        writeFiles(projectDir, { 'app/other/page.js': pageWith('other', 32, '/') });
        await page.click('link');
        await expect.poll(page.paddings, UPDATE).toEqual({ other: '32px' });
      },
      bundler
    );
  }
);
