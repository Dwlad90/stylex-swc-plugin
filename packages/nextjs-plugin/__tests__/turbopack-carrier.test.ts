import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_INFO,
  PHASE_PRODUCTION_BUILD,
  PHASE_PRODUCTION_SERVER,
  PHASE_TEST,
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
const VARIANT_LOADER_PATH = '@stylexswc/turbopack-plugin/rules-variant-loader';
const GLOB = '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}';
const ANY_FILE_GLOB = '{*}';
const CARRIER_GLOB = '*.{css}';
const PAGES_APP_GLOB = '_app.*';
/** The globs of the plugin, in the order that a build applies them. */
const BUILD_GLOBS = [ANY_FILE_GLOB, CARRIER_GLOB, GLOB];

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
  // The temporary directory of macOS is a link, and the plugin gives real paths.
  projectDir = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-carrier-')));
  writeFileSync(path.join(projectDir, 'carrier.css'), '');
  vi.spyOn(process, 'cwd').mockReturnValue(projectDir);
  // A build with this setup stops on Windows, and these tests run there too.
  vi.spyOn(process, 'platform', 'get').mockReturnValue('linux');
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

/** The options of a loader of the plugin, which is in the first item. */
function loaderOptions(
  config: NextConfig,
  glob = GLOB,
  loaderPath = LOADER_PATH
): Record<string, unknown> {
  const loader = itemsAt(config, glob)[0]?.loaders?.[0];

  if (loader === undefined || typeof loader === 'string' || loader.loader !== loaderPath) {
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

  // Nothing is compiled in these phases. The container of a production server can
  // have the build output only, and Jest can run on Windows.
  test.each([PHASE_PRODUCTION_SERVER, PHASE_TEST, PHASE_INFO])(
    'changes, checks and writes nothing in %s',
    phase => {
      vi.spyOn(process, 'platform', 'get').mockReturnValue('win32');

      const nextConfig = { reactStrictMode: true };

      expect(carrierConfig({ carrierCss: 'missing.css' }, nextConfig, phase)).toBe(nextConfig);
      expect(readdirSync(projectDir)).toEqual(['carrier.css']);
    }
  );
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

  // The webpack plugin does the same. The class names of dev are for dev only.
  test.each([
    [PHASE_DEVELOPMENT_SERVER, true],
    [PHASE_PRODUCTION_BUILD, false],
  ])('have the dev option of the phase %s, and not of the user', (phase, dev) => {
    for (const options of [undefined, { rsOptions: { dev: !dev } }]) {
      expect(loaderOptions(carrierConfig(options, {}, phase))).toMatchObject({
        rsOptions: { dev },
      });
    }
  });

  test('hold what the JavaScript loader reads, and no option of the sheet', () => {
    const rsOptions = { debug: true, legacyDisableLayers: true };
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
      rsOptions: { ...rsOptions, enableFontSizePxToRem: true, dev: false },
      stylexImports: ['design-system'],
      transport: 'graph',
      distDir: path.join(projectDir, '.next'),
      pluginVersion: versionOf('@stylexswc/turbopack-plugin'),
      compilerVersion: versionOf('@stylexswc/rs-compiler'),
    });
  });

  // The class name of a font size has the value in it, so all loaders must agree.
  test('have the default of the webpack plugin for font sizes, and the value of the user', () => {
    const optionsOfLoaders = (options?: CarrierOptions): unknown[] => [
      loaderOptions(carrierConfig(options)),
      loaderOptions(carrierConfig(options), ANY_FILE_GLOB, VARIANT_LOADER_PATH),
    ];
    const withValue = (enableFontSizePxToRem: boolean): unknown[] =>
      Array.from({ length: 2 }, () =>
        expect.objectContaining({ rsOptions: { enableFontSizePxToRem, dev: false } })
      );

    expect(optionsOfLoaders()).toEqual(withValue(true));
    expect(optionsOfLoaders({ rsOptions: { enableFontSizePxToRem: undefined } })).toEqual(
      withValue(true)
    );
    expect(optionsOfLoaders({ rsOptions: { enableFontSizePxToRem: false } })).toEqual(
      withValue(false)
    );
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

    expect(Object.keys(rules)).toEqual([...BUILD_GLOBS, ...Object.keys(userRules)]);
    expect(rules).toEqual({ ...rulesOf(carrierConfig()), ...userRules });
  });

  test('is on the first item when the user has a rule for the same glob', () => {
    const [stylexRule] = itemsAt(carrierConfig(), GLOB);
    const userRules = { '*': { loaders: ['every-file'] }, [GLOB]: ['short-form', { loaders: [] }] };
    const rules = rulesOf(carrierConfig({}, { turbopack: { rules: userRules } }));

    expect(rules[GLOB]).toEqual([stylexRule, 'short-form', { loaders: [] }]);
    expect(Object.keys(rules)).toEqual([...BUILD_GLOBS, '*']);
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

const CARRIER_LOADER_PATH = '@stylexswc/turbopack-plugin/carrier-loader';

describe('the rules that make the stylesheet in a build', () => {
  const carrierOptions = (options?: CarrierOptions, nextConfig?: NextConfig) =>
    loaderOptions(carrierConfig(options, nextConfig), CARRIER_GLOB, CARRIER_LOADER_PATH);

  // If this rule had a different condition, no type or a later place, the code of
  // the user could run in the loader process, or the build could never end.
  test('answer each request for a rules variant, before all other rules', () => {
    const config = carrierConfig({}, { turbopack: { rules: { '*': ['every-file'] } } });

    expect(Object.keys(rulesOf(config))[0]).toBe(ANY_FILE_GLOB);
    expect(itemsAt(config, ANY_FILE_GLOB)).toEqual([
      {
        condition: { query: '?stylexswc-rules' },
        loaders: [
          {
            loader: VARIANT_LOADER_PATH,
            options: { ...loaderOptions(config), followedPackages: [] },
          },
        ],
        type: 'ecmascript',
      },
    ]);
  });

  // A change of these options must not compile each module again.
  test('give the packages to the loader of the rules variants only', () => {
    const config = carrierConfig(
      { extractionPackages: ['extra', '@scope/extra'] },
      { transpilePackages: ['ui'] }
    );

    expect(loaderOptions(config, ANY_FILE_GLOB, VARIANT_LOADER_PATH)).toEqual({
      ...loaderOptions(carrierConfig()),
      followedPackages: ['ui', 'extra', '@scope/extra'],
    });
    expect(loaderOptions(config)).toEqual(loaderOptions(carrierConfig()));
  });

  test('select the carrier by its full file name', () => {
    writeFileSync(path.join(projectDir, 'my.(app)+.css'), '');

    const config = carrierConfig({ carrierCss: 'my.(app)+.css' });
    const condition = itemsAt(config, CARRIER_GLOB)[0]?.condition as { path: RegExp };

    expect(condition.path.test('app/my.(app)+.css')).toBe(true);
    expect(condition.path.test('my.(app)+.css')).toBe(true);
    expect(condition.path.test('app/not-my.(app)+.css')).toBe(false);
    expect(condition.path.test('app/myx(app)+.css')).toBe(false);
  });

  test('give the options of the sheet to the loader of the carrier only', () => {
    const config: CarrierOptions = {
      carrierCss: 'carrier.css',
      useCSSLayers: { prefix: 'app' },
      rsOptions: {
        enableLTRRTLComments: true,
        legacyDisableLayers: true,
        useLegacyClassnamesSort: true,
      },
    };

    expect(carrierOptions(config)).toEqual({
      carrierPath: path.join(projectDir, 'carrier.css'),
      gatherModule: path.join(projectDir, '.stylexswc', 'gather.js'),
      sheetOptions: {
        useLayers: { prefix: 'app' },
        enableLTRRTLComments: true,
        legacyDisableLayers: true,
        useLegacyClassnamesSort: true,
      },
      pluginVersion: versionOf('@stylexswc/turbopack-plugin'),
      compilerVersion: versionOf('@stylexswc/rs-compiler'),
    });
  });

  test('use the stylesheet of the plugin when the options name no other one', () => {
    expect(carrierOptions().carrierPath).toBe(
      realpathSync(require.resolve('@stylexswc/turbopack-plugin/stylex.css'))
    );
  });

  // The import of the application gives this copy and not the one of the plugin.
  test('prefer the copy of the default stylesheet that the project has', () => {
    const copy = path.join(projectDir, 'node_modules', '@stylexswc', 'turbopack-plugin');

    mkdirSync(copy, { recursive: true });
    writeFileSync(path.join(copy, 'stylex.css'), '');

    expect(carrierOptions().carrierPath).toBe(path.join(copy, 'stylex.css'));
  });

  test('use the real path of a carrier that is a link', () => {
    symlinkSync(path.join(projectDir, 'carrier.css'), path.join(projectDir, 'link.css'));

    expect(carrierOptions({ carrierCss: 'link.css' }).carrierPath).toBe(
      path.join(projectDir, 'carrier.css')
    );
  });

  // Nothing requests a rules variant in dev.
  test('have no rule for a rules variant in dev', () => {
    const config = carrierConfig({ carrierCss: 'carrier.css' }, {}, PHASE_DEVELOPMENT_SERVER);
    const changeStamp = path.join(projectDir, '.stylexswc', 'stamp');

    expect(Object.keys(rulesOf(config))).toEqual([PAGES_APP_GLOB, CARRIER_GLOB, GLOB]);
    expect(loaderOptions(config)).toMatchObject({
      transport: 'ledger',
      distDir: path.join(projectDir, '.next', 'dev'),
      changeStamp,
    });
    // The loader of the carrier compiles token files, so it needs the same options.
    expect(loaderOptions(config, CARRIER_GLOB, CARRIER_LOADER_PATH)).toEqual({
      carrierPath: path.join(projectDir, 'carrier.css'),
      sheetOptions: expect.any(Object) as object,
      moduleLoader: loaderOptions(config),
      pluginVersion: versionOf('@stylexswc/turbopack-plugin'),
      compilerVersion: versionOf('@stylexswc/rs-compiler'),
    });
  });

  test.each([
    ['pages/_app.tsx', true],
    ['apps/web/src/pages/_app.js', true],
    ['pages/_app.page.tsx', true],
    ['pages/_app.css', false],
    ['modules/_app.js', false],
    ['my-pages/_app.js', false],
    ['pages/_app.js/index.js', false],
  ])('select the `_app` file of the Pages Router in dev: %s', (file, isSelected) => {
    const config = carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER);
    const [item] = itemsAt(config, PAGES_APP_GLOB);

    const condition = item?.condition as { path: RegExp };

    expect(condition.path.test(file)).toBe(isSelected);
    expect(item?.loaders).toEqual(['@stylexswc/turbopack-plugin/pages-app-loader']);
  });

  // Next.js can evaluate the config more than one time in a run.
  test('give one ledger id to all loaders until the ledger is lost', () => {
    const idsOf = (): unknown[] => {
      const config = carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER);
      const { moduleLoader } = loaderOptions(config, CARRIER_GLOB, CARRIER_LOADER_PATH);

      return [loaderOptions(config), moduleLoader].map(
        options => (options as { ledgerId?: unknown }).ledgerId
      );
    };
    const ids = new Set([...idsOf(), ...idsOf()]);

    expect(ids.size).toBe(1);
    expect(Array.from(ids)[0]).toMatch(/^[\w-]{36}$/);

    rmSync(path.join(projectDir, '.next', 'dev', 'cache', 'stylexswc', 'ledger'), {
      recursive: true,
    });

    const newIds = new Set(idsOf());

    expect(newIds.size).toBe(1);
    expect(newIds).not.toEqual(ids);
  });

  // A new text would make the stylesheet again at each start.
  test('keep the change stamp of the run before, in a directory that git ignores', () => {
    const stamp = path.join(projectDir, '.stylexswc', 'stamp');

    carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER);

    const first = readFileSync(stamp, 'utf8');

    carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER);
    expect(first).not.toBe('');
    expect(readFileSync(stamp, 'utf8')).toBe(first);
    expect(readdirSync(path.join(projectDir, '.stylexswc')).sort()).toEqual([
      '.gitignore',
      'stamp',
    ]);
    expect(readFileSync(path.join(projectDir, '.stylexswc', '.gitignore'), 'utf8')).toBe('*\n');
  });
});

