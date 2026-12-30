import { createHash } from 'crypto';
import path from 'path';

import type { StyleXOptions, StyleXRule, TransformedOptions } from '@stylexswc/rs-compiler';

import {
  BUILD_INFO_STYLEX_KEY,
  DEFAULT_ENABLE_FONT_SIZE_PX_TO_REM,
  DEFAULT_STYLEX_IMPORTS,
  DEFAULT_STYLEX_PACKAGES,
  INCLUDE_EXTENSIONS,
  NEXTJS_COMPILER_NAMES,
  VIRTUAL_ENTRYPOINT_CSS_PATTERN,
  isProductionMode,
} from './constants';
import { withStylexImports } from './module-selection';
import { mergeStyleXRulesInto, publishStyleXRules } from './nextjs-registry';
import type { StyleXRulesMap } from './nextjs-registry';
import { writeOptionsAsText } from './options-text';
import { escapeRegExp } from './regexp';
import { buildStylesheet } from './stylesheet';
import { toTransformedOptions } from './transformed-options';
import type {
  CSSTransformer,
  CacheGroupOptions,
  StyleXLoaderOptions,
  StyleXPluginOption,
} from './types';
import {
  buildVirtualCssPattern,
  dummyImportQueryOf,
  parseStylexRulesFromQuery,
  shouldProcessFile,
} from './utils';

export type RegisterStyleXRules = (_resourcePath: string, _stylexRules: StyleXRule[]) => void;

const identityTransform: CSSTransformer = css => css;

/** Reads the version of a package, which is a part of the hashes of the plugin. */
function readVersion(manifest: string): string {
  try {
    // oxlint-disable-next-line typescript/no-require-imports
    return (require(manifest) as { version?: string }).version ?? 'unknown';
  } catch {
    // The hashes then have the options only.
    return 'unknown';
  }
}

// `dist/` and `src/` are both one level below `package.json`.
const packageVersion = readVersion('../package.json');
const compilerVersion = readVersion('@stylexswc/rs-compiler/package.json');

type ModuleWithIdentifier = {
  identifier(): string;
};

type ModuleWithBuildInfo = ModuleWithIdentifier & {
  buildInfo?: Record<string, unknown> | undefined;
};

type ChunkLike = {
  files: Iterable<string>;
};

/** The parts of a webpack or Rspack compiler that the last step of a build uses. */
type CompilerLike<Source> = {
  context: string;
  name?: string | undefined;
  webpack: {
    WebpackError: new (_message: string) => Error;
    sources: {
      ConcatSource: new (..._items: Array<string | Source>) => Source;
      RawSource: new (_css: string | Buffer) => Source;
    };
  };
};

type CompilationLike<Source> = {
  namedChunks: { get(_name: string): ChunkLike | null | undefined };
  warnings: { push(_warning: Error): unknown };
  updateAsset(
    _name: string,
    _update: (_source: Source) => Source,
    _info: { minimized: boolean }
  ): void;
};

/**
 * Bundler-agnostic core of the StyleX webpack/rspack plugins: option
 * normalization, rule bookkeeping (both transports), the Next.js
 * cross-compiler registry, and final CSS generation. It holds the state of one
 * compiler. The `apply()` of each wrapper package makes one, and adds only the
 * bundler-specific hook wiring.
 */
export class StyleXPluginCore {
  stylexRules: StyleXRulesMap = new Map();
  transformedOptions: TransformedOptions;

  loaderOption: StyleXLoaderOptions;
  cacheGroup?: CacheGroupOptions;
  transformCss: CSSTransformer;
  loaderOrder: NonNullable<StyleXPluginOption['loaderOrder']>;
  stylexPackages: string[];
  include: StyleXOptions['include'];
  exclude: StyleXOptions['exclude'];
  /** raw `carrierCss` option; resolved against compiler.context in apply() */
  carrierCss?: string;
  /** absolute path of the configured or packaged carrier, set by resolveCarrier() */
  carrierPath?: string;
  private lastTransform?: { css: string; asset: string; result: string | Buffer };

