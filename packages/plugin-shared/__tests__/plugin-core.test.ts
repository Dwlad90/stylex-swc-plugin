import path from 'path';

import { processStylexRules } from '@stylexswc/rs-compiler';
import type { StyleXRule, TransformedOptions } from '@stylexswc/rs-compiler';
import { describe, expect, test, vi } from 'vitest';
import webpack from 'webpack';

import { StyleXPluginCore, VIRTUAL_ENTRYPOINT_CSS_PATTERN } from '../src';
import type { CacheGroupOptions, StyleXPluginOption } from '../src';

const DEFAULT_CHUNK_NAME = '_stylex-test-generated';
const PACKAGE_NAME = '@stylexswc/plugin-shared';
const CONTEXT = path.join(path.sep, 'project');
const CARRIER_PATH = path.join(path.sep, 'repo', 'plugin-shared', 'dist', 'stylex.css');

type SplitChunksOptimization = {
  splitChunks?: false | { cacheGroups?: Record<string, CacheGroupOptions> };
};

function createCore(options?: StyleXPluginOption) {
  const core = new StyleXPluginCore(options);
  core.resolveCarrier(CONTEXT, CARRIER_PATH);
  return core;
}

function installCacheGroup(core: StyleXPluginCore, optimization: SplitChunksOptimization) {
  const chunkName = core.getChunkName(DEFAULT_CHUNK_NAME);
  core.assertAndInstallCacheGroup(optimization, PACKAGE_NAME, chunkName);
  return optimization.splitChunks !== false ? optimization.splitChunks?.cacheGroups : undefined;
}

