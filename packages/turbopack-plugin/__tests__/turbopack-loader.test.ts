import { describe, expect, test, vi } from 'vitest';

import stylexTurbopackLoader from '../src/turbopack-loader';
import type { StyleXTurbopackLoaderOptions } from '../src/types';

type LoaderOptions = Partial<StyleXTurbopackLoaderOptions>;

// The source text holds no `stylex`, so only a configured import source can
// select it, and only a compiler that knows that source can transform it.
const CUSTOM_SOURCE_MODULE = [
  "import * as css from 'design-system';",
  "export const styles = css.create({ red: { color: 'red' } });",
].join('\n');

/** Runs the loader once and returns the code it handed back. */
async function runLoader(
  options: LoaderOptions,
  sourceCode: string,
  carrierContext: object = {}
): Promise<string> {
  let output: unknown;

  const context = {
    ...carrierContext,
    context: '/project/src',
    resourcePath: '/project/src/styles.js',
    getOptions: () => options,
    async:
      () =>
      (error: Error | null | undefined, code?: unknown): void => {
        if (error) {
          throw error;
        }

        output = code;
      },
  };

  await stylexTurbopackLoader.call(
    context as unknown as ThisParameterType<typeof stylexTurbopackLoader>,
    sourceCode,
    undefined
  );

  return String(output);
}

describe('stylexTurbopackLoader', () => {
  const rsOptions = { dev: false, runtimeInjection: false };

  test('transforms a module that imports from a source set in stylexImports', async () => {
    const code = await runLoader(
      { stylexImports: ['design-system'], rsOptions },
      CUSTOM_SOURCE_MODULE
    );

    expect(code).not.toContain('css.create');
  });

  // The options of a loader are JSON, which has no regular expression.
  test.each<[string, LoaderOptions['rsOptions'], boolean]>([
    ['include that matches', { include: [{ source: 'STYLES', flags: 'i' }] }, true],
    ['include that does not match', { include: [{ source: 'STYLES' }] }, false],
    ['exclude that matches', { exclude: [{ source: '\\.js$' }] }, false],
    ['exclude that does not match', { exclude: ['**/*.ts', { source: '\\.ts$' }] }, true],
  ])('reads a regular expression in JSON form: %s', async (_name, filter, isCompiled) => {
    const code = await runLoader(
      { stylexImports: ['design-system'], rsOptions: { ...rsOptions, ...filter } },
      CUSTOM_SOURCE_MODULE
    );

    expect(code.includes('css.create')).toBe(!isCompiled);
  });

  // A JavaScript config has no type check. Without this error, each module fails
  // with a message that does not name the option.
  test.each(['include', 'exclude'])('refuses %s without an array', async name => {
    const options = { rsOptions: { ...rsOptions, [name]: { source: 'styles' } } };

    await expect(
      runLoader({ stylexImports: ['design-system'], ...options }, CUSTOM_SOURCE_MODULE)
    ).rejects.toThrow(`rsOptions.${name} must be an array of globs or regular expressions.`);
  });

  test('transforms a module that imports from a source set in rsOptions', async () => {
    const code = await runLoader(
      { rsOptions: { ...rsOptions, importSources: ['design-system'] } },
      CUSTOM_SOURCE_MODULE
    );

    expect(code).not.toContain('css.create');
  });

  test('returns a module that mentions no import source unchanged', async () => {
    const sourceCode = 'export const answer = 42;';

    await expect(runLoader({ rsOptions }, sourceCode)).resolves.toBe(sourceCode);
  });

  // Turbopack does not see the files that the compiler reads. This call tells it
  // to run the loader again when a token file moves.
  test('resolves the token files in the carrier setup only', async () => {
    const source = [
      "import * as stylex from '@stylexjs/stylex';",
      "import { a } from './a.stylex';",
      "import 'package/b.stylex.const';",
      "import './missing.stylex';",
      "import './no-token';",
      "import 'package';",
      "export const styles = stylex.create({ red: { color: 'red' } });",
    ].join('\n');
    const resolve = vi.fn((_directory: string, specifier: string) =>
      specifier === './a.stylex'
        ? Promise.resolve('/project/src/a.stylex.js')
        : Promise.reject(new Error('no'))
    );
    const context = {
      getLogger: () => ({ debug: () => undefined }),
      getResolve: () => resolve,
    };

    const code = await runLoader({ rsOptions, transport: 'ledger' }, source, context);

    expect(resolve.mock.calls.map(([, specifier]) => specifier).sort()).toEqual([
      './a.stylex',
      './missing.stylex',
      'package/b.stylex.const',
    ]);
    // The default setup has no such function, so a call would throw.
    await expect(runLoader({ rsOptions }, source)).resolves.toBe(code);
  });

  test('gives a warning for an empty file to the logger of Turbopack', async () => {
    const warn = vi.fn();
    const getLogger = vi.fn(() => ({ warn }));

    await runLoader({ rsOptions, transport: 'graph' }, '', { getLogger });

    expect(getLogger).toHaveBeenCalledExactlyOnceWith('stylex');
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('styles.js'));

    await runLoader({ rsOptions }, '', { getLogger });

    expect(getLogger).toHaveBeenCalledOnce();
  });
});