  constructor({
    stylexImports = DEFAULT_STYLEX_IMPORTS,
    useCSSLayers = false,
    rsOptions = {},
    nextjsMode = false,
    nextjsAppRouterMode = false,
    transformCss = identityTransform,
    extractCSS = true,
    loaderOrder = 'first',
    cacheGroup,
    stylexPackages = DEFAULT_STYLEX_PACKAGES,
    carrierCss,
  }: StyleXPluginOption = {}) {
    this.transformedOptions = toTransformedOptions(useCSSLayers, rsOptions);
    // include/exclude filtering happens before the loader runs (module rule
    // condition or loader-injection check); the loader receives them stripped
    // so the transform doesn't re-filter
    this.include = rsOptions.include;
    this.exclude = rsOptions.exclude;
    this.loaderOption = {
      rsOptions: withStylexImports(
        {
          runtimeInjection: false,
          treeshakeCompensation: true,
          injectStylexSideEffects: loaderOrder !== 'last',
          ...rsOptions,
          enableFontSizePxToRem:
            rsOptions.enableFontSizePxToRem ?? DEFAULT_ENABLE_FONT_SIZE_PX_TO_REM,
          include: undefined,
          exclude: undefined,
        },
        stylexImports
      ),
      nextjsMode,
      nextjsAppRouterMode,
      extractCSS,
    };
    this.transformCss = transformCss;
    this.loaderOrder = loaderOrder;
    this.cacheGroup = cacheGroup;
    this.stylexPackages = stylexPackages;
    this.carrierCss = carrierCss;
  }

  /**
   * Resolves the configured carrier against `compiler.context`, falling back
   * to the exact packaged carrier path.
   * Call from apply() before installing the cache group.
   */
  resolveCarrier(context: string | undefined, defaultCarrierPath: string): void {
    this.carrierPath = this.carrierCss
      ? path.resolve(context ?? process.cwd(), this.carrierCss)
      : defaultCarrierPath;
  }

  /** Matches everything belonging in the stylex chunk (carrier + dummies). */
  getVirtualCssPattern(): RegExp {
    return buildVirtualCssPattern(this.carrierPath);
  }

  /** Matches only the carrier stylesheet (for sideEffects forcing). */
  getCarrierPattern(): RegExp {
    if (this.carrierPath) {
      return new RegExp(`${escapeRegExp(this.carrierPath)}$`);
    }

    // Only reachable when apply() skipped resolveCarrier() — fall back to
    // matching the packaged carrier by filename.
    return VIRTUAL_ENTRYPOINT_CSS_PATTERN;
  }

  /**
   * Matches the files that can hold variables and constants. The compiler reads the
   * values of such a file by its name, so its importers do not use its exports. As in the
   * compiler, the name can end with the configured text, or have a code extension after it.
   */
  getTokenFilePattern(): RegExp {
    const extension =
      this.loaderOption.rsOptions.unstable_moduleResolution?.themeFileExtension ?? '.stylex';

    return new RegExp(
      `${escapeRegExp(extension)}(?:\\.const)?(?:\\.(?:${INCLUDE_EXTENSIONS.join('|')}))?$`
    );
  }

  getChunkName(defaultChunkName: string): string {
    if (
      typeof this.cacheGroup === 'object' &&
      this.cacheGroup != null &&
      'name' in this.cacheGroup &&
      typeof this.cacheGroup.name === 'string'
    ) {
      return this.cacheGroup.name;
    }

    return defaultChunkName;
  }

  shouldProcessFile(resourcePath: string): boolean {
    return shouldProcessFile(resourcePath, {
      stylexPackages: this.stylexPackages,
      include: this.include,
      exclude: this.exclude,
    });
  }

  /**
   * Resolved lazily against the actual build mode instead of a module-load-time
   * NODE_ENV snapshot, so `dev` reflects this compilation, not whatever env var
   * was set when the plugin module was first `require`'d.
   */
  resolveDevOption(mode: string | undefined): void {
    this.loaderOption.rsOptions.dev ??= !isProductionMode(mode);
  }

