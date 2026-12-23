import path from 'node:path';

import type {
  NextConfig,
  TurbopackLoaderItem,
  TurbopackLoaderOptions,
} from 'next/dist/server/config-shared';

import withStyleX from '../../../src/turbopack';

/** The loader that writes its runs to the file that the test reads. */
const countingLoader = (
  count: string,
  options: TurbopackLoaderOptions = {}
): TurbopackLoaderItem => ({
  loader: path.join(__dirname, 'counting-loader.mjs'),
  options: { ...options, count, logFile: path.join(__dirname, 'runs.log') },
});

/** Puts the loader that counts in the place of the StyleX loader. */
const countRuns = (loader: TurbopackLoaderItem): TurbopackLoaderItem =>
  typeof loader !== 'string' && loader.loader === '@stylexswc/turbopack-plugin/loader'
    ? countingLoader('stylex', loader.options)
    : loader;

export default (phase: string): NextConfig => {
  const config = withStyleX({
    cssExtraction: 'carrier',
    stylexImports: [{ from: '@acme/design.system', as: 'acmeStyles' }],
    rsOptions: { dev: false, runtimeInjection: false },
  })({
    turbopack: {
      root: path.join(__dirname, '../../../../..'),
      resolveAlias: {
        '@stylexjs/stylex': './stylex-runtime.js',
        '@acme/design.system': './stylex-runtime.js',
      },
      rules: {
        // The glob of the StyleX rule, so the two rules are in one list.
        '*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}': {
          condition: { path: /selected\.mjs$/ },
          loaders: [countingLoader('user-same-glob')],
        },
        'selected.*': { loaders: [countingLoader('user-other-glob')] },
        '*.mjs': { loaders: [countingLoader('user')] },
      },
    },
  })(phase);

  for (const rule of Object.values(config.turbopack?.rules ?? {})) {
    for (const item of [rule].flat()) {
      if (typeof item === 'object' && 'loaders' in item) {
        item.loaders = item.loaders?.map(countRuns);
      }
    }
  }

  return config;
};
