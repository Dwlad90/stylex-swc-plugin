import { existsSync } from 'node:fs';
import path from 'node:path';

import withStyleX from '../../../src/turbopack';

export default withStyleX({
  cssExtraction: 'carrier',
  // A project without this file uses the stylesheet of the plugin.
  carrierCss: existsSync('./app/carrier.css') ? './app/carrier.css' : undefined,
  rsOptions: { dev: false, runtimeInjection: false, exclude: ['**/skipped*'] },
})({
  // The fixture has no type packages, and a type error is not the subject here.
  // Next.js 16.5 has this value by default.
  experimental: { turbopackFileSystemCacheForBuild: true },
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    root: path.join(__dirname, '../../../../..'),
    rules: { 'skipped-broken.js': { loaders: [path.join(__dirname, 'template-loader.cjs')] } },
    resolveAlias: { '@stylexjs/stylex': './stylex-runtime.js' },
  },
});
