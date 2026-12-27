/** What a user of the Vite dev server sees after an edit. */

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout } from 'node:timers/promises';

import { test as base, expect } from '@playwright/test';
import stylex from '@stylexswc/unplugin/vite';
import react from '@vitejs/plugin-react';
import { createServer } from 'vite';

const MARKER = '/* @stylex-placeholder */';

/**
 * The file watcher of Vite ignores a change that comes less than 50 ms after the last one
 * of the same file. On Linux, Vite then gets no other event for that change.
 */
const WATCHER_PAUSE_MS = 100;

const RED = 'rgb(255, 0, 0)';
const BLUE = 'rgb(0, 0, 255)';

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
  'second.html': '<div id="root"></div><script type="module" src="/second.tsx"></script>',
  'second.tsx': `
import './global.css';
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
};

type StylesheetKind = 'a standalone stylesheet' | 'a stylesheet with the marker';

interface DevProject {
  readonly url: string;
  edit(file: keyof typeof FILES, text: string): Promise<void>;
}

const test = base.extend<{ stylesheet: StylesheetKind; project: DevProject }>({
  stylesheet: ['a standalone stylesheet', { option: true }],
  project: async ({ stylesheet }, use) => {
    // In the directory of the app, so that the packages resolve.
    const root = await mkdtemp(path.join(import.meta.dirname, '.project-'));
    const write = (file: string, text: string) => writeFile(path.join(root, file), text);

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
          stylex({
            useCssPlaceholder: stylesheet === 'a stylesheet with the marker' ? MARKER : false,
            rsOptions: { dev: true, unstable_moduleResolution: { type: 'commonJS' } },
          }),
        ],
        server: { host: '127.0.0.1', port: 0 },
      });

      const changeTimes = new Map<string, number>();

      server.watcher.on('change', file => changeTimes.set(path.basename(file), performance.now()));

      const edit = async (file: string, text: string) => {
        const changedAt = changeTimes.get(file) ?? -Infinity;

        await setTimeout(Math.max(0, changedAt + WATCHER_PAUSE_MS - performance.now()));
        await write(file, text);
      };

      try {
        await server.listen();

        const [url] = server.resolvedUrls?.local ?? [];

        if (!url) throw new Error('The dev server has no address.');

        await use({ url, edit });
      } finally {
        await server.close();
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
});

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
      await project.edit('lazy.tsx', `import './label.styles';${counter(BLUE)}`);
      // A wrong page reload would come in this time.
      await page.waitForTimeout(1000);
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
