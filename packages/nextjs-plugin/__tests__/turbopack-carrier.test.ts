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

import type * as CarrierSetup from '@stylexswc/turbopack-plugin/carrier-setup';
import type { MissingStyles } from '@stylexswc/turbopack-plugin/carrier-setup';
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
import type { StyleXPostcssSetupOptions, StyleXTurbopackOptions } from '../src/turbopack';

const LOADER_PATH = '@stylexswc/turbopack-plugin/loader';
const MODULE_LOADER_PATH = require.resolve(LOADER_PATH);
const CARRIER_LOADER_PATH = require.resolve('@stylexswc/turbopack-plugin/carrier-loader');
const GLOB = '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}';
const CARRIER_GLOB = '*.{css}';
const PAGES_APP_GLOB = '_app.*';
/** The globs of the plugin, in the order that a build applies them. */
const BUILD_GLOBS = [CARRIER_GLOB, GLOB];

interface Manifest {
  version: string;
}

const nextPackage = vi.hoisted(() => ({ version: '16.4.6' }));

vi.mock('next/package.json', () => ({ default: nextPackage }));

/** The build tests run the real check. */
const findMissingStyles = vi.hoisted(() => vi.fn<(typeof CarrierSetup)['findMissingStyles']>());

const SETUP_PATH = require.resolve('@stylexswc/turbopack-plugin/carrier-setup');
// oxlint-disable-next-line typescript/no-require-imports
const carrierSetup = require(SETUP_PATH) as typeof CarrierSetup;
const cachedSetup = require.cache[SETUP_PATH];

// The plugin loads this module with `require`, which a mock of Vitest does not see.
if (cachedSetup !== undefined) {
  cachedSetup.exports = { ...carrierSetup, findMissingStyles };
}

/** Reads the version from the manifest of an installed package. */
const versionOf = (name: string): string =>
  (JSON.parse(readFileSync(require.resolve(`${name}/package.json`), 'utf8')) as Manifest).version;

let projectDir: string;

beforeEach(() => {
  // The temporary directory of macOS is a link, and the plugin gives real paths.
  projectDir = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-carrier-')));
  writeFileSync(path.join(projectDir, 'carrier.css'), '');
  vi.spyOn(process, 'cwd').mockReturnValue(projectDir);
  nextPackage.version = '16.4.6';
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
  loaderPath = MODULE_LOADER_PATH
): Record<string, unknown> {
  const loader = itemsAt(config, glob)[0]?.loaders?.[0];

  if (loader === undefined || typeof loader === 'string' || loader.loader !== loaderPath) {
    throw new Error(`No StyleX loader under the glob ${glob}`);
  }

  return loader.options ?? {};
}

/** The condition of the rule for StyleX modules: the text to have, and the files to skip. */
const moduleCondition = (options: CarrierOptions = {}) =>
  itemsAt(carrierConfig(options), GLOB)[0]?.condition as {
    all: [{ content: RegExp }, { not: { path: RegExp } }];
  };

/** The pattern of the `content` condition that a rule for StyleX has. */
function contentPattern(options: CarrierOptions = {}): RegExp {
  return moduleCondition(options).all[0].content;
}

describe('the PostCSS setup', () => {
  const options = { rsOptions: { dev: true }, stylexImports: ['design-system'] };
  const nextConfig = { turbopack: { rules: { '*.js': ['my-loader'] } } };

  test('is the default', () => {
    expect(withStyleX({ ...options, cssExtraction: 'postcss' })(nextConfig)).toEqual(
      withStyleX(options)(nextConfig)
    );
  });

  // Without a message, a webpack config with only a new import path gives a build with no StyleX CSS.
  test('gives one warning that lists each option it does not use', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();
    const webpackOptions = {
      nextjsMode: true,
      nextjsAppRouterMode: true,
      transformCss: (css: string) => css,
      extractCSS: true,
      cacheGroup: { name: 'styles' },
      stylexPackages: ['@stylexjs/'],
      useCSSLayers: true,
      carrierCss: 'missing.css',
    };
    const carrierOptions = {
      extractionPackages: ['ui'],
      extractionRoots: ['src/**/*.mdx'],
      missingStyles: 'warn' as const,
      cleanBeforeBuild: true,
      carrierContent: '@layer reset;',
      swcPluginsKeepImports: true,
    };
    const config = withStyleX({ ...options, ...webpackOptions, ...carrierOptions })(nextConfig);

    expect(config).toEqual(withStyleX(options)(nextConfig));
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/does not use these options: .*cssExtraction: 'carrier'/)
    );

    for (const name of Object.keys({ ...webpackOptions, ...carrierOptions })) {
      expect(warn).toHaveBeenCalledWith(expect.stringMatching(new RegExp(`\\b${name}\\b`)));
    }
  });

  test.each<[string, Record<string, unknown>]>([
    ['no option', {}],
    ['only options that it uses', { ...options, loaderOrder: 'last', cssExtraction: 'postcss' }],
    ['an option that is undefined', { transformCss: undefined, useCSSLayers: undefined }],
    // These values ask for what this setup does.
    ['options that are off', { extractCSS: false, useCSSLayers: false }],
  ])('gives no warning for %s', (_name, given) => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();

    withStyleX(given)(nextConfig);
    expect(warn).not.toHaveBeenCalled();
  });

  test('has no condition and no check of the Next.js version', () => {
    nextPackage.version = '15.0.0';

    expect(rulesOf(withStyleX(options)())['*.tsx']).toEqual({
      loaders: [{ loader: LOADER_PATH, options }],
    });
  });
});

