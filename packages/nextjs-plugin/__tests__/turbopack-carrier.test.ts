import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
  PHASE_PRODUCTION_SERVER,
} from 'next/constants';
import type {
  NextConfig,
  TurbopackRuleConfigCollection,
  TurbopackRuleConfigItem,
} from 'next/dist/server/config-shared';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import withStyleX from '../src/turbopack';
import type { StyleXTurbopackOptions } from '../src/turbopack';

const LOADER_PATH = '@stylexswc/turbopack-plugin/loader';
const GLOB = '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}';

interface Manifest {
  version: string;
}

const nextPackage = vi.hoisted(() => ({ version: '16.4.0' }));

vi.mock('next/package.json', () => ({ default: nextPackage }));

/** Reads the version from the manifest of an installed package. */
const versionOf = (name: string): string =>
  (JSON.parse(readFileSync(require.resolve(`${name}/package.json`), 'utf8')) as Manifest).version;

let projectDir: string;

beforeEach(() => {
  projectDir = mkdtempSync(path.join(tmpdir(), 'stylex-carrier-'));
  writeFileSync(path.join(projectDir, 'carrier.css'), '');
  vi.spyOn(process, 'cwd').mockReturnValue(projectDir);
  nextPackage.version = '16.4.0';
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(projectDir, { recursive: true, force: true });
});

type CarrierOptions = Omit<StyleXTurbopackOptions, 'cssExtraction'>;

const carrierConfig = (
  options: CarrierOptions = {},
  nextConfig?: NextConfig,
  phase: string = PHASE_PRODUCTION_BUILD
): NextConfig => withStyleX({ ...options, cssExtraction: 'carrier' })(nextConfig)(phase);

const rulesOf = (config: NextConfig): Record<string, TurbopackRuleConfigCollection> =>
  config.turbopack?.rules ?? {};

const itemsAt = (config: NextConfig, glob: string): TurbopackRuleConfigItem[] =>
  [rulesOf(config)[glob]].flat() as TurbopackRuleConfigItem[];

/** The options of the StyleX loader, which is in the first item. */
function loaderOptions(config: NextConfig, glob = GLOB): Record<string, unknown> {
  const loader = itemsAt(config, glob)[0]?.loaders?.[0];

  if (loader === undefined || typeof loader === 'string' || loader.loader !== LOADER_PATH) {
    throw new Error(`No StyleX loader under the glob ${glob}`);
  }

  return loader.options ?? {};
}

/** The pattern of the `content` condition that a rule for StyleX has. */
function contentPattern(options: CarrierOptions = {}): RegExp {
  const condition = itemsAt(carrierConfig(options), GLOB)[0]?.condition;

  if (typeof condition !== 'object' || !('content' in condition) || !condition.content) {
    throw new Error('The rule has no content condition');
  }

  return condition.content;
}

describe('the PostCSS setup', () => {
  const options = { rsOptions: { dev: true }, stylexImports: ['design-system'] };
  const nextConfig = { turbopack: { rules: { '*.js': ['my-loader'] } } };

  test('is the default', () => {
    expect(withStyleX({ ...options, cssExtraction: 'postcss' })(nextConfig)).toEqual(
      withStyleX(options)(nextConfig)
    );
  });

  test('ignores the options of the carrier', () => {
    const config = withStyleX({
      ...options,
      cssExtraction: 'postcss',
      useCSSLayers: true,
      carrierCss: 'missing.css',
      extractionPackages: ['ui'],
      extractionRoots: ['src/**/*.mdx'],
      cleanBeforeBuild: true,
    })(nextConfig);

    expect(config).toEqual(withStyleX(options)(nextConfig));
  });

  test('has no condition and no check of the Next.js version', () => {
    nextPackage.version = '15.0.0';

    expect(rulesOf(withStyleX(options)())['*.tsx']).toEqual({
      loaders: [{ loader: LOADER_PATH, options }],
    });
  });
});

