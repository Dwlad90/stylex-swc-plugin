import path from 'path';

import type { LoaderContext } from 'webpack';

import { EMPTY_ON_PURPOSE_REGEXP, generateStyleXOutput } from './compile';
import {
  BUILD_INFO_STYLEX_KEY,
  LOADER_TRANSFORMED_FLAG,
  PLUGIN_NAME,
  VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATH,
} from './constants';
import { shouldProcessSource } from './module-selection';
import { writeConstantAsText } from './rules-json';
import type { InputCode, LoaderOutput, SourceMap, StyleXLoaderOptions } from './types';
import { stringifyRequest } from './utils';

function transform(
  loader: LoaderContext<StyleXLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
): LoaderOutput {
  const { rsOptions, extractCSS = true } = loader.getOptions();

  const logger = loader._compiler?.getInfrastructureLogger?.(PLUGIN_NAME);

  if (!inputCode) {
    if (!EMPTY_ON_PURPOSE_REGEXP.test(loader.resourcePath)) {
      logger?.warn(`stylex-loader: inputCode is empty for resource ${loader.resourcePath}`);
    }

    return [inputCode, inputSourceMap];
  }

  const stringifiedInputCode = typeof inputCode === 'string' ? inputCode : inputCode.toString();

  // bail out early if already transformed
  // for some reason, a module might be passed to stylex-loader more than once,
  // happened with Next.js App Router
  if (stringifiedInputCode.includes(LOADER_TRANSFORMED_FLAG)) {
    return [stringifiedInputCode, inputSourceMap];
  }

  // bail out early when the module mentions neither a StyleX import nor the
  // sx prop. The scan reads the options the compiler gets, so the two agree.
  if (!shouldProcessSource(stringifiedInputCode, rsOptions ?? {})) {
    return [stringifiedInputCode, inputSourceMap];
  }

  const { code, map, metadata } = generateStyleXOutput(
    loader.resourcePath,
    stringifiedInputCode,
    rsOptions,
    inputSourceMap,
    loader.sourceMap
  );

  let parsedMap: SourceMap = undefined;

  if (map) {
    try {
      parsedMap = typeof map === 'string' ? JSON.parse(map) : map;
    } catch (error) {
      logger?.warn(
        `stylex-loader: failed to parse map for resource ${loader.resourcePath}: ${(error as Error).message}`
      );
    }
  }

  // If metadata.stylex doesn't exist at all, we only need to return the transformed code
  if (
    !extractCSS ||
    !metadata ||
    !('stylex' in metadata) ||
    metadata.stylex == null ||
    !metadata.stylex.length
  ) {
    if (extractCSS) logger?.debug(`No stylex styles generated from ${loader.resourcePath}`);
    // The code WAS transformed — stamp the flag so a second pass through
    // the loader chain never re-transforms it.
    return [`${code}\n${LOADER_TRANSFORMED_FLAG}`, parsedMap];
  }

  logger?.debug(`Read stylex styles from ${loader.resourcePath}:`, metadata.stylex);

  // webpack rule transport: buildInfo is persisted in webpack's filesystem
  // cache alongside the module, so the plugin can re-collect rules on cached
  // rebuilds. rspack loaders don't expose a persistent `_module.buildInfo`
  // across the native boundary — there the identifier query below is the
  // transport and this write is a harmless no-op.
  const buildInfo = (loader._module as { buildInfo?: Record<string, unknown> } | undefined)
    ?.buildInfo;

  if (buildInfo) {
    buildInfo[BUILD_INFO_STYLEX_KEY] = {
      resourcePath: loader.resourcePath,
      stylexRules: metadata.stylex,
    };
  }

  // Relative to the compiler context so module identifiers (and therefore
  // chunk hashes) stay machine-independent across CI runners.
  const from = path.relative(loader.rootContext, loader.resourcePath);

  const urlParams = new URLSearchParams({
    from,
    stylex: JSON.stringify(metadata.stylex, writeConstantAsText),
  });

  // Dummy virtual import picked up by the virtual css loader: routes the
  // rules into the stylex chunk and invalidates HMR in development.
  const virtualCssRequest = stringifyRequest(
    loader,
    `${VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATH}?${urlParams.toString()}`
  );
  const postfix = `\nimport ${virtualCssRequest};\n${LOADER_TRANSFORMED_FLAG}`;

  return [code + postfix, parsedMap];
}

export default async function stylexLoader(
  this: LoaderContext<StyleXLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
): Promise<void> {
  const callback = this.async();

  let output: LoaderOutput;

  // Webpack ignores the promise of this function. An error that does not go to the callback
  // is an unhandled rejection: the process stops, or the build does not end.
  try {
    output = transform(this, inputCode, inputSourceMap);
  } catch (error) {
    return callback(error as Error);
  }

  // Not in the `try`: an error of the callback would call it a second time.
  return callback(null, ...output);
}
