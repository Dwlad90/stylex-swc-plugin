import { exportAsCommonJs } from '@stylexswc/plugin-shared/cjs-interop';
import { INCLUDE_EXTENSIONS } from '@stylexswc/plugin-shared/constants';
import { selectionPattern, withStylexImports } from '@stylexswc/plugin-shared/module-selection';
import { PHASE_PRODUCTION_SERVER } from 'next/constants';
import type {
  NextConfig,
  TurbopackLoaderItem,
  TurbopackLoaderOptions,
  TurbopackRuleConfigCollection,
  TurbopackRuleConfigItem,
} from 'next/dist/server/config-shared';

import { PLUGIN_NAME, carrierLoaderOptions } from './turbopack-options';
import type { StyleXTurbopackOptions } from './turbopack-options';

export type { StyleXTurbopackOptions } from './turbopack-options';

const LOADER_PATH = '@stylexswc/turbopack-plugin/loader';

/**
 * One glob for all extensions that the loader transforms. It has no `/`, so
 * Turbopack compares it with the file name, in each directory. A glob with a `/`
 * is compared with the path in the project.
 */
const TRANSFORMABLE_GLOB = `*.{${INCLUDE_EXTENSIONS.join(',')}}`;

/** Tells whether a loader entry is the StyleX loader, in either of its forms. */
const isStyleXLoader = (loader: TurbopackLoaderItem): boolean =>
  typeof loader === 'string' ? loader === LOADER_PATH : loader.loader === LOADER_PATH;

/**
 * A list item can be a loader name, or a loader with options, or a full rule.
 * The first two forms are short forms of the third. Expand them, so that the
 * merge below has one shape to work with.
 */
const toRuleItem = (item: TurbopackLoaderItem | TurbopackRuleConfigItem): TurbopackRuleConfigItem =>
  typeof item === 'string' || 'loader' in item ? { loaders: [item] } : item;

/**
 * Writes the plugin options as JSON text.
 *
 * Next.js gives loader options to the Turbopack worker as JSON, and it refuses
 * a value that JSON cannot hold. Write the text once here, so that a bad value
 * is reported against this plugin and not much later in the build.
 */
const serializeLoaderOptions = (options: object): string => {
  try {
    return JSON.stringify(options);
  } catch (error) {
    // A circular reference and a BigInt are the two values that stop the write.
    throw new Error(
      [
        `${PLUGIN_NAME}: the plugin options cannot be written as JSON,`,
        'which Next.js needs in order to give them to the StyleX loader.',
        'Remove the value that cannot be written.',
      ].join(' '),
      { cause: error }
    );
  }
};

/**
 * Makes one loader entry from the options that `serializeLoaderOptions` wrote.
 *
 * The write succeeded, which proves that the options hold only what JSON can
 * carry. The named type states that proof. It passes no check by.
 */
const createStyleXLoader = (serializedOptions: string): TurbopackLoaderItem => ({
  loader: LOADER_PATH,
  options: JSON.parse(serializedOptions) as TurbopackLoaderOptions,
});

/** The setup in which `@stylexswc/postcss-plugin` makes the stylesheet. */
const withPostcssSetup =
  (pluginOptions: StyleXTurbopackOptions) =>
  (nextConfig: NextConfig = {}): NextConfig => {
    // `loaderOrder` puts the loader in its place, so the loader itself does not
    // need it. Next.js also refuses loader options that JSON cannot carry. The
    // other names that stay out belong to the carrier setup.
    const {
      loaderOrder = 'first',
      cssExtraction: _cssExtraction,
      extractionPackages: _extractionPackages,
      extractionRoots: _extractionRoots,
      cleanBeforeBuild: _cleanBeforeBuild,
      ...loaderOptions
    } = pluginOptions;

    const serializedOptions = serializeLoaderOptions(loaderOptions);

    // Build a new loader entry for each rule. Reading the text again gives each
    // rule its own deep copy, so a change to the options of one rule cannot
    // reach another. A shared entry, or a shallow copy, would let it through.
    const stylexLoader = (): TurbopackLoaderItem => createStyleXLoader(serializedOptions);

    const stylexRule = (): TurbopackRuleConfigItem => ({ loaders: [stylexLoader()] });

    /**
     * Adds the StyleX loader to one rule. Turbopack runs the loaders of a rule
     * from right to left, the same as webpack. The last place therefore runs
     * first, which is what `loaderOrder: 'first'` asks for.
     */
    const withStyleXLoader = (
      item: TurbopackLoaderItem | TurbopackRuleConfigItem
    ): TurbopackRuleConfigItem => {
      const rule = toRuleItem(item);
      const loaders = rule.loaders ?? [];

      // Do not add a second StyleX loader when the plugin runs twice over the
      // same config. A second pass would compile output that is already
      // compiled.
      if (loaders.some(isStyleXLoader)) {
        return rule;
      }

      return {
        ...rule,
        loaders:
          loaderOrder === 'last' ? [stylexLoader(), ...loaders] : [...loaders, stylexLoader()],
      };
    };

    const withStyleXRule = (
      userRule: TurbopackRuleConfigCollection | undefined
    ): TurbopackRuleConfigCollection => {
      if (userRule === undefined) {
        return stylexRule();
      }

      if (!Array.isArray(userRule)) {
        return withStyleXLoader(userRule);
      }

      // Turbopack reads a list as a set of alternatives, not as a chain. It
      // keeps the first item whose condition agrees and it discards the rest.
      // Add the loader to every item, so that StyleX runs whichever item
      // Turbopack keeps.
      const items = userRule.map(withStyleXLoader);

      // A condition can fail on all of the items. Close the list with a plain
      // StyleX item, so that the file still reaches the loader.
      return items.some(item => item.condition === undefined) ? items : [...items, stylexRule()];
    };

    // One rule for every extension the loader transforms. A shorter list would
    // let StyleX in the extensions it leaves out reach the browser uncompiled.
    const rules: Record<string, TurbopackRuleConfigCollection> = {
      ...nextConfig?.turbopack?.rules,
    };

    for (const extension of INCLUDE_EXTENSIONS) {
      const glob = `*.${extension}`;

      rules[glob] = withStyleXRule(rules[glob]);
    }

    return {
      ...nextConfig,
      turbopack: {
        ...nextConfig?.turbopack,
        rules,
      },
    };
  };

