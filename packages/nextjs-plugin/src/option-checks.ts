/** The checks of the options that the user gives to the Turbopack entry. */

import { createRequire } from 'node:module';
import { inspect } from 'node:util';

import { writeRegExpAsJson } from '@stylexswc/plugin-shared/regexp';
import nextPackage from 'next/package.json';
import type { ChildNode, Root } from 'postcss';

import { PLUGIN_NAME } from './turbopack-options';
import type { StyleXTurbopackOptions, WebpackOnlyOption } from './turbopack-options';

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

/** A value in the options that JSON cannot hold. */
interface LostValue {
  readonly name: string;
  /** What the value is, for a message. */
  readonly kind: string;
}

/** Tells what the value is if JSON drops it, or writes `null` in its place, with no message. */
function lostKindOf(value: unknown): string | undefined {
  if (typeof value === 'function') {
    return 'a function';
  }

  return typeof value === 'number' && !Number.isFinite(value) ? String(value) : undefined;
}

/**
 * Finds the functions, and the numbers such as `Infinity`, in the options. Turbopack gets the
 * options of a loader as JSON.
 */
function lostValuesIn(options: object): LostValue[] {
  // The loop goes through the values that it adds. A value can contain itself.
  const pending: Array<[name: string, value: unknown]> = Object.entries(options);
  const seen = new Set<unknown>();
  const found: LostValue[] = [];

  for (const [name, value] of pending) {
    const kind = lostKindOf(value);

    if (kind !== undefined) {
      found.push({ name, kind });
    } else if (typeof value === 'object' && value !== null && !seen.has(value)) {
      seen.add(value);

      for (const [key, child] of Object.entries(value)) {
        pending.push([`${name}.${key}`, child]);
      }
    }
  }

  return found;
}

/** Refuses a value that JSON cannot hold in the options of the carrier setup. */
export function assertNoLostValues(
  options: Pick<
    StyleXTurbopackOptions,
    'extractionPackages' | 'rsOptions' | 'stylexImports' | 'useCSSLayers'
  >
): void {
  const [lost] = lostValuesIn(options);

  if (lost !== undefined) {
    throw new TypeError(
      `${PLUGIN_NAME}: ${lost.name} is ${lost.kind}, and Next.js cannot give this value to a Turbopack loader. Use a value that JSON can hold, or remove the option.`
    );
  }
}

/**
 * Writes a warning for the values in the options of the PostCSS setup that JSON cannot hold. An
 * error would stop a build that worked before this check.
 */
export function warnAboutLostValues(
  options: Pick<StyleXTurbopackOptions, 'rsOptions' | 'stylexImports'>
): void {
  const names = lostValuesIn(options).map(({ name }) => name);

  if (names.length > 0) {
    console.warn(
      `${PLUGIN_NAME}: Next.js gives the options to a Turbopack loader as JSON, which cannot hold a function, NaN or Infinity. The loader does not get these values: ${names.join(', ')}. Use values that JSON can hold, or remove them.`
    );
  }
}

/** Tells whether JSON can hold the value. It cannot hold a circle, a BigInt or very many levels. */
function canWrite(value: unknown): boolean {
  try {
    JSON.stringify(value, writeRegExpAsJson);

    return true;
  } catch {
    return false;
  }
}

/** The first property of the value that JSON cannot hold. */
const unwritablePartOf = (value: unknown): [name: string, part: unknown] | undefined =>
  typeof value === 'object' && value !== null
    ? Object.entries(value).find(([, part]) => !canWrite(part))
    : undefined;

/**
 * Refuses an option that `JSON.stringify` cannot write. Next.js would report it much later in the
 * build, and not against this plugin.
 */
export function assertWritable(options: Partial<StyleXTurbopackOptions>): void {
  const [option, value] = unwritablePartOf(options) ?? [];

  if (option !== undefined) {
    // Two levels are sufficient, for example `rsOptions.env`. A circle has no last level.
    const [part] = unwritablePartOf(value) ?? [];
    const name = part === undefined ? option : `${option}.${part}`;

    throw new TypeError(
      `${PLUGIN_NAME}: ${name} cannot be written as JSON, which Next.js needs in order to give it to a Turbopack loader. Use a value that JSON can hold, or remove the option.`
    );
  }
}

/**
 * What to do with each option that this entry does not have: those of the webpack and Rspack
 * plugins, and those of the official plugins.
 */
const REMEDIES: Readonly<Record<OfficialOption | RspackOption | WebpackOnlyOption, string>> = {
  nextjsMode: 'Remove it.',
  nextjsAppRouterMode: 'Remove it. The two routers need no option.',
  extractCSS: "Remove it. To make the CSS with PostCSS, set cssExtraction: 'postcss'.",
  cacheGroup: 'Remove it.',
  stylexPackages: "Use extractionPackages, with names such as '@my-org/*'.",
  rspackServerPersistentCache: 'Remove it.',
  importSources: 'Use stylexImports.',
  include: 'Use rsOptions.include.',
  exclude: 'Use rsOptions.exclude.',
  babelConfig: 'Remove it. This plugin does not use Babel.',
};

type RspackOption = 'rspackServerPersistentCache';
type OfficialOption = 'babelConfig' | 'exclude' | 'importSources' | 'include';

/** With `true`, these options ask for what the carrier setup always does. */
const ALWAYS_ON = new Set(['extractCSS', 'nextjsAppRouterMode', 'nextjsMode']);

/** The options that the PostCSS setup reads too. */
type SharedOption = 'cssExtraction' | 'loaderOrder' | 'rsOptions' | 'stylexImports';

