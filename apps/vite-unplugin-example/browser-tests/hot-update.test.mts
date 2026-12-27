/** What a user of the Vite dev server sees after an edit. */

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { test as base, expect } from '@playwright/test';
import stylex from '@stylexswc/unplugin/vite';
import react from '@vitejs/plugin-react';
import { createServer } from 'vite';

const MARKER = '/* @stylex-placeholder */';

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

const FILES = {
  'index.html': '<div id="root"></div><script type="module" src="/index.tsx"></script>',
  'global.css': MARKER,
  'index.tsx': `
import { createRoot } from 'react-dom/client';
import './global.css';
import Counter from './counter';

createRoot(document.getElementById('root')!).render(<Counter />);
`,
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
          stylex({
            useCssPlaceholder: stylesheet === 'a stylesheet with the marker' ? MARKER : false,
            rsOptions: { dev: true, unstable_moduleResolution: { type: 'commonJS' } },
          }),
        ],
        server: { host: '127.0.0.1', port: 0 },
      });

      try {
        await server.listen();

        const [url] = server.resolvedUrls?.local ?? [];

        if (!url) throw new Error('The dev server has no address.');

        await use({ url, edit: write });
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
