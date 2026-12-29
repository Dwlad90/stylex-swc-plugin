/**
 * What a user of `next dev` sees with the carrier setup.
 *
 * Each test opens a page that no request compiled before. A request for the HTML and the
 * CSS from the test itself would hide a stylesheet that the browser does not get.
 */

import { chromium, firefox, webkit } from 'playwright';
import type { Browser } from 'playwright';
import { afterAll, beforeAll, describe, test } from 'vitest';

import type { Settings } from '../__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, developProject, writeFiles } from '../build-project';
import type { ProjectFiles } from '../build-project';
import { BASE, PAGES_APP } from '../carrier-project';
import { UPDATE, openDevPage } from './dev-page';

/** A component with an id, whose one style is the padding. */
const component = (id: string, padding: number): string =>
  [
    "import * as stylex from '@stylexjs/stylex';",
    `const styles = stylex.create({ root: { paddingLeft: ${padding} } });`,
    `export default function C() { return <p id="${id}" {...stylex.props(styles.root)} />; }`,
  ].join('\n');

/**
 * A component that holds a state, so a test can see if it is lost. The button is enabled
 * when React runs in the page. A click before that could count later.
 */
const counter = (padding: number): string =>
  [
    "'use client';",
    "import { useEffect, useState } from 'react';",
    "import * as stylex from '@stylexjs/stylex';",
    `const styles = stylex.create({ root: { paddingLeft: ${padding} } });`,
    'export default function Counter() {',
    '  const [count, setCount] = useState(0);',
    '  const [isReady, setReady] = useState(false);',
    '  useEffect(() => setReady(true), []);',
    '  return <button id="counter" disabled={!isReady} onClick={() => setCount(count + 1)} {...stylex.props(styles.root)}>{count}</button>;',
    '}',
  ].join('\n');

const HOME = [
  "import Counter from '../modules/counter';",
  "import Text from '../modules/text';",
  'export default function Home() { return <main><Counter /><Text /></main>; }',
].join('\n');

const MODULES: ProjectFiles = {
  'modules/counter.js': counter(11),
  'modules/text.js': component('text', 12),
  'modules/other.js': component('other', 13),
};

const routeOf = (specifier: string): string =>
  [
    `import C from '${specifier}';`,
    'export default function R() { return <main><C /></main>; }',
  ].join('\n');

const PAGES_ROUTER: ProjectFiles = {
  ...MODULES,
  'pages/_app.js': PAGES_APP,
  'pages/index.js': HOME,
  'pages/other.js': routeOf('../modules/other'),
};

const ROUTERS: Record<string, ProjectFiles> = {
  'App Router': {
    ...MODULES,
    ...BASE,
    'app/page.js': HOME,
    'app/other/page.js': routeOf('../../modules/other'),
  },
  'Pages Router': PAGES_ROUTER,
};

const TOKEN_FILE = 'modules/pad.stylex.js';

const tokenFile = (padding: number): string =>
  `import * as stylex from '@stylexjs/stylex';\nexport const pad = stylex.defineVars({ left: '${padding}px' });`;

/** A component whose padding comes from the token file. */
const TOKEN_USER = [
  "import * as stylex from '@stylexjs/stylex';",
  "import { pad } from './pad.stylex';",
  'const styles = stylex.create({ root: { paddingLeft: pad.left } });',
  'export default function C() { return <p id="text" {...stylex.props(styles.root)} />; }',
].join('\n');

/** A component with a link to the other route. */
const LINK =
  'import Link from \'next/link\';\nexport default function C() { return <Link id="link" href="/other">other</Link>; }';

const BASE_PATH = '/docs';

interface FirstLoad {
  readonly name: string;
  readonly files: ProjectFiles;
  readonly basePath: string;
}

const FIRST_LOADS: FirstLoad[] = [
  ...Object.entries(ROUTERS).map(([name, files]) => ({ name, files, basePath: '' })),
  {
    name: 'Pages Router with a basePath',
    // The code that corrects the first load finds a stylesheet by its URL.
    files: {
      ...PAGES_ROUTER,
      'settings.json': JSON.stringify({ basePath: BASE_PATH } satisfies Settings),
    },
    basePath: BASE_PATH,
  },
];