  /**
   * Installs the dedicated splitChunks cacheGroup that funnels the carrier and
   * dummy CSS modules into a single named chunk, throwing early when
   * `optimization.splitChunks` is disabled.
   */
  assertAndInstallCacheGroup(
    optimization: {
      // `unknown` values on purpose: this method only WRITES the plugin's own
      // entry. Demanding `CacheGroupOptions` here would force every sibling
      // cache group in the bundler's config (webpack's own union includes
      // dynamic-name and function forms) to conform to our narrowed option
      // type and reject `compiler.options.optimization` at the call site.
      splitChunks?: false | { cacheGroups?: Record<string, unknown> };
    },
    packageName: string,
    chunkName: string
  ): void {
    if (!optimization.splitChunks) {
      throw new Error(
        [
          'You don\'t have "optimization.splitChunks" enabled.',
          `"optimization.splitChunks" should be enabled for "${packageName}" to function properly.`,
        ].join(' ')
      );
    }

    optimization.splitChunks.cacheGroups ??= {};
    const defaultCacheGroup: CacheGroupOptions = {
      name: chunkName,
      test: this.getVirtualCssPattern(),
      type: 'css/mini-extract',
      chunks: 'all',
      enforce: true,
    };

    const cacheGroup: unknown = this.cacheGroup;

    if (cacheGroup == null) {
      optimization.splitChunks.cacheGroups[chunkName] = defaultCacheGroup;
      return;
    }

    if (cacheGroup === false) {
      optimization.splitChunks.cacheGroups[chunkName] = false;
      return;
    }

    // webpack accepts string and RegExp entries as `test` shorthand, while
    // Rspack accepts only objects. Normalizing them also preserves the static
    // chunk name required by finalizeStylexAsset().
    if (typeof cacheGroup === 'string' || cacheGroup instanceof RegExp) {
      optimization.splitChunks.cacheGroups[chunkName] = {
        name: chunkName,
        test: cacheGroup,
      };
      return;
    }

    if (typeof cacheGroup !== 'object' || Array.isArray(cacheGroup)) {
      throw new TypeError(
        `${packageName}: "cacheGroup" must be an object, string, RegExp, or false.`
      );
    }

    if (
      'name' in cacheGroup &&
      cacheGroup.name !== undefined &&
      typeof cacheGroup.name !== 'string'
    ) {
      throw new TypeError(`${packageName}: "cacheGroup.name" must be a static string.`);
    }

    // A custom object replaces the default entirely. Merging the default
    // `test` would silently narrow an intentionally omitted test (which means
    // "match every module") back to the carrier and virtual modules only.
    // `name` is pinned to chunkName (getChunkName already resolved it to the
    // user's string name when given) — spreading the user object over it
    // would let an explicit `name: undefined` un-name the chunk and orphan
    // finalizeStylexAsset's namedChunks lookup.
    optimization.splitChunks.cacheGroups[chunkName] = { ...cacheGroup, name: chunkName };
  }

  /**
   * Serialized plugin metadata mixed into chunk hashes so option changes
   * (which change the generated CSS) invalidate long-term caching.
   */
  buildChunkHashMeta(packageName: string): string {
    return writeOptionsAsText({
      name: packageName,
      packageVersion,
      loaderOption: this.loaderOption,
      transformedOptions: this.transformedOptions,
    });
  }

  /**
   * Makes the function that adds the options to the hash of a chunk. `transformCss` runs after
   * the bundler makes the names of the files, so its source is in the hash of the stylesheet. It
   * is not in the other chunks, because it does not change them.
   */
  createChunkHashUpdater(
    packageName: string,
    chunkName: string
  ): (chunk: { readonly name?: string | null }, hash: { update(data: Buffer): unknown }) => void {
    const meta = Buffer.from(this.buildChunkHashMeta(packageName));
    const transformMeta =
      this.transformCss === identityTransform
        ? undefined
        : Buffer.from(writeOptionsAsText({ transformCss: this.transformCss }));

    return ({ name }, hash) => {
      hash.update(meta);

      if (transformMeta !== undefined && name === chunkName) {
        hash.update(transformMeta);
      }
    };
  }

