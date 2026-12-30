import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import { expect, test } from 'vitest';
import webpack from 'webpack';

import { BundlerProject, toCssName } from '../../plugin-shared/test-utils/bundler-project';
import type { Bundler } from '../../plugin-shared/test-utils/bundler-project';
import {
  describeBundler,
  entryOf,
  styledModule,
} from '../../plugin-shared/test-utils/bundler-suite';
import StyleXPlugin, { STYLEX_CHUNK_NAME } from '../src';

const WEBPACK: Bundler<StyleXPlugin> = {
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
};

describeBundler('webpack', WEBPACK);

/** Uses the unsafe cache for each module. By default it has only those of `node_modules`. */
class UnsafeCachePlugin extends StyleXPlugin {
  /** The number of loaders of `box.js` in each build. */
  readonly loaderCounts: number[] = [];

  override apply(compiler: webpack.Compiler): void {
    compiler.options.module.unsafeCache = true;
    super.apply(compiler);
    compiler.hooks.compilation.tap('count', compilation => {
      compilation.hooks.succeedModule.tap('count', mod => {
        if (mod instanceof webpack.NormalModule && mod.resource.endsWith('box.js')) {
          this.loaderCounts.push(mod.loaders.length);
        }
      });
    });
  }
}

test('webpack runs the loader one time for each edit of a module in the unsafe cache', async () => {
  const project = new BundlerProject(WEBPACK, {
    'entry.js': entryOf('box'),
    'box.js': styledModule('box', "color: 'red'"),
  });
  const plugin = new UnsafeCachePlugin();

  try {
    await project.watch({ plugin }, async edit => {
      for (const color of ['red', 'blue', 'green', 'teal']) {
        const files = { 'box.js': styledModule('box', `color: '${color}'`) };

        await edit(files, ({ css }) => css?.includes(`color:${color}`) ?? false);
      }
    });
  } finally {
    await project.remove();
  }

  expect(plugin.loaderCounts.length).toBeGreaterThanOrEqual(4);
  expect(new Set(plugin.loaderCounts)).toEqual(new Set([1]));
});
