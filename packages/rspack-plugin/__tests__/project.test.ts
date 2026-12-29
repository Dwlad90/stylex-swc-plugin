import { CssExtractRspackPlugin, rspack } from '@rspack/core';

import { toCssName } from '../../plugin-shared/test-utils/bundler-project';
import { describeBundler } from '../../plugin-shared/test-utils/bundler-suite';
import StyleXPlugin, { STYLEX_CHUNK_NAME } from '../src';

describeBundler('Rspack', {
  chunkName: STYLEX_CHUNK_NAME,
  carrierPath: require.resolve('../src/stylex.css'),
  stylexPath: require.resolve('@stylexjs/stylex'),
  createPlugin: options => new StyleXPlugin(options),
  createCompiler: (config, plugin, cacheDirectory) =>
    rspack({
      ...config,
      cache: cacheDirectory
        ? { type: 'persistent', storage: { type: 'filesystem', directory: cacheDirectory } }
        : undefined,
      module: {
        rules: [
          ...config.module.rules,
          { test: /\.css$/, use: [CssExtractRspackPlugin.loader, require.resolve('css-loader')] },
        ],
      },
      plugins: [
        ...config.plugins,
        plugin,
        new CssExtractRspackPlugin({ filename: toCssName(config) }),
      ],
    }),
});
