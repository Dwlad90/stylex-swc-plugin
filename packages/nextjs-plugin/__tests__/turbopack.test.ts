import { INCLUDE_EXTENSIONS, INCLUDE_REGEXP } from '@stylexswc/plugin-shared/constants';
import type {
  NextConfig,
  TurbopackLoaderItem,
  TurbopackRuleConfigCollection,
  TurbopackRuleConfigItem,
} from 'next/dist/server/config-shared';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import withStyleX from '../src/turbopack';
import type { CSSTransformer, StyleXTurbopackOptions } from '../src/turbopack';

const LOADER_PATH = '@stylexswc/turbopack-plugin/loader';

const stylexLoader = (options: Record<string, unknown> = {}) => ({
  loader: LOADER_PATH,
  options,
});

function buildRules(
  nextConfig: NextConfig = {},
  pluginOptions?: Omit<StyleXTurbopackOptions, 'cssExtraction'>
): Record<string, TurbopackRuleConfigCollection> {
  return withStyleX(pluginOptions)(nextConfig).turbopack?.rules ?? {};
}

/** Reads the one rule that a glob holds, for the globs that hold only one. */
const ruleAt = (
  rules: Record<string, TurbopackRuleConfigCollection>,
  glob: string
): TurbopackRuleConfigItem => rules[glob] as TurbopackRuleConfigItem;

/**
 * Reads the options of the first loader under a glob. The loader entry has a
 * short string form as well, so narrow the entry before reading the options
 * rather than asserting the shape.
 */
function loaderOptionsAt(
  rules: Record<string, TurbopackRuleConfigCollection>,
  glob: string
): Record<string, unknown> {
  const loader = ruleAt(rules, glob).loaders?.[0];

  if (loader === undefined || typeof loader === 'string' || loader.options === undefined) {
    throw new Error(`No loader with options under the glob ${glob}`);
  }

  return loader.options;
}

describe('turbopack rules', () => {
  test('registers one rule for every transformable extension', () => {
    const globs = Object.keys(buildRules());

    // Compared as sets, because no two of these globs match the same file.
    expect(new Set(globs)).toEqual(new Set(INCLUDE_EXTENSIONS.map(ext => `*.${ext}`)));
    expect(globs).toHaveLength(INCLUDE_EXTENSIONS.length);
  });

  // The bug this guards: the rules once listed only .ts, .tsx, .js and .jsx,
  // so StyleX that shipped in an .mjs or .cjs module never reached the loader.
  test.each(['mjs', 'cjs', 'mts', 'cts'])('covers the .%s extension', extension => {
    expect(buildRules()).toHaveProperty(`*.${extension}`);
  });

  test('gives the loader to every rule', () => {
    for (const rule of Object.values(buildRules())) {
      expect((rule as TurbopackRuleConfigItem).loaders).toEqual([stylexLoader()]);
    }
  });

  // Every glob that the plugin writes must name a path that the loader
  // accepts. The glob and the matcher come from one list, and this holds the
  // two together.
  test('names a glob that the path matcher agrees with', () => {
    for (const glob of Object.keys(buildRules())) {
      expect(glob.startsWith('*.')).toBe(true);

      // The glob '*.mjs' stands for a path such as '/src/module.mjs'.
      expect(INCLUDE_REGEXP.test(`/src/module${glob.slice(1)}`)).toBe(true);
    }
  });

  test('keeps the rest of the Next.js config', () => {
    const nextConfig = { reactStrictMode: true, transpilePackages: ['@stylexjs/open-props'] };

    expect(withStyleX()(nextConfig)).toMatchObject(nextConfig);
  });

  test('keeps the other Turbopack options', () => {
    const nextConfig = { turbopack: { resolveAlias: { underscore: 'lodash' } } };

    expect(withStyleX()(nextConfig).turbopack?.resolveAlias).toEqual({ underscore: 'lodash' });
  });

  test('accepts a missing config', () => {
    expect(Object.keys(withStyleX()().turbopack?.rules ?? {})).toHaveLength(
      INCLUDE_EXTENSIONS.length
    );
  });

  // The spread of a function is an empty object, so the build would lose each option of the user.
  test.each<[string, unknown]>([
    ['a function', (): NextConfig => ({ reactStrictMode: true })],
    ['an async function', (): Promise<NextConfig> => Promise.resolve({ reactStrictMode: true })],
    ['a promise', Promise.resolve({ reactStrictMode: true })],
    ['the result of the carrier setup', withStyleX({ cssExtraction: 'carrier' })()],
  ])('refuses %s as the config, and names the form that works', (_name, config) => {
    expect(() => withStyleX()(config as NextConfig)).toThrow(
      /give the Next\.js config as an object, .*phase => withStyleX\(options\)\(config\(phase\)\)\.$/
    );
  });

  // The form that the error gives.
  test('works in a config function of the user', () => {
    const config = (phase: string): NextConfig => ({ env: { PHASE: phase } });
    const wrapped = (phase: string): NextConfig => withStyleX()(config(phase));

    expect(wrapped('build')).toMatchObject({
      env: { PHASE: 'build' },
      turbopack: { rules: { '*.tsx': { loaders: [stylexLoader()] } } },
    });
  });

  test('accepts a config whose turbopack field is absent', () => {
    expect(ruleAt(buildRules({ reactStrictMode: true }), '*.mjs').loaders).toEqual([
      stylexLoader(),
    ]);
  });
});

