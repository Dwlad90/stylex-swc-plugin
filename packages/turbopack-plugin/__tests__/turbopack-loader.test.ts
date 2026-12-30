import { SourceMap } from 'node:module';
import path from 'node:path';

import { describe, expect, test, vi } from 'vitest';

import stylexTurbopackLoader from '../src/turbopack-loader';
import type { CarrierSetupLoaderOptions, CompileOptions } from '../src/types';
import { loaderContext } from './loader-context';
import { makeTemporaryDirectory } from './temporary-directory';

type Context = ThisParameterType<typeof stylexTurbopackLoader>;
type LoaderOptions = CompileOptions | CarrierSetupLoaderOptions;

// The source text holds no `stylex`, so only a configured import source can
// select it, and only a compiler that knows that source can transform it.
const CUSTOM_SOURCE_MODULE = [
  "import * as css from 'design-system';",
  "export const styles = css.create({ red: { color: 'red' } });",
].join('\n');

type Output = Parameters<ReturnType<Context['async']>>;

/** Runs the loader once and returns what it handed back. */
async function runLoaderForOutput(
  options: LoaderOptions,
  sourceCode: string,
  carrierContext: Partial<Context> = {},
  inputSourceMap?: Output[2]
): Promise<{ code: Output[1]; map: Output[2] }> {
  let output: { code: Output[1]; map: Output[2] } | undefined;

  const context = loaderContext<Context>({
    sourceMap: undefined,
    resourcePath: '/project/src/styles.js',
    ...carrierContext,
    context: '/project/src',
    getOptions: () => options,
    async: () => (error, code, map) => {
      if (error) {
        throw error;
      }

      output = { code, map };
    },
  });

  await stylexTurbopackLoader.call(context, sourceCode, inputSourceMap);

  if (output === undefined) {
    throw new Error('The loader gave no output.');
  }

  return output;
}