describe('StyleXPluginCore.assertAndInstallCacheGroup', () => {
  test('throws when optimization.splitChunks is false', () => {
    const core = createCore();

    expect(() => installCacheGroup(core, { splitChunks: false })).toThrow(
      /optimization\.splitChunks.*should be enabled/
    );
  });

  test('throws when optimization.splitChunks is missing', () => {
    const core = createCore();

    expect(() => installCacheGroup(core, {})).toThrow(/optimization\.splitChunks/);
  });

  test('creates the cacheGroups record when splitChunks has none', () => {
    const core = createCore();
    const optimization: SplitChunksOptimization = { splitChunks: {} };

    const cacheGroups = installCacheGroup(core, optimization);

    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toBeDefined();
  });

  test('installs the full default cache group when no cacheGroup option is given', () => {
    const core = createCore();

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: {} } });
    const installed = cacheGroups?.[DEFAULT_CHUNK_NAME];

    expect(installed).toMatchObject({
      name: DEFAULT_CHUNK_NAME,
      type: 'css/mini-extract',
      chunks: 'all',
      enforce: true,
    });

    const pattern = (installed as { test: RegExp }).test;
    expect(pattern).toBeInstanceOf(RegExp);
    expect(pattern.test(CARRIER_PATH)).toBe(true);
    expect(pattern.test('/repo/plugin-shared/dist/stylex-virtual.css?from=App.js')).toBe(true);
    expect(pattern.test(path.join(CONTEXT, 'src', 'other.css'))).toBe(false);
  });

  test('preserves sibling cache groups', () => {
    const core = createCore();
    const siblings: Record<string, CacheGroupOptions> = {
      framework: { name: 'framework', priority: 40 },
      htz: { priority: 50 },
    };

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: siblings } });

    expect(cacheGroups?.framework).toEqual({ name: 'framework', priority: 40 });
    expect(cacheGroups?.htz).toEqual({ priority: 50 });
    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toBeDefined();
  });

  test('a custom cache group replaces the default entirely — no default test may leak in', () => {
    // Omitting `test` deliberately widens the group to every module of the
    // given type: this is how consumers funnel ALL extracted CSS into a
    // single stylex chunk. Merging the default `test` back in silently
    // narrowed the group to the carrier again (0.18.0-rc.1 regression).
    const core = createCore({
      cacheGroup: {
        name: 'stylex-all-css',
        type: 'css/mini-extract',
        chunks: 'all',
        enforce: true,
      },
    });

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: {} } });

    expect(cacheGroups?.['stylex-all-css']).toEqual({
      name: 'stylex-all-css',
      type: 'css/mini-extract',
      chunks: 'all',
      enforce: true,
    });
    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toBeUndefined();
  });

  test('an explicit custom test is preserved verbatim', () => {
    const customTest = /\.special\.css$/;
    const core = createCore({
      cacheGroup: { name: 'special', test: customTest },
    });

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: {} } });

    const special = cacheGroups?.special as { test: RegExp } | undefined;

    expect(special?.test).toBe(customTest);
  });

  test('a custom cache group without a name falls back to the default chunk name', () => {
    const core = createCore({ cacheGroup: { priority: 20 } });

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: {} } });

    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toEqual({
      name: DEFAULT_CHUNK_NAME,
      priority: 20,
    });
  });

  test('an explicit `name: undefined` still gets the default chunk name pinned', () => {
    // `{ name: chunkName, ...cacheGroup }` would let the user's explicit
    // undefined win the spread, un-naming the chunk and orphaning the
    // finalizeStylexAsset lookup — every extracted style would be dropped.
    const core = createCore({
      cacheGroup: { name: undefined, priority: 20 } as unknown as CacheGroupOptions,
    });

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: {} } });

    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toEqual({
      name: DEFAULT_CHUNK_NAME,
      priority: 20,
    });
  });

  test('rejects a dynamic name because the emitted chunk cannot be located', () => {
    const nameFn = () => 'computed';
    const core = createCore({
      cacheGroup: { name: nameFn, priority: 20 } as unknown as CacheGroupOptions,
    });

    expect(() => installCacheGroup(core, { splitChunks: { cacheGroups: {} } })).toThrow(
      /cacheGroup\.name.*static string/
    );
  });

  test('a RegExp shorthand is normalized as test with a static chunk name', () => {
    const shorthand = /\.css$/;
    const core = createCore({ cacheGroup: shorthand });

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: {} } });

    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toEqual({
      name: DEFAULT_CHUNK_NAME,
      test: shorthand,
    });
  });

  test('a string shorthand is normalized as test with a static chunk name', () => {
    const core = createCore({ cacheGroup: 'some-module-path' });

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: {} } });

    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toEqual({
      name: DEFAULT_CHUNK_NAME,
      test: 'some-module-path',
    });
  });

  test('`false` passes through verbatim and disables the group', () => {
    const core = createCore({ cacheGroup: false });

    const cacheGroups = installCacheGroup(core, { splitChunks: { cacheGroups: {} } });

    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toBe(false);
  });

  test('overwrites a pre-existing group under the same key', () => {
    const core = createCore();
    const optimization: SplitChunksOptimization = {
      splitChunks: {
        cacheGroups: { [DEFAULT_CHUNK_NAME]: { priority: 1 } },
      },
    };

    const cacheGroups = installCacheGroup(core, optimization);

    expect(cacheGroups?.[DEFAULT_CHUNK_NAME]).toMatchObject({
      name: DEFAULT_CHUNK_NAME,
      type: 'css/mini-extract',
    });
  });

  test('rejects a dynamic cache group function', () => {
    const core = createCore({
      cacheGroup: (() => ({ priority: 20 })) as unknown as CacheGroupOptions,
    });

    expect(() => installCacheGroup(core, { splitChunks: { cacheGroups: {} } })).toThrow(
      /cacheGroup.*must be an object/
    );
  });
});

describe('StyleXPluginCore.getChunkName', () => {
  test('returns the default without a cacheGroup option', () => {
    const core = createCore();

    expect(core.getChunkName(DEFAULT_CHUNK_NAME)).toBe(DEFAULT_CHUNK_NAME);
  });

  test('returns a custom string name', () => {
    const core = createCore({ cacheGroup: { name: 'custom-stylex' } });

    expect(core.getChunkName(DEFAULT_CHUNK_NAME)).toBe('custom-stylex');
  });

  test('returns the default when the cacheGroup has no name', () => {
    const core = createCore({ cacheGroup: { priority: 20 } });

    expect(core.getChunkName(DEFAULT_CHUNK_NAME)).toBe(DEFAULT_CHUNK_NAME);
  });

  test('returns the default for a non-string name', () => {
    const core = createCore({
      cacheGroup: { name: () => 'computed' } as unknown as CacheGroupOptions,
    });

    expect(core.getChunkName(DEFAULT_CHUNK_NAME)).toBe(DEFAULT_CHUNK_NAME);
  });

  test('returns the default for shorthand cacheGroups', () => {
    expect(createCore({ cacheGroup: /\.css$/ }).getChunkName(DEFAULT_CHUNK_NAME)).toBe(
      DEFAULT_CHUNK_NAME
    );
    expect(createCore({ cacheGroup: false }).getChunkName(DEFAULT_CHUNK_NAME)).toBe(
      DEFAULT_CHUNK_NAME
    );
  });
});

