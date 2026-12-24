/** Adds the check for missing styles to a build with the carrier setup. */

import path from 'node:path';

import { findMissingStyles } from '@stylexswc/turbopack-plugin/carrier-setup';
import type { MissingStyles } from '@stylexswc/turbopack-plugin/carrier-setup';
import type { NextConfig } from 'next/dist/server/config-shared';

import { DEFAULT_CARRIER, PLUGIN_NAME } from './turbopack-options';
import type { StyleXTurbopackOptions } from './turbopack-options';

type CompilerConfig = NonNullable<NextConfig['compiler']>;

/** A long list hides the text after it. */
const MAX_NAMES = 20;

const HOW_TO_WARN = "To only get a warning, set missingStyles: 'warn'.";

/** Writes one name on each line, and not more than the first ones. */
function listOf(names: readonly string[]): string {
  const more = names.length - MAX_NAMES;

  return [...names.slice(0, MAX_NAMES), ...(more > 0 ? [`and ${more} more`] : [])]
    .map(name => `  - ${name}`)
    .join('\n');
}

/** Tells the user which stylesheet to import, and where. */
const howToImport = (carrierCss: string | undefined): string => {
  const carrier =
    carrierCss === undefined ? `'${DEFAULT_CARRIER}'` : `the carrierCss file ${carrierCss}`;

  return `Import ${carrier} in your root layout, or in pages/_app for the Pages Router.`;
};

/** The message about the modules, or about a stylesheet that no page has. */
const moduleMessageOf = (
  { hasCarrier, files }: MissingStyles,
  carrierCss: string | undefined
): string =>
  hasCarrier
    ? [
        `${PLUGIN_NAME}: These modules have styles that are not in the stylesheet:`,
        listOf(files.map(file => path.relative(process.cwd(), file))),
        'No route imports them with a constant path, or they are in a package that is in no list. Add the modules to extractionRoots, or the names of their packages to extractionPackages.',
        HOW_TO_WARN,
      ].join('\n')
    : `${PLUGIN_NAME}: No page has the StyleX stylesheet. ${howToImport(carrierCss)} ${HOW_TO_WARN}`;

/** The message for an output that has the stylesheet, when no page seems to have it. */
const unknownMessageOf = (carrierCss: string | undefined): string =>
  `${PLUGIN_NAME}: The build output has the StyleX stylesheet, but no page seems to have it. ${howToImport(carrierCss)} If you import it there, the check for missing styles does not know this version of Next.js, and you can ignore this warning.`;

const pageMessageOf = (pages: readonly string[], carrierCss: string | undefined): string =>
  [
    `${PLUGIN_NAME}: These pages use StyleX and do not have the stylesheet:`,
    listOf(pages),
    `${howToImport(carrierCss)} Each root layout must import it.`,
  ].join('\n');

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

    if (missing === undefined) {
      console.warn(unknownMessageOf(carrierCss));
    }

    // Only a warning: Turbopack can put a module that a page does not use into its scripts.
    if (missing !== undefined && missing.pages.length > 0) {
      console.warn(pageMessageOf(missing.pages, carrierCss));
    }

    if (missing !== undefined && missing.files.length > 0) {
      const message = moduleMessageOf(missing, carrierCss);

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
