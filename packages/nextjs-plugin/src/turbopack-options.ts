/** The options of the Turbopack entry, and the loader options of the carrier setup. */

import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { inspect } from 'node:util';

import type { CSSTransformer, StyleXPluginOption } from '@stylexswc/plugin-shared';
import { DEFAULT_ENABLE_FONT_SIZE_PX_TO_REM } from '@stylexswc/plugin-shared/constants';
import { toTransformedOptions } from '@stylexswc/plugin-shared/transformed-options';
import type * as CarrierSetupModule from '@stylexswc/turbopack-plugin/carrier-setup';
import type {
  CarrierLoaderOptions,
  GraphLoaderOptions,
  LedgerLoaderOptions,
  TransformModule,
} from '@stylexswc/turbopack-plugin/carrier-setup';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import type { NextConfig } from 'next/dist/server/config-shared';

export const PLUGIN_NAME = '@stylexswc/nextjs-plugin/turbopack';

/**
 * The options of the webpack and Rspack plugins that have no effect with Turbopack. The types do not
 * have them, but a JavaScript config has no type check.
 */
export type WebpackOnlyOption = Extract<
  keyof StyleXPluginOption,
  'cacheGroup' | 'extractCSS' | 'nextjsAppRouterMode' | 'nextjsMode' | 'stylexPackages'
>;

export type StyleXTurbopackOptions = Omit<
  StyleXPluginOption,
  WebpackOnlyOption | 'transformCss'
> & {
  /**
   * What makes the stylesheet under Turbopack.
   *
   * - `'postcss'`: `@stylexswc/postcss-plugin`, which you add to your PostCSS config.
   * - `'carrier'`: the loaders of this plugin, which write the CSS into the
   *   carrier stylesheet. Needs Next.js 16.4.6 or later. In `next dev`, the sheet has the
   *   styles of the modules that are compiled so far. In a build, the sheet has all
   *   rules of the webpack plugin, in the same order, and sometimes more: for example
   *   those of a module that webpack removes as dead code. The README gives the limits.
   *   `rsOptions.enableFontSizePxToRem` is `true` by default, as with that plugin.
   *   `rsOptions.dev` comes from Next.js: `true` in `next dev` and `false` in a build.
   *
   *   With the Pages Router in `next dev`, code in `_app` requests the stylesheet again
   *   after the first load. If you have a Content Security Policy, it must permit this
   *   request, for example with `connect-src 'self'`.
   *
   * `useCSSLayers`, `carrierCss` and the options below have an effect only with
   * `'carrier'`.
   *
   * @default 'postcss'
   */
  cssExtraction?: 'postcss' | 'carrier';
  /**
   * Text between the content of the carrier stylesheet and the rules of StyleX. For example,
   * `'@layer reset, stylex;'` with `useCSSLayers: { prefix: 'stylex' }` gives the order of these
   * layers. `transformCss` does not get the text.
   *
   * It must be complete: the last statement needs its `;` or `}`. It cannot have `@import` or
   * `@charset`, which must be at the start of a stylesheet. Put these into the file of `carrierCss`.
   */
  carrierContent?: string;
  /**
   * The path of a module that changes the rules of StyleX, for example with PostCSS. It is
   * absolute, or relative to the directory where you run Next.js. The default export is a
   * {@link CSSTransformer}. It gets only the rules, and the path of the carrier stylesheet.
   *
   * The module can be an ES module or CommonJS. After an edit of this file, the stylesheet is made
   * again. The plugin does not watch the files that the module imports.
   *
   * Do not change the class names. The scripts have the same names, and the check for missing
   * styles looks for them.
   */
  transformCss?: string;
  /**
   * The names of packages whose StyleX goes into the sheet, in addition to
   * `transpilePackages`. In a name, `*` is any text without a `/`, for example `@my-org/*`.
   * The packages that they import are not included. The build gives a warning if an imported
   * file of a different package has styles. If a page uses these styles, `missingStyles`
   * selects an error or a warning.
   */
  extractionPackages?: string[];
  /**
   * Globs of modules whose StyleX goes into the sheet, but that no route reaches
   * through an import with a constant path. An example is a module that only
   * `import(variable)` loads. A relative glob starts at the
   * directory where you run Next.js. A `!` before a glob removes files.
   * The build gives a warning for a glob that matches no file.
   *
   * A glob does not go into a `node_modules` directory below its fixed part. For
   * the directory `(group)`, write `*`, because the parentheses are a pattern.
   */
  extractionRoots?: string[];
  /**
   * What a build does if a page uses a style that no stylesheet has. This occurs if the
   * plugin does not find a module, or if no module imports the carrier stylesheet.
   *
   * - `'error'`: the build fails with a message that gives the cause.
   * - `'warn'`: the build only writes the message.
   *
   * If some pages have the stylesheet and a different page uses styles without it, the build
   * always gives only a warning.
   *
   * @default 'error'
   */
  missingStyles?: 'error' | 'warn';
  /**
   * Deletes the saved state of this plugin before a build. It keeps the state of
   * `next dev`, because a dev server can run at the same time and would lose its styles.
   *
   * The state of a module that is deleted or that has a new path stays, and each build
   * reads it. Use this option if a CI keeps `.next/cache` and the path of the project
   * changes. The next build then runs each loader again.
   *
   * @default false
   */
  cleanBeforeBuild?: boolean;
  /**
   * Tells that the plugins of `rsOptions.swcPlugins` do not add an import and do not change
   * the path of one. A build then finds the imports of a module without StyleX in its source
   * text, and does not run the plugins for that.
   *
   * If the value is not correct, the stylesheet does not have the styles of the modules that
   * only a plugin imports.
   *
   * @default false
   */
  swcPluginsKeepImports?: boolean;
};

