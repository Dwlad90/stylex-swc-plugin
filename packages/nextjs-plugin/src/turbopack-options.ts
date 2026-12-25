/** The options of the Turbopack entry, and the checks of the carrier setup. */

import { realpathSync, statSync } from 'node:fs';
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
import nextPackage from 'next/package.json';

export const PLUGIN_NAME = '@stylexswc/nextjs-plugin/turbopack';

/**
 * The options of the webpack and Rspack plugins that have no effect with Turbopack. The types do not
 * have them, but a JavaScript config has no type check.
 */
const WEBPACK_ONLY_OPTIONS = [
  'nextjsMode',
  'nextjsAppRouterMode',
  'transformCss',
  'extractCSS',
  'cacheGroup',
  'stylexPackages',
] as const satisfies ReadonlyArray<keyof StyleXPluginOption>;

export type StyleXTurbopackOptions = Omit<
  StyleXPluginOption,
  (typeof WEBPACK_ONLY_OPTIONS)[number]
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

/**
 * The oldest Next.js release that the CI tests. The minor release 16.4 is the first one that
 * has each loader function the carrier needs, but its first patches have security problems, and
 * 16.4.0 refuses to run.
 */
const MINIMUM_NEXT_VERSION = '16.4.6';

/**
 * Loads the part of the Turbopack plugin that the carrier setup and the SWC plugins need. A
 * different project, also in `next start`, then does not load it.
 */
export const loadCarrierSetup = (): typeof CarrierSetupModule =>
  // oxlint-disable-next-line typescript/no-require-imports
  require('@stylexswc/turbopack-plugin/carrier-setup') as typeof CarrierSetupModule;

/** Tells whether the version is the minimum or later. A canary counts as its release. */
function isSupportedNextVersion(version: string): boolean {
  const [release = ''] = version.split('-');

  return release.localeCompare(MINIMUM_NEXT_VERSION, 'en', { numeric: true }) >= 0;
}

/** The stylesheet that gets the CSS if the user names no other one. */
export const DEFAULT_CARRIER = '@stylexswc/turbopack-plugin/stylex.css';

const isBuild = (phase: string): boolean => phase !== PHASE_DEVELOPMENT_SERVER;

/** A JavaScript config has no type check, and a text has some functions of a list. */
function assertList(name: 'extractionPackages' | 'extractionRoots', value: unknown): void {
  if (value !== undefined && !Array.isArray(value)) {
    throw new TypeError(`${PLUGIN_NAME}: ${name} must be an array, also for one value.`);
  }
}

/** A wrong word, such as `'frist'`, would select the default with no message. */
export function assertOneOf<Name extends 'cssExtraction' | 'loaderOrder' | 'missingStyles'>(
  name: Name,
  value: unknown,
  allowed: ReadonlyArray<NonNullable<StyleXTurbopackOptions[Name]>>
): void {
  if (value !== undefined && !allowed.some(word => word === value)) {
    const words = allowed.map(word => `'${word}'`).join(' or ');

    throw new TypeError(`${PLUGIN_NAME}: ${name} must be ${words}, but it is ${inspect(value)}.`);
  }
}

/**
 * Refuses a function in the options of a loader. Turbopack gets these options as JSON, which
 * drops a function with no message.
 */
export function assertNoFunctions(
  options: Pick<
    StyleXTurbopackOptions,
    'extractionPackages' | 'rsOptions' | 'stylexImports' | 'useCSSLayers'
  >
): void {
  // The loop goes through the values that it adds. A value can contain itself.
  const pending: Array<[name: string, value: unknown]> = Object.entries(options);
  const seen = new Set<unknown>();

  for (const [name, value] of pending) {
    if (typeof value === 'function') {
      throw new TypeError(
        `${PLUGIN_NAME}: ${name} is a function, and Next.js cannot give a function to a Turbopack loader. Use a value that JSON can hold, or remove the option.`
      );
    }

    if (typeof value === 'object' && value !== null && !seen.has(value)) {
      seen.add(value);

      for (const [key, child] of Object.entries(value)) {
        pending.push([`${name}.${key}`, child]);
      }
    }
  }
}

