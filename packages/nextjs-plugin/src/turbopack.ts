import path from 'node:path';

import { exportAsCommonJs } from '@stylexswc/plugin-shared/cjs-interop';
import { INCLUDE_EXTENSIONS } from '@stylexswc/plugin-shared/constants';
import { selectionPattern, withStylexImports } from '@stylexswc/plugin-shared/module-selection';
import { escapeRegExp, writeRegExpAsJson } from '@stylexswc/plugin-shared/regexp';
import type { StyleXOptions } from '@stylexswc/rs-compiler';
import type { StyleXTurbopackLoaderOptions } from '@stylexswc/turbopack-plugin/loader';
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_INFO,
  PHASE_PRODUCTION_SERVER,
  PHASE_TEST,
} from 'next/constants';
import type {
  NextConfig,
  TurbopackLoaderItem,
  TurbopackLoaderOptions,
  TurbopackRuleConfigItem,
} from 'next/dist/server/config-shared';

import { checkStylesAfterCompile, warnWithoutSheet } from './missing-styles';
import {
  assertCarrierSetup,
  assertNoLostValues,
  assertOneOf,
  assertWritable,
  warnAboutLostValues,
  warnAboutUnusedOptions,
} from './option-checks';
import {
  warnAboutOtherBundlers,
  warnAboutPostcssPlugin,
  warnAboutWebpackFunction,
} from './project-checks';
import { PLUGIN_NAME, loadCarrierSetup, resolveCarrierSetup } from './turbopack-options';
import type { StyleXPostcssSetupOptions, StyleXTurbopackOptions } from './turbopack-options';
import {
  CARRIER_SETUP_LOADERS,
  LOADER_NAME,
  addStyleXLoader,
  placeStyleXRule,
} from './turbopack-rules';
import { noteTurbopackEntry } from './used-entries';

export type { CSSTransformer } from '@stylexswc/plugin-shared';
export type { StyleXPostcssSetupOptions, StyleXTurbopackOptions } from './turbopack-options';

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
 * The `_app` file of the Pages Router, in `pages` or `src/pages`. With `pageExtensions`,
 * its name can be `_app.page.tsx`.
 */
const PAGES_APP_GLOB = '_app.*';
const PAGES_APP_PATH = /(?:^|\/)pages\/_app(?:\.\w+)*\.[cm]?[jt]sx?$/;

/**
 * The compiled files of Next.js, which have no StyleX. The dev tools are one large file with the
 * text `sx:`, so the pattern for the content selects it.
 */
const NEXT_FILES = /(?:^|\/)node_modules\/next\/dist\//;

/**
 * Writes the options of a loader as JSON text. The loader makes each RegExp again from this form.
 * `assertWritable` refuses a value of the user that JSON cannot hold.
 */
const serializeLoaderOptions = (options: object): string =>
  JSON.stringify(options, writeRegExpAsJson);

/** Makes one loader entry from the options that `serializeLoaderOptions` wrote. */
const createStyleXLoader = (serializedOptions: string, loader: string): TurbopackLoaderItem => ({
  loader,
  options: JSON.parse(serializedOptions) as TurbopackLoaderOptions,
});

/**
 * Gives the hashes of the SWC plugins to the loader, and also to the PostCSS plugin. Turbopack
 * keeps the result of each, and the two results must come from one version of a plugin.
 */
function watchSwcPlugins(plugins: StyleXOptions['swcPlugins']): string[] | undefined {
  // Without a plugin, this setup does not load the modules of the carrier setup.
  if (!plugins?.length) {
    return undefined;
  }

  const { hashSwcPlugins, recordSwcPlugins } = loadCarrierSetup();
  const projectDir = process.cwd();
  const hashes = hashSwcPlugins(plugins, projectDir);

  if (hashes !== undefined) {
    recordSwcPlugins(hashes, projectDir);
  }

  return hashes;
}

/** The setup in which `@stylexswc/postcss-plugin` makes the stylesheet. */
function withPostcssSetup(
  {
    rsOptions,
    stylexImports,
    loaderOrder = 'first',
  }: Pick<StyleXTurbopackOptions, 'rsOptions' | 'stylexImports' | 'loaderOrder'>,
  nextConfig: NextConfig
): NextConfig {
  warnAboutWebpackFunction(nextConfig);

  // Only the options that the loader reads. Turbopack runs each loader again
  // when its options change, so a different option must not be here.
  const serializedOptions = serializeLoaderOptions({
    rsOptions,
    stylexImports,
    swcPluginHashes: watchSwcPlugins(rsOptions?.swcPlugins),
  } satisfies StyleXTurbopackLoaderOptions);

  return {
    ...nextConfig,
    webpack: warnAboutOtherBundlers(nextConfig.webpack),
    turbopack: {
      ...nextConfig.turbopack,
      // Reading the text again gives each rule its own deep copy, so a change
      // to the options of one rule cannot reach another.
      rules: addStyleXLoader(
        nextConfig.turbopack?.rules,
        () => createStyleXLoader(serializedOptions, LOADER_NAME),
        loaderOrder
      ),
    },
  };
}

/** Makes a loader entry of the carrier setup. */
const createCarrierSetupLoader = (
  options: object,
  name: keyof typeof CARRIER_SETUP_LOADERS
): TurbopackLoaderItem =>
  createStyleXLoader(serializeLoaderOptions(options), CARRIER_SETUP_LOADERS[name]);