describe('the checks of the carrier setup', () => {
  test.each(['16.4.6', '16.4.10', '16.5.0', '16.10.0', '17.0.0', '16.6.0-canary.30'])(
    'accepts Next.js %s',
    version => {
      nextPackage.version = version;

      expect(() => carrierConfig()).not.toThrow();
    }
  );

  test.each(['15.5.0', '16.0.0', '16.3.9', '16.4.0', '16.4.5', '9.9.9'])(
    'refuses Next.js %s',
    version => {
      nextPackage.version = version;

      expect(() => carrierConfig()).toThrow(
        new RegExp(`needs Next\\.js 16\\.4\\.6 or later.*${version}.*@stylexswc/postcss-plugin`)
      );
    }
  );

  test('the documents and the CI name the oldest version that is accepted', () => {
    nextPackage.version = '15.0.0';

    const versionsIn = (file: string, pattern: RegExp): Set<string | undefined> => {
      const text = readFileSync(path.join(__dirname, '../../..', file), 'utf8');

      return new Set(Array.from(text.matchAll(pattern), ([, version]) => version));
    };
    let minimum: string | undefined;

    try {
      carrierConfig();
    } catch (error) {
      minimum = /needs Next\.js (\S+)/.exec(String(error))?.[1];
    }

    expect(minimum).toMatch(/^\d+\.\d+\.\d+$/);

    for (const file of [
      'packages/nextjs-plugin/README.md',
      'packages/nextjs-plugin/src/turbopack-options.ts',
      'packages/postcss-plugin/README.md',
    ]) {
      expect(versionsIn(file, /\b(\d+\.\d+\.\d+)(?: or later|\+)/g)).toEqual(new Set([minimum]));
    }

    expect(
      versionsIn('.github/workflows/pr-validation.yml', /["'](\d+\.\d+\.\d+)["'], ["']latest/g)
    ).toEqual(new Set([minimum]));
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

  // The rule of the carrier would have the glob `*.{}`, which matches no file.
  test('refuses a carrier stylesheet that has no extension, and names the path', () => {
    writeFileSync(path.join(projectDir, 'carrier'), '');
    mkdirSync(path.join(projectDir, 'styles.d'));
    writeFileSync(path.join(projectDir, 'styles.d', 'sheet'), '');

    expect(() => carrierConfig({ carrierCss: './carrier' })).toThrow(
      `${path.join(projectDir, 'carrier')} has no extension`
    );
    // Only the name of the file counts.
    expect(() => carrierConfig({ carrierCss: 'styles.d/sheet' })).toThrow(/has no extension/);

    writeFileSync(path.join(projectDir, 'carrier.'), '');
    expect(() => carrierConfig({ carrierCss: 'carrier.' })).toThrow(/has no extension/);
  });

  // The rule has the real path, because a loader gets that path.
  test.skipIf(process.platform === 'win32')('reads the extension at the end of a link', () => {
    writeFileSync(path.join(projectDir, 'sheet'), '');
    symlinkSync('sheet', path.join(projectDir, 'link.css'));
    symlinkSync('carrier.css', path.join(projectDir, 'link'));

    expect(() => carrierConfig({ carrierCss: 'link.css' })).toThrow(
      `${path.join(projectDir, 'sheet')} has no extension`
    );
    expect(() => carrierConfig({ carrierCss: 'link' })).not.toThrow();
  });

  // Turbopack gives CSS Modules new class names, which no element would have.
  test.each(['carrier.module.css', 'carrier.module.scss'])(
    'refuses the CSS module %s as the carrier stylesheet',
    name => {
      writeFileSync(path.join(projectDir, name), '');

      expect(() => carrierConfig({ carrierCss: name })).toThrow(
        /carrier\.module\.s?css is a CSS module.*without \.module/
      );
    }
  );

  test('accepts a carrier stylesheet with `module` in a different place of its name', () => {
    writeFileSync(path.join(projectDir, 'module.css'), '');
    expect(() => carrierConfig({ carrierCss: 'module.css' })).not.toThrow();
  });

  // Turbopack gives the name on the disk to the loader, and a comparison with a different
  // letter case finds no carrier.
  test('refuses a path with a wrong letter case, and names the correct path', context => {
    mkdirSync(path.join(projectDir, 'Styles'));
    writeFileSync(path.join(projectDir, 'Styles', 'Main.css'), '');

    context.skip(
      !existsSync(path.join(projectDir, 'styles')),
      'This file system has two files for two letter cases.'
    );

    for (const carrierCss of ['styles/Main.css', './Styles/main.css']) {
      expect(() => carrierConfig({ carrierCss })).toThrow(
        `write ${path.join('Styles', 'Main.css')}, with the same letter case`
      );
    }

    expect(() => carrierConfig({ carrierCss: 'Styles/Main.css' })).not.toThrow();
  });

  test.each([null, 5, ['carrier.css'], {}, ''])(
    'refuses the value %o for the carrier stylesheet, with the name of the plugin',
    carrierCss => {
      // @ts-expect-error -- a JavaScript config has no type check.
      expect(() => carrierConfig({ carrierCss })).toThrow(/@stylexswc\/nextjs-plugin.*carrierCss/);
    }
  );

  test.each(['warning', 'Error', '', null, true, 0])(
    'refuses the value %o for missingStyles, and names the two words',
    missingStyles => {
      // @ts-expect-error -- a JavaScript config has no type check.
      expect(() => carrierConfig({ missingStyles })).toThrow(
        /missingStyles must be 'error' or 'warn', but it is /
      );
    }
  );

  test.each(['error', 'warn', undefined] as const)(
    'accepts %o for missingStyles',
    missingStyles => {
      expect(() => carrierConfig({ missingStyles })).not.toThrow();
    }
  );

  test.each(['frist', 'First', null, 1])('refuses the unknown loader order %o', loaderOrder => {
    // @ts-expect-error -- a JavaScript config has no type check.
    expect(() => carrierConfig({ loaderOrder })).toThrow(
      /loaderOrder must be 'first' or 'last', but it is /
    );
  });

  // Next.js 15 accepts this value, which means no rule.
  test.each([GLOB, CARRIER_GLOB])('adds its rule to the glob %s that has the value false', glob => {
    const config = carrierConfig({}, { turbopack: { rules: { [glob]: JSON.parse('false') } } });

    expect(itemsAt(config, glob)).toEqual(itemsAt(carrierConfig(), glob));
  });

  test('keeps the rules of the user that are next to a false value', () => {
    const rules = { [GLOB]: [JSON.parse('false'), 'a', { loaders: ['b'] }] };
    const [stylex, ...others] = itemsAt(carrierConfig({}, { turbopack: { rules } }), GLOB);

    expect(stylex?.condition).toBeDefined();
    expect(others).toEqual(['a', { loaders: ['b'] }]);
  });

  // A JavaScript config has no type check. `@acme/ui` would become a list of letters.
  test.each(['extractionPackages', 'extractionRoots'])('refuses a text for %s', name => {
    expect(() => carrierConfig({ [name]: '@acme/ui' })).toThrow(
      `${name} must be an array, also for one value.`
    );
  });

  test.each<[string, unknown, RegExp]>([
    ['extractCSS', false, /set cssExtraction: 'postcss'/],
    ['cacheGroup', { name: 'styles' }, /Remove it/],
    ['nextjsMode', false, /Remove it/],
    ['nextjsAppRouterMode', false, /Remove it/],
    ['stylexPackages', ['@acme/ui'], /Use extractionPackages/],
    ['rspackServerPersistentCache', false, /Remove it/],
    // The options of the official plugins.
    ['importSources', ['stylex'], /Use stylexImports/],
    ['include', ['src/**'], /Use rsOptions\.include/],
    ['exclude', ['src/**'], /Use rsOptions\.exclude/],
    ['babelConfig', {}, /Remove it/],
  ])('refuses %s, and names the remedy', (name, value, remedy) => {
    expect(() => carrierConfig({ [name]: value })).toThrow(
      new RegExp(`does not have these options:\\n {2}- ${name}: .*${remedy.source}`)
    );
    // A shared config can turn the option off in this way.
    expect(() => carrierConfig({ [name]: undefined })).not.toThrow();
  });

  test('names all options that it refuses in one error', () => {
    const options = { cacheGroup: false, include: [], extractCSS: true, exclude: [] };

    expect(() => carrierConfig(options as CarrierOptions)).toThrow(
      /\n {2}- cacheGroup: .*\n {2}- include: .*\n {2}- exclude: [^\n]*$/
    );
  });

  test('accepts the options of webpack whose value asks for what it always does', () => {
    const options = { extractCSS: true, nextjsMode: true, nextjsAppRouterMode: true };

    expect(carrierConfig(options as CarrierOptions)).toEqual({
      ...carrierConfig(),
      compiler: expect.anything() as object,
    });
  });

  test.each([
    '@my-org/',
    '@my-org',
    '@*/ui',
    '@my-org/{ui,icons}',
    'ui-?',
    'ui-[ab]',
    '!ui',
    '@{a,b}/ui',
    '@my-org/*/button',
    'ui/button',
    './ui',
    '../ui',
    '/ui',
    'C:\\ui',
    '*',
    '**',
    '',
    5,
    null,
  ])('refuses %o in extractionPackages, which is not the name of a package', name => {
    expect(() => carrierConfig({ extractionPackages: ['ui', name as string] })).toThrow(
      /extractionPackages must have the names of packages, such as '@my-org\/ui' or '@my-org\/\*', but it has /
    );
  });

  test('accepts the names of packages in extractionPackages', () => {
    const extractionPackages = ['ui', 'my.ui_kit', '@my-org/ui', '@my-org/*', 'ui-*', '*-ui'];

    expect(() => carrierConfig({ extractionPackages })).not.toThrow();
  });

  test("refuses a loader order other than 'first'", () => {
    expect(() => carrierConfig({ loaderOrder: 'last' })).toThrow(/loaderOrder.*'first'/);
    expect(() => carrierConfig({ loaderOrder: 'first' })).not.toThrow();
  });

  test("names the option for a SWC plugin when it refuses the loader order 'last'", () => {
    expect(() => carrierConfig({ loaderOrder: 'last' })).toThrow(/rsOptions\.swcPlugins/);
  });

  test('refuses an unknown way to extract the CSS', () => {
    // A JavaScript config has no type check, so a typing error arrives here.
    // @ts-expect-error -- the value has a typing error.
    expect(() => withStyleX({ cssExtraction: 'carier' })).toThrow(
      /cssExtraction.*'postcss'.*'carrier'.*carier/
    );
  });

  // The refusal comes before the phase is known. In `next start`, Next.js would get the
  // function in the place of the config.
  test('refuses a config function, whose fields it cannot read', () => {
    const wrapped = withStyleX({ cssExtraction: 'carrier' });

    // @ts-expect-error -- the config must be an object.
    expect(() => wrapped(wrapped({ reactStrictMode: true }))).toThrow(
      /give the Next\.js config as an object, .*phase => withStyleX\(options\)\(config\(phase\)\)\(phase\)/
    );
  });

  test.each([
    '@layer reset, stylex;',
    ' @layer reset, stylex;\n',
    ':root { --a: 1px; } /* the end */',
    '/* @import "a.css"; { */',
    '.a::before { content: "{ /*"; }',
    '.w-\\[2px\\] { width: calc(1px + (2px * 2)); }',
    '.a\\{ { color: red; }',
    '.a { content: "\\"}"; }',
    '.a{background:url(https://x/*.png)}',
    '.a { .b { color: red; } &:hover { color: blue; } }',
    '@media print { .a { color: red; } }\n@layer reset;',
    '\uFEFF@layer reset;',
    '',
  ])('accepts %j for carrierContent', carrierContent => {
    expect(() => carrierConfig({ carrierContent })).not.toThrow();
  });

  // The browser would lose the first rules of StyleX, or a part of this text.
  test.each([
    '@layer reset, stylex',
    '@layer reset, stylex /* the end */',
    '.a { color: red; } .b',
    '.a { color: red; }\\',
    '.a{color:red};',
    '.a{color:red}/* the end */;',
    '@layer a;;',
    '@layer a;; .b { color: red; }',
    '--x: 1;',
    '@layer a; "x"',
    '@layer a(;',
  ])('refuses %j for carrierContent, which is not complete', carrierContent => {
    expect(() => carrierConfig({ carrierContent })).toThrow(
      /carrierContent must have only complete rules/
    );
  });

  test.each([
    ['.a { color: red;', 'Unclosed block'],
    ['.a { color: red; } }', 'Unexpected }'],
    ['/* the start', 'Unclosed comment'],
    ['.a { content: "x }', 'Unclosed string'],
    ['.a { width: calc(1px; }', 'Unclosed bracket'],
    ['.a[b { color: red; }', 'Unclosed bracket'],
    ['.a { color: red; ) }', 'Unknown word'],
  ])('refuses %j for carrierContent with the message of the parser', (carrierContent, reason) => {
    expect(() => carrierConfig({ carrierContent })).toThrow(
      new RegExp(`carrierContent is not correct CSS.*${reason}`)
    );
  });

  test.each(['@import "a.css";', '@layer a;\n@IMPORT url(b.css);', '@charset "utf-8";'])(
    'refuses %j for carrierContent, which must be at the start of a stylesheet',
    carrierContent => {
      expect(() => carrierConfig({ carrierContent })).toThrow(
        /carrierContent cannot have @(?:import|charset).*carrierCss/i
      );
    }
  );

  test.each([null, 5, ['@layer a;'], {}])('refuses the value %o for carrierContent', value => {
    expect(() => carrierConfig({ carrierContent: value as string })).toThrow(
      /carrierContent must be a text, but it is /
    );
  });

  test('refuses a function for transformCss, and tells to use a module', () => {
    // @ts-expect-error -- the option of the webpack plugin is a function.
    expect(() => carrierConfig({ transformCss: () => '' })).toThrow(
      /transformCss must be the path of a module that exports the function/
    );
  });

  test.each(['absent.mjs', '.', ''])('refuses the path %j for transformCss', transformCss => {
    expect(() => carrierConfig({ transformCss })).toThrow(
      /the transformCss module .* does not exist/
    );
  });

  test.each([null, 5, {}])('refuses the value %o for transformCss', value => {
    expect(() => carrierConfig({ transformCss: value as unknown as string })).toThrow(
      /transformCss must be the path of a module/
    );
  });

  // A plugin such as `withMDX` copies the config that it gets. Without the error, the copy of a
  // function is an empty object, and the build has no option of the user.
  test.each<[string, (config: object) => object]>([
    ['a spread', config => ({ ...config })],
    ['Object.assign', config => Object.assign({}, config)],
  ])('stops a different plugin that copies the config with %s', (_name, copy) => {
    const config = withStyleX({ cssExtraction: 'carrier' })({ reactStrictMode: true });

    expect(() => copy(config)).toThrow(/Make this plugin the outermost one/);
    // Next.js itself reads only these.
    expect('default' in config).toBe(false);
    expect(config(PHASE_PRODUCTION_BUILD)).toHaveProperty('reactStrictMode', true);
  });

  // The form that the error and the README give.
  test('works in a config function of the user', async () => {
    const config = (phase: string): NextConfig => ({ env: { PHASE: phase } });
    const asyncConfig = (phase: string): Promise<NextConfig> => Promise.resolve(config(phase));
    const withCarrier = withStyleX({ cssExtraction: 'carrier' });
    const sync = (phase: string) => withCarrier(config(phase))(phase);
    const later = async (phase: string) => withCarrier(await asyncConfig(phase))(phase);

    for (const result of [sync(PHASE_PRODUCTION_BUILD), await later(PHASE_PRODUCTION_BUILD)]) {
      expect(result.env).toEqual({ PHASE: PHASE_PRODUCTION_BUILD });
      expect(rulesOf(result)).toHaveProperty([CARRIER_GLOB]);
    }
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
      carrierContent: '@layer reset;',
      transformCss: 'carrier.css',
    });

    expect(loaderOptions(config)).toEqual({
      rsOptions: { ...rsOptions, enableFontSizePxToRem: true, dev: false },
      stylexImports: ['design-system'],
      transport: 'graph',
      stateDir: path.join(projectDir, '.next'),
      memoId: expect.stringMatching(/^[\w-]{36}$/) as string,
      pluginVersion: versionOf('@stylexswc/turbopack-plugin'),
      compilerVersion: versionOf('@stylexswc/rs-compiler'),
    });
  });

  // The class name of a font size has the value in it, so it must be the same as with webpack.
  test('have the default of the webpack plugin for font sizes, and the value of the user', () => {
    const optionsWith = (enableFontSizePxToRem?: boolean): unknown =>
      loaderOptions(carrierConfig({ rsOptions: { enableFontSizePxToRem } }));
    const expected = (enableFontSizePxToRem: boolean): unknown =>
      expect.objectContaining({ rsOptions: { enableFontSizePxToRem, dev: false } });

    expect(loaderOptions(carrierConfig())).toEqual(expected(true));
    expect(optionsWith(undefined)).toEqual(expected(true));
    expect(optionsWith(false)).toEqual(expected(false));
  });

  // The file of a plugin can change and keep its path. Turbopack then uses its cache for each
  // module whose text and options are the same.
  test('change when the file of a SWC plugin changes', () => {
    const plugin = path.join(projectDir, 'macros.wasm');
    const local = path.join(projectDir, 'node_modules', 'macros');
    const hashesOf = (...names: string[]): unknown => {
      const swcPlugins = names.map((name): [string, Record<string, unknown>] => [name, {}]);

      return loaderOptions(carrierConfig({ rsOptions: { swcPlugins } })).swcPluginHashes;
    };

    mkdirSync(local, { recursive: true });
    writeFileSync(path.join(local, 'package.json'), '{ "main": "plugin.wasm" }');
    writeFileSync(path.join(local, 'plugin.wasm'), 'first');
    writeFileSync(plugin, 'first');

    const first = hashesOf(plugin);

    expect(first).toEqual([expect.stringMatching(/^[0-9a-f]{64}$/)]);
    expect(hashesOf(plugin)).toEqual(first);
    expect(hashesOf('./macros.wasm', 'macros')).toEqual([first, first].flat());

    writeFileSync(plugin, 'second');
    expect(hashesOf(plugin)).not.toEqual(first);

    // The compiler gives the error, which names the plugin.
    expect(hashesOf(plugin, 'no-such-plugin')).toBeUndefined();
    expect(hashesOf()).toBeUndefined();
  });

  test('hold a custom output directory', () => {
    expect(loaderOptions(carrierConfig({}, { distDir: 'build/web' }))).toHaveProperty(
      'stateDir',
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

  // One file of Next.js has 860 KB and the text `sx`, and has no StyleX.
  test.each([
    ['node_modules/next/dist/compiled/next-devtools/index.js', true],
    ['node_modules/.pnpm/next@16.4.6_a/node_modules/next/dist/client/index.js', true],
    ['node_modules/next/index.js', false],
    ['node_modules/next-ui/dist/button.js', false],
    ['node_modules/@acme/next/dist/button.js', false],
    ['packages/next/dist/button.js', false],
    ['app/next/dist/page.js', false],
  ])('skips the compiled files of Next.js and no other file: %s', (file, isSkipped) => {
    expect(moduleCondition().all[1].not.path.test(file)).toBe(isSkipped);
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

describe('the rules that make the stylesheet in a build', () => {
  const carrierOptions = (options?: CarrierOptions, nextConfig?: NextConfig) =>
    loaderOptions(carrierConfig(options, nextConfig), CARRIER_GLOB, CARRIER_LOADER_PATH);

  /** Where the rules graph starts and stops. */
  const graphOf = (options?: CarrierOptions, nextConfig?: NextConfig): unknown =>
    (carrierOptions(options, nextConfig) as { graph?: unknown }).graph;

  // A change of these options must not compile each module again.
  test('give the packages and swcPluginsKeepImports to the loader of the carrier only', () => {
    const options = { extractionPackages: ['extra', '@scope/extra'], swcPluginsKeepImports: true };
    const nextConfig = { transpilePackages: ['ui'] };

    expect(graphOf(options, nextConfig)).toEqual({
      roots: [],
      followedPackages: ['ui', 'extra', '@scope/extra'],
      unusedGlobs: [],
      extraConditions: [],
      swcPluginsKeepImports: true,
    });
    expect(loaderOptions(carrierConfig(options, nextConfig))).toEqual(
      loaderOptions(carrierConfig())
    );
  });

  // A new or deleted file changes the options, so Turbopack makes the stylesheet again.
  test('give the route files and the extra roots to the loader of the carrier', () => {
    const files = ['app/page.view.js', 'modules/a.js', 'pages/index.view.js'];

    for (const file of [...files, 'app/page.js']) {
      mkdirSync(path.dirname(path.join(projectDir, file)), { recursive: true });
      writeFileSync(path.join(projectDir, file), '');
    }

    expect(
      graphOf({ extractionRoots: ['modules/*.js', 'none/*.js'] }, { pageExtensions: ['view.js'] })
    ).toEqual({
      roots: files.map(file => path.join(projectDir, file)),
      followedPackages: [],
      unusedGlobs: ['none/*.js'],
      extraConditions: [],
      swcPluginsKeepImports: false,
    });
  });

  /** Next.js marks this place of the option as deprecated, so the type does not name it. */
  const oldPlace = (cacheComponents: boolean): object => ({ cacheComponents });

  test.each<[NextConfig, string[]]>([
    [{ cacheComponents: true }, ['next-js']],
    [{ cacheComponents: false }, []],
    // The old place of the option. Next.js still reads it, and it wins.
    [{ experimental: oldPlace(true) }, ['next-js']],
    [{ cacheComponents: true, experimental: oldPlace(false) }, []],
  ])('give the condition of %j to the loader of the carrier', (nextConfig, extraConditions) => {
    expect(graphOf({}, nextConfig)).toMatchObject({ extraConditions });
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

  test('give the text and the module of the user to the loader of the carrier', () => {
    const file = path.join(projectDir, 'transform.mjs');
    const given = (): Record<string, unknown> =>
      carrierOptions({ carrierContent: '@layer reset;', transformCss: './transform.mjs' });

    writeFileSync(file, 'export default css => css;');

    const first = given();

    expect(first).toMatchObject({
      carrierContent: '@layer reset;',
      transformCss: { file, hash: expect.stringMatching(/^[0-9a-f]{64}$/) as string },
    });
    expect(given()).toEqual(first);

    // The options have the text of the module, so Turbopack does not use its old stylesheet.
    writeFileSync(file, 'export default css => css.trim();');
    expect(given()).not.toEqual(first);
  });

  test('give carrierContent with no byte order mark to the loader', () => {
    expect(carrierOptions({ carrierContent: '\uFEFF@layer reset;' })).toMatchObject({
      carrierContent: '@layer reset;',
    });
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
      carrierPaths: [path.join(projectDir, 'carrier.css')],
      graph: {
        roots: [],
        followedPackages: [],
        unusedGlobs: [],
        extraConditions: [],
        swcPluginsKeepImports: false,
      },
      moduleLoader: loaderOptions(carrierConfig(config)),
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

  /** The stylesheets that can get the CSS. */
  const carrierPaths = (options?: CarrierOptions): unknown => carrierOptions(options).carrierPaths;

  /** The documented import, the first one of this setup, and those of the other bundlers. */
  const DEFAULT_CARRIERS = [
    '@stylexswc/nextjs-plugin/stylex.css',
    '@stylexswc/turbopack-plugin/stylex.css',
    '@stylexswc/webpack-plugin/stylex.css',
    '@stylexswc/rspack-plugin/stylex.css',
  ];

  test('use each default stylesheet when the options name no other one', () => {
    expect(carrierPaths()).toEqual(
      DEFAULT_CARRIERS.map(name => realpathSync(require.resolve(name)))
    );
    expect(carrierPaths({ carrierCss: 'carrier.css' })).toEqual([
      path.join(projectDir, 'carrier.css'),
    ]);
  });

  // The import of the application gives this copy and not the one of the plugin.
  test.each(DEFAULT_CARRIERS)('prefer the copy of %s that the project has', name => {
    const copy = path.join(projectDir, 'node_modules', name);

    mkdirSync(path.dirname(copy), { recursive: true });
    writeFileSync(copy, '');

    expect(carrierPaths()).toEqual(
      DEFAULT_CARRIERS.map(other => (other === name ? copy : realpathSync(require.resolve(other))))
    );
  });

  // An old copy does not have this file, so the application cannot import it from there.
  test('use the stylesheet of the plugin if the copy of the project has none', () => {
    const copy = path.join(projectDir, 'node_modules', '@stylexswc', 'nextjs-plugin');
    const expected = carrierPaths();

    mkdirSync(copy, { recursive: true });
    writeFileSync(path.join(copy, 'package.json'), '{ "exports": { ".": "./index.js" } }');

    expect(carrierPaths()).toEqual(expected);
  });

  test('use the real path of a carrier that is a link', () => {
    symlinkSync(path.join(projectDir, 'carrier.css'), path.join(projectDir, 'link.css'));

    expect(carrierPaths({ carrierCss: 'link.css' })).toEqual([
      path.join(projectDir, 'carrier.css'),
    ]);
  });

  test('read the rule ledger in dev', () => {
    const config = carrierConfig({ carrierCss: 'carrier.css' }, {}, PHASE_DEVELOPMENT_SERVER);
    const changeStamp = path.join(projectDir, '.stylexswc', 'stamp');

    expect(Object.keys(rulesOf(config))).toEqual([PAGES_APP_GLOB, CARRIER_GLOB, GLOB]);
    expect(loaderOptions(config)).toMatchObject({
      transport: 'ledger',
      stateDir: path.join(projectDir, '.next', 'dev'),
      changeStamp,
    });
    // The loader of the carrier compiles token files, so it needs the same options.
    expect(loaderOptions(config, CARRIER_GLOB, CARRIER_LOADER_PATH)).toEqual({
      carrierPaths: [path.join(projectDir, 'carrier.css')],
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
    expect(item?.loaders).toEqual([
      {
        loader: require.resolve('@stylexswc/turbopack-plugin/pages-app-loader'),
        // Without it, Turbopack keeps the old code in `_app` after an upgrade.
        options: { pluginVersion: versionOf('@stylexswc/turbopack-plugin') },
      },
    ]);
  });

  // Next.js can read the config more than one time in a run. A new text would make the
  // stylesheet again, or run each loader again.
  test.each(['stamp', 'id'])('keep the file `%s` of the run before', name => {
    const file = path.join(projectDir, '.stylexswc', name);

    carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER);

    const first = readFileSync(file, 'utf8');

    carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER);
    expect(first).not.toBe('');
    expect(readFileSync(file, 'utf8')).toBe(first);
  });

  test('make a directory that git ignores', () => {
    carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER);

    expect(readdirSync(path.join(projectDir, '.stylexswc')).sort()).toEqual([
      '.gitignore',
      'id',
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
  expect(readdirSync(memo)).toEqual(['entry.json', 'id']);

  carrierConfig({ cleanBeforeBuild: true }, nextConfig);
  expect(readdirSync(memo)).toEqual(['id']);
  expect(existsSync(other)).toBe(true);
  // A dev server can run during the build, and it needs these files.
  expect(existsSync(ledgerOfDev)).toBe(true);
  rmSync(path.join(projectDir, 'out', 'cache', 'stylexswc'), { recursive: true });
  // The directory is absent now, and that is not an error.
  expect(() => carrierConfig({ cleanBeforeBuild: true }, nextConfig)).not.toThrow();
});

describe('the generated files of dev', () => {
  test('are not in a project that is built', () => {
    carrierConfig();

    expect(readdirSync(projectDir).sort()).toEqual(['.next', 'carrier.css']);
  });

  test('give an error that names the project when they cannot be written', () => {
    // A file has the name of the directory, so the write fails for each user.
    writeFileSync(path.join(projectDir, '.stylexswc'), '');

    expect(() => carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER)).toThrow(
      new RegExp(`cannot write to ${projectDir}.*Permit Next\\.js to write there`)
    );
  });

  test('give the error of an option that JSON cannot hold, and not an error of the disk', () => {
    const circular: Record<string, unknown> = {};

    circular.self = circular;

    for (const phase of [PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD]) {
      expect(() => carrierConfig({ rsOptions: { env: circular } }, {}, phase)).toThrow(
        'cannot be written as JSON'
      );
    }
  });

  // In dev, the ledger is in the output directory, which can be in a different place.
  test('give an error that also names the output directory', () => {
    writeFileSync(path.join(projectDir, 'out'), '');

    expect(() => carrierConfig({}, { distDir: 'out' }, PHASE_DEVELOPMENT_SERVER)).toThrow(
      `cannot write to ${projectDir} or to ${path.join(projectDir, 'out', 'dev')}.`
    );
  });

  test.skipIf(process.getuid?.() === 0 || process.platform === 'win32')(
    'give the same error for a project that is read-only',
    () => {
      mkdirSync(path.join(projectDir, '.next'));
      chmodSync(projectDir, 0o555);

      try {
        expect(() => carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER)).toThrow(
          `cannot write to ${projectDir} or to`
        );
        // A build writes only into the output directory.
        expect(() => carrierConfig()).not.toThrow();
      } finally {
        chmodSync(projectDir, 0o755);
      }
    }
  );
});

describe('the check for missing styles', () => {
  const memoOf = (distDir: string): string =>
    path.join(projectDir, distDir, 'cache', 'stylexswc', 'compile');

  const outputDir = (): string => path.join(projectDir, '.next');

  const missingFiles = (...files: string[]): MissingStyles => ({
    kind: 'checked',
    files: files.map(file => path.join(projectDir, file)),
    pages: [],
  });

  /** Runs the hook of a build with this result. By default, the styles of one module are missing. */
  const check = async (
    options: CarrierOptions = {},
    nextConfig: NextConfig = {},
    missing: MissingStyles = missingFiles('card.js')
  ): Promise<void> => {
    findMissingStyles.mockReturnValue(missing);

    await carrierConfig(options, nextConfig).compiler?.runAfterProductionCompile?.({
      projectDir,
      distDir: outputDir(),
    });
  };

  test('is only in a build with the carrier setup', () => {
    expect(carrierConfig()).toHaveProperty('compiler.runAfterProductionCompile');
    expect(carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER)).not.toHaveProperty('compiler');
    expect(withStyleX()({})).not.toHaveProperty('compiler');
  });

  test('names the module and the remedy', async () => {
    await expect(check()).rejects.toThrow(/ {2}- card\.js\n.*extractionRoots.*extractionPackages/s);
  });

  test('passes when no style is missing, and reads the directories of the build', async () => {
    await check({}, {}, missingFiles());

    expect(findMissingStyles).toHaveBeenCalledWith({
      stateDir: outputDir(),
      outputDir: outputDir(),
    });
  });

  test.each([
    [{}, "Import '@stylexswc/nextjs-plugin/stylex.css'"],
    [{ carrierCss: './carrier.css' }, 'Import the carrierCss file ./carrier.css'],
  ])('names the stylesheet that no module imports', async (options, text) => {
    await expect(check(options, {}, { kind: 'no-sheet', files: ['card.js'] })).rejects.toThrow(
      text
    );
  });

  test('gives only a warning for a page that does not have the stylesheet', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();

    await check({}, {}, { kind: 'checked', files: [], pages: ['app/(shop)/page'] });

    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/ {2}- app\/\(shop\)\/page\n.*stylex\.css.*Each root layout/s)
    );
  });

  test('passes when no page has the stylesheet and no page has styles', async () => {
    await expect(check({}, {}, { kind: 'no-sheet', files: [] })).resolves.toBeUndefined();
  });

  // The next version of Next.js can change its files, and the build is still correct.
  test.each<[string, Error | undefined, RegExp]>([
    ['no page seems to have the stylesheet', undefined, /no page seems to have it/],
    [
      'a file has an unknown form',
      new Error('StyleX cannot read server/manifest.json.'),
      /did not run.*StyleX cannot read server\/manifest\.json/,
    ],
  ])('gives only a warning, also by default, if %s', async (_name, error, text) => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();
    const userHook = vi.fn<() => Promise<void>>().mockResolvedValue();

    await check(
      {},
      { compiler: { runAfterProductionCompile: userHook } },
      { kind: 'unknown-output', cause: error }
    );

    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(text));
    expect(userHook).toHaveBeenCalledOnce();
  });

  test('names a part of a long list', async () => {
    const files = Array.from({ length: 25 }, (_value, index) => `m${index}.js`);

    await expect(check({}, {}, missingFiles(...files))).rejects.toThrow(
      /(?: {2}- m\d+\.js\n){20} {2}- and 5 more\n/
    );
  });

  test('runs before the hook of the user, and keeps the other options', async () => {
    const userHook = vi.fn(() => Promise.resolve());
    const compiler = { removeConsole: true, runAfterProductionCompile: userHook };
    const warn = vi.spyOn(console, 'warn').mockReturnValue();

    expect(carrierConfig({}, { compiler }).compiler).toMatchObject({ removeConsole: true });
    await expect(check({}, { compiler })).rejects.toThrow('card.js');
    expect(userHook).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();

    await check({ missingStyles: 'warn' }, { compiler });
    expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('card.js'));
    expect(userHook).toHaveBeenCalledExactlyOnceWith({
      projectDir,
      distDir: path.join(projectDir, '.next'),
    });
  });

  test('gives the error of the hook of the user', async () => {
    const compiler = { runAfterProductionCompile: () => Promise.reject(new Error('upload')) };

    vi.spyOn(console, 'warn').mockReturnValue();
    await expect(check({ missingStyles: 'warn' }, { compiler })).rejects.toThrow('upload');
  });

  test('gives the loaders the same id in each build, and a new one for a new memo', () => {
    const idOf = (config: NextConfig): unknown =>
      (loaderOptions(config) as { memoId?: string }).memoId;
    const first = idOf(carrierConfig());

    expect(idOf(carrierConfig())).toBe(first);

    writeFileSync(path.join(memoOf('.next'), 'id'), '');
    const second = idOf(carrierConfig());

    expect(second).toMatch(/^[\w-]{36}$/);
    expect(second).not.toBe(first);
    expect(idOf(carrierConfig({ cleanBeforeBuild: true }))).not.toBe(second);
  });

  // Next.js builds in `.next` and deletes the custom directory when it exports.
  test("uses .next for output: 'export' with a custom output directory", () => {
    const config = carrierConfig({}, { output: 'export', distDir: 'public-site' });

    expect(loaderOptions(config)).toMatchObject({ stateDir: path.join(projectDir, '.next') });
    expect(existsSync(path.join(projectDir, 'public-site'))).toBe(false);
  });
});

// `next typegen` reads the config in the phase of a build, and a developer on Windows runs it.
test('the config loads on Windows in each phase', () => {
  vi.spyOn(process, 'platform', 'get').mockReturnValue('win32');

  expect(() => carrierConfig()).not.toThrow();
  expect(() => carrierConfig({}, {}, PHASE_DEVELOPMENT_SERVER)).not.toThrow();
});

test('the types refuse an unknown option, and one of the webpack plugin', () => {
  // @ts-expect-error -- Turbopack has no cache groups.
  expect(withStyleX({ cacheGroup: {} })).toBeTypeOf('function');
  // @ts-expect-error -- The two routers need no option.
  expect(withStyleX({ nextjsAppRouterMode: true })).toBeTypeOf('function');
  // @ts-expect-error -- the name of the option has a typing error.
  expect(withStyleX({ cssExtraction: 'carrier', useCSSLayer: true })).toBeTypeOf('function');
  // @ts-expect-error -- the sheet option has the wrong type.
  expect(withStyleX({ cssExtraction: 'carrier', useCSSLayers: 'yes' })).toBeTypeOf('function');
});

// A PostCSS config that was correct before the carrier setup must stay correct. TypeScript reads
// `Parameters` and `ReturnType` from the last overload.
test('the types give an object for each form of the PostCSS setup', () => {
  type Options = Parameters<typeof withStyleX>[0];
  type Wrapper = ReturnType<typeof withStyleX>;

  /** A different plugin, which accepts only an object. */
  const withOther = (config: NextConfig): NextConfig => ({ ...config, reactStrictMode: true });
  const derived: Options = { rsOptions: { dev: true } };
  const named: StyleXPostcssSetupOptions = derived;
  const wrapper: Wrapper = withStyleX(derived);
  const configs: NextConfig[] = [
    withOther(withStyleX(derived)({})),
    withOther(withStyleX(named)({})),
    withOther(withStyleX()()),
    wrapper({}),
  ];

  expect(configs.every(config => typeof config === 'object')).toBe(true);
  // @ts-expect-error -- the carrier setup gives a function.
  expect(() => withOther(withStyleX({ cssExtraction: 'carrier' })({}))).toThrow(/outermost/);
});
