import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import withStyleX from '../../../src/turbopack';

/** What a test changes in this config, in `settings.json` of the project. */
export interface Settings {
  aliases?: Record<string, string[]>;
  cleanBeforeBuild?: boolean;
  extractionPackages?: string[];
  extractionRoots?: string[];
  loaderRuntime?: 'forceWorkerThreads';
  pageExtensions?: string[];
  propertyValidationMode?: 'silent' | 'warn';
  resolveAlias?: Record<string, string>;
  transpilePackages?: string[];
  turbopackCache?: boolean;
}

const settings = (
  existsSync('settings.json') ? JSON.parse(readFileSync('settings.json', 'utf8')) : {}
) as Settings;

export default withStyleX({
  cssExtraction: 'carrier',
  // A project without this file uses the stylesheet of the plugin.
  carrierCss: existsSync('./app/carrier.css') ? './app/carrier.css' : undefined,
  cleanBeforeBuild: settings.cleanBeforeBuild,
  extractionPackages: settings.extractionPackages,
  extractionRoots: settings.extractionRoots,
  rsOptions: {
    aliases: settings.aliases,
    dev: false,
    runtimeInjection: false,
    exclude: ['**/skipped*'],
    propertyValidationMode: settings.propertyValidationMode,
  },
})({
  // The fixture has no type packages, and a type error is not the subject here.
  // Next.js 16.5 has this value by default.
  experimental: {
    turbopackFileSystemCacheForBuild: settings.turbopackCache ?? true,
    turbopackPluginRuntimeStrategy: settings.loaderRuntime,
  },
  pageExtensions: settings.pageExtensions,
  transpilePackages: settings.transpilePackages,
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    root: path.join(__dirname, '../../../../..'),
    rules: { 'skipped-broken.js': { loaders: [path.join(__dirname, 'template-loader.cjs')] } },
    resolveAlias: { '@stylexjs/stylex': './stylex-runtime.js', ...settings.resolveAlias },
  },
});