describe.each([chromium, firefox, webkit])('next dev in a browser', browserType => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await browserType.launch();
  }, BUILD_TEST_TIMEOUT);

  afterAll(async () => {
    await browser.close();
  }, BUILD_TEST_TIMEOUT);

  test.concurrent.for(FIRST_LOADS)(
    `shows the styles of a route that was not compiled before in the $name (${browserType.name()})`,
    { timeout: BUILD_TEST_TIMEOUT },
    async ({ files, basePath }, { expect, onTestFinished }) => {
      await developProject('carrier', files, async ({ address }) => {
        const home = await openDevPage(browser, address + basePath, onTestFinished);

        await expect.poll(home.paddings, UPDATE).toEqual({ counter: '11px', text: '12px' });

        const other = await openDevPage(browser, `${address}${basePath}/other`, onTestFinished);

        await expect.poll(other.paddings, UPDATE).toEqual({ other: '13px' });
      });
    }
  );

  test.concurrent.for(Object.entries(ROUTERS))(
    `shows an edit of a style and keeps the state in the %s (${browserType.name()})`,
    { timeout: BUILD_TEST_TIMEOUT },
    async ([, files], { expect, onTestFinished }) => {
      const unstyled = 'export default function C() { return <p id="text" />; }';
      const project = { ...files, 'modules/text.js': unstyled };

      await developProject('carrier', project, async ({ address, projectDir }) => {
        const page = await openDevPage(browser, address, onTestFinished);

        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '11px', text: '0px' });

        const loads = page.loads();

        await page.click('counter');
        await expect.poll(() => page.text('counter'), UPDATE).toBe('1');

        writeFiles(projectDir, { 'modules/counter.js': counter(21) });
        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '21px', text: '0px' });

        // The first class of a module that had no StyleX.
        writeFiles(projectDir, { 'modules/text.js': component('text', 22) });
        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '21px', text: '22px' });

        expect(await page.text('counter')).toBe('1');
        expect(page.loads()).toBe(loads);
      });
    }
  );

  // The update of the stylesheet is the same as above, so one browser is sufficient.
  test.runIf(browserType === chromium)(
    'shows an edit of a style and of the transformCss module',
    { timeout: BUILD_TEST_TIMEOUT },
    async ({ expect, onTestFinished }) => {
      const times = (factor: number): string =>
        `export default css => css.replace(/padding-left:(\\d+)px/g, (_, size) => \`padding-left:\${size * ${factor}}px\`);`;
      const project = {
        ...ROUTERS['App Router'],
        'transform.mjs': times(2),
        'settings.json': JSON.stringify({ transformCss: 'transform.mjs' } satisfies Settings),
      };

      await developProject('carrier', project, async ({ address, projectDir }) => {
        const page = await openDevPage(browser, address, onTestFinished);

        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '22px', text: '24px' });

        const loads = page.loads();

        await page.click('counter');
        await expect.poll(() => page.text('counter'), UPDATE).toBe('1');

        writeFiles(projectDir, { 'modules/counter.js': counter(21) });
        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '42px', text: '24px' });

        writeFiles(projectDir, { 'transform.mjs': times(3) });
        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '63px', text: '36px' });

        expect(await page.text('counter')).toBe('1');
        expect(page.loads()).toBe(loads);
      });
    }
  );

  test.concurrent.for(Object.entries(ROUTERS))(
    `shows an edit of a token file and keeps the state in the %s (${browserType.name()})`,
    { timeout: BUILD_TEST_TIMEOUT },
    async ([, files], { expect, onTestFinished }) => {
      const project = { ...files, 'modules/text.js': TOKEN_USER, [TOKEN_FILE]: tokenFile(14) };

      await developProject('carrier', project, async ({ address, projectDir }) => {
        const page = await openDevPage(browser, address, onTestFinished);

        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '11px', text: '14px' });

        const loads = page.loads();

        await page.click('counter');
        await expect.poll(() => page.text('counter'), UPDATE).toBe('1');

        writeFiles(projectDir, { [TOKEN_FILE]: tokenFile(24) });
        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '11px', text: '24px' });
        expect(await page.text('counter')).toBe('1');
        expect(page.loads()).toBe(loads);

        // The message of an error must go away after the correction.
        writeFiles(projectDir, { [TOKEN_FILE]: `${tokenFile(34)} (` });
        await expect.poll(page.hasError, UPDATE).toBe(true);
        writeFiles(projectDir, { [TOKEN_FILE]: tokenFile(34) });
        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '11px', text: '34px' });
        await expect.poll(page.hasError, UPDATE).toBe(false);
      });
    }
  );

  test.concurrent.for(Object.entries(ROUTERS))(
    `shows the styles of a route that a link opens for the first time in the %s (${browserType.name()})`,
    { timeout: BUILD_TEST_TIMEOUT },
    async ([, files], { expect, onTestFinished }) => {
      await developProject('carrier', { ...files, 'modules/text.js': LINK }, async server => {
        const page = await openDevPage(browser, server.address, onTestFinished);

        await expect.poll(page.paddings, UPDATE).toEqual({ counter: '11px', link: '0px' });

        await page.click('link');
        await expect.poll(page.paddings, UPDATE).toEqual({ other: '13px' });
      });
    }
  );
});
