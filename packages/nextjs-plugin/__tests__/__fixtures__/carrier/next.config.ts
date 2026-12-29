import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import type { NextConfig } from 'next/dist/server/config-shared';

import type * as WebpackPlugin from '../../../src/index';
import withStyleX from '../../../src/turbopack';
import type { StyleXTurbopackOptions } from '../../../src/turbopack';
import type { Bundler } from '../../build-project';

/** What a test changes in this config, in `settings.json` of the project. */
export interface Settings {
  /** With `webpack`, the config has the webpack plugin. The default is `turbopack`. */
  bundler?: Bundler;
  aliases?: Record<string, string[]>;
  assetPrefix?: string;
  basePath?: string;
  cacheComponents?: boolean;
  carrierContent?: string;
  cleanBeforeBuild?: boolean;
  cleanDistDir?: boolean;
  deploymentId?: string;
  extractionPackages?: string[];
  extractionRoots?: string[];
  loaderRuntime?: 'forceWorkerThreads';
  missingStyles?: StyleXTurbopackOptions['missingStyles'];
  /** The output directory of the user. */
  distDir?: string;
  output?: 'export' | 'standalone';
  pageExtensions?: string[];
  propertyValidationMode?: 'silent' | 'warn';
  resolveAlias?: Record<string, string>;
  rsOptions?: StyleXTurbopackOptions['rsOptions'];
  transformCss?: string;
  transpilePackages?: string[];
  turbopackCache?: boolean;
  useCSSLayers?: StyleXTurbopackOptions['useCSSLayers'];
  /** Whether `next dev` keeps the state of the server modules after an edit. */
  serverFastRefresh?: boolean;
  /** Uses the real `@stylexjs/stylex`, and not the file `stylex-runtime.js`. */
  useRealRuntime?: boolean;
}

const settings = (
  existsSync('settings.json') ? JSON.parse(readFileSync('settings.json', 'utf8')) : {}
) as Settings;

/** The options that both plugins have. */
const sharedOptions = {
  // A project without this file uses the stylesheet of the plugin.
  carrierCss: existsSync('./app/carrier.css') ? './app/carrier.css' : undefined,
  useCSSLayers: settings.useCSSLayers,
  rsOptions: {
    aliases: settings.aliases,
    exclude: ['**/skipped*'],
    propertyValidationMode: settings.propertyValidationMode,
    ...settings.rsOptions,
  },
};

/** Makes a loader entry from a file of this fixture. */
const localLoader = (name: string): string => path.join(__dirname, name);

const nextConfig: NextConfig = {
  // The fixture has no type packages, and a type error is not the subject here.
  // Next.js 16.5 has this value by default.
  experimental: {
    turbopackFileSystemCacheForBuild: settings.turbopackCache ?? true,
    turbopackPluginRuntimeStrategy: settings.loaderRuntime,
    turbopackServerFastRefresh: settings.serverFastRefresh,
  },
  assetPrefix: settings.assetPrefix,
  basePath: settings.basePath,
  cacheComponents: settings.cacheComponents,
  cleanDistDir: settings.cleanDistDir,
  deploymentId: settings.deploymentId,
  distDir: settings.distDir,
  output: settings.output,
  pageExtensions: settings.pageExtensions,
  transpilePackages: settings.transpilePackages,
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    root: path.join(__dirname, '../../../../..'),
    rules: {
      'skipped-broken.js': { loaders: [localLoader('template-loader.cjs')] },
      '*.mdx': { loaders: [localLoader('mdx-loader.cjs')], as: '*.js' },
    },
    resolveAlias: {
      ...(!settings.useRealRuntime && { '@stylexjs/stylex': './stylex-runtime.js' }),
      ...settings.resolveAlias,
    },
  },
  webpack(config: { resolve: { alias: Record<string, string> } }) {
    config.resolve.alias['@stylexjs/stylex'] = path.join(__dirname, 'stylex-runtime.js');

    return config;
  },
};

/** Loads the webpack plugin only here, because it loads the compiler too. */
const withWebpackPlugin = (): NextConfig => {
  // oxlint-disable-next-line typescript/no-require-imports
  const { default: withStyleXWebpack } = require('../../../src/index') as typeof WebpackPlugin;

  return withStyleXWebpack(sharedOptions)(nextConfig);
};

/** @knipignore Next.js reads this export. */
export default settings.bundler === 'webpack'
  ? withWebpackPlugin()
  : withStyleX({
      ...sharedOptions,
      cssExtraction: 'carrier',
      carrierContent: settings.carrierContent,
      transformCss: settings.transformCss,
      cleanBeforeBuild: settings.cleanBeforeBuild,
      extractionPackages: settings.extractionPackages,
      extractionRoots: settings.extractionRoots,
      missingStyles: settings.missingStyles,
    })(nextConfig);
