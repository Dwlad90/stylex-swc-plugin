/** Tells the user which styles the pages do not have, in a build and in dev. */

import path from 'node:path';

import type { MissingStyles } from '@stylexswc/turbopack-plugin/carrier-setup';
import type { NextConfig } from 'next/dist/server/config-shared';

import { DEFAULT_CARRIER, PLUGIN_NAME, loadCarrierSetup } from './turbopack-options';
import type { StyleXTurbopackOptions } from './turbopack-options';
import { isTurbopackSelected } from './used-entries';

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

/** The options that a message about the stylesheet names. */
type SheetOptions = Pick<StyleXTurbopackOptions, 'carrierCss' | 'transformCss'>;

/** Tells the user which stylesheet to import, and where. */
const howToImport = ({ carrierCss, transformCss }: SheetOptions): string => {
  const carrier =
    carrierCss === undefined ? `'${DEFAULT_CARRIER}'` : `the carrierCss file ${carrierCss}`;

  return [
    `Import ${carrier} in your root layout, or in pages/_app for the Pages Router.`,
    // The check looks for the class names.
    ...(transformCss === undefined
      ? []
      : [`If you import it there, the module ${transformCss} must keep the class names.`]),
  ].join(' ');
};

const moduleMessageOf = (files: readonly string[]): string =>
  [
    `${PLUGIN_NAME}: These modules have styles that are not in the stylesheet:`,
    // With `/`, the user can copy a path into `extractionRoots`, also on Windows.
    listOf(files.map(file => path.relative(process.cwd(), file).split(path.sep).join('/'))),
    'No route imports them with a constant path, or they are in a package that is in no list. Add the modules to extractionRoots, or the names of their packages to extractionPackages.',
    'If you changed one of them during the build, delete the output directory of Next.js and build again.',
    HOW_TO_WARN,
  ].join('\n');

const noSheetMessageOf = (options: SheetOptions): string =>
  `${PLUGIN_NAME}: No page has the StyleX stylesheet. ${howToImport(options)} ${HOW_TO_WARN}`;

/** The message for an output that the check cannot read. */
const unknownMessageOf = (options: SheetOptions, cause: Error | undefined): string =>
  cause === undefined
    ? `${PLUGIN_NAME}: The build output has the StyleX stylesheet, but no page seems to have it. ${howToImport(options)} If you import it there, the check for missing styles does not know this version of Next.js, and you can ignore this warning.`
    : `${PLUGIN_NAME}: The check for missing styles did not run, because it does not know this version of Next.js or a file is damaged. ${cause.message}`;

const pageMessageOf = (pages: readonly string[], options: SheetOptions): string =>
  [
    `${PLUGIN_NAME}: These pages use StyleX and do not have the stylesheet:`,
    listOf(pages),
    `${howToImport(options)} Each root layout must import it.`,
  ].join('\n');

/**
 * Writes the message for what the check found.
 *
 * @throws If a style is missing, and `missingStyles` is not `'warn'`.
 */
function reportMissingStyles(
  missing: MissingStyles,
  options: SheetOptions & Pick<StyleXTurbopackOptions, 'missingStyles'>
): void {
  if (missing.kind === 'unknown-output') {
    console.warn(unknownMessageOf(options, missing.cause));

    return;
  }

  // Only a warning: Turbopack can put a module that a page does not use into its scripts.
  if (missing.kind === 'checked' && missing.pages.length > 0) {
    console.warn(pageMessageOf(missing.pages, options));
  }

  if (missing.files.length === 0) {
    return;
  }

  const message =
    missing.kind === 'checked' ? moduleMessageOf(missing.files) : noSheetMessageOf(options);

  if (options.missingStyles !== 'warn') {
    throw new Error(message);
  }

  console.warn(message);
}

/** Gives a warning in `next dev` if no page that the user opens has the stylesheet. */
export function warnWithoutSheet(
  stateDir: string,
  { carrierCss }: Pick<SheetOptions, 'carrierCss'>
): void {
  loadCarrierSetup().watchForSheet(stateDir, () => {
    console.warn(
      `${PLUGIN_NAME}: No compiled page has the StyleX stylesheet. If you opened a page, its styles do not show. ${howToImport({ carrierCss })}`
    );
  });
}

type AfterCompile = NonNullable<CompilerConfig['runAfterProductionCompile']>;

/** The hooks that have the check. A config can go through the plugin more than one time. */
const checkedHooks = new WeakSet<AfterCompile>();

/**
 * Adds the check to the hook that Next.js runs after the compile. The hook of the user, which
 * can for example upload the output, runs only if the check passes.
 *
 * Next.js also runs the hook after a build with webpack or Rspack. The check does nothing then,
 * because the state on the disk is from an older build with Turbopack.
 *
 * @param stateDir - Where the loaders of the build keep their files.
 */
export function checkStylesAfterCompile(
  compiler: CompilerConfig | undefined,
  options: StyleXTurbopackOptions,
  stateDir: string
): CompilerConfig {
  const userHook = compiler?.runAfterProductionCompile;

  if (compiler !== undefined && userHook !== undefined && checkedHooks.has(userHook)) {
    return compiler;
  }

  const runAfterProductionCompile: AfterCompile = async metadata => {
    if (isTurbopackSelected()) {
      reportMissingStyles(
        loadCarrierSetup().findMissingStyles({ stateDir, outputDir: metadata.distDir }),
        options
      );
    }

    await userHook?.(metadata);
  };

  checkedHooks.add(runAfterProductionCompile);

  return { ...compiler, runAfterProductionCompile };
}
