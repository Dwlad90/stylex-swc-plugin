/** The options of the Turbopack entry, and the checks of the carrier setup. */

import { statSync } from 'node:fs';
import path from 'node:path';

import type { StyleXTurbopackLoaderOptions } from '@stylexswc/turbopack-plugin/loader';
import type { StyleXPluginOption } from '@stylexswc/webpack-plugin';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import type { NextConfig } from 'next/dist/server/config-shared';
import nextPackage from 'next/package.json';

export const PLUGIN_NAME = '@stylexswc/nextjs-plugin/turbopack';

export type StyleXTurbopackOptions = Omit<
  StyleXPluginOption,
  'nextjsMode' | 'transformCss' | 'extractCSS'
> & {
  /**
   * What makes the stylesheet under Turbopack.
   *
   * - `'postcss'`: `@stylexswc/postcss-plugin`, which you add to your PostCSS config.
   * - `'carrier'`: the loaders of this plugin, which write the CSS into the
   *   carrier stylesheet. Needs Next.js 16.4 or later. Under development: the
   *   loader that writes the CSS does not exist yet.
   *
   * `useCSSLayers`, `carrierCss` and the options below have an effect only with
   * `'carrier'`.
   *
   * @default 'postcss'
   */
  cssExtraction?: 'postcss' | 'carrier';
  /** Packages whose StyleX goes into the sheet, in addition to `transpilePackages`. */
  extractionPackages?: string[];
  /**
   * Globs of modules whose StyleX goes into the sheet, but that no route reaches
   * through a static import.
   */
  extractionRoots?: string[];
  /**
   * Deletes the saved state of this plugin before a build.
   *
   * @default false
   */
  cleanBeforeBuild?: boolean;
};

/** The first Next.js release that has each loader function the carrier needs. */
const MINIMUM_NEXT_VERSION = [16, 4] as const;

const versionOf = (name: string): string =>
  // A JSON import of a workspace package would add its files to this build.
  // oxlint-disable-next-line typescript/no-require-imports
  (require(`${name}/package.json`) as { version: string }).version;

/** Tells whether the version is the minimum or later. A canary of the minimum is accepted. */
function isSupportedNextVersion(version: string): boolean {
  const [major = 0, minor = 0] = version.split('.').map(Number);
  const [minimumMajor, minimumMinor] = MINIMUM_NEXT_VERSION;

  return major === minimumMajor ? minor >= minimumMinor : major > minimumMajor;
}

/** Stops with an error if the carrier setup cannot work with these options. */
function assertCarrierSetup({ loaderOrder = 'first', carrierCss }: StyleXTurbopackOptions): void {
  if (!isSupportedNextVersion(nextPackage.version)) {
    throw new Error(
      `${PLUGIN_NAME}: cssExtraction: 'carrier' needs Next.js ${MINIMUM_NEXT_VERSION.join('.')} or later, but this project has ${nextPackage.version}. Update Next.js, or remove the option and extract the CSS with @stylexswc/postcss-plugin.`
    );
  }

  // The CSS comes from the source text of each module. The JavaScript must come
  // from the same text, or the two could have different class names.
  if (loaderOrder !== 'first') {
    throw new Error(
      `${PLUGIN_NAME}: cssExtraction: 'carrier' needs loaderOrder: 'first', because StyleX must read the source before other loaders change it.`
    );
  }

  if (carrierCss !== undefined) {
    const carrierPath = path.resolve(carrierCss);

    if (!statSync(carrierPath, { throwIfNoEntry: false })?.isFile()) {
      throw new Error(
        `${PLUGIN_NAME}: the carrierCss file ${carrierPath} does not exist. A relative path starts at the directory where you run Next.js.`
      );
    }
  }
}

/**
 * Checks the options, and makes the options of the JavaScript loader.
 *
 * Turbopack keeps the result of a loader until its input or its options
 * change. The options thus have the versions, so that an upgrade runs each
 * loader again. They have no option that only the sheet needs, because a change
 * of such an option must not compile each module again.
 */
export function carrierLoaderOptions(
  options: StyleXTurbopackOptions,
  nextConfig: NextConfig,
  phase: string
): Partial<StyleXTurbopackLoaderOptions> {
  assertCarrierSetup(options);

  return {
    rsOptions: options.rsOptions,
    stylexImports: options.stylexImports,
    transport: phase === PHASE_DEVELOPMENT_SERVER ? 'ledger' : 'graph',
    distDir: path.resolve(nextConfig.distDir ?? '.next'),
    pluginVersion: versionOf('@stylexswc/turbopack-plugin'),
    compilerVersion: versionOf('@stylexswc/rs-compiler'),
  };
}