describe('the checks of the carrier setup', () => {
  test.each(['16.4.0', '16.4.6', '16.5.3', '16.10.0', '17.0.0', '16.6.0-canary.30'])(
    'accepts Next.js %s',
    version => {
      nextPackage.version = version;

      expect(() => carrierConfig()).not.toThrow();
    }
  );

  test.each(['15.5.0', '16.0.0', '16.3.9', '9.9.9'])('refuses Next.js %s', version => {
    nextPackage.version = version;

    expect(() => carrierConfig()).toThrow(
      new RegExp(`needs Next\\.js 16\\.4 or later.*${version}.*@stylexswc/postcss-plugin`)
    );
  });

  test('refuses a carrier stylesheet that does not exist, and names the path', () => {
    expect(() => carrierConfig({ carrierCss: './styles/missing.css' })).toThrow(
      path.join(projectDir, 'styles', 'missing.css')
    );
  });

  test('refuses a carrier stylesheet that is a directory', () => {
    expect(() => carrierConfig({ carrierCss: '.' })).toThrow(projectDir);
  });

  test('accepts a relative and an absolute path of a carrier stylesheet', () => {
    expect(() => carrierConfig({ carrierCss: './carrier.css' })).not.toThrow();
    expect(() => carrierConfig({ carrierCss: path.join(projectDir, 'carrier.css') })).not.toThrow();
  });

  test("refuses a loader order other than 'first'", () => {
    expect(() => carrierConfig({ loaderOrder: 'last' })).toThrow(/loaderOrder.*'first'/);
    expect(() => carrierConfig({ loaderOrder: 'first' })).not.toThrow();
  });

  test('refuses an unknown way to extract the CSS', () => {
    // A JavaScript config has no type check, so a typing error arrives here.
    // @ts-expect-error -- the value has a typing error.
    expect(() => withStyleX({ cssExtraction: 'carier' })).toThrow(
      /cssExtraction.*'postcss'.*'carrier'.*carier/
    );
  });

  test('refuses a config function, whose fields it cannot read', () => {
    const wrapped = withStyleX({ cssExtraction: 'carrier' });

    // @ts-expect-error -- the config must be an object.
    expect(() => wrapped(wrapped({ reactStrictMode: true }))(PHASE_PRODUCTION_BUILD)).toThrow(
      /give the Next\.js config as an object/
    );
  });

  test('accepts options whose value is known only when the config runs', () => {
    const select = (cssExtraction: StyleXTurbopackOptions['cssExtraction']) =>
      withStyleX({ cssExtraction })({});

    expect(select('carrier')).toBeTypeOf('function');
    expect(select('postcss')).toBeTypeOf('object');
  });

  // The server compiles nothing. Its container can have the build output only.
  test('changes and checks nothing for the production server', () => {
    const nextConfig = { reactStrictMode: true };

    expect(carrierConfig({ carrierCss: 'missing.css' }, nextConfig, PHASE_PRODUCTION_SERVER)).toBe(
      nextConfig
    );
  });
});

describe('the loader options of the carrier setup', () => {
  test.each([
    [PHASE_PRODUCTION_BUILD, 'graph'],
    [PHASE_DEVELOPMENT_SERVER, 'ledger'],
  ])('select the rule transport in %s', (phase, transport) => {
    expect(loaderOptions(carrierConfig({}, {}, phase))).toHaveProperty('transport', transport);
  });

  // `next build --debug-prerender` sets this value.
  test('do not read the transport from NODE_ENV', () => {
    vi.stubEnv('NODE_ENV', 'development');

    try {
      expect(loaderOptions(carrierConfig())).toHaveProperty('transport', 'graph');
    } finally {
      vi.unstubAllEnvs();
    }
  });

  test('hold what the JavaScript loader reads, and no option of the sheet', () => {
    const rsOptions = { dev: true, legacyDisableLayers: true };
    const config = carrierConfig({
      rsOptions,
      stylexImports: ['design-system'],
      carrierCss: 'carrier.css',
      useCSSLayers: { prefix: 'app' },
      extractionPackages: ['ui'],
      extractionRoots: ['src/**/*.mdx'],
      cleanBeforeBuild: true,
    });

    expect(loaderOptions(config)).toEqual({
      rsOptions,
      stylexImports: ['design-system'],
      transport: 'graph',
      distDir: path.join(projectDir, '.next'),
      pluginVersion: versionOf('@stylexswc/turbopack-plugin'),
      compilerVersion: versionOf('@stylexswc/rs-compiler'),
    });
  });

  test('hold a custom output directory', () => {
    expect(loaderOptions(carrierConfig({}, { distDir: 'build/web' }))).toHaveProperty(
      'distDir',
      path.join(projectDir, 'build', 'web')
    );
  });
});

