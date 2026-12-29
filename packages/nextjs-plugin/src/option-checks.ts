/** The checks of the options that the user gives to the Turbopack entry. */

import { inspect } from 'node:util';

import type { StyleXPluginOption } from '@stylexswc/webpack-plugin';
import type { NextConfig } from 'next/dist/server/config-shared';
import nextPackage from 'next/package.json';

import { PLUGIN_NAME, WEBPACK_ONLY_OPTIONS } from './turbopack-options';
import type { StyleXTurbopackOptions } from './turbopack-options';

/**
 * The oldest Next.js release that the CI tests. The minor release 16.4 is the first one that
 * has each loader function the carrier needs, but its first patches have security problems, and
 * 16.4.0 refuses to run.
 */
const MINIMUM_NEXT_VERSION = '16.4.6';

/** Tells whether the version is the minimum or later. A canary counts as its release. */
function isSupportedNextVersion(version: string): boolean {
  const [release = ''] = version.split('-');

  return release.localeCompare(MINIMUM_NEXT_VERSION, 'en', { numeric: true }) >= 0;
}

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
 * Gives the name of each option that is or contains a function. Turbopack gets the options of
 * a loader as JSON. It drops a function with no message, or writes `null` in an array.
 */
function functionNamesIn(options: object): string[] {
  // The loop goes through the values that it adds. A value can contain itself.
  const pending: Array<[name: string, value: unknown]> = Object.entries(options);
  const seen = new Set<unknown>();
  const names: string[] = [];

  for (const [name, value] of pending) {
    if (typeof value === 'function') {
      names.push(name);
    } else if (typeof value === 'object' && value !== null && !seen.has(value)) {
      seen.add(value);

      for (const [key, child] of Object.entries(value)) {
        pending.push([`${name}.${key}`, child]);
      }
    }
  }

  return names;
}

/** Refuses a function in the options of the carrier setup. */
export function assertNoFunctions(
  options: Pick<
    StyleXTurbopackOptions,
    'extractionPackages' | 'rsOptions' | 'stylexImports' | 'useCSSLayers'
  >
): void {
  const [name] = functionNamesIn(options);

  if (name !== undefined) {
    throw new TypeError(
      `${PLUGIN_NAME}: ${name} is a function, and Next.js cannot give a function to a Turbopack loader. Use a value that JSON can hold, or remove the option.`
    );
  }
}

/**
 * Writes a warning for the functions in the options of the PostCSS setup. An error would stop
 * a build that worked before this check.
 */
export function warnAboutFunctions(
  options: Pick<StyleXTurbopackOptions, 'rsOptions' | 'stylexImports'>
): void {
  const names = functionNamesIn(options);

  if (names.length > 0) {
    console.warn(
      `${PLUGIN_NAME}: Next.js cannot give a function to a Turbopack loader, so the loader does not get these values: ${names.join(', ')}. Use values that JSON can hold, or remove the functions.`
    );
  }
}

/** The options that only the carrier setup reads. */
const CARRIER_ONLY_OPTIONS = [
  'useCSSLayers',
  'carrierCss',
  'extractionPackages',
  'extractionRoots',
  'missingStyles',
  'cleanBeforeBuild',
] as const satisfies ReadonlyArray<keyof StyleXTurbopackOptions>;

/**
 * Writes a warning for the options that the PostCSS setup does not read. A config of the webpack
 * plugin that gets only the new import path has such options, and then nothing makes the CSS.
 */
export function warnAboutUnusedOptions(options: StyleXTurbopackOptions): void {
  // A JavaScript config has no type check.
  const given: StyleXPluginOption & StyleXTurbopackOptions = options;
  const names = [...WEBPACK_ONLY_OPTIONS, ...CARRIER_ONLY_OPTIONS].filter(
    // `false` turns off what this setup does not do.
    name => given[name] !== undefined && given[name] !== false
  );

  if (names.length > 0) {
    console.warn(
      `${PLUGIN_NAME}: cssExtraction: 'postcss', the default, does not use these options: ${names.join(', ')}. In this setup, only @stylexswc/postcss-plugin in your PostCSS config makes the CSS. If you do not have it there, set cssExtraction: 'carrier'.`
    );
  }
}

/**
 * Writes a warning if Next.js selected Turbopack itself and the config has a `webpack` function.
 * Next.js stops for such a config, but not if the config also has the `turbopack` field, which
 * this plugin adds.
 */
export function warnAboutWebpackFunction({ webpack, turbopack }: NextConfig): void {
  // oxlint-disable-next-line turbo/no-undeclared-env-vars -- Next.js sets it in its own process.
  if (process.env.TURBOPACK === 'auto' && webpack && !turbopack) {
    console.warn(
      `${PLUGIN_NAME}: Next.js uses Turbopack, which ignores the webpack function of your config. Move its work to turbopack.rules, or use webpack: run Next.js with --webpack and import @stylexswc/nextjs-plugin. If you do not need the function, run Next.js with --turbopack to hide this warning.`
    );
  }
}

/** Stops with an error if the carrier setup cannot work here. */
export function assertCarrierSetup(options: StyleXTurbopackOptions): void {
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
