/** Adds the check for missing styles to a build with the carrier setup. */

import path from 'node:path';

import { findMissingStyles } from '@stylexswc/turbopack-plugin/carrier-setup';
import type { MissingStyles } from '@stylexswc/turbopack-plugin/carrier-setup';
import type { NextConfig } from 'next/dist/server/config-shared';

import { DEFAULT_CARRIER, PLUGIN_NAME } from './turbopack-options';
import type { StyleXTurbopackOptions } from './turbopack-options';

type CompilerConfig = NonNullable<NextConfig['compiler']>;

/** A long list hides the text after it. */
const MAX_NAMED_FILES = 20;

const HOW_TO_WARN = "To only get a warning, set missingStyles: 'warn'.";

/** The message for the user. It names the cause, the modules and the remedy. */
function messageOf({ hasCarrier, files }: MissingStyles, carrierCss: string | undefined): string {
  if (!hasCarrier) {
    const carrier =
      carrierCss === undefined ? `'${DEFAULT_CARRIER}'` : `the carrierCss file ${carrierCss}`;

    return `${PLUGIN_NAME}: No page has the StyleX stylesheet. Import ${carrier} in your root layout, or in pages/_app for the Pages Router. ${HOW_TO_WARN}`;
  }

  const names = files
    .slice(0, MAX_NAMED_FILES)
    .map(file => `  - ${path.relative(process.cwd(), file)}`);
  const more = files.length - names.length;

  return [
    `${PLUGIN_NAME}: These modules have styles that are not in the stylesheet:`,
    ...names,
    ...(more > 0 ? [`  - and ${more} more`] : []),
    'No route imports them with a constant path, or they are in a package that is in no list. Add the modules to extractionRoots, or the names of their packages to extractionPackages.',
    HOW_TO_WARN,
  ].join('\n');
}

type AfterCompile = NonNullable<CompilerConfig['runAfterProductionCompile']>;

/** The hooks that have the check. A config can go through the plugin more than one time. */
const checkedHooks = new WeakSet<AfterCompile>();

/**
 * Adds the check to the hook that Next.js runs after the compile. The hook of the user, which
 * can for example upload the output, runs only if the check passes.
 *
 * @param stateDir - Where the loaders of the build keep their files.
 */
export function checkStylesAfterCompile(
  compiler: CompilerConfig | undefined,
  { carrierCss, missingStyles = 'error' }: StyleXTurbopackOptions,
  stateDir: string
): CompilerConfig {
  const userHook = compiler?.runAfterProductionCompile;

  if (compiler !== undefined && userHook !== undefined && checkedHooks.has(userHook)) {
    return compiler;
  }

  const runAfterProductionCompile: AfterCompile = async metadata => {
    const missing = findMissingStyles({ stateDir, outputDir: metadata.distDir });

    if (missing !== undefined) {
      const message = messageOf(missing, carrierCss);

      if (missingStyles !== 'warn') {
        throw new Error(message);
      }

      console.warn(message);
    }

    await userHook?.(metadata);
  };

  checkedHooks.add(runAfterProductionCompile);

  return { ...compiler, runAfterProductionCompile };
}