describe('the content condition of the carrier setup', () => {
  test('reads each place that names an import source', () => {
    const pattern = contentPattern({ stylexImports: [{ from: 'design-system', as: 'css' }] });

    expect(pattern.test("import * as s from '@stylexjs/stylex'")).toBe(true);
    expect(pattern.test("import { css } from 'other'")).toBe(true);
    expect(pattern.test("import * as c from 'design-system'")).toBe(true);
    expect(pattern.test('export const answer = 42;')).toBe(false);
  });

  test('prefers the import sources of the compiler options, as the loader does', () => {
    const pattern = contentPattern({
      stylexImports: ['from-plugin'],
      rsOptions: { importSources: ['from-compiler'] },
    });

    expect(pattern.test('from-compiler')).toBe(true);
    expect(pattern.test('from-plugin')).toBe(false);
  });

  // Turbopack applies each rule that matches, in order. StyleX must read the
  // source before the loaders of the user change it.
  test('is on one rule, before the rules of the user, which stay the same', () => {
    const userRules = {
      '*': { condition: 'browser' as const, loaders: ['every-file'] },
      '*.tsx': { loaders: ['my-loader'], as: '*.js' },
      '*.js': ['short-form', { loaders: ['full-form'] }],
    };
    const rules = rulesOf(carrierConfig({}, { turbopack: { rules: userRules } }));

    expect(Object.keys(rules)).toEqual([GLOB, ...Object.keys(userRules)]);
    expect(rules).toEqual({ ...rulesOf(carrierConfig()), ...userRules });
  });

  test('is on the first item when the user has a rule for the same glob', () => {
    const [stylexRule] = itemsAt(carrierConfig(), GLOB);
    const userRules = { '*': { loaders: ['every-file'] }, [GLOB]: ['short-form', { loaders: [] }] };
    const rules = rulesOf(carrierConfig({}, { turbopack: { rules: userRules } }));

    expect(rules[GLOB]).toEqual([stylexRule, 'short-form', { loaders: [] }]);
    expect(Object.keys(rules)).toEqual([GLOB, '*']);
  });

  test('does not change the config of the user', () => {
    const nextConfig = { turbopack: { rules: { '*.js': ['my-loader'] }, root: '/app' } };
    const copy = structuredClone(nextConfig);

    expect(carrierConfig({}, nextConfig).turbopack?.root).toBe('/app');
    expect(nextConfig).toEqual(copy);
  });

  test('stays the same when a config goes through the plugin many times', () => {
    const rules = { [GLOB]: ['my-loader'], '*.js': [{ loaders: ['a'] }] };
    const once = carrierConfig({}, { turbopack: { rules } });
    let config = once;

    for (let pass = 0; pass < 20; pass += 1) {
      config = carrierConfig({}, config);
    }

    expect(config).toEqual(once);
  });
});

test('the types refuse an unknown option', () => {
  // @ts-expect-error -- the name of the option has a typing error.
  expect(withStyleX({ cssExtraction: 'carrier', useCSSLayer: true })).toBeTypeOf('function');
  // @ts-expect-error -- the sheet option has the wrong type.
  expect(withStyleX({ cssExtraction: 'carrier', useCSSLayers: 'yes' })).toBeTypeOf('function');
});