/** The options of the PostCSS setup, for which the plugin gives the config as an object. */
export type StyleXPostcssSetupOptions = Omit<StyleXTurbopackOptions, 'transformCss'> & {
  cssExtraction?: 'postcss';
  /**
   * This setup does not use it, and gives a warning. The type also accepts the function of the
   * webpack plugin, so that a project can share its options.
   */
  transformCss?: string | CSSTransformer;
};

/**
 * Loads the part of the Turbopack plugin that the carrier setup and the SWC plugins need. A
 * different project, also in `next start`, then does not load it.
 */
export const loadCarrierSetup = (): typeof CarrierSetupModule =>
  // oxlint-disable-next-line typescript/no-require-imports
  require('@stylexswc/turbopack-plugin/carrier-setup') as typeof CarrierSetupModule;

/** The stylesheet that gets the CSS if the user names no other one. */
export const DEFAULT_CARRIER = '@stylexswc/nextjs-plugin/stylex.css';

/**
 * The stylesheets of our packages that an application can import. A project that had a different
 * setup before can still import one of the last three, and gets its styles.
 */
const DEFAULT_CARRIERS = [
  DEFAULT_CARRIER,
  '@stylexswc/turbopack-plugin/stylex.css',
  '@stylexswc/webpack-plugin/stylex.css',
  '@stylexswc/rspack-plugin/stylex.css',
];

const isBuild = (phase: string): boolean => phase !== PHASE_DEVELOPMENT_SERVER;

/**
 * The real path of a default carrier stylesheet, which is the path that a loader gets.
 *
 * The application can have its own copy of the package. Its import then gives that copy, so the
 * search starts in the project. The packages for webpack and Rspack can be absent: a project
 * cannot import the stylesheet of a package that it does not have.
 */
function resolveDefaultCarrier(name: string): string[] {
  for (const { resolve } of [createRequire(path.resolve('package.json')), require]) {
    try {
      return [realpathSync(resolve(name))];
    } catch {
      // The next search can find it.
    }
  }

  return [];
}