test('cleanBeforeBuild removes the saved results before a build only', () => {
  const memo = path.join(projectDir, 'out', 'cache', 'stylexswc', 'compile');
  const other = path.join(projectDir, 'out', 'cache', 'turbopack');
  const ledgerOfDev = path.join(projectDir, 'out', 'dev', 'cache', 'stylexswc', 'ledger');
  const nextConfig = { distDir: 'out' };

  mkdirSync(memo, { recursive: true });
  mkdirSync(other);
  mkdirSync(ledgerOfDev, { recursive: true });
  writeFileSync(path.join(memo, 'entry.json'), '{}');

  carrierConfig({}, nextConfig);
  carrierConfig({ cleanBeforeBuild: true }, nextConfig, PHASE_DEVELOPMENT_SERVER);
  expect(readdirSync(memo)).toEqual(['entry.json']);

  carrierConfig({ cleanBeforeBuild: true }, nextConfig);
  expect(existsSync(memo)).toBe(false);
  expect(existsSync(other)).toBe(true);
  // A dev server can run during the build, and it needs these files.
  expect(existsSync(ledgerOfDev)).toBe(true);
  // The directory is absent now, and that is not an error.
  expect(() => carrierConfig({ cleanBeforeBuild: true }, nextConfig)).not.toThrow();
});