  /**
   * A hash of all that decides the result of the loader for a source file: the options, the
   * order of the loaders, the file filters and the versions. A bundler that keeps modules on
   * the disk must not use a module that has a different hash. Call it after resolveDevOption().
   */
  buildLoaderHash(): string {
    const text = writeOptionsAsText({
      packageVersion,
      compilerVersion,
      loaderOption: this.loaderOption,
      loaderOrder: this.loaderOrder,
      include: this.include,
      exclude: this.exclude,
      stylexPackages: this.stylexPackages,
    });

    return createHash('sha256').update(text).digest('hex').slice(0, 16);
  }

  /**
   * webpack rule transport: the stylex-loader stores extracted rules on
   * `module.buildInfo`, which webpack persists in its filesystem cache, so
   * cached rebuilds (where the loader doesn't re-run) still surface rules
   * here. Call from `compilation.hooks.finishModules`.
   *
   * The key is the identifier and not the path: one file can give more than one
   * module, for example with different queries.
   */
  collectFromBuildInfo(modules: Iterable<ModuleWithBuildInfo>): void {
    const recollected: StyleXRulesMap = new Map();

    for (const mod of modules) {
      const buildInfo = mod.buildInfo;

      if (!buildInfo || !(BUILD_INFO_STYLEX_KEY in buildInfo)) {
        continue;
      }

      const stylexBuildInfo = buildInfo[BUILD_INFO_STYLEX_KEY];

      if (
        typeof stylexBuildInfo === 'object' &&
        stylexBuildInfo != null &&
        'stylexRules' in stylexBuildInfo &&
        Array.isArray(stylexBuildInfo.stylexRules)
      ) {
        recollected.set(mod.identifier(), stylexBuildInfo.stylexRules as StyleXRule[]);
      }
    }

    this.stylexRules = recollected;
  }

  /**
   * rspack rule transport: rebuilds the rules map from the dummy-import
   * queries embedded in module identifiers. Identifiers survive caching and
   * carry the rules across compilations, and rebuilding (instead of merging)
   * drops rules of files that were deleted or stopped importing stylex.
   *
   * The key is the query, which has the name of the file and the rules. The rules
   * of a query never change, so only a new query is parsed. Two modules have the
   * same query: the one of the loaders, and the one of the extracted CSS.
   */
  collectFromIdentifiers(modules: Iterable<ModuleWithIdentifier>): void {
    const recollected: StyleXRulesMap = new Map();

    for (const mod of modules) {
      const query = dummyImportQueryOf(mod.identifier());

      if (query === undefined || recollected.has(query)) {
        continue;
      }

      const rules = this.stylexRules.get(query) ?? parseStylexRulesFromQuery(query);

      if (rules != null) {
        recollected.set(query, rules);
      }
    }

    this.stylexRules = recollected;
  }

  /** Publish this compiler's rules for the Next.js App Router client merge. */
  publishNextjsRegistry(registryKey: string | undefined, compilerName: string | undefined): void {
    if (this.loaderOption.nextjsMode && this.loaderOption.nextjsAppRouterMode) {
      publishStyleXRules(registryKey, compilerName, this.stylexRules);
    }
  }

  /** Merge rules published by the other Next.js compilers (client compiler only). */
  mergeNextjsRegistry(registryKey: string | undefined, compilerName: string | undefined): void {
    if (this.loaderOption.nextjsMode && this.loaderOption.nextjsAppRouterMode) {
      mergeStyleXRulesInto(registryKey, compilerName, this.stylexRules);
    }
  }

  getStyleXCSS(): string | null {
    if (this.stylexRules.size === 0) {
      return null;
    }

    // Two versions of a package can give one constant two values, and the last one is in
    // the sheet. The order of the modules is not the same in each build, so sort them.
    const rulesPerModule = Array.from(this.stylexRules)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([, rules]) => rules);