/** Tells whether a rule, or an item of a list of rules, has the StyleX loader. */
const hasStyleXLoader = (rule: TurbopackRuleConfigCollection): boolean =>
  [rule].flat().some(item => toRuleItem(item).loaders?.some(isStyleXLoader));

/** The setup in which the loaders of this plugin make the stylesheet. */
function withCarrierSetup(
  pluginOptions: StyleXTurbopackOptions,
  nextConfig: NextConfig,
  phase: string
): NextConfig {
  // A spread of a function gives an empty object, with no error.
  if (typeof nextConfig === 'function') {
    throw new TypeError(
      `${PLUGIN_NAME}: with cssExtraction: 'carrier', give the Next.js config as an object, not as a function. Call this plugin inside your config function.`
    );
  }

  const userRules = nextConfig.turbopack?.rules;
  const sameGlob = userRules?.[TRANSFORMABLE_GLOB];

  // The plugin can run two times over the same config.
  if (sameGlob !== undefined && hasStyleXLoader(sameGlob)) {
    return nextConfig;
  }

  const loaderOptions = carrierLoaderOptions(pluginOptions, nextConfig, phase);
  const stylexRule: TurbopackRuleConfigItem = {
    // Turbopack reads the pattern in its own process, so a module that the
    // loader would only return costs no message to a loader process.
    condition: {
      content: selectionPattern(
        withStylexImports(pluginOptions.rsOptions ?? {}, pluginOptions.stylexImports)
      ),
    },
    loaders: [createStyleXLoader(serializeLoaderOptions(loaderOptions))],
  };

  return {
    ...nextConfig,
    turbopack: {
      ...nextConfig.turbopack,
      // Turbopack applies every rule that matches, in this order, and gives each
      // rule the output of the one before it. StyleX must read the source that
      // the user wrote, so its rule is the first one.
      rules: {
        [TRANSFORMABLE_GLOB]: stylexRule,
        ...userRules,
        ...(sameGlob && { [TRANSFORMABLE_GLOB]: [stylexRule, sameGlob].flat() }),
      },
    },
  };
}

/** The form of a Next.js config that gets the phase, such as a build. */
type NextConfigFunction = (phase: string) => NextConfig;

/**
 * Adds StyleX to a Next.js config for Turbopack.
 *
 * With `cssExtraction: 'carrier'` the result is a function, because a build and
 * the dev server need different loader options, and Next.js gives the phase
 * only to a function. Make this plugin the outermost one in that case: a plugin
 * around it that expects an object loses the config.
 */
function withStyleX(
  pluginOptions: StyleXTurbopackOptions & { cssExtraction: 'carrier' }
): (nextConfig?: NextConfig) => NextConfigFunction;
function withStyleX(
  pluginOptions?: StyleXTurbopackOptions & { cssExtraction?: 'postcss' }
): (nextConfig?: NextConfig) => NextConfig;
// For a value that is known only when the config runs.
function withStyleX(
  pluginOptions?: StyleXTurbopackOptions
): (nextConfig?: NextConfig) => NextConfig | NextConfigFunction;
function withStyleX(
  pluginOptions?: StyleXTurbopackOptions
): (nextConfig?: NextConfig) => NextConfig | NextConfigFunction {
  const options = pluginOptions ?? {};
  const { cssExtraction = 'postcss' } = options;

  switch (cssExtraction) {
    case 'postcss': {
      return withPostcssSetup(options);
    }
    case 'carrier': {
      return (nextConfig = {}) =>
        phase =>
          // `next start` compiles nothing, and the source files can be absent there.
          phase === PHASE_PRODUCTION_SERVER
            ? nextConfig
            : withCarrierSetup(options, nextConfig, phase);
    }
    default: {
      throw new Error(
        `${PLUGIN_NAME}: cssExtraction must be 'postcss' or 'carrier', but it is '${String(cssExtraction)}'.`
      );
    }
  }
}

export default withStyleX;

exportAsCommonJs(typeof module === 'undefined' ? undefined : module, withStyleX);
