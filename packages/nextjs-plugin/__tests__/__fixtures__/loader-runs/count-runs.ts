import path from 'node:path';

import type {
  NextConfig,
  TurbopackLoaderItem,
  TurbopackLoaderOptions,
} from 'next/dist/server/config-shared';

import { CARRIER_SETUP_LOADERS, LOADER_NAME } from '../../../src/turbopack-rules';

/** The loader that writes its runs to the file that the test reads. */
export const countingLoader = (
  count: string,
  options: TurbopackLoaderOptions = {}
): TurbopackLoaderItem => ({
  loader: path.join(__dirname, 'counting-loader.mjs'),
  options: { ...options, count, logFile: path.join(__dirname, 'runs.log') },
});

/** The StyleX loader of the PostCSS setup, and that of the carrier setup. */
const STYLEX_LOADERS = new Set<string>([LOADER_NAME, CARRIER_SETUP_LOADERS.module]);

/** Puts the loader that counts in the place of the StyleX loader. */
const countRuns = (loader: TurbopackLoaderItem): TurbopackLoaderItem =>
  typeof loader !== 'string' && STYLEX_LOADERS.has(loader.loader)
    ? countingLoader('stylex', loader.options)
    : loader;

/** Counts the runs of the StyleX loader in each rule of a config. */
export function countStyleXRuns(config: NextConfig): NextConfig {
  for (const rule of Object.values(config.turbopack?.rules ?? {})) {
    for (const item of [rule].flat()) {
      if (typeof item === 'object' && 'loaders' in item) {
        item.loaders = item.loaders?.map(countRuns);
      }
    }
  }

  return config;
}

/** The Turbopack options that each project needs. */
export const turbopackOptions = {
  root: path.join(__dirname, '../../../../..'),
  resolveAlias: {
    '@stylexjs/stylex': './stylex-runtime.js',
    '@acme/design.system': './stylex-runtime.js',
  },
};
