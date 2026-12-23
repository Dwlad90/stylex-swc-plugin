import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { StyleXRule } from '@stylexswc/rs-compiler';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import carrierLoader from '../src/carrier-loader';
import type { RulesVariant } from '../src/rules-variant';

const OWN_CONTENT = '.own { color: red; }';

let projectDir: string;
let carrierPath: string;

beforeEach(() => {
  projectDir = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-carrier-loader-')));
  mkdirSync(path.join(projectDir, 'app'));
  carrierPath = path.join(projectDir, 'app', 'carrier.css');
  writeFileSync(carrierPath, OWN_CONTENT);
});

afterEach(() => {
  rmSync(projectDir, { recursive: true, force: true });
});

const rule = (index: number): StyleXRule =>
  [`x${index}`, { ltr: `.x${index}{z-index:${index}}`, rtl: null }, 3000] as unknown as StyleXRule;

const variant = (rules: StyleXRule[], ...imports: RulesVariant[]): RulesVariant => ({
  rules,
  imports: () => imports,
  warnings: [],
});

/** Runs the loader with a stand-in for the loader context of Turbopack. */
async function runLoader(
  gathered: unknown,
  resourcePath = carrierPath
): Promise<{ css: string; importModule: ReturnType<typeof vi.fn>; warnings: string[] }> {
  const warnings: string[] = [];
  const importModule = vi.fn(() => Promise.resolve(gathered));
  const context = {
    context: path.dirname(resourcePath),
    resourcePath,
    importModule,
    // Only the ledger transport uses these.
    fs: undefined as never,
    addDependency: () => undefined,
    getResolve: undefined as never,
    emitWarning: (warning: string | Error) => {
      warnings.push(String(warning));
    },
    getOptions: () => ({
      carrierPath,
      gatherModule: path.join(projectDir, '.stylexswc', 'gather.js'),
      sheetOptions: {},
    }),
  };
  const css = await carrierLoader.call(context, OWN_CONTENT);

  return { css, importModule, warnings };
}

const count = (css: string, text: string): number => css.split(text).length - 1;

describe('the loader of the carrier stylesheet', () => {
  test('puts the rules after the content of the carrier', async () => {
    const { css, importModule } = await runLoader(variant([], variant([rule(1)])));

    expect(css.startsWith(OWN_CONTENT)).toBe(true);
    expect(css).toContain('z-index:1');
    expect(importModule).toHaveBeenCalledExactlyOnceWith('../.stylexswc/gather.js');
  });

  test('visits a module one time when many modules or a cycle reach it', async () => {
    const imports: RulesVariant[] = [];
    const first: RulesVariant = { rules: [rule(1)], imports: () => imports, warnings: [] };
    const second = variant([rule(2)], first);

    imports.push(second, first);

    const { css } = await runLoader(variant([], first, second, first));

    expect(count(css, 'z-index:1}')).toBe(1);
    expect(count(css, 'z-index:2}')).toBe(1);
  });

  // A walk with recursion would fill the call stack here. The build test has the
  // same case with real modules.
  test('follows a chain of 100,000 imports', async () => {
    let chain = variant([rule(1)]);

    for (let depth = 0; depth < 100_000; depth += 1) {
      chain = variant([], chain);
    }

    expect((await runLoader(chain)).css).toContain('z-index:1');
  });

  test('gives each warning of the variants one time', async () => {
    const first = { ...variant([rule(1)]), warnings: ['a', 'b'] };
    const { css, warnings } = await runLoader({
      ...variant([], first, { ...variant([]), warnings: ['b', 'c'] }),
      warnings: ['c', 'd'],
    });

    expect(css).toContain('z-index:1');
    expect(warnings.sort()).toEqual(['a', 'b', 'c', 'd'].map(text => `Error: ${text}`));
  });

  test('leaves a different file with the same name unchanged', async () => {
    const other = path.join(projectDir, 'carrier.css');

    writeFileSync(other, OWN_CONTENT);

    const { css, importModule } = await runLoader(variant([]), other);

    expect(css).toBe(OWN_CONTENT);
    expect(importModule).not.toHaveBeenCalled();
  });

  test.skipIf(process.platform === 'win32')(
    'knows the carrier when a directory of its path is a link',
    async () => {
      const link = path.join(projectDir, 'link');

      symlinkSync(path.dirname(carrierPath), link);

      const { css } = await runLoader(
        variant([], variant([rule(1)])),
        path.join(link, 'carrier.css')
      );

      expect(css).toContain('z-index:1');
    }
  );

  test('gives an error when the gather module lists no route file', async () => {
    await expect(runLoader(variant([]))).rejects.toThrow(
      `found no route file, such as app/page.tsx or pages/index.tsx, in ${projectDir}.`
    );
  });

  test.each([
    [{ Button: 1, imports: [] }, 'Button, imports'],
    [{}, 'none'],
    [undefined, 'none'],
  ])('gives an error when it gets a module of the user: %o', async (module, exports) => {
    const message = `a module and not its styles (exports: ${exports})`;

    await expect(runLoader({ rules: [], imports: () => [module], warnings: [] })).rejects.toThrow(
      message
    );
    await expect(runLoader(module)).rejects.toThrow(message);
  });
});