/** The real path of the stylesheet that the user names. */
function resolveCarrier(carrierCss: string): string {
  // A JavaScript config can have `null` here.
  if (typeof carrierCss !== 'string') {
    throw new TypeError(
      `${PLUGIN_NAME}: carrierCss must be the path of a stylesheet, but it is ${inspect(carrierCss)}.`
    );
  }

  const carrierPath = path.resolve(carrierCss);

  if (!statSync(carrierPath, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(
      `${PLUGIN_NAME}: the carrierCss file ${carrierPath} does not exist. A relative path starts at the directory where you run Next.js.`
    );
  }

  const realPath = realpathSync(carrierPath);
  const nameInProject = path.relative(realpathSync(process.cwd()), realPath);
  const nameOnDisk = path.relative(
    realpathSync.native(process.cwd()),
    realpathSync.native(carrierPath)
  );

  // macOS and Windows find the file, but a loader gets the name on the disk.
  if (nameInProject !== nameOnDisk && nameInProject.toLowerCase() === nameOnDisk.toLowerCase()) {
    throw new Error(
      `${PLUGIN_NAME}: carrierCss does not have the letter case of the file. For ${nameInProject}, write ${nameOnDisk}, with the same letter case in the import.`
    );
  }

  if (/\.module\.[^.]+$/.test(realPath)) {
    throw new Error(
      `${PLUGIN_NAME}: the carrierCss file ${realPath} is a CSS module, and Next.js would change the class names of StyleX in it. Give it a name without .module.`
    );
  }

  // The rule of the carrier selects its files by their extension. The extension of `carrier.`
  // is only the dot.
  if (path.extname(realPath).length < 2) {
    throw new Error(
      `${PLUGIN_NAME}: the carrierCss file ${realPath} has no extension. Give it one, such as .css, because a Turbopack rule finds a file by its extension.`
    );
  }

  return realPath;
}

/** Finds the module that changes the rules, and reads its text for the options of the loader. */
function resolveTransformModule(transformCss: string | undefined): TransformModule | undefined {
  if (transformCss === undefined) {
    return undefined;
  }

  // A config of the webpack plugin has a function here, and a JavaScript config has no type check.
  if (typeof transformCss !== 'string') {
    throw new TypeError(
      `${PLUGIN_NAME}: transformCss must be the path of a module that exports the function, because Next.js cannot give a function to a Turbopack loader. It is ${inspect(transformCss)}.`
    );
  }

  const file = path.resolve(transformCss);

  if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(
      `${PLUGIN_NAME}: the transformCss module ${file} does not exist. A relative path starts at the directory where you run Next.js.`
    );
  }

  return {
    file: realpathSync(file),
    hash: createHash('sha256').update(readFileSync(file)).digest('hex'),
  };
}

/** The files that can be the carrier stylesheet. All of them have one name. */
interface Carriers {
  readonly fileName: string;
  /** The real path of each file. */
  readonly paths: readonly string[];
}

function resolveCarriers(carrierCss: string | undefined): Carriers {
  const paths =
    carrierCss === undefined
      ? DEFAULT_CARRIERS.flatMap(resolveDefaultCarrier)
      : [resolveCarrier(carrierCss)];

  return { fileName: path.basename(paths[0] ?? DEFAULT_CARRIER), paths };
}

/**
 * The directory where a build writes its output. With `output: 'export'`, Next.js always
 * builds in `.next`. A custom `distDir` is then for the exported files, and Next.js deletes
 * that directory in each build.
 */
const buildDirectoryOf = ({ output, distDir = '.next' }: NextConfig): string =>
  path.resolve(output === 'export' ? '.next' : distDir);

/** Writes generated files into the directories. An error names all of them. */
function generate<T>(directories: readonly string[], write: () => T): T {
  try {
    return write();
  } catch (error) {
    throw new Error(
      `${PLUGIN_NAME}: cannot write to ${directories.join(' or to ')}. cssExtraction: 'carrier' keeps generated files there. Permit Next.js to write there.`,
      { cause: error }
    );
  }
}

/**
 * Tells whether Next.js adds the export condition `next-js`. The option was in
 * `experimental` before. Next.js still reads it there, and that value wins.
 */
