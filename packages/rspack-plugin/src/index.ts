import type { Compiler, RuleSetRule } from '@rspack/core';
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
import { selectionPattern } from '@stylexswc/plugin-shared/module-selection';

export const STYLEX_CHUNK_NAME = '_stylex-rspack-generated';

const PACKAGE_NAME = '@stylexswc/rspack-plugin';
const DEFAULT_CARRIER_PATH = require.resolve('./stylex.css');

/** Rspack has `codeFilter` since version 2.3. An older one does not know the field. */
function hasCodeFilter(rspackVersion: string): boolean {
  const [major = 0, minor = 0] = rspackVersion.split('.').map(Number);

  return major > 2 || (major === 2 && minor >= 3);
}

export default class StyleXPlugin {
  constructor(private readonly options: StyleXPluginOption = {}) {}

  apply(compiler: Compiler) {
    // One instance can be in more than one config, and each compiler has its own
    // rules, mode and carrier path.
    const core = new StyleXPluginCore(this.options);

    core.resolveCarrier(compiler.context, DEFAULT_CARRIER_PATH);
    const chunkName = core.getChunkName(STYLEX_CHUNK_NAME);
    core.assertAndInstallCacheGroup(compiler.options.optimization, PACKAGE_NAME, chunkName);
    core.resolveDevOption(compiler.options.mode);

    const isStylexSource = (resourcePath: string) => core.shouldProcessFile(resourcePath);

    // Rspack computes loader lists natively, so loaders can't be injected
    // per-module like the webpack plugin does. Static module rules replace it:
    // `enforce` maps loaderOrder ('first' -> 'pre' runs before normal loaders).
    const { rules } = compiler.options.module;
    const isLast = core.loaderOrder === 'last';
    const loaderRule: RuleSetRule = {
      test: INCLUDE_REGEXP,
      enforce: isLast ? 'post' : 'pre',
      include: isStylexSource,
      use: [
        {
          loader: stylexLoaderPath,
          options: core.loaderOption,
          // Rspack writes the name of the options into the request of the
          // module, and not the options. With the hash as the name, the disk
          // cache does not give a module of other options.
          ident: `stylex-${core.buildLoaderHash()}`,
          ...(hasCodeFilter(compiler.rspack.rspackVersion) && {
            // The loader makes the same check. Here Rspack makes it, and most
            // modules of a project then never come to the loader.
            codeFilter: selectionPattern(core.loaderOption.rsOptions),
          }),
        },
      ],
    };

    // The loader of the last rule runs first. At the start of the list, this one
    // also runs after the `post` loaders of the user.
    if (isLast) {
      rules.unshift(loaderRule);
    } else {
      rules.push(loaderRule);
    }

    rules.push(
      {
        test: VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATTERN,
        use: [
          {
            loader: stylexVirtualCssLoaderPath,
            options: {},
          },
        ],
        // Prevents the dummy stylex-virtual.css imports from being tree
        // shaken (replaces the webpack plugin's nmf createModule hook)
        sideEffects: true,
      },
      {
        // The carrier stylesheet has no imports of its own — keep it from
        // being tree shaken even under a `sideEffects: false` package
        test: core.getCarrierPattern(),
        sideEffects: true,
      },
      {
        // Rspack does not build a module that has no side effects and no used
        // export. The rules of a token file would then not be in the sheet.
        test: core.getTokenFilePattern(),
        include: isStylexSource,
        sideEffects: true,
      }
    );

    const chunkHashMeta = Buffer.from(core.buildChunkHashMeta(PACKAGE_NAME));

    const { Compilation, sources: rspackSources } = compiler.webpack;
    const { ConcatSource, RawSource } = rspackSources;

    compiler.hooks.thisCompilation.tap(PLUGIN_NAME, compilation => {
      // Plugin options change the generated CSS without any module changing;
      // mix them into chunk hashes so long-term caching notices.
      compilation.hooks.chunkHash.tap(PLUGIN_NAME, (_chunk, hash) => {
        hash.update(chunkHashMeta);
      });

      // rspack rule transport: rebuild the rules map from the dummy-import
      // queries embedded in module identifiers, then publish for the Next.js
      // App Router client merge. Identifiers survive caching, and rebuilding
      // drops rules of files that were deleted or stopped importing stylex.
      // All modules are read, as in the webpack plugin, and not only those of
      // the StyleX chunk.
      compilation.hooks.finishModules.tap(PLUGIN_NAME, modules => {
        core.replaceFromChunkModuleIdentifiers(modules);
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
