import path from 'path';

import {
  DEFAULT_STYLEX_PACKAGES,
  INCLUDE_REGEXP,
  PLUGIN_NAME,
  StyleXPluginCore,
  VIRTUAL_CSS_PATTERN,
  VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATTERN,
  buildVirtualCssPattern,
  stylexLoaderPath,
  stylexVirtualCssLoaderPath,
} from '@stylexswc/plugin-shared';
import type { StyleXPluginOption } from '@stylexswc/plugin-shared';
import { exportAsCommonJs } from '@stylexswc/plugin-shared/cjs-interop';
import type webpack from 'webpack';

export const STYLEX_CHUNK_NAME = '_stylex-webpack-generated';

const PACKAGE_NAME = '@stylexswc/webpack-plugin';
/** The name of the loader hash among the values that webpack compares for a cached module. */
const LOADER_HASH_KEY = `${PACKAGE_NAME} loader`;
const DEFAULT_CARRIER_PATH = require.resolve('./stylex.css');

export default class StyleXPlugin {
  constructor(private readonly options: StyleXPluginOption = {}) {}

  apply(compiler: webpack.Compiler) {
    // One instance can be in more than one config, and each compiler has its own
    // rules, mode and carrier path.
    const core = new StyleXPluginCore(this.options);

    core.resolveCarrier(compiler.context, DEFAULT_CARRIER_PATH);
    const chunkName = core.getChunkName(STYLEX_CHUNK_NAME);
    core.assertAndInstallCacheGroup(compiler.options.optimization, PACKAGE_NAME, chunkName);
    core.resolveDevOption(compiler.options.mode);

    const carrierPattern = core.getCarrierPattern();
    const chunkHashMeta = core.buildChunkHashMeta(PACKAGE_NAME);
    const loaderHash = core.buildLoaderHash();
    // Without a name, webpack writes the options as JSON for each module, and
    // stops at an option that JSON cannot hold.
    const optionsName = `stylex-${loaderHash}`;

    compiler.hooks.normalModuleFactory.tap(PLUGIN_NAME, nmf => {
      // A pitch loader can import the other loaders again by their request, which
      // has the name of the options. webpack finds the options here.
      nmf.ruleSet.references.set(optionsName, core.loaderOption);

      // The carrier stylesheet has no imports of its own, so force
      // "sideEffects" to keep it from being tree shaken out of the graph.
      nmf.hooks.createModule.tap(PLUGIN_NAME, createData => {
        const modPath = createData.matchResource ?? createData.resourceResolveData?.path;

        if (typeof modPath === 'string' && carrierPattern.test(modPath)) {
          createData.settings ??= {};
          createData.settings.sideEffects = true;
        }
      });
    });

    const { Compilation, NormalModule, sources } = compiler.webpack;
    const { ConcatSource, RawSource } = sources;

    compiler.hooks.make.tap(PLUGIN_NAME, compilation => {
      compilation.valueCacheVersions.set(LOADER_HASH_KEY, loaderHash);

      // Plugin options change the generated CSS without any module changing;
      // mix them into chunk hashes so long-term caching notices.
      compilation.hooks.chunkHash.tap(PLUGIN_NAME, (_chunk, hash) => {
        hash.update(chunkHashMeta);
      });

      // Apply loader to JS modules.
      NormalModule.getCompilationHooks(compilation).loader.tap(
        PLUGIN_NAME,
        (_loaderContext, mod) => {
          // `resource`/`matchResource` may carry a resource query
          // (`Button.tsx?raw`) that would defeat the extension checks below
          const modResource = (mod.matchResource || mod.resource).split('?', 1)[0] ?? '';
          const extname = path.extname(modResource);

          if (INCLUDE_REGEXP.test(extname)) {
            // The loader is not in the request of the module, so the disk cache
            // does not see its options. With this value webpack builds the module
            // again after a change. A module without the loader needs it too,
            // because different filters can select it.
            if (mod.buildInfo) {
              mod.buildInfo.valueDependencies ??= new Map();
              mod.buildInfo.valueDependencies.set(LOADER_HASH_KEY, loaderHash);
            }

            // Add path filtering check, including the node_modules allowlist
            if (!core.shouldProcessFile(mod.resource.split('?', 1)[0] ?? '')) {
              return;
            }

            // Webpack runs loaders in reverse order, so `push` makes the
            // stylex-loader run before anything else ('first').
            const insertMethod = core.loaderOrder === 'last' ? 'unshift' : 'push';

            mod.loaders[insertMethod]({
              loader: stylexLoaderPath,
              options: core.loaderOption,
              ident: optionsName,
              type: null,
            });
          } else if (VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATTERN.test(modResource)) {
            mod.loaders.push({
              loader: stylexVirtualCssLoaderPath,
              options: {},
              ident: null,
              type: null,
            });
          }
        }
      );

      // webpack rule transport: buildInfo written by the stylex-loader is
      // restored from the filesystem cache together with the module, so this
      // also sees rules of modules whose loaders didn't re-run.
      compilation.hooks.finishModules.tap(PLUGIN_NAME, modules => {
        core.collectFromBuildInfo(modules);
        core.publishNextjsRegistry(compiler.context, compiler.name);
      });

      compilation.hooks.processAssets.tapPromise(
        {
          name: PLUGIN_NAME,
          stage: Compilation.PROCESS_ASSETS_STAGE_PRE_PROCESS,
        },
        async assets => {
          core.mergeNextjsRegistry(compiler.context, compiler.name);

          await core.finalizeStylexAsset({
            assets,
            chunkName,
            compilerName: compiler.name,
            carrierHint: core.carrierCss
              ? `import '${core.carrierCss}'`
              : `import '${PACKAGE_NAME}/stylex.css'`,
            getNamedChunk: name => compilation.namedChunks.get(name),
            appendCssToAsset: (name, css) =>
              compilation.updateAsset(
                name,
                source => new ConcatSource(source, '\n', new RawSource(css)),
                { minimized: false }
              ),
            // compilation warnings surface in stats and the dev overlay,
            // unlike the infrastructure logger
            warn: message =>
              compilation.warnings.push(
                new compiler.webpack.WebpackError(`${PACKAGE_NAME}: ${message}`)
              ),
          });
        }
      );
    });
  }
}

export { VIRTUAL_CSS_PATTERN, DEFAULT_STYLEX_PACKAGES, buildVirtualCssPattern };

// ESM exports keep the loader paths reachable in environments where the guarded
// CJS block below is skipped (e.g. tooling that evaluates this file as ESM)
export { stylexLoaderPath as loader, stylexVirtualCssLoaderPath as virtualLoader };

export type {
  CacheGroupOptions,
  RegisterStyleXRules,
  StyleXPluginOption,
} from '@stylexswc/plugin-shared';

// Skipped when this file is read as an ES module, where a write to
// `module.exports` cannot succeed. The ESM exports above and the default export
// give the same surface there.
exportAsCommonJs(typeof module === 'undefined' ? undefined : module, StyleXPlugin, {
  StyleXPlugin,
  loader: stylexLoaderPath,
  virtualLoader: stylexVirtualCssLoaderPath,
  VIRTUAL_CSS_PATTERN,
  STYLEX_CHUNK_NAME,
  DEFAULT_STYLEX_PACKAGES,
  buildVirtualCssPattern,
});
