import path from 'path';

import type { StyleXRule } from '@stylexswc/rs-compiler';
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
import { runLoader } from './run-loader';
import type { InputCode, LoaderOutput, SourceMap, StyleXLoaderOptions } from './types';
import { stringifyRequest } from './utils';

/**
 * webpack rule transport. webpack keeps `buildInfo` with the module in its disk cache, so
 * the plugin gets the rules of a module that is not compiled again.
 *
 * Rspack does not use it: before 1.4.0 it does not keep it, and no version keeps an
 * `Infinity` in it. There, the query of the dummy import has the rules.
 */
function saveRulesOnModule(
  loader: LoaderContext<StyleXLoaderOptions>,
  stylexRules: StyleXRule[]
): void {
  if (loader._compiler && 'rspack' in loader._compiler) {
    return;
  }

  const buildInfo = (loader._module as { buildInfo?: Record<string, unknown> } | undefined)
    ?.buildInfo;

  if (buildInfo) {
    buildInfo[BUILD_INFO_STYLEX_KEY] = { resourcePath: loader.resourcePath, stylexRules };
  }
}

/**
 * The import of the virtual stylesheet with the rules of the module in its query. It brings
 * the module into the StyleX chunk, starts a hot update, and gives the rules to Rspack.
 */
function dummyImportOf(
  loader: LoaderContext<StyleXLoaderOptions>,
  stylexRules: StyleXRule[]
): string {
  const query = new URLSearchParams({
    // Relative to the root, so the identifiers and the chunk hashes are the same on each
    // machine.
    from: path.relative(loader.rootContext, loader.resourcePath),
    stylex: JSON.stringify(stylexRules, writeConstantAsText),
  });

  return `import ${stringifyRequest(loader, `${VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATH}?${query.toString()}`)};`;
}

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

  saveRulesOnModule(loader, metadata.stylex);

  const postfix = `\n${dummyImportOf(loader, metadata.stylex)}\n${LOADER_TRANSFORMED_FLAG}`;

  return [code + postfix, parsedMap];
}

export default function stylexLoader(
  this: LoaderContext<StyleXLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
): Promise<void> {
  return runLoader(this, () => transform(this, inputCode, inputSourceMap));
}