/** The options that only the carrier setup reads. The type makes the list complete. */
const CARRIER_ONLY_OPTIONS: Readonly<
  Record<Exclude<keyof StyleXTurbopackOptions, SharedOption>, true>
> = {
  useCSSLayers: true,
  carrierCss: true,
  extractionPackages: true,
  extractionRoots: true,
  missingStyles: true,
  cleanBeforeBuild: true,
  swcPluginsKeepImports: true,
  carrierContent: true,
  transformCss: true,
};

/**
 * Writes a warning for the options that the PostCSS setup does not read. A config of the webpack
 * plugin that gets only the new import path has such options, and then nothing makes the CSS.
 */
export function warnAboutUnusedOptions(options: object): void {
  const unused = new Set(Object.keys({ ...REMEDIES, ...CARRIER_ONLY_OPTIONS }));
  const names = Object.entries(options)
    // `false` turns off what this setup does not do.
    .filter(([name, value]) => unused.has(name) && value !== undefined && value !== false)
    .map(([name]) => name);

  if (names.length > 0) {
    console.warn(
      `${PLUGIN_NAME}: cssExtraction: 'postcss', the default, does not use these options: ${names.join(', ')}. In this setup, only @stylexswc/postcss-plugin in your PostCSS config makes the CSS. If you do not have it there, set cssExtraction: 'carrier'.`
    );
  }
}

/** Refuses the options that the carrier setup does not have, with the remedy for each one. */
function assertKnownOptions(options: StyleXTurbopackOptions): void {
  // A JavaScript config has no type check.
  const given = new Map<string, unknown>(Object.entries(options));
  const refused = Object.entries(REMEDIES).filter(([name]) => {
    const value = given.get(name);

    return value !== undefined && !(value === true && ALWAYS_ON.has(name));
  });

  if (refused.length > 0) {
    throw new Error(
      [
        `${PLUGIN_NAME}: cssExtraction: 'carrier' does not have these options:`,
        ...refused.map(([name, remedy]) => `  - ${name}: ${remedy}`),
      ].join('\n')
    );
  }
}

/**
 * The name of a package, without a path in the package. A `*` can be in the part after the scope,
 * and a name with no scope needs one more character, or it would select each package. The other
 * characters of a glob have no effect here, so they are an error.
 */
const PACKAGE_NAME = /^(?!\*+$)(?:@[^\\/@*{}?[\]!]+\/)?[^\\/@.{}?[\]!][^\\/{}?[\]!]*$/;

/** The `stylexPackages` of webpack accept a part of a path, such as `@my-org/`. */
function assertPackageNames(names: readonly unknown[]): void {
  const wrong = names.findIndex(name => typeof name !== 'string' || !PACKAGE_NAME.test(name));

  if (wrong !== -1) {
    throw new TypeError(
      `${PLUGIN_NAME}: extractionPackages must have the names of packages, such as '@my-org/ui' or '@my-org/*', but it has ${inspect(names[wrong])}.`
    );
  }
}

/** Follows the text of the user in the check, in the place of the first rule of StyleX. */
const NEXT_RULE = '.next-rule';

/**
 * Parses CSS with the PostCSS of Next.js, which each version of it has as a dependency. Only a
 * project with `carrierContent` loads it.
 */
function parseCss(css: string): Root {
  const requireFromNext = createRequire(require.resolve('next/package.json'));
  const { parse } = requireFromNext('postcss') as typeof import('postcss');

  try {
    return parse(css);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);

    throw new Error(`${PLUGIN_NAME}: carrierContent is not correct CSS. ${reason}.`, {
      cause: error,
    });
  }
}

/** Tells whether a part is a complete rule, at-rule or comment, with no extra `;` near it. */
const isCompletePart = (node: ChildNode): boolean =>
  node.type !== 'decl' &&
  !node.raws.before?.includes(';') &&
  !(node.type === 'rule' && node.raws.ownSemicolon);

/** Refuses a text that would damage the stylesheet with no message. */
function assertCarrierContent(content: unknown): void {
  if (content === undefined) {
    return;
  }

  if (typeof content !== 'string') {
    throw new TypeError(
      `${PLUGIN_NAME}: carrierContent must be a text, but it is ${inspect(content)}.`
    );
  }

  const { nodes } = parseCss(`${content}\n${NEXT_RULE} {}`);
  const startRule = nodes.find(
    node => node.type === 'atrule' && /^(?:import|charset)$/i.test(node.name)
  );

  if (startRule?.type === 'atrule') {
    throw new Error(
      `${PLUGIN_NAME}: carrierContent cannot have @${startRule.name}, which must be at the start of a stylesheet. Put it into a file of your own, and name that file in carrierCss.`
    );
  }

  const last = nodes.at(-1);

  // A text with no end takes the rule after it into its last part.
  if (last?.type !== 'rule' || last.selector !== NEXT_RULE || !nodes.every(isCompletePart)) {
    throw new Error(
      `${PLUGIN_NAME}: carrierContent must have only complete rules and at-rules, or the browser ignores some of the styles. Look for a ; that is absent or not necessary, and for a declaration that is not in a rule.`
    );
  }
}

/** Stops with an error if the carrier setup cannot work here. */
export function assertCarrierSetup(options: StyleXTurbopackOptions): void {
  const { loaderOrder = 'first', extractionPackages = [], extractionRoots } = options;

  assertOneOf('missingStyles', options.missingStyles, ['error', 'warn']);

  assertList('extractionPackages', extractionPackages);
  assertList('extractionRoots', extractionRoots);

  assertPackageNames(extractionPackages);
  assertKnownOptions(options);
  assertCarrierContent(options.carrierContent);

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
