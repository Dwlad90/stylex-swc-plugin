import { beforeAll, describe, expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT } from './build-project';
import type { ProjectFiles } from './build-project';
import { layersOf, rulesOf } from './canonical-sheet';
import { BASE, buildWith, onlySheetOf, styled } from './carrier-project';
import { PARITY_PROJECT } from './parity-project';

const carrierSheet = (files: ProjectFiles, settings: Settings = {}): Promise<string> =>
  buildWith('turbopack', files, settings, onlySheetOf);

/** Builds the project with each plugin. */
async function sheetsOfBoth(
  files: ProjectFiles,
  settings: Settings = {}
): Promise<{ webpack: string; carrier: string }> {
  const [webpack, carrier] = await Promise.all([
    buildWith('webpack', files, settings, onlySheetOf),
    carrierSheet(files, settings),
  ]);

  return { webpack, carrier };
}

/** Each row has the options that a user gives to the webpack plugin and to this one. */
const SHEET_OPTIONS: Array<[name: string, settings: Settings]> = [
  ['useCSSLayers', { useCSSLayers: true }],
  [
    'named layers around the sheet',
    { useCSSLayers: { before: ['reset'], after: ['overrides'], prefix: 'sx' } },
  ],
  ['legacyDisableLayers', { rsOptions: { legacyDisableLayers: true } }],
  ['useLegacyClassnamesSort', { rsOptions: { useLegacyClassnamesSort: true } }],
  ['enableLTRRTLComments', { rsOptions: { enableLTRRTLComments: true } }],
  ['a compiler option', { rsOptions: { enableFontSizePxToRem: false, classNamePrefix: 'app' } }],
];

/** One text for each kind of rule in the project. */
const KINDS_OF_RULES = [
  '@keyframes ',
  '@position-try ',
  '::view-transition-group(',
  ':root', // defineVars and createTheme
  '(min-width:777px)', // defineConsts in a media query
  'z-index:42', // defineConsts in a value
  '@supports ',
  ':hover',
  ':active',
  ':before',
  'html[dir=rtl]',
];

describe('the sheet of the carrier setup and of the webpack plugin', () => {
  let defaults: { webpack: string; carrier: string };

  beforeAll(async () => {
    defaults = await sheetsOfBoth(PARITY_PROJECT);
  }, BUILD_TEST_TIMEOUT);

  test('have the same rules in the same order with the defaults', () => {
    expect(rulesOf(defaults.carrier)).toEqual(rulesOf(defaults.webpack));
    expect(KINDS_OF_RULES.filter(text => !defaults.carrier.includes(text))).toEqual([]);
  });

  test.each(SHEET_OPTIONS)(
    'have the same rules in the same order with %s',
    async (_name, settings) => {
      const { webpack, carrier } = await sheetsOfBoth(PARITY_PROJECT, settings);

      expect(rulesOf(carrier)).toEqual(rulesOf(webpack));
      expect(layersOf(carrier)).toEqual(layersOf(webpack));
      // If the option had no effect, the two sheets would be the same without it.
      expect(rulesOf(carrier)).not.toEqual(rulesOf(defaults.carrier));
    },
    BUILD_TEST_TIMEOUT
  );

  test(
    'differ only by the files that the application cannot use',
    async () => {
      const files: ProjectFiles = {
        ...BASE,
        'app/page.js': ["if (false) import('../modules/dead');", styled(1, ['runtime-files'])].join(
          '\n'
        ),
        'modules/dead.js': styled(2),
        'node_modules/runtime-files/package.json': JSON.stringify({
          name: 'runtime-files',
          version: '1.0.0',
          exports: { '.': { 'edge-light': './edge.js', default: './index.js' } },
        }),
        'node_modules/runtime-files/index.js': styled(3),
        'node_modules/runtime-files/edge.js': styled(4),
      };
      const css = await sheetsOfBoth(files, { transpilePackages: ['runtime-files'] });
      const webpack = rulesOf(css.webpack);
      const carrier = rulesOf(css.carrier);
      const more = carrier.filter(rule => !webpack.includes(rule));

      expect(carrier.filter(rule => webpack.includes(rule))).toEqual(webpack);
      expect(more.map(rule => /z-index:(\d+)/.exec(rule)?.[1])).toEqual([
        // webpack removes an import in code that never runs. The rules graph has
        // each import of the source.
        '2',
        // No route has the edge runtime, so webpack does not read this file. The
        // rules graph does not know the runtime of a route.
        '4',
      ]);
    },
    BUILD_TEST_TIMEOUT
  );
});

test(
  'Lightning CSS changes the text of the sheet, and not what it does',
  async () => {
    const [plain, layered, olderBrowsers] = await Promise.all([
      carrierSheet(PARITY_PROJECT),
      carrierSheet(PARITY_PROJECT, {
        useCSSLayers: { before: ['reset'], after: ['overrides'] },
      }),
      carrierSheet({
        ...PARITY_PROJECT,
        'package.json': JSON.stringify({ name: 'carrier-fixture', browserslist: ['chrome 100'] }),
      }),
    ]);

    // No effect: the selectors that give a rule its specificity stay.
    expect(plain).toMatch(/\.\w+:hover:not\(#\\#\):not\(#\\#\):not\(#\\#\)\{color:red\}/);
    // Less than 0.0001% of the width of the parent: numbers get six digits, and
    // `calc(100% / 3)` is calculated.
    expect(plain.match(/width:33\.3333%/g)).toHaveLength(2);
    // No effect in the browsers of the project: a value for older browsers goes away
    // if Lightning CSS knows that each browser of the project has the first value.
    expect(plain).toContain('{height:100dvh}');
    expect(plain).toContain('{text-wrap:balance;text-wrap:pretty}');
    expect(olderBrowsers).toContain('{height:100vh;height:100dvh}');
    // No effect: `*.name` and `.name` select the same elements.
    expect(plain).toContain('::view-transition-group(*.');
    // No effect: the statement with all layers is split, and each name stays in its
    // place. The at-rules that have no layer go to the end.
    expect(layered).not.toMatch(/@layer [^{;]+,/);
    expect(layered.indexOf('@keyframes')).toBeGreaterThan(layered.indexOf('@layer overrides'));
    expect(layersOf(layered)).toEqual([
      'reset',
      ...Array.from({ length: 6 }, (_value, index) => `priority${index + 1}`),
      'overrides',
    ]);
  },
  BUILD_TEST_TIMEOUT
);

test(
  'the PostCSS plugins of the user run on the sheet',
  async () => {
    const css = await carrierSheet({
      ...BASE,
      'app/page.js': [
        "import * as stylex from '@stylexjs/stylex';",
        "const styles = stylex.create({ root: { writingMode: 'vertical-lr' } });",
        'export default function P() { return <p {...stylex.props(styles.root)} />; }',
      ].join('\n'),
      // Lightning CSS does not know this old prefix, so it comes from the plugin.
      'postcss.config.js':
        "module.exports = { plugins: { autoprefixer: { overrideBrowserslist: ['ie 11'] } } };",
    });

    expect(css).toMatch(/\.x\w+(?::not\(#\\#\))*\{[^}]*-ms-writing-mode:tb-lr/);
  },
  BUILD_TEST_TIMEOUT
);
