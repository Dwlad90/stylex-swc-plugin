/**
 * Adds the StyleX loader to `turbopack.rules`.
 *
 * Turbopack applies every rule that matches a module, in the order of the
 * config, and gives each rule the output of the one before it. A list under one
 * glob works in the same way. Only a rule with a `type` or a new name (`as`)
 * stops the rules after it. The functions here place the loader so that it runs
 * one time on a module, on the side of the user's loaders that `loaderOrder`
 * asks for.
 */

import { INCLUDE_EXTENSIONS, INCLUDE_REGEXP } from '@stylexswc/plugin-shared/constants';
import type {
  TurbopackLoaderItem,
  TurbopackRuleConfigCollection,
  TurbopackRuleConfigItem,
} from 'next/dist/server/config-shared';

type Rules = Record<string, TurbopackRuleConfigCollection>;
type LoaderOrder = 'first' | 'last';

/** The name of the loader in the PostCSS setup, and in a rule that the user writes. */
export const LOADER_NAME = '@stylexswc/turbopack-plugin/loader';

/**
 * The absolute path of each loader of the carrier setup.
 *
 * Turbopack searches for the name of a loader in the `node_modules` of the project. The
 * project can have no copy of the package there, or a copy of a different version. The
 * loaders must have the version of this plugin, because they share generated files with it.
 *
 * The PostCSS setup keeps the name, because it also supports versions of Next.js that do
 * not change an absolute path to the form that Turbopack reads.
 */
export const CARRIER_SETUP_LOADERS = {
  module: require.resolve(LOADER_NAME),
  carrier: require.resolve('@stylexswc/turbopack-plugin/carrier-loader'),
  pagesApp: require.resolve('@stylexswc/turbopack-plugin/pages-app-loader'),
} as const;

const STYLEX_LOADERS = new Set<string>([LOADER_NAME, ...Object.values(CARRIER_SETUP_LOADERS)]);

/** Tells whether a loader entry is a loader of this plugin, in either of its forms. */
const isStyleXLoader = (loader: TurbopackLoaderItem): boolean =>
  STYLEX_LOADERS.has(typeof loader === 'string' ? loader : loader.loader);

/**
 * A list item can be a loader name, or a loader with options, or a full rule.
 * The first two forms are short forms of the third. Expand them, so that the
 * functions below have one shape to work with.
 */
const toRuleItem = (item: TurbopackLoaderItem | TurbopackRuleConfigItem): TurbopackRuleConfigItem =>
  typeof item === 'string' || 'loader' in item ? { loaders: [item] } : item;

const toRuleItems = (rule: TurbopackRuleConfigCollection): TurbopackRuleConfigItem[] =>
  [rule].flat().map(toRuleItem);

const hasStyleXLoader = ({ loaders }: TurbopackRuleConfigItem): boolean =>
  loaders?.some(isStyleXLoader) ?? false;

/** Tells whether StyleX runs on each module that the rule matches. */
const alwaysRunsStyleX = (rule: TurbopackRuleConfigCollection | undefined): boolean =>
  rule !== undefined &&
  toRuleItems(rule).some(item => item.condition === undefined && hasStyleXLoader(item));

/** The extension of each file that a glob matches, or `undefined` if it can match more than one. */
const extensionOf = (glob: string): string | undefined => /\.(\w+)$/.exec(glob)?.[1];

const isTransformable = (extension: string | undefined): boolean =>
  extension !== undefined && INCLUDE_EXTENSIONS.some(included => included === extension);

/**
 * Tells whether a module that matches this item can miss a StyleX rule at the
 * end. A `type` stops the rules after it. An `as` makes a new module, which
 * Turbopack matches again: a new name that StyleX transforms gets to the StyleX
 * rule, and a different one does not. Turbopack ignores `as` without a loader.
 */
function missesLaterRules({ loaders = [], type, as = '*' }: TurbopackRuleConfigItem): boolean {
  if (loaders.length === 0 || as === '*') {
    return type !== undefined;
  }

  return !as.endsWith('*') && !isTransformable(extensionOf(as));
}

/**
 * Puts a StyleX rule before or after all rules of the user.
 *
 * If the user has a rule for the same glob, the two rules become one list, in
 * that place. The other rules stay as they are.
 */
export function placeStyleXRule(
  rules: Rules,
  glob: string,
  stylexRule: TurbopackRuleConfigItem,
  loaderOrder: LoaderOrder
): Rules {
  const { [glob]: sameGlob, ...otherRules } = rules;

  const userItems = sameGlob === undefined ? [] : [sameGlob].flat();

  // The plugin can run two times over the same config.
  if (userItems.map(toRuleItem).some(hasStyleXLoader)) {
    return rules;
  }

  if (loaderOrder === 'last') {
    return {
      ...otherRules,
      [glob]: userItems.length > 0 ? [...userItems, stylexRule] : stylexRule,
    };
  }

  return { [glob]: userItems.length > 0 ? [stylexRule, ...userItems] : stylexRule, ...otherRules };
}