describe('StyleXPluginCore work for each rebuild', () => {
  const RULES: StyleXRule[] = [['x1abcd', { ltr: '.x1abcd{color:red}', rtl: null }, 3000]];
  const query = new URLSearchParams({ from: 'a.js', stylex: JSON.stringify(RULES) }).toString();
  const modules = [
    { identifier: () => `css|/dist/stylex-virtual.css?${query}|0` },
    { identifier: () => `/css-loader.js!/dist/stylex-virtual.css?${query}` },
    { identifier: () => '/project/plain.js' },
  ];

  /** Runs the last step of a build, and gives the CSS that the asset gets. */
  async function finalize(core: StyleXPluginCore, asset = 'stylex.css') {
    const added: string[] = [];

    await core.emitSheet<webpack.sources.Source>({
      compiler: { context: CONTEXT, webpack },
      compilation: {
        namedChunks: { get: () => ({ files: [asset] }) },
        warnings: [],
        updateAsset: (_name, update) =>
          added.push(update(new webpack.sources.RawSource('')).source().toString().trim()),
      },
      assets: { [asset]: {} },
      chunkName: DEFAULT_CHUNK_NAME,
      packageName: PACKAGE_NAME,
    });

    return added.join('');
  }

  test('parses the rules of a module one time', () => {
    const parse = vi.spyOn(JSON, 'parse');
    const core = createCore();

    core.collectFromIdentifiers(modules);
    core.collectFromIdentifiers(modules);

    expect(parse).toHaveBeenCalledOnce();
    expect(core.getStyleXCSS()).toBe('.x1abcd{color:red}');
    parse.mockRestore();
  });

  test('reads only the identifiers of dummy imports with good rules', () => {
    const core = createCore();

    core.collectFromIdentifiers([
      ...modules,
      { identifier: () => 'css|/dist/stylex.css|0' },
      { identifier: () => 'css|/app/global.css|0' },
      { identifier: () => 'css|/dist/stylex-virtual.css|0' },
      { identifier: () => 'css|/dist/stylex-virtual.css?from=b.js|0' },
      { identifier: () => 'css|/dist/stylex-virtual.css?from=c.js&stylex=%5B%22cut|0' },
    ]);

    expect(core.getStyleXCSS()).toBe('.x1abcd{color:red}');
  });

  test.each([
    'null',
    '1',
    '"text"',
    '{}',
    '{"length":1}',
    'true',
    '{"__proto__":[]}',
    '[1]',
    '[null]',
    '',
  ])('ignores a query whose rules are %s and not a list of rules', async rules => {
    const core = createCore();
    const { search } = new URL(
      `stylex-virtual.css?${new URLSearchParams({ stylex: rules })}`,
      'x:/'
    );

    core.collectFromIdentifiers([
      { identifier: () => `css|/dist/stylex-virtual.css${search}|0` },
      ...modules,
    ]);

    expect(core.stylexRules.size).toBe(1);
    expect(await finalize(core)).toBe('.x1abcd{color:red}');
  });

  test('reads a query with an empty list and one with very many rules', () => {
    const core = createCore();
    const many = Array.from({ length: 20_000 }, (_rule, index) => [
      `x${index}`,
      { ltr: `.x${index}{content:"🎨"}`, rtl: null },
      3000,
    ]);

    core.collectFromIdentifiers(
      [[], many].map(rules => ({
        identifier: () =>
          `css|/dist/stylex-virtual.css?${new URLSearchParams({ stylex: JSON.stringify(rules) })}|0`,
      }))
    );

    expect(Array.from(core.stylexRules.values(), rules => rules.length)).toEqual([0, 20_000]);
  });

  test('calls transformCss again only for a new sheet or a new asset name', async () => {
    const transformCss = vi.fn(async (css: string) => `${css}/* done */`);
    const core = createCore({ transformCss });

    core.collectFromIdentifiers(modules);

    expect(await finalize(core)).toBe('.x1abcd{color:red}/* done */');
    expect(await finalize(core)).toBe('.x1abcd{color:red}/* done */');
    expect(transformCss).toHaveBeenCalledTimes(1);

    await finalize(core, 'other.css');
    expect(transformCss).toHaveBeenCalledTimes(2);

    core.stylexRules.set('b.js', [['x2', { ltr: '.x2{color:blue}', rtl: null }, 3000]]);
    expect(await finalize(core, 'other.css')).toContain('color:blue');
    expect(transformCss).toHaveBeenCalledTimes(3);
  });

  test('calls transformCss again after an error', async () => {
    const transformCss = vi
      .fn<(css: string) => string>()
      .mockImplementationOnce(() => {
        throw new Error('from PostCSS');
      })
      .mockImplementation(css => css);
    const core = createCore({ transformCss });

    core.collectFromIdentifiers(modules);

    await expect(finalize(core)).rejects.toThrow('from PostCSS');
    expect(await finalize(core)).toBe('.x1abcd{color:red}');
  });
});

