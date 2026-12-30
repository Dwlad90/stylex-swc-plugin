import { writeFile } from 'node:fs/promises';

import type { HotPayload, Plugin } from 'vite';
import { afterAll, describe, expect, test } from 'vitest';

import type { UnpluginStylexRSOptions } from '../src/types';
import { placeholder, removeFixtureRoots } from './viteFixtures';
import { reloads, wait, startHotServer } from './viteHotServer';

// Not after each test, because other tests still use their directories.
afterAll(removeFixtureRoots);

// Stands in for a compile-time macro. StyleX cannot read `brand()`, so a module
// that has it compiles only after this plugin.
const expandBrandMacro: Plugin = {
  name: 'expand-brand-macro',
  enforce: 'pre',
  transform(code) {
    return code.includes('brand(') ? code.replaceAll(/brand\(('[^']+')\)/g, '$1') : null;
  },
};

const macroSource = (...colors: string[]): string => `import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
${colors.map((color, index) => `  s${index}: { color: brand('${color}') },`).join('\n')}
});
`;

interface MacroEdit {
  /** The errors before the browser asks for the module. */
  errors: HotPayload[];
  /** The stylesheet immediately after the first message. */
  servedCss: string;
  /** The stylesheet after the browser got the new module, without the replaced rules. */
  settledCss: string;
  /** A message made the browser get the stylesheet again: an update of it, or a page reload. */
  isRefreshed: boolean;
}

// Edits one module. After the first message from the dev server it fetches only
// the stylesheet, because a page reload can ask for the stylesheet before the
// module. Reports what the browser got.
async function editMacroModule(
  before: string,
  after: string,
  {
    options = {},
    ssr = false,
    truncateFirst = false,
    file = 'main.js',
    url = `/${file}`,
  }: {
    file?: string;
    options?: UnpluginStylexRSOptions;
    ssr?: boolean;
    truncateFirst?: boolean;
    url?: string;
  } = {}
): Promise<MacroEdit> {
  const hot = await startHotServer({ [file]: before }, { options, plugins: [expandBrandMacro] });

  try {
    await hot.server.environments[ssr ? 'ssr' : 'client'].transformRequest(url);
    await hot.open();

    // Some editors make the file empty before they write it, and the watcher
    // can report the empty file. Vite waits for the content up to 100 ms.
    if (truncateFirst) {
      await hot.write(file, '');
      await wait(30);
      await writeFile(hot.pathOf(file), after);
    } else {
      await hot.edit(file, after);
    }

    await hot.firstMessage();

    const servedCss = await hot.css();
    const errors = hot.sent.filter(payload => payload.type === 'error');

    // The old rules stay until the browser gets the new code.
    if (!ssr) await hot.get(url);
    await hot.quiet();

    return {
      errors,
      servedCss,
      settledCss: await hot.css(),
      isRefreshed: hot.updatedPaths().includes(hot.cssPath) || reloads(hot.sent) > 0,
    };
  } finally {
    await hot.close();
  }
}

// The tests wait much more than they work, so they run at the same time. Their
// waits can be longer than the default limit of 5 seconds.
describe('Vite hot update', { concurrent: true, timeout: 60_000 }, () => {
  // A hot update must use the output of the plugins that run before StyleX. The
  // raw file can have macros that StyleX cannot read.
  describe.each([
    ['a stylesheet with the marker', { useCssPlaceholder: placeholder }],
    ['a standalone stylesheet', { fileName: 'stylex.css' }],
  ])('of a module with macros, with %s', (_name, options) => {
    test('updates the rules of a module with macros', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), { options });

      expect(edit.errors).toEqual([]);
      expect(edit.isRefreshed).toBe(true);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('drops the old rules of a module that has a query', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        url: '/main.js?part=1',
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('updates the rules of a module that only the server uses', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        ssr: true,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('drops the rules of a module that loses its styles', async () => {
      const edit = await editMacroModule(macroSource('red'), 'export const styles = {};\n', {
        options,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.isRefreshed).toBe(true);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('keeps the replaced rules until the page can have the new code', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), { options });

      expect(edit.servedCss).toMatch(/color:\s*red/);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
      expect(edit.settledCss).toMatch(/color:\s*blue/);
    });

    test('does not keep the old value of a variable', async () => {
      // The value of a media query has its own rule, which the edit removes.
      const tokens = (value: string) => `import * as stylex from '@stylexjs/stylex';
export const tokens = stylex.defineVars({ text: ${value} });
`;
      const edit = await editMacroModule(
        tokens("{ default: brand('red'), '@media (min-width: 1px)': 'blue' }"),
        tokens("brand('red')"),
        { options, file: 'tokens.stylex.js' }
      );

      expect(edit.servedCss).toMatch(/:\s*red/);
      expect(edit.servedCss).not.toMatch(/:\s*blue/);
    });

    test('keeps the last good rules after an edit that does not compile', async () => {
      const edit = await editMacroModule(macroSource('red'), `${macroSource('blue')}const =`, {
        options,
      });

      // The hook is silent. The error comes with the module request.
      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*red/);
    });

    test('waits for an editor that makes the file empty first', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        truncateFirst: true,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('updates a very large module', async () => {
      const colors = Array.from({ length: 2000 }, (_, i) => `#${(i + 0x100000).toString(16)}`);
      const edit = await editMacroModule(macroSource('red'), macroSource(...colors), { options });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toContain(colors[0]);
      expect(edit.servedCss).toContain(colors.at(-1));
    });

    test('updates a module that gets its first styles', async () => {
      const edit = await editMacroModule('export const styles = {};\n', macroSource('blue'), {
        options,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
    });
  });
});
