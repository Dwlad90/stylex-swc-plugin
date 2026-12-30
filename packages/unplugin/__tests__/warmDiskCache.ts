/** The tests of a build that starts from a disk cache, for each bundler that has one. */

import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { describe, expect, test, vi } from 'vitest';

import type { UnpluginStylexRSOptions } from '../src/types';

export interface BuiltCssFile {
  name: string;
  source: string;
}

export interface BuildSettings {
  /** A second build of the same fixture then starts from the disk cache. */
  keepsCache?: boolean;
  options?: UnpluginStylexRSOptions;
  /** The file of the bundler config, for `cache.buildDependencies`. */
  configFile?: string;
  /** A file that only a child compiler builds. */
  childEntry?: string;
}

/** The part of a compiler that both bundlers have. */
interface WatchedCompiler {
  watch: (options: object, onBuild: () => void) => unknown;
  close: (onClose: (error?: Error | null) => void) => void;
}

interface Bundler {
  createCompiler: (root: string, settings: BuildSettings) => WatchedCompiler;
  /** Writes a project with the marker in `global.css`, and gives its directory. */
  writeFixture: (color: string) => Promise<string>;
  build: (root: string, settings: BuildSettings) => Promise<BuiltCssFile[]>;
}

/** Reads the stylesheets in `dist`, in the order of their names. */
export async function readBuiltCss(root: string): Promise<BuiltCssFile[]> {
  const outDir = path.join(root, 'dist');
  const names = (await readdir(outDir)).filter(name => name.endsWith('.css'));

  return Promise.all(
    names.toSorted().map(async name => ({
      name,
      source: await readFile(path.join(outDir, name), 'utf8'),
    }))
  );
}

const styled = (color: string, imports = '') => `import './global.css';
${imports}
import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({ root: { color: '${color}' } });
`;

/**
 * The bundler does not compile a module that is in its cache, so the plugin does not see
 * the rules of that module. Each build here has its own plugin, as in a new process. A
 * test makes some real builds, which can be longer than the default limit on a slow machine.
 */