describe('StyleXPluginCore carrier patterns', () => {
  test('getCarrierPattern matches only the resolved carrier', () => {
    const core = createCore();
    const pattern = core.getCarrierPattern();

    expect(pattern.test(CARRIER_PATH)).toBe(true);
    expect(pattern.test(path.join(CONTEXT, 'src', 'stylex.css'))).toBe(false);
  });

  test('a relative carrierCss resolves against the compiler context', () => {
    const core = new StyleXPluginCore({ carrierCss: path.join('src', 'my-carrier.css') });
    core.resolveCarrier(CONTEXT, CARRIER_PATH);

    const pattern = core.getCarrierPattern();

    expect(pattern.test(path.join(CONTEXT, 'src', 'my-carrier.css'))).toBe(true);
    expect(pattern.test(CARRIER_PATH)).toBe(false);
  });

  test('getCarrierPattern falls back to the packaged pattern before resolveCarrier', () => {
    const core = new StyleXPluginCore();

    expect(core.getCarrierPattern()).toBe(VIRTUAL_ENTRYPOINT_CSS_PATTERN);
  });
});

// The compiler takes a name with the ending, and also one with a code extension after it.
describe('StyleXPluginCore.getTokenFilePattern', () => {
  test.each([
    [undefined, 'a.stylex.js', true],
    [undefined, 'a.stylex.const.ts', true],
    [undefined, 'a.stylexXjs', false],
    [undefined, 'stylex.js', false],
    [undefined, 'a.stylex/index.js', false],
    ['.tokens', 'a.tokens.tsx', true],
    ['.tokens', 'a.stylex.js', false],
    ['.tokens.js', 'a.tokens.js', true],
    ['.tokens.js', 'a.tokens.js.ts', true],
    ['.tokens.js', 'a.tokens.ts', false],
  ])('with themeFileExtension %s, %s: %s', (themeFileExtension, file, isTokenFile) => {
    const core = createCore({
      rsOptions: { unstable_moduleResolution: { type: 'commonJS', themeFileExtension } },
    });

    expect(core.getTokenFilePattern().test(`/project/${file}`)).toBe(isTokenFile);
  });
});

describe('StyleXPluginCore.loaderOption', () => {
  // The loader hands these options to both the module scan and the compiler,
  // so the import sources must be resolved in them, not beside them.
  test('folds stylexImports into the compiler options', () => {
    const core = createCore({ stylexImports: ['design-system'] });

    expect(core.loaderOption.rsOptions.importSources).toEqual(['design-system']);
  });

  test('lets rsOptions.importSources win over stylexImports', () => {
    const core = createCore({
      stylexImports: ['design-system'],
      rsOptions: { importSources: ['custom-stylex'] },
    });

    expect(core.loaderOption.rsOptions.importSources).toEqual(['custom-stylex']);
  });

  test('falls back to stylexImports when rsOptions.importSources is undefined', () => {
    // An explicit `undefined` is the same as a missing option. It must not
    // clear the import sources that stylexImports gives.
    const core = createCore({
      stylexImports: ['design-system'],
      rsOptions: { importSources: undefined },
    });

    expect(core.loaderOption.rsOptions.importSources).toEqual(['design-system']);
  });

  test.each([
    ['is absent', {}, true],
    ['is undefined', { enableFontSizePxToRem: undefined }, true],
    ['is false', { enableFontSizePxToRem: false }, false],
  ])('sets enableFontSizePxToRem when it %s', (_name, rsOptions, expected) => {
    expect(createCore({ rsOptions }).loaderOption.rsOptions.enableFontSizePxToRem).toBe(expected);
  });

  test('uses the default stylexImports when neither option is set', () => {
    expect(createCore().loaderOption.rsOptions.importSources).toEqual([
      'stylex',
      '@stylexjs/stylex',
    ]);
  });
});

