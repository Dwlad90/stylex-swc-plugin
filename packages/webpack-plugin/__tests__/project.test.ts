import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import webpack from 'webpack';

import { toCssName } from '../../plugin-shared/test-utils/bundler-project';
import { describeBundler } from '../../plugin-shared/test-utils/bundler-suite';
import StyleXPlugin, { STYLEX_CHUNK_NAME } from '../src';

describeBundler('webpack', {
  chunkName: STYLEX_CHUNK_NAME,
  carrierPath: require.resolve('../src/stylex.css'),
  stylexPath: require.resolve('@stylexjs/stylex'),
  createPlugin: options => new StyleXPlugin(options),
  createCompiler: (config, plugin, cacheDirectory) =>
    webpack({
      ...config,
      cache: cacheDirectory
        ? { type: 'filesystem', cacheDirectory, buildDependencies: {} }
        : undefined,
      module: {
        rules: [
          ...config.module.rules,
          { test: /\.css$/, use: [MiniCssExtractPlugin.loader, require.resolve('css-loader')] },
        ],
      },
      plugins: [
        ...config.plugins,
        plugin,
        new MiniCssExtractPlugin({ filename: toCssName(config) }),
      ],
    }),
});
