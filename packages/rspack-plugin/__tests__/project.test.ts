import { CssExtractRspackPlugin, rspack } from '@rspack/core';
import type { Compiler, RuleSetLoaderWithOptions, RuleSetRule } from '@rspack/core';
import { expect, test } from 'vitest';

import { BundlerProject, toCssName } from '../../plugin-shared/test-utils/bundler-project';
import type { Bundler } from '../../plugin-shared/test-utils/bundler-project';
import {
  describeBundler,
  entryOf,
  styledModule,
} from '../../plugin-shared/test-utils/bundler-suite';
import StyleXPlugin, { STYLEX_CHUNK_NAME } from '../src';

const RSPACK: Bundler<StyleXPlugin> = {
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
};

describeBundler('Rspack', RSPACK);

/** Counts the runs of the StyleX loader, which reads `rsOptions` one time in each run. */
class CountingPlugin extends StyleXPlugin {
  runs = 0;

  override apply(compiler: Compiler): void {
    super.apply(compiler);

    const rules = compiler.options.module.rules as RuleSetRule[];
    const rule = rules.find(({ enforce }) => enforce === 'pre');
    const [loader] = (rule?.use ?? []) as RuleSetLoaderWithOptions[];
    const options = loader?.options as { rsOptions: unknown };
    const { rsOptions } = options;

    Object.defineProperty(options, 'rsOptions', {
      get: () => {
        this.runs += 1;

        return rsOptions;
      },
    });
  }
}

test('Rspack does not run the loader for a module that cannot use StyleX', async () => {
  const project = new BundlerProject(RSPACK, {
    'entry.js':
      "import { v } from './plain';\nimport { w } from './stylex-user';\nconsole.log(v, w);",
    'plain.js': 'export const v = 1;',
    'stylex-user.js': 'export const w = props => ({ sx: props });',
  });
  const plugin = new CountingPlugin();

  try {
    await project.build({ plugin });
  } finally {
    await project.remove();
  }

  // The entry has the word `stylex`.
  expect(plugin.runs).toBe(2);
});

/** Turns on hot updates with only the plugin of Rspack, and not with `devServer.hot`. */
class HotPlugin extends StyleXPlugin {
  override apply(compiler: Compiler): void {
    super.apply(compiler);
    new rspack.HotModuleReplacementPlugin().apply(compiler);
  }
}

// All rules are in one stylesheet. The browser loads it again only if a module that it has
// changes, so an update must build the import of the rules of each module.
test('Rspack builds the rules of each module again in a hot update', async () => {
  const project = new BundlerProject(RSPACK, {
    'entry.js': entryOf('one', 'two'),
    'one.js': styledModule('one', "color: 'red'"),
    'two.js': styledModule('two', "color: 'blue'"),
  });

  try {
    await project.watch({ plugin: new HotPlugin() }, async edit => {
      await edit({}, ({ css }) => css?.includes('color:red') ?? false);

      const builds = await edit(
        { 'one.js': styledModule('one', "color: 'gold'") },
        ({ css }) => css?.includes('color:gold') ?? false
      );
      const sources = builds
        .flatMap(build => build.builtModules)
        .flatMap(id => /stylex-virtual\.css\?from=(\w+)\.js/.exec(id)?.[1] ?? []);

      expect(new Set(sources)).toEqual(new Set(['one', 'two']));
    });
  } finally {
    await project.remove();
  }
});
