export {
  BUILD_INFO_STYLEX_KEY,
  DEFAULT_STYLEX_PACKAGES,
  INCLUDE_EXTENSIONS,
  INCLUDE_REGEXP,
  LOADER_TRANSFORMED_FLAG,
  NEXTJS_COMPILER_NAMES,
  PLUGIN_NAME,
  VIRTUAL_CSS_PATTERN,
  VIRTUAL_ENTRYPOINT_CSS_PATH,
  VIRTUAL_ENTRYPOINT_CSS_PATTERN,
  VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATH,
  VIRTUAL_STYLEX_CSS_DUMMY_IMPORT_PATTERN,
  isNextJsCompilerName,
} from './constants';
export type { NextJsCompilerName } from './constants';

export { StyleXPluginCore } from './plugin-core';
export type { RegisterStyleXRules } from './plugin-core';

export { mergeStyleXRulesInto, publishStyleXRules } from './nextjs-registry';
export type { StyleXRulesMap } from './nextjs-registry';

// Also available as `@stylexswc/plugin-shared/transformed-options`, for plugins
// that assemble a stylesheet without pulling in the plugin core.
export { toTransformedOptions } from './transformed-options';

// Also available as `@stylexswc/plugin-shared/stylesheet`, for loaders that
// build a stylesheet without pulling in the plugin core.
export { buildStylesheet } from './stylesheet';
export type { StylesheetOptions } from './stylesheet';

// Also available as `@stylexswc/plugin-shared/module-selection`, for plugins
// that want it without pulling in the plugin core.
export { shouldProcessSource, withStylexImports } from './module-selection';
export type {
  ModuleImportSource,
  ModuleSelectionOptions,
  SxPropNameOption,
} from './module-selection';

// Also available as `@stylexswc/plugin-shared/source-map-options`, for loaders
// that want it without pulling in the plugin core.
export { resolveSourceMapOptions } from './source-map-options';
export type { ResolvedSourceMapOptions } from './source-map-options';

// Also available as `@stylexswc/plugin-shared/compile`, for loaders that compile a
// module without pulling in the plugin core.
export { generateStyleXOutput } from './compile';

export { escapeRegExp } from './regexp';

export {
  buildVirtualCssPattern,
  isAllowlistedPackage,
  parseStylexRulesFromIdentifier,
  resolveLoaderPath,
  shouldProcessFile,
  stringifyRequest,
} from './utils';

export type {
  CSSTransformer,
  CacheGroupOptions,
  InputCode,
  SWCPluginRule,
  SourceMap,
  StyleXLoaderOptions,
  StyleXPluginOption,
} from './types';

import { resolveLoaderPath } from './utils';

/** Absolute path of the shared stylex-loader, resolvable by webpack/rspack. */
export const stylexLoaderPath = resolveLoaderPath('stylex-loader');

/** Absolute path of the shared virtual css loader, resolvable by webpack/rspack. */
export const stylexVirtualCssLoaderPath = resolveLoaderPath('stylex-virtual-css-loader');
