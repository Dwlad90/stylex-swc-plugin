import path from 'node:path';

import { exportAsCommonJs } from '@stylexswc/plugin-shared/cjs-interop';
import { INCLUDE_EXTENSIONS } from '@stylexswc/plugin-shared/constants';
import { selectionPattern, withStylexImports } from '@stylexswc/plugin-shared/module-selection';
import { escapeRegExp, writeRegExpAsJson } from '@stylexswc/plugin-shared/regexp';
import { RULES_QUERY } from '@stylexswc/turbopack-plugin/carrier-setup';
import { PHASE_INFO, PHASE_PRODUCTION_SERVER, PHASE_TEST } from 'next/constants';
import type {
  NextConfig,
  TurbopackLoaderItem,
  TurbopackLoaderOptions,
  TurbopackRuleConfigItem,
} from 'next/dist/server/config-shared';

import { PLUGIN_NAME, resolveCarrierSetup } from './turbopack-options';
import type { StyleXTurbopackOptions } from './turbopack-options';
import {
  CARRIER_LOADER_PATH,
  LOADER_PATH,
  PAGES_APP_LOADER_PATH,
  RULES_VARIANT_LOADER_PATH,
  addStyleXLoader,
  placeStyleXRule,
} from './turbopack-rules';

export type { StyleXTurbopackOptions } from './turbopack-options';

/**
 * One glob for all extensions that the loader transforms. It has no `/`, so
 * Turbopack compares it with the file name, in each directory. A glob with a `/`
 * is compared with the path in the project.
 */
const TRANSFORMABLE_GLOB = `*.{${INCLUDE_EXTENSIONS.join(',')}}`;

/**
 * `next start`, `next/jest` and `next info` read the config and compile nothing
 * with Turbopack. The source files can be absent there.
 */
const PHASES_WITHOUT_COMPILE = new Set<string>([PHASE_PRODUCTION_SERVER, PHASE_TEST, PHASE_INFO]);

/**
 * One glob for every file. A user can have a rule for `*`, and that rule must stay
 * in its place, so this glob has a different text.
 */
const ANY_FILE_GLOB = '{*}';

/**
 * The `_app` file of the Pages Router, in `pages` or `src/pages`. With `pageExtensions`,
 * its name can be `_app.page.tsx`.
 */
const PAGES_APP_GLOB = '_app.*';
const PAGES_APP_PATH = /(?:^|\/)pages\/_app(?:\.\w+)*\.[cm]?[jt]sx?$/;

/**
 * Writes the plugin options as JSON text.
 *
 * Next.js gives loader options to the Turbopack worker as JSON, and it refuses
 * a value that JSON cannot hold. Write the text once here, so that a bad value
 * is reported against this plugin and not much later in the build.
 */
const serializeLoaderOptions = (options: object): string => {
  try {
    // The loader makes each RegExp again from this form.
    return JSON.stringify(options, writeRegExpAsJson);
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
const createStyleXLoader = (
  serializedOptions: string,
  loader = LOADER_PATH
): TurbopackLoaderItem => ({
  loader,
  options: JSON.parse(serializedOptions) as TurbopackLoaderOptions,
});

/** The setup in which `@stylexswc/postcss-plugin` makes the stylesheet. */
const withPostcssSetup =
  ({ rsOptions, stylexImports, loaderOrder = 'first' }: StyleXTurbopackOptions) =>
  (nextConfig: NextConfig = {}): NextConfig => {
    // Only the options that the loader reads. Turbopack runs each loader again
    // when its options change, so a different option must not be here.
    const serializedOptions = serializeLoaderOptions({ rsOptions, stylexImports });

    return {
      ...nextConfig,
      turbopack: {
        ...nextConfig?.turbopack,
        // Reading the text again gives each rule its own deep copy, so a change
        // to the options of one rule cannot reach another.
        rules: addStyleXLoader(
          nextConfig?.turbopack?.rules,
          () => createStyleXLoader(serializedOptions),
          loaderOrder
        ),
      },
    };
  };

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

  const { moduleLoader, variantLoader, carrierLoader } = resolveCarrierSetup(
    pluginOptions,
    nextConfig,
    phase
  );
  const { base, ext } = path.parse(carrierLoader.carrierPath);
  const stylexRules: Array<[glob: string, rule: TurbopackRuleConfigItem]> = [
    [
      `*.{${ext.slice(1)}}`,
      {
        condition: { path: new RegExp(`(?:^|/)${escapeRegExp(base)}$`) },
        loaders: [createStyleXLoader(serializeLoaderOptions(carrierLoader), CARRIER_LOADER_PATH)],
      },
    ],
    [
      TRANSFORMABLE_GLOB,
      {
        // Turbopack reads the pattern in its own process, so a module that the
        // loader would only return costs no message to a loader process.
        condition: {
          content: selectionPattern(
            withStylexImports(pluginOptions.rsOptions ?? {}, pluginOptions.stylexImports)
          ),
        },
        loaders: [createStyleXLoader(serializeLoaderOptions(moduleLoader))],
      },
    ],
  ];

  if (variantLoader !== undefined) {
    // This rule must answer every request that has the query, and must be the
    // first one. If no rule answered, the code of the user would run in the
    // loader process. If the rule of the carrier answered, the carrier would
    // wait for itself, and the build would never end. The `type` stops the
    // rules after it.
    stylexRules.unshift([
      ANY_FILE_GLOB,
      {
        condition: { query: RULES_QUERY },
        loaders: [
          createStyleXLoader(serializeLoaderOptions(variantLoader), RULES_VARIANT_LOADER_PATH),
        ],
        type: 'ecmascript',
      },
    ]);
  } else {
    // In dev. This rule only adds code to the end of the file, and it is before the
    // StyleX rule because Turbopack does not join the source maps of two rules.
    stylexRules.unshift([
      PAGES_APP_GLOB,
      { condition: { path: PAGES_APP_PATH }, loaders: [PAGES_APP_LOADER_PATH] },
    ]);
  }

  return {
    ...nextConfig,
    turbopack: {
      ...nextConfig.turbopack,
      // StyleX must read the source that the user wrote, so its rules are before
      // the rules of the user. Each one goes to the first place, so the last one
      // that is placed is the first one that applies.
      rules: stylexRules.reduceRight(
        (rules, [glob, rule]) => placeStyleXRule(rules, glob, rule, 'first'),
        nextConfig.turbopack?.rules ?? {}
      ),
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
          PHASES_WITHOUT_COMPILE.has(phase)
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
