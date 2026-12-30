/** What a user of the Vite dev server sees after an edit. */

import { EventEmitter, once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout } from 'node:timers/promises';

import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import stylex from '@stylexswc/unplugin/vite';
import react from '@vitejs/plugin-react';
import { createServer } from 'vite';

const MARKER = '/* @stylex-placeholder */';

/**
 * The file watcher of Vite ignores a change that comes less than 50 ms after the last one
 * of the same file. On Linux, Vite then gets no other event for that change.
 */
const WATCHER_PAUSE_MS = 100;

/**
 * The plugin can send a stylesheet 50 ms after an edit. The server runs in this process, so a
 * longer timer that starts later always ends later, also on a slow machine.
 */
const STYLESHEET_PAUSE_MS = 100;

const RED = 'rgb(255, 0, 0)';
const BLUE = 'rgb(0, 0, 255)';
const GREEN = 'rgb(0, 128, 0)';

/** A component that holds a state, so that a test can see if the state is lost. */
const counter = (color: string): string => `
import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

const styles = stylex.create({ root: { color: '${color}' } });

export default function Counter() {
  const [count, setCount] = useState(0);

  return <button {...stylex.props(styles.root)} onClick={() => setCount(count + 1)}>{count}</button>;
}
`;

/** A file with only styles, which a page cannot update in place. */
const labelStyles = (color: string, code = ''): string => `
import * as stylex from '@stylexjs/stylex';

export const labelStyles = stylex.create({ root: { color: '${color}' } });
${code}`;

/** A file with one typed variable. `color` is the code of its value. */
const tokens = (color: string): string => `
import * as stylex from '@stylexjs/stylex';

export const tokens = stylex.defineVars({ color: stylex.types.color(${color}) });
`;

const FILES = {
  'index.html': '<div id="root"></div><script type="module" src="/index.tsx"></script>',
  'global.css': MARKER,
  'index.tsx': `
import { createRoot } from 'react-dom/client';
import './global.css';
import * as stylex from '@stylexjs/stylex';
import Counter from './counter';
import { labelStyles } from './label.styles';

// No page opens this module.
export const openLazy = () => import('./lazy');

createRoot(document.getElementById('root')!).render(
  <>
    <Counter />
    <p {...stylex.props(labelStyles.root)}>label</p>
  </>
);
`,
  'label.styles.tsx': labelStyles(RED),
  'second.html': '<div id="root"></div><script type="module" src="/second-page.tsx"></script>',
  'second-page.tsx': "import './global.css';\nimport './second';\n",
  'linked.html':
    '<link rel="stylesheet" href="/global.css"><div id="root"></div><script type="module" src="/second.tsx"></script>',
  'plain.html': '<p>plain</p>',
  'linked-counter.html':
    '<link rel="stylesheet" href="/global.css"><div id="root"></div><script type="module" src="/linked-counter.tsx"></script>',
  'linked-counter.tsx': `
import { createRoot } from 'react-dom/client';
import Counter from './counter';

createRoot(document.getElementById('root')!).render(<Counter />);
`,
  'second.tsx': `
import * as stylex from '@stylexjs/stylex';
import { secondStyles } from './second.styles';
import './slow';

document.getElementById('root')!.innerHTML =
  \`<p class="\${stylex.props(secondStyles.root).className}">second</p>\`;
`,
  'second.styles.tsx': labelStyles(BLUE).replace('labelStyles', 'secondStyles'),
  'slow.ts': 'export {};\n',
  'lazy.tsx': counter(RED),
  'counter.tsx': counter(RED),
  'tokens.stylex.ts': tokens(`{ default: '${BLUE}', '@media (min-width: 1px)': '${RED}' }`),
};

type StylesheetKind = 'a standalone stylesheet' | 'a stylesheet with the marker';