/** The setup in which the loaders of this plugin make the stylesheet. */
function withCarrierSetup(
  pluginOptions: StyleXTurbopackOptions,
  nextConfig: NextConfig,
  phase: string
): NextConfig {
  assertCarrierSetup(pluginOptions);
  warnAboutWebpackFunction(nextConfig);
  warnAboutPostcssPlugin(process.cwd());

  const { moduleLoader, carrierFileName, carrierLoader } = resolveCarrierSetup(
    pluginOptions,
    nextConfig,
    phase
  );

  if (moduleLoader.transport === 'ledger') {
    warnWithoutSheet(moduleLoader.stateDir, pluginOptions);
  }

  const moduleRule: TurbopackRuleConfigItem = {
    // Turbopack reads the pattern in its own process, so a module that the
    // loader would only return costs no message to a loader process.
    condition: {
      all: [
        {
          content: selectionPattern(
            withStylexImports(pluginOptions.rsOptions ?? {}, pluginOptions.stylexImports)
          ),
        },
        { not: { path: NEXT_FILES } },
      ],
    },
    loaders: [createCarrierSetupLoader(moduleLoader, 'module')],
  };
  const carrierRule: TurbopackRuleConfigItem = {
    condition: { path: new RegExp(`(?:^|/)${escapeRegExp(carrierFileName)}$`) },
    loaders: [createCarrierSetupLoader(carrierLoader, 'carrier')],
  };

  // StyleX must read the source that the user wrote, so its rules are before the rules of
  // the user. Each call puts its rule in the first place, so the last call is the first rule.
  let rules = nextConfig.turbopack?.rules ?? {};

  rules = placeStyleXRule(rules, TRANSFORMABLE_GLOB, moduleRule, 'first');
  rules = placeStyleXRule(
    rules,
    `*.{${path.extname(carrierFileName).slice(1)}}`,
    carrierRule,
    'first'
  );

  if (phase === PHASE_DEVELOPMENT_SERVER) {
    // This rule only adds code to the end of the file, and it is before the StyleX rule
    // because Turbopack does not join the source maps of two rules.
    const pagesAppRule: TurbopackRuleConfigItem = {
      condition: { path: PAGES_APP_PATH },
      loaders: [
        // A new version runs the loader again, also if the package has the same path.
        createCarrierSetupLoader({ pluginVersion: moduleLoader.pluginVersion }, 'pagesApp'),
      ],
    };

    rules = placeStyleXRule(rules, PAGES_APP_GLOB, pagesAppRule, 'first');
  }

  return {
    ...nextConfig,
    webpack: warnAboutOtherBundlers(nextConfig.webpack),
    // In dev, the stylesheet has only the modules that are compiled so far.
    ...(moduleLoader.transport === 'graph' && {
      compiler: checkStylesAfterCompile(nextConfig.compiler, pluginOptions, moduleLoader.stateDir),
    }),
    turbopack: { ...nextConfig.turbopack, rules },
  };
}

/** The form of a Next.js config that gets the phase, such as a build. */
type NextConfigFunction = (phase: string) => NextConfig;

/**
 * Makes a copy of the function fail. A different plugin that expects an object copies the config,
 * and the copy of a function has no property and gives no error. Next.js calls the function, and
 * reads no property of it that has this name.
 */
const refuseCopy = (config: NextConfigFunction): NextConfigFunction =>
  Object.defineProperty(config, 'stylexConfigIsAFunction', {
    enumerable: true,
    get() {
      throw new TypeError(
        `${PLUGIN_NAME}: with cssExtraction: 'carrier', this plugin gives a function, and a different plugin reads it as an object. Make this plugin the outermost one: withStyleX(options)(withOtherPlugin(config)).`
      );
    },
  });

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
  pluginOptions?: StyleXPostcssSetupOptions
): (nextConfig?: NextConfig) => NextConfig;
// For a value that is known only when the config runs.
function withStyleX(
  pluginOptions?: StyleXTurbopackOptions
): (nextConfig?: NextConfig) => NextConfig | NextConfigFunction;
// The same as the second one. `Parameters` and `ReturnType` read only the last one, and they must
// give the types of the default setup.
function withStyleX(
  pluginOptions?: StyleXPostcssSetupOptions
): (nextConfig?: NextConfig) => NextConfig;
function withStyleX(
  pluginOptions?: StyleXTurbopackOptions | StyleXPostcssSetupOptions
): (nextConfig?: NextConfig) => NextConfig | NextConfigFunction {
  noteTurbopackEntry();

  const options = pluginOptions ?? {};
  const {
    cssExtraction = 'postcss',
    loaderOrder,
    rsOptions,
    stylexImports,
    useCSSLayers,
    extractionPackages,
  } = options;

  assertOneOf('cssExtraction', cssExtraction, ['postcss', 'carrier']);
  assertOneOf('loaderOrder', loaderOrder, ['first', 'last']);

  if (options.cssExtraction !== 'carrier') {
    warnAboutLostValues({ rsOptions, stylexImports });
    assertWritable({ rsOptions, stylexImports });
    warnAboutUnusedOptions(options);

    return (nextConfig = {}) => withPostcssSetup(options, nextConfig);
  }

  const loaderOptions = { rsOptions, stylexImports, useCSSLayers, extractionPackages };

  assertNoLostValues(loaderOptions);
  assertWritable(loaderOptions);

  return (nextConfig = {}) => {
    // A spread of a function gives an empty object, with no error. In a phase that
    // compiles nothing, Next.js would get the function in the place of the config.
    if (typeof nextConfig === 'function') {
      throw new TypeError(
        `${PLUGIN_NAME}: with cssExtraction: 'carrier', give the Next.js config as an object, not as a function. If your config is a function, write: phase => withStyleX(options)(config(phase))(phase).`
      );
    }

    return refuseCopy(phase =>
      PHASES_WITHOUT_COMPILE.has(phase) ? nextConfig : withCarrierSetup(options, nextConfig, phase)
    );
  };
}

export default withStyleX;

exportAsCommonJs(typeof module === 'undefined' ? undefined : module, withStyleX);