    return buildStylesheet(rulesPerModule, this.transformedOptions);
  }

  /**
   * Whether this compiler is the one responsible for emitting the stylex CSS
   * asset. In Next.js multi-compiler builds only the client compilation emits
   * it — the server and edge-server compilers merely collect rules and
   * publish them to the cross-compiler registry, so ending without a stylex
   * chunk is their normal state, not a failure.
   */
  private isEmittingCompiler(compilerName: string | undefined): boolean {
    if (!this.loaderOption.nextjsMode) {
      return true;
    }

    return compilerName === NEXTJS_COMPILER_NAMES.client;
  }

  /**
   * Actionable message for the silent-failure case: styles were extracted but
   * there is no CSS asset to receive them, so they would vanish from the
   * output without a trace.
   */
  private buildMissingCarrierWarning(chunkName: string, carrier: string): string {
    return [
      `StyleX rules were extracted from ${this.stylexRules.size} module(s), but no "${chunkName}" CSS asset was emitted to receive them — the styles will be MISSING from the output.`,
      `Make sure the carrier stylesheet is imported once at your app entrypoint (import '${carrier}') and that a css rule (css-loader + extract plugin) covers it.`,
    ].join(' ');
  }

  /**
   * Calls `transformCss`, or gives its last result if the sheet and the asset name are the
   * same. Most edits in a watch build change no style, and PostCSS is slow on a full sheet.
   */
  private async transformSheet(css: string, asset: string): Promise<string | Buffer> {
    if (this.lastTransform?.css !== css || this.lastTransform.asset !== asset) {
      this.lastTransform = { css, asset, result: await this.transformCss(css, asset) };
    }

    return this.lastTransform.result;
  }

  /**
   * Merges the rules of the other Next.js compilers, makes the stylesheet, and appends it to
   * the CSS asset of the StyleX chunk. Call from `compilation.hooks.processAssets`.
   *
   * It must append. A `cacheGroup` with no `test` puts other CSS into the same chunk, and that
   * CSS is in this asset. The carrier and the dummy modules have only comments, so no StyleX
   * rule is there two times.
   */
  async emitSheet<Source>({
    compiler,
    compilation,
    assets,
    chunkName,
    packageName,
  }: {
    compiler: CompilerLike<Source>;
    compilation: CompilationLike<Source>;
    assets: Record<string, unknown>;
    chunkName: string;
    packageName: string;
  }): Promise<void> {
    const { WebpackError, sources } = compiler.webpack;
    // A warning of the compilation is in the stats and in the dev overlay. One of the
    // infrastructure logger is not.
    const warn = (message: string): unknown =>
      compilation.warnings.push(new WebpackError(`${packageName}: ${message}`));

    this.mergeNextjsRegistry(compiler.context, compiler.name);

    const chunkFiles = new Set(compilation.namedChunks.get(chunkName)?.files);
    const [cssAsset, ...otherCssAssets] = Object.keys(assets).filter(
      name => chunkFiles.has(name) && name.endsWith('.css')
    );

    if (cssAsset === undefined) {
      const expectsCssAsset =
        this.loaderOption.extractCSS !== false &&
        this.stylexRules.size > 0 &&
        this.isEmittingCompiler(compiler.name);

      if (expectsCssAsset) {
        warn(
          this.buildMissingCarrierWarning(chunkName, this.carrierCss || `${packageName}/stylex.css`)
        );
      }

      return;
    }

    if (otherCssAssets.length > 0) {
      warn(
        'Multiple CSS assets found for the stylex chunk. This should not happen. Please report this issue.'
      );
    }

    const stylexCss = this.getStyleXCSS();

    if (stylexCss === null) {
      return;
    }

    // Only the StyleX CSS goes through `transformCss`. It comes after the other CSS of the
    // asset, so it wins in the cascade.
    const css = await this.transformSheet(stylexCss, cssAsset);

    compilation.updateAsset(
      cssAsset,
      source => new sources.ConcatSource(source, '\n', new sources.RawSource(css)),
      { minimized: false }
    );
  }
}