const runLoader = async (...run: Parameters<typeof runLoaderForOutput>): Promise<string> =>
  String((await runLoaderForOutput(...run)).code);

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

  test('gives an error of the options to the callback, also for an empty module', async () => {
    const failure = new Error('no options');
    const callback = vi.fn();
    const context = loaderContext<Context>({
      resourcePath: '/project/src/styles.js',
      getOptions: () => {
        throw failure;
      },
      async: () => callback,
    });

    await stylexTurbopackLoader.call(context, '', undefined);

    expect(callback).toHaveBeenCalledExactlyOnceWith(failure);
  });

  // A second call would hide the error of the next loader behind a different one.
  test.each([
    ['an empty module', ''],
    ['a module without StyleX', 'export const answer = 42;'],
    ['a module with StyleX', CUSTOM_SOURCE_MODULE],
    ['a module that does not compile', "import 'stylex'; const ="],
  ])('calls back one time for %s when the callback throws', async (_name, source) => {
    const callback = vi.fn(() => {
      throw new Error('from the next loader');
    });
    const context = loaderContext<Context>({
      sourceMap: undefined,
      resourcePath: '/project/src/styles.js',
      getOptions: () => ({ stylexImports: ['design-system'], rsOptions }),
      async: () => callback,
    });

    await expect(stylexTurbopackLoader.call(context, source, undefined)).rejects.toThrow(
      'from the next loader'
    );
    expect(callback).toHaveBeenCalledOnce();
  });

  test('transforms a module that imports from a source set in rsOptions', async () => {
    const code = await runLoader(
      { rsOptions: { ...rsOptions, importSources: ['design-system'] } },
      CUSTOM_SOURCE_MODULE
    );

    expect(code).not.toContain('css.create');
  });

  // Next.js has thousands of files, and some of them have a text that looks like StyleX.
  test.each([
    ['/project/node_modules/next/dist/client/a.js', false],
    ['C:\\project\\node_modules\\next\\dist\\client\\a.js', false],
    ['/p/node_modules/.pnpm/next@16.4.6/node_modules/next/dist/a.js', false],
    ['/project/node_modules/next-ui/dist/a.js', true],
    ['/project/node_modules/@scope/next/dist/a.js', true],
    ['/project/next/dist/a.js', true],
  ])('compiles %s: %s', async (resourcePath, isCompiled) => {
    const code = await runLoader(
      { stylexImports: ['design-system'], rsOptions },
      CUSTOM_SOURCE_MODULE,
      { resourcePath }
    );

    expect(code !== CUSTOM_SOURCE_MODULE).toBe(isCompiled);
  });

  test('returns a module that mentions no import source unchanged', async () => {
    const sourceCode = 'export const answer = 42;';

    await expect(runLoader({ rsOptions }, sourceCode)).resolves.toBe(sourceCode);
  });

  const ledgerOptions = (): LoaderOptions => {
    const directory = makeTemporaryDirectory('loader');

    return {
      rsOptions,
      transport: 'ledger',
      stateDir: path.join(directory, '.next'),
      changeStamp: path.join(directory, '.stylexswc', 'stamp'),
    };
  };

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
      addDependency: () => undefined,
      addMissingDependency: () => undefined,
      getResolve: () => resolve,
    };

    const code = await runLoader(ledgerOptions(), source, context);

    expect(resolve.mock.calls.map(([, specifier]) => specifier).sort()).toEqual([
      './a.stylex',
      './missing.stylex',
      // With the conditions of Babel, and then with the other ones of the compiler.
      'package/b.stylex.const',
      'package/b.stylex.const',
    ]);
    // The default setup has no such function, so a call would throw.
    await expect(runLoader({ rsOptions }, source)).resolves.toBe(code);
  });

  /** What the graph transport adds to the options. */
  const graphOptions = {
    rsOptions,
    transport: 'graph',
    stateDir: '/project',
    memoId: 'id',
  } as const;

  // `next/dist` replaces some modules with an empty one, but a user can have such a name too.
  test.each([
    ['/project/node_modules/client-only/index.js', 1],
    ['/project/node_modules/client-only', 0],
    ['/project/next/dist/compiled/empty.js', 0],
    ['/project/src/empty-state.tsx', 1],
  ])('gives a warning for %s with no text: %i', async (resourcePath, count) => {
    const warn = vi.fn();
    const context = loaderContext<Context>({
      resourcePath,
      getOptions: () => graphOptions,
      async: () => () => undefined,
      getLogger: () => loaderContext<ReturnType<Context['getLogger']>>({ warn }),
    });

    await stylexTurbopackLoader.call(context, '', undefined);

    expect(warn).toHaveBeenCalledTimes(count);
  });

  test('gives a warning for an empty file to the logger of Turbopack', async () => {
    const warn = vi.fn();
    const getLogger = vi.fn(() => loaderContext<ReturnType<Context['getLogger']>>({ warn }));

    await runLoader(graphOptions, '', { getLogger });

    expect(getLogger).toHaveBeenCalledExactlyOnceWith('stylex');
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('styles.js'));

    await runLoader({ rsOptions }, '', { getLogger });

    expect(getLogger).toHaveBeenCalledOnce();
  });

  // The loader before this one added a line at the start.
  test.each([
    ['the PostCSS setup', () => ({ rsOptions })],
    ['the ledger transport', ledgerOptions],
  ])('gives a source map to the authored file in %s', async (_name, optionsOf) => {
    const context: Partial<Context> = {
      sourceMap: true,
      addDependency: () => undefined,
      addMissingDependency: () => undefined,
      getResolve: () => () => Promise.reject(new Error('no')),
    };
    const source = [
      '// added',
      "import * as stylex from '@stylexjs/stylex';",
      "export const styles = stylex.create({ red: { color: 'red' } });",
    ].join('\n');
    const mapTo = (file: string): string =>
      JSON.stringify({ version: 3, names: [], sources: [file], mappings: ';AAAA;AACA' });
    const options = optionsOf();
    /** The authored place of the styles, in the map that the loader gives. */
    const originOf = async (file: string): Promise<object> => {
      const { code, map } = await runLoaderForOutput(options, source, context, mapTo(file));
      const line = String(code)
        .split('\n')
        .findIndex(text => text.includes('const styles'));

      if (typeof map !== 'string') {
        throw new TypeError('The loader gave no source map.');
      }

      return new SourceMap(JSON.parse(map) as ConstructorParameters<typeof SourceMap>[0]).findEntry(
        line,
        0
      );
    };

    expect(await originOf('authored.tsx')).toMatchObject({
      originalSource: expect.stringContaining('authored.tsx') as string,
      originalLine: 1,
    });
    // The text is the same, but a saved result has the map to the first file.
    expect(await originOf('renamed.tsx')).toMatchObject({
      originalSource: expect.stringContaining('renamed.tsx') as string,
    });
  });
});