/**
 * Adds the StyleX loader for each extension that it transforms.
 *
 * @param userRules - The rules of the user. They do not change.
 * @param createLoader - Makes a new loader entry for each call, so that no two
 *   rules share one.
 */
export function addStyleXLoader(
  userRules: Rules = {},
  createLoader: () => TurbopackLoaderItem,
  loaderOrder: LoaderOrder
): Rules {
  const runsLast = loaderOrder === 'last';

  /**
   * Turbopack runs the loaders of one rule from right to left, the same as
   * webpack. The last place therefore runs first.
   */
  const withLoader = (item: TurbopackRuleConfigItem): TurbopackRuleConfigItem => {
    const { loaders = [] } = item;

    return {
      ...item,
      loaders: runsLast ? [createLoader(), ...loaders] : [...loaders, createLoader()],
    };
  };

  /** Adds the loader to the items that a StyleX rule at the end does not get to. */
  const coverEndingItems = (
    glob: string,
    rule: TurbopackRuleConfigCollection
  ): TurbopackRuleConfigCollection => {
    const extension = extensionOf(glob);
    const items = toRuleItems(rule);

    if (
      (extension !== undefined && !isTransformable(extension)) ||
      items.some(hasStyleXLoader) ||
      !items.some(missesLaterRules)
    ) {
      return rule;
    }

    const covered = items.flatMap(item => {
      if (!missesLaterRules(item)) {
        return [item];
      }

      if (extension !== undefined) {
        return [withLoader(item)];
      }

      // The two items below would both apply to a module with a new name.
      if (item.type === undefined) {
        return [item];
      }

      // The glob can also match an image, which StyleX must not read. The first
      // item takes the scripts, and its `type` keeps them from the second one.
      const isScript = { path: INCLUDE_REGEXP };
      const condition =
        item.condition === undefined ? isScript : { all: [item.condition, isScript] };

      return [withLoader({ ...item, condition }), item];
    });

    const [onlyItem] = covered;

    return !Array.isArray(rule) && covered.length === 1 && onlyItem !== undefined
      ? onlyItem
      : covered;
  };

  // `undefined` for a glob means no rule.
  const entries = Object.entries(userRules).flatMap(([glob, rule]) =>
    rule === undefined ? [] : [[glob, runsLast ? coverEndingItems(glob, rule) : rule] as const]
  );

  /**
   * The rule of the user with the StyleX loader in it, or `undefined` if the
   * loader cannot be there.
   *
   * One rule is better than two, because Turbopack passes a source map between
   * the loaders of one rule, but not from one rule to the next. This is possible
   * only if the rule always applies, and if no different rule that can match the
   * same module is on the side where StyleX must be.
   */
  const mergedRule = (extension: string): TurbopackRuleConfigCollection | undefined => {
    const index = entries.findIndex(([glob]) => glob === `*.${extension}`);
    const rule = entries[index]?.[1];
    const [item, ...otherItems] = rule === undefined ? [] : toRuleItems(rule);

    if (
      item === undefined ||
      otherItems.length > 0 ||
      item.condition !== undefined ||
      item.as !== undefined
    ) {
      return undefined;
    }

    const sameSide = runsLast ? entries.slice(index + 1) : entries.slice(0, index);

    if (sameSide.some(([glob]) => [undefined, extension].includes(extensionOf(glob)))) {
      return undefined;
    }

    return Array.isArray(rule) ? [withLoader(item)] : withLoader(item);
  };

  let rules: Rules = Object.fromEntries(entries);

  // A shorter list would let StyleX in the extensions it leaves out reach the
  // browser uncompiled.
  for (const extension of INCLUDE_EXTENSIONS) {
    const glob = `*.${extension}`;
    // Matches the same files, but does not use the place of the user's rule.
    const separateGlob = `*.{${extension}}`;

    if (alwaysRunsStyleX(rules[glob]) || alwaysRunsStyleX(rules[separateGlob])) {
      continue;
    }

    const merged = mergedRule(extension);

    rules =
      merged === undefined
        ? placeStyleXRule(
            rules,
            rules[glob] === undefined ? glob : separateGlob,
            { loaders: [createLoader()] },
            loaderOrder
          )
        : { ...rules, [glob]: merged };
  }

  return rules;
}