describe('loader options', () => {
  test('passes the plugin options to the loader', () => {
    const pluginOptions = { rsOptions: { dev: true }, stylexImports: ['stylex'] };

    expect(ruleAt(buildRules({}, pluginOptions), '*.mjs').loaders).toEqual([
      stylexLoader(pluginOptions),
    ]);
  });

  // Next.js refuses an option that JSON changes, and JSON makes `{}` of a RegExp.
  test('gives a regular expression to the loader in a form that JSON keeps', () => {
    const rsOptions = { include: ['app/**', /^lib\//], exclude: [/\.TEST\./i] };
    const options = loaderOptionsAt(buildRules({}, { rsOptions }), '*.js');

    expect(options).toEqual({
      rsOptions: {
        include: ['app/**', { source: '^lib\\/', flags: '' }],
        exclude: [{ source: '\\.TEST\\.', flags: 'i' }],
      },
    });
    expect(JSON.parse(JSON.stringify(options))).toEqual(options);
    expect(rsOptions.exclude).toEqual([/\.TEST\./i]);
  });

  test('keeps loaderOrder out of the loader options', () => {
    const rules = buildRules({}, { rsOptions: { dev: true }, loaderOrder: 'last' });

    expect(ruleAt(rules, '*.mjs').loaders).toEqual([stylexLoader({ rsOptions: { dev: true } })]);
  });

  // Next.js rejects a rule whose options do not survive a JSON round trip.
  test('produces options that JSON can carry', () => {
    const rules = buildRules({}, { rsOptions: { dev: true }, stylexImports: ['stylex'] });

    expect(JSON.parse(JSON.stringify(rules))).toEqual(rules);
  });

  test('gives each rule its own loader options object', () => {
    const rules = buildRules({}, { rsOptions: { dev: true } });
    const first = loaderOptionsAt(rules, '*.js');
    const second = loaderOptionsAt(rules, '*.mjs');

    first.dev = 'changed';

    expect(second).toEqual({ rsOptions: { dev: true } });
  });

  // A shallow copy would share the nested object between all eight rules.
  test('gives each rule its own nested options', () => {
    const rules = buildRules({}, { rsOptions: { dev: true } });
    const first = loaderOptionsAt(rules, '*.js').rsOptions as Record<string, unknown>;
    const second = loaderOptionsAt(rules, '*.mjs').rsOptions as Record<string, unknown>;

    expect(first).not.toBe(second);

    first.dev = 'changed';

    expect(second).toEqual({ dev: true });
  });
});

// Turbopack runs the loaders of one rule from right to left, the same as
// webpack. The last place therefore runs first.
describe('loaderOrder', () => {
  // A wrong word would select the default with no message.
  test.each(['frist', 'LAST', '', null, 0, ['last']])(
    'refuses the unknown value %o',
    loaderOrder => {
      // @ts-expect-error -- a JavaScript config has no type check.
      expect(() => buildRules({}, { loaderOrder })).toThrow(
        /@stylexswc\/nextjs-plugin.*loaderOrder must be 'first' or 'last', but it is /
      );
    }
  );

  test('accepts an undefined value, which a shared config can have', () => {
    expect(buildRules({}, { loaderOrder: undefined })).toEqual(buildRules());
  });

  const userRule: TurbopackRuleConfigItem = { loaders: ['my-loader'] };

  test('puts the StyleX loader last by default, so that it runs first', () => {
    const rules = buildRules({ turbopack: { rules: { '*.mjs': userRule } } });

    expect(ruleAt(rules, '*.mjs').loaders).toEqual(['my-loader', stylexLoader()]);
  });

  test('puts the StyleX loader first when loaderOrder is last', () => {
    const rules = buildRules(
      { turbopack: { rules: { '*.mjs': userRule } } },
      {
        loaderOrder: 'last',
      }
    );

    expect(ruleAt(rules, '*.mjs').loaders).toEqual([stylexLoader(), 'my-loader']);
  });

  test('uses the same order as an explicit first', () => {
    const config = { turbopack: { rules: { '*.mjs': userRule } } };

    expect(buildRules(config, { loaderOrder: 'first' })).toEqual(buildRules(config));
  });
});

// Turbopack applies every rule that matches, in order. The StyleX loader must
// run one time on each module, also when a condition of the user fails. The test
// `turbopack-postcss-build.test.ts` shows the same in a real build.
describe('turbopack rules that the user already wrote', () => {
  const userRule: TurbopackRuleConfigItem = { loaders: ['my-loader'] };

  test('leaves a glob that StyleX does not claim alone', () => {
    expect(buildRules({ turbopack: { rules: { '*.svg': userRule } } })).toHaveProperty(
      '*.svg',
      userRule
    );
  });

  test('adds the loader to the rule instead of beside it', () => {
    const rules = buildRules({ turbopack: { rules: { '*.js': userRule } } });

    expect(ruleAt(rules, '*.js').loaders).toEqual(['my-loader', stylexLoader()]);
  });

  test('keeps the type field', () => {
    const detailed: TurbopackRuleConfigItem = {
      loaders: ['my-loader'],
      type: 'ecmascript',
    };

    expect(ruleAt(buildRules({ turbopack: { rules: { '*.cjs': detailed } } }), '*.cjs')).toEqual({
      ...detailed,
      loaders: ['my-loader', stylexLoader()],
    });
  });

  test('adds loaders to a rule that sets only a module type', () => {
    const rules = buildRules({ turbopack: { rules: { '*.cjs': { type: 'ecmascript' } } } });

    expect(ruleAt(rules, '*.cjs')).toEqual({
      type: 'ecmascript',
      loaders: [stylexLoader()],
    });
  });

  test('expands a loader name written in the short form', () => {
    const rules = buildRules({ turbopack: { rules: { '*.ts': ['my-loader'] } } });

    expect(rules['*.ts']).toEqual([{ loaders: ['my-loader', stylexLoader()] }]);
  });

  test('expands a loader with options written in the short form', () => {
    const item: TurbopackLoaderItem = { loader: 'my-loader', options: { flag: true } };
    const rules = buildRules({ turbopack: { rules: { '*.ts': [item] } } });

    expect(rules['*.ts']).toEqual([{ loaders: [item, stylexLoader()] }]);
  });

  // The StyleX loader cannot be in these rules, so it gets a rule of its own.
  // The glob matches the same files, but the rule can have a different place.
  test.each<[string, TurbopackRuleConfigCollection]>([
    ['one rule with a condition', { condition: 'browser', loaders: ['a'] }],
    ['a list of conditions', [{ condition: 'browser', loaders: ['a'] }, { condition: 'node' }]],
    ['a list with short forms', ['a', { loader: 'b' }, { loaders: ['c'] }]],
    [
      'a list that mixes the forms and the conditions',
      [
        { condition: 'browser', loaders: ['a'] },
        'b',
        { loader: 'c', options: { flag: true } },
        { condition: { path: '*.ts' }, loaders: ['d'] },
      ],
    ],
    ['an empty list', []],
    // Next.js 15 accepts this value, but its present type does not have it.
    ['the value false', JSON.parse('false')],
  ])('leaves %s alone, and adds one rule', (_name, rule) => {
    const config: NextConfig = { turbopack: { rules: { '*.ts': rule } } };
    const first = buildRules(config);
    const last = buildRules(config, { loaderOrder: 'last' });

    for (const rules of [first, last]) {
      expect(rules['*.ts']).toEqual(rule);
      expect(rules['*.{ts}']).toEqual({ loaders: [stylexLoader()] });
      expect(Object.keys(rules)).toHaveLength(INCLUDE_EXTENSIONS.length + 1);
    }

    expect(Object.keys(first).at(-1)).toBe('*.ts');
    expect(Object.keys(last)[0]).toBe('*.ts');
  });

  test('adds a rule before a rule that gives a new name', () => {
    const rule = { as: '*.js', loaders: ['a'] };
    const rules = buildRules({ turbopack: { rules: { '*.ts': rule } } });

    expect(rules['*.ts']).toEqual(rule);
    expect(rules['*.{ts}']).toEqual({ loaders: [stylexLoader()] });
    expect(Object.keys(rules).at(-1)).toBe('*.ts');
  });

  // The rule of a different glob must not run between StyleX and its side.
  test.each([
    { globs: ['src/*.js', '*.js'], first: false, last: true },
    { globs: ['*.js', 'src/*.js'], first: true, last: false },
    { globs: ['*', '*.js'], first: false, last: true },
    { globs: ['*.js', '*.{js,jsx}'], first: true, last: false },
    // These globs cannot match a `.js` file.
    { globs: ['*.svg', '*.js', '*.ts'], first: true, last: true },
    { globs: ['*.{ts,tsx}', '*.js', '*.{svg,png}'], first: true, last: true },
  ])('puts StyleX in the rule for *.js of $globs only if its place is correct', expected => {
    const rules = Object.fromEntries(expected.globs.map(glob => [glob, userRule]));

    for (const loaderOrder of ['first', 'last'] as const) {
      const result = buildRules({ turbopack: { rules } }, { loaderOrder });
      const keys = Object.keys(result);
      const isMerged = ruleAt(result, '*.js').loaders?.length === 2;

      expect(isMerged).toBe(expected[loaderOrder]);
      expect('*.{js}' in result).toBe(!isMerged);

      const stylexPlace = keys.indexOf('*.{js}');
      const onWrongSide = expected.globs.filter(
        glob => !isMerged && keys.indexOf(glob) < stylexPlace !== (loaderOrder === 'last')
      );

      expect(onWrongSide).toEqual([]);
    }
  });

  // Turbopack applies no rule after an item with a `type`.
  describe('a rule that stops the StyleX rule at the end', () => {
    const typed: TurbopackRuleConfigItem = { loaders: ['a'], type: 'typescript' };
    const lastRules = (rules: Record<string, TurbopackRuleConfigCollection>) =>
      buildRules({ turbopack: { rules } }, { loaderOrder: 'last' });

    test('gets the loader if its glob matches only scripts', () => {
      const conditional = { ...typed, condition: 'browser' as const };
      const covered = { ...conditional, loaders: [stylexLoader(), 'a'] };

      expect(lastRules({ 'src/*.ts': conditional })['src/*.ts']).toEqual(covered);
      expect(lastRules({ '*.ts': [conditional, 'b'] })).toMatchObject({
        '*.ts': [covered, { loaders: ['b'] }],
        '*.{ts}': { loaders: [stylexLoader()] },
      });
    });

    test('gets the loader for scripts only, if its glob can match other files', () => {
      const isScript = { path: INCLUDE_REGEXP };
      const conditional = { ...typed, condition: 'browser' as const };

      expect(lastRules({ '*': typed })['*']).toEqual([
        { ...typed, condition: isScript, loaders: [stylexLoader(), 'a'] },
        typed,
      ]);
      expect(lastRules({ '*': conditional })['*']).toEqual([
        { ...typed, condition: { all: ['browser', isScript] }, loaders: [stylexLoader(), 'a'] },
        conditional,
      ]);
    });

    test.each<[string, TurbopackRuleConfigCollection]>([
      ['*.svg', typed],
      ['*.{svg,png}', typed],
      ['*.svg', JSON.parse('false')],
      // A second item, for scripts only, would also apply to the new name.
      ['src/*', { as: '*.js', loaders: ['a'] }],
      // These two do not give a new name.
      ['src/*.ts', { as: '*', loaders: ['a'] }],
      ['src/*.ts', { as: '*.txt' }],
    ])('stays the same for %s with %o', (glob, rule) => {
      expect(lastRules({ [glob]: rule })[glob]).toEqual(rule);
    });

    // StyleX makes the names of variables from the path, so it must read the module before
    // the module has its new name.
    test.each([
      ['src/*.ts', '*.txt'],
      ['src/*.ts', '*.js'],
      ['src/*.{ts,tsx}', '*.js'],
      ['src/*.ts', 'generated/*'],
    ])('gets the loader for %s with the new name %s', (glob, as) => {
      expect(lastRules({ [glob]: { as, loaders: ['a'] } })[glob]).toEqual({
        as,
        loaders: [stylexLoader(), 'a'],
      });
    });

    test('gets no second rule if the loader always runs before the new name', () => {
      const rules = lastRules({ '*.ts': { as: '*.js', loaders: ['a'] } });

      expect(rules['*.ts']).toEqual({ as: '*.js', loaders: [stylexLoader(), 'a'] });
      expect(rules).not.toHaveProperty('*.{ts}');
    });

    test('does not change when StyleX runs first', () => {
      expect(buildRules({ turbopack: { rules: { '*': typed } } })['*']).toEqual(typed);
    });
  });

  test.each(['first', 'last'] as const)(
    'adds the rule for a glob that is undefined, with loaderOrder %s',
    loaderOrder => {
      // @ts-expect-error -- a config with no type check can have this value.
      const nextConfig: NextConfig = { turbopack: { rules: { '*.js': undefined } } };

      expect(buildRules(nextConfig, { loaderOrder })['*.js']).toEqual({
        loaders: [stylexLoader()],
      });
    }
  );

  test('does not change the object the user passed in', () => {
    const rules = { '*.js': userRule };
    const turbopack = { rules };

    buildRules({ turbopack });

    expect(rules).toEqual({ '*.js': { loaders: ['my-loader'] } });
    expect(turbopack).toEqual({ rules: { '*.js': { loaders: ['my-loader'] } } });
  });
});

// A config can pass through the plugin more than once: plugin composition, or
// a config file that wraps an already wrapped config.
describe('a config that the plugin already changed', () => {
  test('does not add a second loader to a plain rule', () => {
    const once = withStyleX()({});

    expect(withStyleX()(once).turbopack?.rules).toEqual(once.turbopack?.rules);
  });

  test('does not add a second loader beside a rule the user wrote', () => {
    const config = { turbopack: { rules: { '*.js': { loaders: ['my-loader'] } } } };
    const once = withStyleX()(config);

    expect(withStyleX()(once).turbopack?.rules).toEqual(once.turbopack?.rules);
  });

  test.each(['first', 'last'] as const)(
    'does not add a second loader to a config with each form of rule, with loaderOrder %s',
    loaderOrder => {
      const typed = { loaders: ['a'], type: 'typescript' as const };
      const conditional = { condition: 'browser' as const, loaders: ['a'] };
      const plugin = withStyleX({ loaderOrder });
      const once = plugin({
        turbopack: {
          rules: {
            '*.js': ['a'],
            'src/*.ts': typed,
            '*.ts': [conditional, typed],
            '*.mts': [conditional, { ...conditional, ...typed }],
            '*': [typed, conditional],
            '*.cjs': conditional,
            '*.tsx': { as: '*.js', loaders: ['a'] },
            'src/*.{ts,tsx}': { ...conditional, as: '*.js' },
          },
        },
      });
      const twice = plugin(once);

      expect(twice).toEqual(once);
      expect(Object.keys(twice.turbopack?.rules ?? {})).toEqual(
        Object.keys(once.turbopack?.rules ?? {})
      );
    }
  );

  // The user wrote the loader for one condition only.
  test('adds a rule if the loader of the user does not always run', () => {
    const rule = { condition: 'browser' as const, loaders: [LOADER_PATH] };

    expect(buildRules({ turbopack: { rules: { '*.js': rule } } })).toMatchObject({
      '*.js': rule,
      '*.{js}': { loaders: [stylexLoader()] },
    });
  });

  test('sees the loader written as a plain name', () => {
    const rules = buildRules({ turbopack: { rules: { '*.js': [LOADER_PATH] } } });

    expect(rules['*.js']).toEqual([LOADER_PATH]);
  });

  test('stays stable over many passes', () => {
    const once = withStyleX()({ turbopack: { rules: { '*.js': { loaders: ['my-loader'] } } } });
    let config = once;

    for (let pass = 0; pass < 20; pass += 1) {
      config = withStyleX()(config);
    }

    expect(config.turbopack?.rules).toEqual(once.turbopack?.rules);
  });
});

describe('unusual input', () => {
  test('handles a rule whose loaders list is empty', () => {
    const rules = buildRules({ turbopack: { rules: { '*.js': { loaders: [] } } } });

    expect(ruleAt(rules, '*.js').loaders).toEqual([stylexLoader()]);
  });

  test('keeps a deep condition tree whole', () => {
    const condition = {
      all: [{ any: ['browser' as const, 'edge-light' as const] }, { not: 'foreign' as const }],
    };
    const rules = buildRules({ turbopack: { rules: { '*.js': { condition, loaders: ['a'] } } } });

    expect(ruleAt(rules, '*.js').condition).toEqual(condition);
  });

  test('keeps a glob named like an object member', () => {
    const rules = buildRules({
      turbopack: { rules: { constructor: { loaders: ['a'] }, toString: { loaders: ['b'] } } },
    });

    expect(rules).toHaveProperty('constructor', { loaders: ['a'] });
    expect(rules).toHaveProperty('toString', { loaders: ['b'] });
    expect(ruleAt(rules, '*.js').loaders).toEqual([stylexLoader()]);
  });

  test('does not let a rule named __proto__ reach the prototype', () => {
    const rules = buildRules({
      turbopack: { rules: JSON.parse('{"__proto__": {"loaders": ["evil"]}}') },
    });

    expect(({} as { loaders?: unknown }).loaders).toBeUndefined();
    expect(ruleAt(rules, '*.js').loaders).toEqual([stylexLoader()]);
  });

  test('handles a very long list of rules for one glob', () => {
    const list = Array.from({ length: 5_000 }, (_unused, index) => ({
      condition: 'browser' as const,
      loaders: [`loader-${index}`],
    }));
    const rules = buildRules({ turbopack: { rules: { '*.js': list } } });

    expect(rules['*.js']).toEqual(list);
    expect(rules['*.{js}']).toEqual({ loaders: [stylexLoader()] });
  });

  test('handles many globs that StyleX does not claim', () => {
    const userRules = Object.fromEntries(
      Array.from({ length: 2_000 }, (_unused, index) => [
        `*.ext${index}`,
        { loaders: [`loader-${index}`] },
      ])
    );
    const rules = buildRules({ turbopack: { rules: userRules } });

    expect(Object.keys(rules)).toHaveLength(2_000 + INCLUDE_EXTENSIONS.length);
    expect(rules['*.ext1999']).toEqual({ loaders: ['loader-1999'] });
  });

  test('carries large loader options through without loss', () => {
    const aliases = Object.fromEntries(
      Array.from({ length: 1_000 }, (_unused, index) => [`@a${index}/*`, [`/src/a${index}/*`]])
    );
    const rules = buildRules({}, { rsOptions: { aliases } });

    expect(loaderOptionsAt(rules, '*.js').rsOptions).toEqual({ aliases });
  });
});

// Next.js gives loader options to the Turbopack worker as JSON. The plugin
// writes them once, so a value that JSON cannot hold is reported here.
describe('loader options that JSON cannot hold', () => {
  // The option values below hold a value that JSON cannot write. The tests feed
  // them to prove that the plugin reports such a value itself, rather than
  // letting the build fail much later inside Next.js.
  const buildWithUnsupportedValue = (options: Record<string, unknown>) => () =>
    buildRules({}, options);

  test('reports a circular option value against this plugin', () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    expect(buildWithUnsupportedValue({ rsOptions: circular })).toThrow(
      /@stylexswc\/nextjs-plugin\/turbopack: rsOptions\.self cannot be written as JSON/
    );
  });

  test('names the plugin when an option holds a BigInt', () => {
    expect(buildWithUnsupportedValue({ rsOptions: { dev: 1n } })).toThrow(
      /nextjs-plugin\/turbopack: rsOptions\.dev cannot/
    );
  });

  test('names the option in the carrier setup too', () => {
    const prefix = JSON.parse('{}') as Record<string, unknown>;

    prefix.self = prefix;

    // @ts-expect-error -- a JavaScript config has no type check.
    expect(() => withStyleX({ cssExtraction: 'carrier', useCSSLayers: { prefix } })).toThrow(
      /useCSSLayers\.prefix cannot be written as JSON/
    );
  });

  test('drops a key whose value is undefined, as JSON does', () => {
    const rules = buildRules({}, { rsOptions: { dev: true }, stylexImports: undefined });

    expect(loaderOptionsAt(rules, '*.js')).toEqual({ rsOptions: { dev: true } });
  });

  // JSON drops a function with no message, and the option would have no effect.
  describe('a function in the carrier setup', () => {
    test.each<[string, Record<string, unknown>]>([
      ['rsOptions.debugFilePath', { rsOptions: { dev: true, debugFilePath: () => '' } }],
      ['rsOptions.env.tokens.color', { rsOptions: { env: { tokens: { color: () => 'red' } } } }],
      ['rsOptions.swcPlugins.0.1.visit', { rsOptions: { swcPlugins: [['a', { visit() {} }]] } }],
      ['stylexImports.1', { stylexImports: ['stylex', () => 'stylex'] }],
      ['useCSSLayers', { useCSSLayers: () => true }],
      ['useCSSLayers.prefix', { useCSSLayers: { prefix: () => 'app' } }],
      ['extractionPackages.0', { extractionPackages: [() => 'design-system'] }],
    ])('stops the config, and the error names %s', (name, options) => {
      expect(() => withStyleX({ ...options, cssExtraction: 'carrier' })).toThrow(
        `@stylexswc/nextjs-plugin/turbopack: ${name} is a function,`
      );
    });

    test.each([NaN, Infinity, -Infinity])('stops the config for the number %d too', size => {
      expect(() =>
        withStyleX({ rsOptions: { env: { sizes: [size] } }, cssExtraction: 'carrier' })
      ).toThrow(`rsOptions.env.sizes.0 is ${size},`);
    });

    test('is found next to a circular value', () => {
      const env: Record<string, unknown> = { last: () => '' };

      env.self = env;

      expect(() => withStyleX({ rsOptions: { env }, cssExtraction: 'carrier' })).toThrow(
        /env\.last is a/
      );
    });
  });

  // An upgrade of the plugin must not stop a build that worked without the option.
  describe('a function in the PostCSS setup', () => {
    const warn = vi.spyOn(console, 'warn');

    beforeEach(() => {
      warn.mockImplementation(() => {});
    });

    afterEach(() => {
      warn.mockReset();
    });

    test('gives one warning with the name of each option, and the loader gets the other options', () => {
      const rules = buildRules(
        {},
        {
          rsOptions: { dev: true, debugFilePath: () => '', env: { color: () => 'red', size: 4 } },
          stylexImports: ['stylex'],
        }
      );

      expect(warn.mock.calls).toEqual([
        [expect.stringMatching(/turbopack: .*: rsOptions\.debugFilePath, rsOptions\.env\.color\./)],
      ]);
      expect(loaderOptionsAt(rules, '*.js')).toEqual({
        rsOptions: { dev: true, env: { size: 4 } },
        stylexImports: ['stylex'],
      });
    });

    // The error alone would not tell the user about the function.
    test('gives the warning before the error for a circular value', () => {
      const env: Record<string, unknown> = { last: () => '' };

      env.self = env;

      expect(() => buildRules({}, { rsOptions: { env } })).toThrow(/cannot be written as JSON/);
      expect(warn.mock.calls).toEqual([[expect.stringContaining('rsOptions.env.last')]]);
    });

    // JSON writes `null` in the place of these numbers.
    test('names a number that is not finite', () => {
      buildRules({}, { rsOptions: { env: { most: Infinity, sizes: [1, NaN], zero: 0 } } });

      expect(warn.mock.calls).toEqual([
        [expect.stringContaining(': rsOptions.env.most, rsOptions.env.sizes.1.')],
      ]);
    });

    test('names a function in a list', () => {
      // @ts-expect-error -- a JavaScript config has no type check.
      buildRules({}, { stylexImports: ['stylex', () => 'stylex'] });

      expect(warn.mock.calls).toEqual([
        [expect.stringContaining('these values: stylexImports.1.')],
      ]);
    });

    test.each<[string, Record<string, unknown>]>([
      ['useCSSLayers', { useCSSLayers: { prefix: () => 'app' } }],
      ['extractionPackages', { extractionPackages: [() => 'design-system'] }],
      // It is not an option of this entry.
      ['transformCss', { transformCss: () => '' }],
    ])('gives no warning about functions in %s, which the loader does not get', (name, options) => {
      const rules = buildRules({}, { ...options, rsOptions: { dev: true } });

      expect(warn.mock.calls).toEqual([
        [expect.stringContaining(`does not use these options: ${name}.`)],
      ]);
      expect(loaderOptionsAt(rules, '*.js')).toEqual({ rsOptions: { dev: true } });
    });
  });

  // A project can share its options with the webpack plugin.
  test('accepts the type of a shared transformCss function, and gives a warning', () => {
    const transformCss: CSSTransformer = css => css;
    const shared = { transformCss };
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(withStyleX(shared)({})).toBeTypeOf('object');
    expect(withStyleX({ ...shared, cssExtraction: 'postcss' })({})).toBeTypeOf('object');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('does not use these options: transformCss.')
    );
  });

  test('reports a value that is too deep for JSON against this plugin', () => {
    let nested: Record<string, unknown> = {};

    for (let level = 0; level < 200_000; level += 1) {
      nested = { nested };
    }

    expect(buildWithUnsupportedValue({ rsOptions: nested })).toThrow(/cannot be written as JSON/);
  });

  test('carries a text of one megabyte', () => {
    const text = 'a'.repeat(2 ** 20);
    const rules = buildRules({}, { rsOptions: { classNamePrefix: text } });

    expect(loaderOptionsAt(rules, '*.js').rsOptions).toEqual({ classNamePrefix: text });
  });

  test('accepts an empty option set', () => {
    expect(loaderOptionsAt(buildRules(), '*.js')).toEqual({});
  });

  test('carries a deeply nested option value', () => {
    const depth = 500;
    let nested: Record<string, unknown> = { leaf: true };

    for (let level = 0; level < depth; level += 1) {
      nested = { nested };
    }

    const rules = buildRules({}, { rsOptions: nested });

    expect(loaderOptionsAt(rules, '*.js').rsOptions).toEqual(nested);
  });
});