function hasCacheComponents({ cacheComponents, experimental }: NextConfig): boolean {
  // Next.js marks the old place as deprecated, so this type names it again.
  const old: { cacheComponents?: boolean } | undefined = experimental;

  return old?.cacheComponents ?? cacheComponents ?? false;
}

export interface CarrierSetup {
  /** For the loader that compiles each module. */
  readonly moduleLoader: GraphLoaderOptions | LedgerLoaderOptions;
  /** The name of the file that a rule for the carrier stylesheet selects. */
  readonly carrierFileName: string;
  /** For the loader of the carrier stylesheet. */
  readonly carrierLoader: CarrierLoaderOptions;
}

/**
 * Makes the options of each loader.
 *
 * Turbopack keeps the result of a loader until its input or its options
 * change. The options thus have the versions, so that an upgrade runs each
 * loader again. `moduleLoader` has no option that only the stylesheet needs, so a
 * change of one of them does not compile each module again.
 */
export function resolveCarrierSetup(
  options: StyleXTurbopackOptions,
  nextConfig: NextConfig,
  phase: string
): CarrierSetup {
  const {
    stylexImports,
    carrierCss,
    useCSSLayers = false,
    cleanBeforeBuild = false,
    carrierContent,
    transformCss,
    extractionPackages = [],
    extractionRoots,
    swcPluginsKeepImports = false,
  } = options;
  // The same values as with the webpack plugin.
  const rsOptions = {
    ...options.rsOptions,
    enableFontSizePxToRem:
      options.rsOptions?.enableFontSizePxToRem ?? DEFAULT_ENABLE_FONT_SIZE_PX_TO_REM,
    dev: !isBuild(phase),
  };
  const projectDir = process.cwd();
  const {
    clearCompileMemo,
    hashSwcPlugins,
    listGraphRoots,
    loaderVersions,
    openCompileMemo,
    openLedger,
  } = loadCarrierSetup();
  const versions = loaderVersions();
  const sharedLoader = {
    rsOptions,
    stylexImports,
    swcPluginHashes: hashSwcPlugins(rsOptions.swcPlugins, projectDir),
    ...versions,
  };
  const { fileName: carrierFileName, paths: carrierPaths } = resolveCarriers(carrierCss);
  const sheetLoader = {
    carrierPaths,
    sheetOptions: toTransformedOptions(useCSSLayers, rsOptions),
    // A byte order mark is only correct at the start of a file.
    carrierContent: carrierContent?.replace(/^\uFEFF/, ''),
    transformCss: resolveTransformModule(transformCss),
    ...versions,
  };

  if (!isBuild(phase)) {
    // Next.js has the output and the cache of dev here. The two caches are thus deleted
    // together, and a build does not replace the saved results of dev.
    const stateDir = path.join(path.resolve(nextConfig.distDir ?? '.next'), 'dev');
    const moduleLoader = {
      ...sharedLoader,
      transport: 'ledger' as const,
      ...generate([projectDir, stateDir], () => openLedger(projectDir, stateDir, sharedLoader)),
    };

    return {
      moduleLoader,
      carrierFileName,
      carrierLoader: { ...sheetLoader, moduleLoader },
    };
  }

  const stateDir = buildDirectoryOf(nextConfig);

  if (cleanBeforeBuild) {
    clearCompileMemo(stateDir);
  }

  const moduleLoader = {
    ...sharedLoader,
    transport: 'graph' as const,
    stateDir,
    memoId: generate([stateDir], () => openCompileMemo(stateDir)),
  };
  const { files: roots, unusedGlobs } = listGraphRoots({
    projectDir,
    pageExtensions: nextConfig.pageExtensions,
    extractionRoots,
  });
  const graph = {
    roots,
    followedPackages: [...(nextConfig.transpilePackages ?? []), ...extractionPackages],
    unusedGlobs,
    extraConditions: hasCacheComponents(nextConfig) ? ['next-js'] : [],
    swcPluginsKeepImports,
  };

  return {
    moduleLoader,
    carrierFileName,
    carrierLoader: { ...sheetLoader, moduleLoader, graph },
  };
}