interface DevProject {
  readonly url: string;
  edit(file: keyof typeof FILES, text: string): Promise<void>;
  /** Makes an edit, and waits until the server sent all its messages about it. */
  editAndSettle(file: keyof typeof FILES, text: string): Promise<void>;
}

const test = base.extend<{
  stylesheet: StylesheetKind;
  /** Vite compiles the modules of a page before the page asks for them. */
  preTransformRequests: boolean;
  useCSSLayers: boolean;
  project: DevProject;
}>({
  preTransformRequests: [true, { option: true }],
  stylesheet: ['a standalone stylesheet', { option: true }],
  useCSSLayers: [false, { option: true }],
  project: async ({ preTransformRequests, stylesheet, useCSSLayers }, use) => {
    // In the directory of the app, so that the packages resolve.
    const root = await mkdtemp(path.join(import.meta.dirname, '.project-'));
    const write = (file: string, text: string) => writeFile(path.join(root, file), text);
    /** Has an event with the name of each file whose edit the plugins handled. */
    const handled = new EventEmitter();

    try {
      await Promise.all(Object.entries(FILES).map(([file, text]) => write(file, text)));

      const server = await createServer({
        root,
        cacheDir: path.join(root, '.vite'),
        configFile: false,
        logLevel: 'silent',
        plugins: [
          react(),
          {
            name: 'slow-module',
            async transform(_code, id) {
              if (id.endsWith('/slow.ts')) await setTimeout(1500);
            },
          },
          {
            name: 'last-of-an-edit',
            hotUpdate: {
              order: 'post',
              handler: ({ file }) => {
                handled.emit(path.basename(file));
              },
            },
          },
          stylex({
            useCssPlaceholder: stylesheet === 'a stylesheet with the marker' ? MARKER : false,
            useCSSLayers,
            rsOptions: { dev: true, unstable_moduleResolution: { type: 'commonJS' } },
          }),
        ],
        server: { host: '127.0.0.1', port: 0, preTransformRequests },
      });

      const changeTimes = new Map<string, number>();

      server.watcher.on('change', file => changeTimes.set(path.basename(file), performance.now()));

      const edit = async (file: string, text: string) => {
        const changedAt = changeTimes.get(file) ?? -Infinity;

        await setTimeout(Math.max(0, changedAt + WATCHER_PAUSE_MS - performance.now()));
        await write(file, text);
      };
      const editAndSettle = async (file: string, text: string) => {
        const end = once(handled, file);

        await edit(file, text);
        await end;
        await setTimeout(STYLESHEET_PAUSE_MS);
      };

      try {
        await server.listen();

        const [url] = server.resolvedUrls?.local ?? [];

        if (!url) throw new Error('The dev server has no address.');

        await use({ url, edit, editAndSettle });
      } finally {
        await server.close();
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
});

/** Edits a color while one kind of request is slow, and records each color that the page shows. */
async function expectNoLostColor(
  page: Page,
  project: DevProject,
  { delay, html = '', slow }: { delay: number; html?: string; slow: RegExp }
): Promise<void> {
  // The label is red too, so only a different color loses its rule.
  await project.edit('counter.tsx', counter(BLUE));
  await page.goto(new URL(html, project.url).href);

  const button = page.getByRole('button');

  await expect(button).toHaveCSS('color', BLUE);
  await page.route(slow, async route => {
    await setTimeout(delay);
    await route.continue();
  });
  await button.evaluate(element => {
    const colors = new Set<string>();
    const record = () => {
      colors.add(getComputedStyle(element).color);
      element.dataset.colors = Array.from(colors).join(' ');
      requestAnimationFrame(record);
    };

    record();
  });
  await project.edit('counter.tsx', counter(GREEN));

  await expect(button).toHaveCSS('color', GREEN);
  await expect(button).toHaveAttribute('data-colors', `${BLUE} ${GREEN}`);
}

for (const stylesheet of ['a standalone stylesheet', 'a stylesheet with the marker'] as const) {
  test.describe(`with ${stylesheet}`, () => {
    test.use({ stylesheet });

    test('shows an edited color and keeps the state', async ({ page, project }) => {
      await page.goto(project.url);

      const button = page.getByRole('button');

      await expect(button).toHaveCSS('color', RED);
      await button.click();
      await expect(button).toHaveText('1');

      await project.edit('counter.tsx', counter(BLUE));

      await expect(button).toHaveCSS('color', BLUE);
      await expect(button).toHaveText('1');
    });

    // The browser runs the new stylesheet before the component renders its new class.
    for (const delay of [0, 400]) {
      test(`shows no element without its style when the module takes ${delay} ms`, async ({
        page,
        project,
      }) => {
        await expectNoLostColor(page, project, { slow: /\/counter\.tsx/, delay });
      });
    }

    test('shows no element without its style when the stylesheet is slow', async ({
      page,
      project,
    }) => {
      await expectNoLostColor(page, project, { slow: /\/(global|stylex)\.css/, delay: 400 });
    });

    // The page always uses the variables, so the rule of the old media query must not stay.
    for (const useCSSLayers of [false, true]) {
      test.describe(useCSSLayers ? 'in layers' : 'without layers', () => {
        test.use({ useCSSLayers });

        test('shows the new value of a typed variable immediately', async ({ page, project }) => {
          await project.edit(
            'counter.tsx',
            `import { tokens } from './tokens.stylex';${counter(RED).replace(`'${RED}'`, 'tokens.color')}`
          );
          await page.goto(project.url);

          const button = page.getByRole('button');

          await expect(button).toHaveCSS('color', RED);

          const newStylesheet = page.waitForResponse(/\/(global|stylex)\.css/);

          await project.edit('tokens.stylex.ts', tokens(`'${BLUE}'`));
          await newStylesheet;
          // Less than the time for which the server keeps the old rules.
          await expect(button).toHaveCSS('color', BLUE, { timeout: 900 });
        });
      });
    }

    test('reloads the page when a styles file gets its first component', async ({
      page,
      project,
    }) => {
      await page.goto(project.url);

      const label = page.getByText('label', { exact: true });

      await expect(label).toHaveCSS('color', RED);
      await project.edit(
        'label.styles.tsx',
        labelStyles(BLUE, 'export function Label() { return <b>new</b>; }')
      );
      await expect(label).toHaveCSS('color', BLUE);
    });

    test('keeps the state after an edit of a module that no page opened', async ({
      page,
      project,
    }) => {
      await page.goto(project.url);

      const button = page.getByRole('button');

      await expect(button).toHaveCSS('color', RED);
      await button.click();
      // A wrong page reload would come before the next edit.
      await project.editAndSettle('lazy.tsx', `import './label.styles';${counter(BLUE)}`);
      await project.edit('counter.tsx', counter(BLUE));
      await expect(button).toHaveCSS('color', BLUE);
      await expect(button).toHaveText('1');
    });

    // The server does not wait for the modules of a second page.
    test('shows the styles of a second page that starts slowly', async ({
      context,
      page,
      project,
    }) => {
      await page.goto(project.url);
      await expect(page.getByRole('button')).toHaveCSS('color', RED);

      const secondPage = await context.newPage();

      await secondPage.goto(new URL('second.html', project.url).href);
      await expect(secondPage.getByText('second', { exact: true })).toHaveCSS('color', BLUE);
    });

    test('updates two open pages in place', async ({ context, page, project }) => {
      const pages = [page, await context.newPage()];
      const buttons = pages.map(current => current.getByRole('button'));

      for (const [index, current] of pages.entries()) {
        await current.goto(project.url);
        await expect(current.getByRole('button')).toHaveCSS('color', RED);
        // A page in the background gets no real click.
        await current.getByRole('button').dispatchEvent('click');
        await expect(current.getByRole('button'), `page ${index}`).toHaveText('1');
      }

      await project.edit('counter.tsx', counter(BLUE));

      for (const button of buttons) {
        await expect(button).toHaveCSS('color', BLUE);
        await expect(button).toHaveText('1');
      }
    });

    // The rules of the page came after its HTML, but no file changed.
    for (const html of ['index.html', 'linked-counter.html']) {
      test(`loads ${html} one time after a step back with no edit`, async ({ page, project }) => {
        const button = page.getByRole('button');

        await page.goto(new URL(html, project.url).href);
        await expect(button).toHaveCSS('color', RED);
        await page.goto(new URL('plain.html', project.url).href);

        let loads = 0;

        page.on('load', () => {
          loads += 1;
        });
        await page.goBack();
        await expect(button).toHaveCSS('color', RED);
        // A wrong page reload would come in this time.
        await page.waitForTimeout(1000);
        expect(loads).toBe(1);
        await expect(button).toHaveCSS('color', RED);
      });
    }

    // The browser can show the old page from its cache, and the server has no old rules.
    for (const html of ['index.html', 'linked-counter.html']) {
      test(`shows the newest styles of ${html} after a step back`, async ({ page, project }) => {
        const button = page.getByRole('button');

        await page.goto(new URL(html, project.url).href);
        await expect(button).toHaveCSS('color', RED);
        await project.edit('counter.tsx', counter(BLUE));
        await expect(button).toHaveCSS('color', BLUE);
        await page.goto(new URL('plain.html', project.url).href);
        // The page can load again before this load ends.
        await page.goBack({ waitUntil: 'commit' });
        await expect(button).toHaveCSS('color', BLUE);
      });
    }

    test('shows a syntax error until the next good edit', async ({ page, project }) => {
      await page.goto(project.url);

      const button = page.getByRole('button');
      const overlay = page.locator('vite-error-overlay');

      await expect(button).toHaveCSS('color', RED);

      await project.edit('counter.tsx', `${counter(BLUE)}const =`);
      await expect(overlay).toBeAttached();
      await expect(button).toHaveCSS('color', RED);

      await project.edit('counter.tsx', counter(BLUE));
      await expect(overlay).not.toBeAttached();
      await expect(button).toHaveCSS('color', BLUE);
    });
  });
}

test.describe('with a link to a stylesheet with the marker', () => {
  test.use({ stylesheet: 'a stylesheet with the marker' });

  test('shows no element without its style when the stylesheet is slow', async ({
    page,
    project,
  }) => {
    await expectNoLostColor(page, project, {
      html: 'linked-counter.html',
      slow: /\/global\.css/,
      delay: 400,
    });
  });
});

// A page asks for a stylesheet behind a `<link>` before its socket opens.
test.describe('when only the page starts a compile', () => {
  test.use({ preTransformRequests: false });

  for (const [stylesheet, html, file] of [
    ['a standalone stylesheet', 'second.html', 'stylex.css'],
    ['a stylesheet with the marker', 'linked.html', 'global.css'],
  ] as const) {
    test.describe(`with a link to ${stylesheet}`, () => {
      test.use({ stylesheet });

      test('shows the styles of a second page that gets its socket late', async ({
        context,
        page,
        project,
      }) => {
        await page.goto(project.url);
        await expect(page.getByRole('button')).toHaveCSS('color', RED);

        const secondPage = await context.newPage();
        const text = secondPage.getByText('second', { exact: true });
        const cssResponse = secondPage.waitForResponse(response => response.url().includes(file));

        // The page gets its stylesheet before the server compiles its styles.
        await secondPage.route(/\/second(-page)?\.tsx/, async route => {
          await (await cssResponse).finished();
          await route.continue();
        });
        // The slow module holds the text back until the update of the styles is sent.
        await secondPage.routeWebSocket(/.*/, async socket => {
          await text.waitFor();
          socket.connectToServer();
        });
        await secondPage.goto(new URL(html, project.url).href);
        await expect(text).toHaveCSS('color', BLUE);
      });
    });
  }
});