// The stylesheet is assembled by `processStylexRules`, which this package calls
// rather than reimplements. What this package owns is the options it hands that
// step, so each one is asserted where it is assembled, and each name is proved
// against the assembler itself.
describe('StyleXPluginCore.transformedOptions', () => {
  test('carries every assembly option a project sets', () => {
    const core = createCore({
      useCSSLayers: true,
      rsOptions: {
        legacyDisableLayers: true,
        useLegacyClassnamesSort: true,
        enableLTRRTLComments: true,
      },
    });

    expect(core.transformedOptions).toEqual({
      useLayers: true,
      legacyDisableLayers: true,
      useLegacyClassnamesSort: true,
      enableLTRRTLComments: true,
    });
  });

  test('carries the layer names a project asks to wrap its own around', () => {
    const core = createCore({
      useCSSLayers: { before: ['reset'], after: ['overrides'], prefix: 'app' },
    });

    expect(core.transformedOptions.useLayers).toEqual({
      before: ['reset'],
      after: ['overrides'],
      prefix: 'app',
    });
  });

  test('asks for no layers and no legacy behaviour by default', () => {
    const core = createCore();

    expect(core.transformedOptions.useLayers).toBe(false);
    expect(core.transformedOptions.legacyDisableLayers).toBeUndefined();
    expect(core.transformedOptions.useLegacyClassnamesSort).toBeUndefined();
  });
});

// A name the assembler does not read would leave the option silently dead, and
// the test above cannot see that. Each one is therefore set against the real
// assembler and asked to change what it writes.
describe('the assembly options reach processStylexRules', () => {
  // What this package hands that step is a `TransformedOptions`, so each case
  // builds one and passes it to the assembler the package calls, this
  // compiler's own `processStylexRules`: the same value production sends.
  function assemble(
    rules: Parameters<typeof processStylexRules>[0],
    options: TransformedOptions
  ): string {
    return processStylexRules(rules, options);
  }

  // One priority for both rules, so the tie-break decides the order. By class
  // name `xa` comes first; by declaration `color` comes before `display`, which
  // puts `xb` first. The two sorts therefore disagree on this pair.
  const rules: Parameters<typeof processStylexRules>[0] = [
    ['xb', { ltr: '.xb{color:red}', rtl: null }, 3000],
    ['xa', { ltr: '.xa{display:block}', rtl: null }, 3000],
  ];

  // Two priorities, because the assembler raises specificity per level and a
  // single level is already the lowest one.
  const tieredRules: Parameters<typeof processStylexRules>[0] = [
    ['xa', { ltr: '.xa{display:block}', rtl: null }, 1000],
    ['xb', { ltr: '.xb{color:red}', rtl: null }, 3000],
  ];

  test('useLayers wraps the rules in a layer', () => {
    expect(assemble(rules, { useLayers: false })).not.toMatch('@layer');
    expect(assemble(rules, { useLayers: true })).toMatch('@layer');
  });

  test('useLayers names the layers a project asks for', () => {
    const css = assemble(rules, {
      useLayers: { before: ['reset'], after: ['overrides'], prefix: 'app' },
    });

    expect(css).toMatch('reset');
    expect(css).toMatch('overrides');
    expect(css).toMatch('app');
  });

  // Without layers the assembler raises each rule's specificity instead. This
  // option drops that, which is the whole of what it does, so it is read where
  // layers are off rather than beside `useLayers`.
  test('legacyDisableLayers drops the specificity the assembler adds without layers', () => {
    const withSpecificity = assemble(tieredRules, {
      useLayers: false,
    });
    const without = assemble(tieredRules, {
      useLayers: false,
      legacyDisableLayers: true,
    });

    expect(withSpecificity).toMatch(':not(#');
    expect(without).not.toMatch(':not(#');
  });

  test('useLegacyClassnamesSort breaks a priority tie by class name', () => {
    const byDeclaration = assemble(rules, {});
    const byClassName = assemble(rules, {
      useLegacyClassnamesSort: true,
    });

    expect(byDeclaration.indexOf('.xb')).toBeLessThan(byDeclaration.indexOf('.xa'));
    expect(byClassName.indexOf('.xa')).toBeLessThan(byClassName.indexOf('.xb'));
  });
});
