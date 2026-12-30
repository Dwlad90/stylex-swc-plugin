import fs from 'fs';
import path from 'path';

import { describe, expect, test, vi } from 'vitest';
import type { LoaderContext } from 'webpack';

import { BUILD_INFO_STYLEX_KEY, LOADER_TRANSFORMED_FLAG } from '../src/constants';
import stylexLoader from '../src/stylex-loader';
import stylexVirtualCssLoader from '../src/stylex-virtual-css-loader';
import type { StyleXLoaderOptions } from '../src/types';
import { parseStylexRulesFromIdentifier } from '../src/utils';

const FIXTURE_PATH = path.join(__dirname, '__fixtures__', 'Button.jsx');
const ROOT_CONTEXT = path.join(__dirname, '..');

type LoaderResult = {
  error: Error | null | undefined;
  code: string | Buffer | undefined;
  map: unknown;
};

/** The callback of a compilation in which the next loader fails at once. */
const callbackThatThrows = () =>
  vi.fn(() => {
    throw new Error('from the next loader');
  });

function createStylexLoaderContext(
  options?: Partial<StyleXLoaderOptions>,
  readOptions?: () => Partial<StyleXLoaderOptions>
) {
  const result: LoaderResult = { error: undefined, code: undefined, map: undefined };
  const buildInfo: Record<string, unknown> = {};

  const context = {
    resourcePath: FIXTURE_PATH,
    rootContext: ROOT_CONTEXT,
    context: path.dirname(FIXTURE_PATH),
    getOptions:
      readOptions ??
      (() => ({
        rsOptions: { dev: false, runtimeInjection: false },
        nextjsMode: false,
        nextjsAppRouterMode: false,
        extractCSS: true,
        ...options,
      })),
    async: () => (error: Error | null | undefined, code?: string | Buffer, map?: unknown) => {
      result.error = error;
      result.code = code;
      result.map = map;
    },
    utils: {
      // emulates webpack's contextify: absolute requests become relative
      contextify: (contextDir: string, request: string) => {
        const [file = '', query] = request.split('?');
        const relative = path.relative(contextDir, file);
        const prefixed = relative.startsWith('.') ? relative : `./${relative}`;

        return query == null ? prefixed : `${prefixed}?${query}`;
      },
    },
    _module: { buildInfo },
    _compiler: {
      options: { mode: 'development' },
      getInfrastructureLogger: () => ({ warn: vi.fn(), debug: vi.fn() }),
    },
  };

  return { context: context as unknown as LoaderContext<StyleXLoaderOptions>, result, buildInfo };
}

describe('stylex-loader', () => {
  const fixtureSource = fs.readFileSync(FIXTURE_PATH, 'utf8');

  test('appends a relative dummy import, stamps buildInfo and the transformed flag', async () => {
    const { context, result, buildInfo } = createStylexLoaderContext();

    await stylexLoader.call(context, fixtureSource, undefined);

    expect(result.error).toBeFalsy();
    const output = String(result.code);

    // transformed flag guards against double transformation
    expect(output).toContain(LOADER_TRANSFORMED_FLAG);

    // dummy import carries the rules and a context-relative `from`
    const importMatch = output.match(/import "([^"]+stylex-virtual\.css[^"]*)";/);
    expect(importMatch).not.toBeNull();

    const query = new URLSearchParams(importMatch![1]!.split('?')[1]);
    const from = query.get('from');

    expect(from).toBe(path.relative(ROOT_CONTEXT, FIXTURE_PATH));
    expect(path.isAbsolute(from!)).toBe(false);
    expect(JSON.parse(query.get('stylex')!)).not.toHaveLength(0);

    // request itself is contextified (relative), never absolute
    expect(path.isAbsolute(importMatch![1]!)).toBe(false);

    // webpack rule transport: rules stored on module buildInfo
    expect(buildInfo[BUILD_INFO_STYLEX_KEY]).toMatchObject({ resourcePath: FIXTURE_PATH });
  });

  test('writes no buildInfo on Rspack, where nothing reads it', async () => {
    const { context, result, buildInfo } = createStylexLoaderContext();

    Object.assign(context._compiler ?? {}, { rspack: {} });
    await stylexLoader.call(context, fixtureSource, undefined);

    expect(buildInfo).toEqual({});
    expect(String(result.code)).toContain('stylex-virtual.css');
  });

  // The query is JSON, which has no `Infinity`.
  test('keeps the value of a constant in the dummy import', async () => {
    const { context, result } = createStylexLoaderContext();
    const source = [
      "import * as stylex from '@stylexjs/stylex';",
      'export const c = stylex.defineConsts({ max: Infinity });',
    ].join('\n');

    context.resourcePath = path.join(__dirname, '__fixtures__', 'c.stylex.js');
    await stylexLoader.call(context, source, undefined);

    const [, request = ''] = /import "([^"]+)"/.exec(String(result.code)) ?? [];
    const rules = parseStylexRulesFromIdentifier(`css|${request}`) ?? [];

    expect(rules.map(([, { constVal }]) => constVal)).toEqual(['Infinity']);
  });

  test('bails out when the input was already transformed', async () => {
    const first = createStylexLoaderContext();
    await stylexLoader.call(first.context, fixtureSource, undefined);
    const transformed = String(first.result.code);

    const second = createStylexLoaderContext();
    await stylexLoader.call(second.context, transformed, undefined);

    expect(second.result.code).toBe(transformed);
    expect(second.buildInfo[BUILD_INFO_STYLEX_KEY]).toBeUndefined();
  });

  test('bails out when the input has no stylex imports', async () => {
    const { context, result, buildInfo } = createStylexLoaderContext();
    const source = 'export const answer = 42;\n';

    await stylexLoader.call(context, source, undefined);

    expect(result.code).toBe(source);
    expect(buildInfo[BUILD_INFO_STYLEX_KEY]).toBeUndefined();
  });

  test('transforms a module that imports from a custom importSource', async () => {
    // The source text holds no `stylex`, so only the configured source can
    // select it. The scan must read the same options the compiler reads.
    const { context, result } = createStylexLoaderContext({
      rsOptions: { dev: false, runtimeInjection: false, importSources: ['design-system'] },
    });
    const source = [
      "import * as css from 'design-system';",
      "export const styles = css.create({ red: { color: 'red' } });",
    ].join('\n');

    await stylexLoader.call(context, source, undefined);

    expect(result.error).toBeFalsy();
    expect(String(result.code)).toContain(LOADER_TRANSFORMED_FLAG);
  });

  test('completes when the loader is given no options', async () => {
    // A direct webpack user can add the loader without options. The loader
    // must still call back, or webpack waits for it forever.
    const { context, result } = createStylexLoaderContext(undefined, () => ({}));

    await stylexLoader.call(context, fixtureSource, undefined);

    expect(result.error).toBeFalsy();
    expect(String(result.code)).toContain(LOADER_TRANSFORMED_FLAG);
  });

  // Webpack ignores the promise of a loader that called `async`, so only the callback can
  // give it the error.
  test('gives the error of a wrong option to the callback', async () => {
    const { context, result } = createStylexLoaderContext(undefined, () => ({
      rsOptions: JSON.parse('{ "importSources": 5 }') as StyleXLoaderOptions['rsOptions'],
    }));

    await stylexLoader.call(context, 'export const answer = 42;', undefined);

    expect(result.error?.message).toBe(
      'importSources or stylexImports must be an array, but it is 5.'
    );
  });

  // A second call would hide the error of the next loader behind a different one.
  test.each([
    ['an empty module', ''],
    ['a module without StyleX', 'export const answer = 42;'],
    ['a module with StyleX', fixtureSource],
    ['a module that does not compile', "import 'stylex'; const ="],
  ])('calls back one time for %s when the callback throws', async (_name, source) => {
    const { context } = createStylexLoaderContext();
    const callback = callbackThatThrows();

    context.async = () => callback;

    await expect(stylexLoader.call(context, source, undefined)).rejects.toThrow(
      'from the next loader'
    );
    expect(callback).toHaveBeenCalledOnce();
  });

  test('skips the dummy import when extractCSS is disabled', async () => {
    const { context, result } = createStylexLoaderContext({ extractCSS: false });

    await stylexLoader.call(context, fixtureSource, undefined);

    expect(String(result.code)).not.toContain('stylex-virtual.css');
    // still transformed — the double-transform guard must hold here too
    expect(String(result.code)).toContain(LOADER_TRANSFORMED_FLAG);
  });
});