/** Stops with an error if the carrier setup cannot work here. */
function assertCarrierSetup(options: StyleXTurbopackOptions): void {
  const { loaderOrder = 'first', extractionPackages, extractionRoots } = options;

  assertOneOf('missingStyles', options.missingStyles, ['error', 'warn']);

  assertList('extractionPackages', extractionPackages);
  assertList('extractionRoots', extractionRoots);

  // A config that comes from a different bundler can have one of these options.
  const given: StyleXPluginOption = options;
  const webpackOption = WEBPACK_ONLY_OPTIONS.find(name => given[name] !== undefined);

  if (webpackOption !== undefined) {
    const remedy =
      webpackOption === 'stylexPackages'
        ? 'Use extractionPackages for the names of the packages.'
        : 'Remove it.';

    throw new Error(
      `${PLUGIN_NAME}: cssExtraction: 'carrier' does not use ${webpackOption}. ${remedy}`
    );
  }

  if (!isSupportedNextVersion(nextPackage.version)) {
    throw new Error(
      `${PLUGIN_NAME}: cssExtraction: 'carrier' needs Next.js ${MINIMUM_NEXT_VERSION} or later, but this project has ${nextPackage.version}. Update Next.js, or remove the option and extract the CSS with @stylexswc/postcss-plugin.`
    );
  }

  // The CSS comes from the source text of each module. The JavaScript must come
  // from the same text, or the two could have different class names.
  if (loaderOrder !== 'first') {
    throw new Error(
      `${PLUGIN_NAME}: cssExtraction: 'carrier' needs loaderOrder: 'first', because StyleX must read the source before other loaders change it. If a SWC plugin must change the source before StyleX, for example to expand macros, add the plugin to rsOptions.swcPlugins.`
    );
  }
}

/** The real path of the carrier stylesheet, which is the path that a loader gets. */
function resolveCarrier(carrierCss: string | undefined): string {
  // A JavaScript config can have `null` here.
  if (carrierCss !== undefined && typeof carrierCss !== 'string') {
    throw new TypeError(
      `${PLUGIN_NAME}: carrierCss must be the path of a stylesheet, but it is ${inspect(carrierCss)}.`
    );
  }

  // The application can have its own copy of the package. Its import then gives
  // that copy, so the search starts in the project.
  const carrierPath =
    carrierCss === undefined
      ? require.resolve(DEFAULT_CARRIER, { paths: [process.cwd(), __dirname] })
      : path.resolve(carrierCss);

  if (!statSync(carrierPath, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(
      `${PLUGIN_NAME}: the carrierCss file ${carrierPath} does not exist. A relative path starts at the directory where you run Next.js.`
    );
  }

  const realPath = realpathSync(carrierPath);

  // The rule of the carrier selects its files by their extension. The extension of `carrier.`
  // is only the dot.
  if (path.extname(realPath).length < 2) {
    throw new Error(
      `${PLUGIN_NAME}: the carrierCss file ${realPath} has no extension. Give it one, such as .css, because a Turbopack rule finds a file by its extension.`
    );
  }

  return realPath;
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
      `${PLUGIN_NAME}: cannot write to ${directories.join(' or to ')}. cssExtraction: 'carrier' keeps generated files there.`,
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
  /** For the loader of the carrier stylesheet. */
  readonly carrierLoader: CarrierLoaderOptions;
}

/**
 * Checks the options, and makes the options of each loader.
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
  assertCarrierSetup(options);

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
  const carrier = {
    carrierPath: resolveCarrier(carrierCss),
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
      ...generate([projectDir, stateDir], () => openLedger(projectDir, stateDir)),
    };

    return { moduleLoader, carrierLoader: { ...carrier, moduleLoader } };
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

  return {
    moduleLoader,
    carrierLoader: {
      ...carrier,
      moduleLoader,
      graph: {
        roots,
        followedPackages: [...(nextConfig.transpilePackages ?? []), ...extractionPackages],
        unusedGlobs,
        extraConditions: hasCacheComponents(nextConfig) ? ['next-js'] : [],
      },
    },
  };
}