describe('the generated files', () => {
  test('list the route files with the `pageExtensions` of the config', () => {
    carrierConfig({}, { pageExtensions: ['page.tsx'] });

    expect(readFileSync(path.join(projectDir, '.stylexswc', 'gather.js'), 'utf8')).toContain(
      '.page.tsx"'
    );
  });

  test('list the files of extractionRoots', () => {
    carrierConfig({ extractionRoots: ['widgets/**/*.tsx'] });

    expect(readFileSync(path.join(projectDir, '.stylexswc', 'gather.js'), 'utf8')).toContain(
      '"../widgets/**/*.tsx"'
    );
  });

  test.each([PHASE_PRODUCTION_BUILD, PHASE_DEVELOPMENT_SERVER])(
    'give an error that names the project when they cannot be written in %s',
    phase => {
      // A file has the name of the directory, so the write fails for each user.
      writeFileSync(path.join(projectDir, '.stylexswc'), '');

      expect(() => carrierConfig({}, {}, phase)).toThrow(`cannot write to ${projectDir}`);
    }
  );

  // In dev, the ledger is in the output directory, which can be in a different place.
  test('give an error that also names the output directory in dev', () => {
    writeFileSync(path.join(projectDir, 'out'), '');

    expect(() => carrierConfig({}, { distDir: 'out' }, PHASE_DEVELOPMENT_SERVER)).toThrow(
      `cannot write to ${projectDir} or to ${path.join(projectDir, 'out', 'dev')}.`
    );
  });

  test.skipIf(process.getuid?.() === 0 || process.platform === 'win32')(
    'give the same error for a project that is read-only',
    () => {
      chmodSync(projectDir, 0o555);

      try {
        expect(() => carrierConfig()).toThrow(`cannot write to ${projectDir}.`);
      } finally {
        chmodSync(projectDir, 0o755);
      }
    }
  );
});

test('a build on Windows stops with an error, and dev does not', () => {
  vi.spyOn(process, 'platform', 'get').mockReturnValue('win32');

  expect(() => carrierConfig()).toThrow(/does not support next build on Windows/);
  expect(readdirSync(projectDir)).toEqual(['carrier.css']);
  expect(() => carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER)).not.toThrow();
});

test('the types refuse an unknown option', () => {
  // @ts-expect-error -- the name of the option has a typing error.
  expect(withStyleX({ cssExtraction: 'carrier', useCSSLayer: true })).toBeTypeOf('function');
  // @ts-expect-error -- the sheet option has the wrong type.
  expect(withStyleX({ cssExtraction: 'carrier', useCSSLayers: 'yes' })).toBeTypeOf('function');
});