function createVirtualCssLoaderContext(
  mode: 'development' | 'production',
  resourceQuery: string,
  hot = false
) {
  const result: LoaderResult = { error: undefined, code: undefined, map: undefined };
  const cacheable = vi.fn();

  const context = {
    hot,
    resourceQuery,
    cacheable,
    async: () => (error: Error | null | undefined, code?: string | Buffer, map?: unknown) => {
      result.error = error;
      result.code = code;
      result.map = map;
    },
    _compiler: { options: { mode } },
  };

  return { context: context as unknown as LoaderContext<unknown>, result, cacheable };
}

describe('stylex-virtual-css-loader', () => {
  const stylexQuery = `?${new URLSearchParams({
    from: 'app/Button.jsx',
    stylex: JSON.stringify([['x1abcd', { ltr: '.x1abcd{color:red}', rtl: null }, 3000]]),
  }).toString()}`;

  test('appends a content-hashed dummy rule in development', async () => {
    const { context, result, cacheable } = createVirtualCssLoaderContext(
      'development',
      stylexQuery
    );

    await stylexVirtualCssLoader.call(context, '/* dummy */', undefined);

    expect(cacheable).not.toHaveBeenCalled();
    expect(String(result.code)).toMatch(/\.stylex-hashed-[A-Za-z0-9]+ \{\}/);
  });

  test('is not in the cache with hot updates, so each build loads the stylesheet again', async () => {
    const { context, cacheable } = createVirtualCssLoaderContext('development', stylexQuery, true);

    await stylexVirtualCssLoader.call(context, '/* dummy */', undefined);

    expect(cacheable).toHaveBeenCalledWith(false);
  });

  test('passes through in production and stays cacheable', async () => {
    const { context, result, cacheable } = createVirtualCssLoaderContext('production', stylexQuery);

    await stylexVirtualCssLoader.call(context, '/* dummy */', undefined);

    expect(result.code).toBe('/* dummy */');
    // the pass-through output is stable — it must not defeat the fs cache
    expect(cacheable).not.toHaveBeenCalled();
  });

  test.each([
    ['with', stylexQuery],
    ['without', '?foo=bar'],
  ])('calls back one time %s a stylex query when the callback throws', async (_name, query) => {
    const { context } = createVirtualCssLoaderContext('development', query);
    const callback = callbackThatThrows();

    context.async = () => callback;

    await expect(stylexVirtualCssLoader.call(context, '/* dummy */', undefined)).rejects.toThrow(
      'from the next loader'
    );
    expect(callback).toHaveBeenCalledOnce();
  });

  test('passes through without a stylex query', async () => {
    const { context, result } = createVirtualCssLoaderContext('development', '?foo=bar');

    await stylexVirtualCssLoader.call(context, '/* dummy */', undefined);

    expect(result.code).toBe('/* dummy */');
  });
});