export function testWarmDiskCache({ build, createCompiler, writeFixture }: Bundler): void {
  describe.each<[string, UnpluginStylexRSOptions]>([
    ['the marker', {}],
    ['a standalone stylesheet', { useCssPlaceholder: false, fileName: 'stylex.css' }],
  ])('when a build starts from the disk cache, with %s', { timeout: 60_000 }, (_name, options) => {
    const cssOf = async (root: string, settings: BuildSettings = {}) => {
      const files = await build(root, { keepsCache: true, options, ...settings });

      return files.map(({ source }) => source).join('\n');
    };

    test('keeps the rules', async () => {
      const root = await writeFixture('red');
      const cold = await cssOf(root);

      expect(cold).toMatch(/color:\s*red/);
      expect(await cssOf(root)).toBe(cold);
      expect(await cssOf(root)).toBe(cold);
    });

    test('keeps the rules of a child compiler', async () => {
      const root = await writeFixture('red');

      await writeFile(
        path.join(root, 'child.js'),
        styled('green').replace("import './global.css';", '')
      );

      const cold = await cssOf(root, { childEntry: './child.js' });

      expect(cold).toMatch(/color:\s*red/);
      expect(cold).toMatch(/color:\s*green/);
      expect(await cssOf(root, { childEntry: './child.js' })).toBe(cold);
    });

    test('keeps the rules of the modules that did not change', async () => {
      const root = await writeFixture('red');
      const card = path.join(root, 'card.js');

      await writeFile(path.join(root, 'main.js'), styled('red', "import './card.js';"));
      await writeFile(card, styled('green'));
      await cssOf(root);

      await writeFile(card, styled('blue'));

      const css = await cssOf(root);

      expect(css).toMatch(/color:\s*red/);
      expect(css).toMatch(/color:\s*blue/);
      expect(css).not.toMatch(/color:\s*green/);
    });

    test('has no rules of a module that lost its styles', async () => {
      const root = await writeFixture('red');
      const card = path.join(root, 'card.js');

      await writeFile(path.join(root, 'main.js'), styled('red', "import './card.js';"));
      await writeFile(card, styled('green'));
      await cssOf(root);

      await writeFile(card, 'export const styles = null;\n');

      const css = await cssOf(root);

      expect(css).toMatch(/color:\s*red/);
      expect(css).not.toMatch(/color:\s*green/);
      expect(await cssOf(root)).toBe(css);
    });

    // In watch mode, Rspack can keep the old data of a module that it compiles again.
    test('has no rules of a module that lost its styles in watch mode', async () => {
      const root = await writeFixture('red');
      const card = path.join(root, 'card.js');

      await writeFile(path.join(root, 'main.js'), styled('red', "import './card.js';"));
      await writeFile(card, styled('green'));

      const compiler = createCompiler(root, { keepsCache: true, options });
      const waitForCss = (check: (css: string) => void) =>
        vi.waitFor(async () => check(JSON.stringify(await readBuiltCss(root))), 20_000);

      compiler.watch({ aggregateTimeout: 20 }, () => {});

      try {
        await waitForCss(css => expect(css).toMatch(/color:\s*green/));
        await writeFile(card, styled('blue'));
        await waitForCss(css => expect(css).toMatch(/color:\s*blue/));
        await writeFile(card, 'export const styles = null;\n');
        await waitForCss(css => expect(css).not.toMatch(/color:\s*blue/));
      } finally {
        await new Promise(resolve => {
          compiler.close(resolve);
        });
      }

      const css = await cssOf(root);

      expect(css).toMatch(/color:\s*red/);
      expect(css).not.toMatch(/color:\s*(?:green|blue)/);
    });

    test('uses the CSS option of this build, and not the one of the cache', async () => {
      const root = await writeFixture('red');
      const noCss = { ...options, extractCSS: false };
      const cssWith = async (settings: UnpluginStylexRSOptions) =>
        JSON.stringify(await build(root, { keepsCache: true, options: settings }));

      expect(await cssWith(noCss)).not.toMatch(/color:\s*red/);
      expect(await cssWith(options)).toMatch(/color:\s*red/);
      expect(await cssWith(noCss)).not.toMatch(/color:\s*red/);
    });

    // The README tells users to set `cache.buildDependencies` for this.
    test('has no old class names after a change of an option', async () => {
      const root = await writeFixture('red');
      const configFile = path.join(root, 'bundler.config.cjs');
      const cssWithPrefix = async (classNamePrefix: string) => {
        await writeFile(configFile, `module.exports = '${classNamePrefix}';\n`);

        return cssOf(root, {
          configFile,
          options: {
            ...options,
            rsOptions: {
              classNamePrefix,
              dev: false,
              unstable_moduleResolution: { type: 'commonJS' },
            },
          },
        });
      };

      expect(await cssWithPrefix('old')).toMatch(/\.old\w+/);

      const css = await cssWithPrefix('new');

      expect(css).toMatch(/\.new\w+/);
      expect(css).not.toContain('.old');
      expect(await cssWithPrefix('new')).toBe(css);
    });

    test('has no rules of a module that the build does not use now', async () => {
      const root = await writeFixture('red');
      const main = path.join(root, 'main.js');

      await writeFile(main, styled('red', "import './card.js';"));
      await writeFile(path.join(root, 'card.js'), styled('green'));
      expect(await cssOf(root)).toMatch(/color:\s*green/);

      await writeFile(main, styled('red'));

      const css = await cssOf(root);

      expect(css).toMatch(/color:\s*red/);
      expect(css).not.toMatch(/color:\s*green/);
    });

    // Rspack and JSON have no value for `Infinity`.
    test('keeps a constant that is not a finite number', async () => {
      const root = await writeFixture('red');

      await writeFile(
        path.join(root, 'tokens.stylex.js'),
        `import * as stylex from '@stylexjs/stylex';
export const limits = stylex.defineConsts({ most: Infinity });
`
      );
      await writeFile(
        path.join(root, 'main.js'),
        `import './global.css';
import * as stylex from '@stylexjs/stylex';
import { limits } from './tokens.stylex.js';

export const styles = stylex.create({ root: { flexGrow: limits.most } });
`
      );

      const cold = await cssOf(root);

      expect(cold).toMatch(/flex-grow:\s*Infinity/);
      expect(await cssOf(root)).toBe(cold);
    });
  });
}
