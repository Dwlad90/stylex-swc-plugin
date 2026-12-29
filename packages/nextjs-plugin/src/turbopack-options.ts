/** The options of the Turbopack entry, and the loader options of the carrier setup. */

import { realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { inspect } from 'node:util';

import { DEFAULT_ENABLE_FONT_SIZE_PX_TO_REM } from '@stylexswc/plugin-shared/constants';
import { toTransformedOptions } from '@stylexswc/plugin-shared/transformed-options';
import type * as CarrierSetupModule from '@stylexswc/turbopack-plugin/carrier-setup';
import type {
  CarrierLoaderOptions,
  GraphLoaderOptions,
  LedgerLoaderOptions,
} from '@stylexswc/turbopack-plugin/carrier-setup';
import type { StyleXPluginOption } from '@stylexswc/webpack-plugin';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import type { NextConfig } from 'next/dist/server/config-shared';

export const PLUGIN_NAME = '@stylexswc/nextjs-plugin/turbopack';

/**
 * The options of the webpack and Rspack plugins that have no effect with Turbopack. The types do not
 * have them, but a JavaScript config has no type check.
 */
export type WebpackOnlyOption = Extract<
  keyof StyleXPluginOption,
  | 'cacheGroup'
  | 'extractCSS'
  | 'nextjsAppRouterMode'
  | 'nextjsMode'
  | 'stylexPackages'
  | 'transformCss'
>;

export type StyleXTurbopackOptions = Omit<StyleXPluginOption, WebpackOnlyOption> & {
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
   * The names of packages whose StyleX goes into the sheet, in addition to
   * `transpilePackages`. The packages that they import are not included. The build
   * gives a warning if an imported file of a different package has styles. If a page uses
   * these styles, `missingStyles` selects an error or a warning.
   */
  extractionPackages?: string[];
  /**
   * Globs of modules whose StyleX goes into the sheet, but that no route reaches
   * through an import with a constant path. Examples are a module that only a
   * `require` call or `import(variable)` loads. A relative glob starts at the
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
};

/** The options of the PostCSS setup, for which the plugin gives the config as an object. */
export type StyleXPostcssSetupOptions = StyleXTurbopackOptions & { cssExtraction?: 'postcss' };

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
 * search starts in the project.
 */
function resolveDefaultCarrier(name: string): string {
  try {
    return realpathSync(createRequire(path.resolve('package.json')).resolve(name));
  } catch {
    return realpathSync(require.resolve(name));
  }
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

/** The files that can be the carrier stylesheet. All of them have one name. */
interface Carriers {
  readonly fileName: string;
  /** The real path of each file. */
  readonly paths: readonly string[];
}

function resolveCarriers(carrierCss: string | undefined): Carriers {
  const paths =
    carrierCss === undefined
      ? DEFAULT_CARRIERS.map(resolveDefaultCarrier)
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
  /** For the loader of the carrier stylesheet, one for each file that can be the carrier. */
  readonly carrierLoaders: readonly CarrierLoaderOptions[];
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
    extractionPackages = [],
    extractionRoots,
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
  const { fileName: carrierFileName, paths } = resolveCarriers(carrierCss);
  const sheetLoader = {
    sheetOptions: toTransformedOptions(useCSSLayers, rsOptions),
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
      carrierLoaders: paths.map(carrierPath => ({ carrierPath, ...sheetLoader, moduleLoader })),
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
  };
  const carrierLoaderFor = (carrierPath: string): CarrierLoaderOptions => ({
    carrierPath,
    ...sheetLoader,
    moduleLoader,
    graph,
  });

  return {
    moduleLoader,
    carrierFileName,
    carrierLoaders: paths.map(carrierLoaderFor),
  };
}
