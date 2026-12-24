import * as path from 'path';

import picomatch from 'picomatch';

import nativeBinding from '../dist/transform';

// ── Re-exports from native binding ──────────────────────────────────

export type { ImportSourceInput, StyleXMetadata, StyleXModuleResolution } from '../dist/transform';

import type {
  SourceMaps as NativeSourceMaps,
  StyleXOptions as NativeStyleXOptions,
  StyleXTransformResult as NativeStyleXTransformResult,
} from '../dist/transform';

// const enums are erased by TypeScript — provide runtime values
// so ESM consumers can import them. Typed as the native enum rather than as
// string literals: without that, `{ sourceMap: SourceMaps.False }` fails to
// typecheck, which defeats the point of exporting the values at all.
export const SourceMaps = Object.freeze({
  True: 'True',
  False: 'False',
  Inline: 'Inline',
}) as Readonly<{
  True: NativeSourceMaps;
  False: NativeSourceMaps;
  Inline: NativeSourceMaps;
}>;

export const PropertyValidationMode = Object.freeze({
  Throw: 'throw',
  Warn: 'warn',
  Silent: 'silent',
} as const);

// ── The stylesheet step ─────────────────────────────────────────────

import type { ProcessStylexRulesLayerOptions } from './process-stylex-rules/index.js';

export { processStylexRules } from './process-stylex-rules/index.js';
export type {
  ProcessStylexRulesConfig,
  ProcessStylexRulesLayerOptions,
  StyleXRule,
} from './process-stylex-rules/index.js';

// ── Extended types ──────────────────────────────────────────────────

/** StyleX compiler options (native options + TS-only fields). */
export interface StyleXOptions extends NativeStyleXOptions {
  include?: Array<string | RegExp>;
  exclude?: Array<string | RegExp>;
  inputSourceMap?: string;
  swcPlugins?: Array<[string, Record<string, unknown>]>;
}

/**
 * The result of `transform`. `imports` is absent when `include` or `exclude`
 * skips the file: the compiler does not parse it, so its imports are not known.
 */
export interface StyleXTransformResult extends Omit<NativeStyleXTransformResult, 'imports'> {
  imports?: NativeStyleXTransformResult['imports'];
}

export type UseLayersType = boolean | ProcessStylexRulesLayerOptions;

export type TransformedOptions = Partial<
  Pick<
    StyleXOptions,
    'legacyDisableLayers' | 'enableLTRRTLComments' | 'useLegacyClassnamesSort'
  > & {
    useLayers: UseLayersType;
  }
>;

/**
 * Default values for StyleX options.
 * Every field that has a sensible default is listed here.
 *
 * `maxEvaluationDepth`, `maxFoldedCharacters` and `maxFoldedEntries` are
 * deliberately absent. Each default lives in the compiler, which falls back to
 * that ceiling's environment variable before reaching for it -- so a value
 * listed here would be sent on every call and make the variable unreachable.
 */
const defaultOptions: Partial<StyleXOptions> = {
  dev: false,
  test: false,
  debug: false,
  enableFontSizePxToRem: false,
  runtimeInjection: false,
  treeshakeCompensation: false,
  enableInlinedConditionalMerge: true,
  enableLogicalStylesPolyfill: false,
  enableMinifiedKeys: true,
  enableLegacyValueFlipping: false,
  enableLTRRTLComments: false,
  legacyDisableLayers: false,
  useLegacyClassnamesSort: false,
  useRealFileForSource: true,
  inlineSourcesContent: true,
  emitSourceMapColumns: true,
  enableMediaQueryOrder: true,
  propertyValidationMode: 'silent',
  styleResolution: 'property-specificity',
  importSources: ['stylex', '@stylexjs/stylex'],
};

// ── normalizeRsOptions ──────────────────────────────────────────────

/** Strip keys whose value is `undefined` so they don't clobber defaults. */
function definedEntries(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
}

/**
 * Normalize StyleX compiler options by applying defaults and merging
 * user-provided values. Uses a spread/defaults pattern: defaults are
 * applied first, then user-provided values overlay them
 * (undefined keys skipped).
 */
export function normalizeRsOptions(options?: StyleXOptions | null): StyleXOptions {
  if (options == null) {
    throw new TypeError('Options must be an object, received null/undefined');
  }

  // Non-object input (string, number, etc.) — treat as empty options
  const inputOptions: StyleXOptions = typeof options === 'object' ? options : {};
  const definedOptions: Partial<StyleXOptions> = definedEntries(
    inputOptions as unknown as Record<string, unknown>
  );

  // Spread defaults then user values (undefined keys already stripped)
  const result: StyleXOptions = {
    ...defaultOptions,
    ...definedOptions,

    include: definedOptions.include ?? [],
    exclude: definedOptions.exclude ?? [],
    swcPlugins: definedOptions.swcPlugins ?? [],
  };

  return result;
}

// ── shouldTransformFile ─────────────────────────────────────────────

/**
 * Determine whether a file should be transformed based on include/exclude
 * patterns (glob strings or RegExp).
 */
export function shouldTransformFile(
  filePath: string,
  include?: Array<string | RegExp> | null,
  exclude?: Array<string | RegExp> | null
): boolean {
  const relativePath = path.relative(process.cwd(), filePath).split(path.sep).join('/');

  if (include && include.length > 0) {
    if (!include.some(p => matchPattern(relativePath, p))) {
      return false;
    }
  }

  if (exclude && exclude.length > 0) {
    if (exclude.some(p => matchPattern(relativePath, p))) {
      return false;
    }
  }

  return true;
}

/** Match a file path against a single pattern (glob string or RegExp). */
function matchPattern(filePath: string, pattern: string | RegExp): boolean {
  if (pattern instanceof RegExp) {
    // Reset lastIndex to avoid nondeterministic results with /g or /y flags
    pattern.lastIndex = 0;
    return pattern.test(filePath);
  }
  if (typeof pattern !== 'string' || pattern === '') {
    return false;
  }
  return picomatch.isMatch(filePath, pattern, { dot: true });
}

/**
 * Whether an angle bracket in `filename` may open a JSX element: in every
 * module but a `.ts`, `.mts` or `.cts` one, where it opens a type parameter
 * list or a type assertion instead. The same answer the native transform gives
 * (`stylex_utils::swc::syntax_for_file`), so a plugin pre-pass parses exactly
 * what the native pass then parses: the extension is read without regard to
 * case, and a name that is nothing but the extension (`.ts`, `/dir/.ts`) has
 * no extension, as `Path::extension` reads it, so it keeps JSX. Exported for
 * the test that holds the two rules together.
 */
const TYPESCRIPT_WITHOUT_JSX = /[^/\\]\.[mc]?ts$/i;

export function admitsJsx(filename: string): boolean {
  return !TYPESCRIPT_WITHOUT_JSX.test(filename);
}

/**
 * Finds a JavaScript module, by the same rule as the native transform
 * (`is_javascript_input`). An import that such a module does not use is not a type, so the
 * two passes keep it.
 */
const JAVASCRIPT_MODULE = /[^/\\]\.(?:jsx?|[mc]js)$/i;

/** The first release with each option that the pass for the SWC plugins needs. */
const OLDEST_SWC_CORE = '1.13.5';

/**
 * Loads `@swc/core`. An older release gives an error about its own options, which does not
 * tell the user what to do.
 */
function loadSwcCore(): typeof import('@swc/core') {
  // oxlint-disable-next-line typescript/no-require-imports
  const swc = require('@swc/core') as typeof import('@swc/core');

  if (swc.version.localeCompare(OLDEST_SWC_CORE, 'en', { numeric: true }) < 0) {
    throw new Error(
      `swcPlugins needs @swc/core ${OLDEST_SWC_CORE} or later. The installed version is ${swc.version}.`
    );
  }

  return swc;
}

// ── transform ───────────────────────────────────────────────────────

/**
 * Transform source code with StyleX. When `options.swcPlugins` is set,
 * SWC plugins are applied first, then the native StyleX transform runs.
 */
export function transform(
  filename: string,
  code: string,
  options: StyleXOptions
): StyleXTransformResult {
  // Apply include/exclude filter before transforming
  if (!shouldTransformFile(filename, options.include, options.exclude)) {
    return {
      code,
      metadata: { stylex: [] },
      map: undefined,
    };
  }

  let transformedCode = code;
  let inputSourceMap = options.inputSourceMap;

  if (options.swcPlugins?.length) {
    // Always request an external map: it chains `inputSourceMap` and the
    // plugins' own edits, so the positions handed to the native transform
    // keep describing the code it actually receives. The native transform
    // owns emission of the final map per `options.sourceMap` (incl. inline).
    // The intermediate map becomes the native transform's `orig`, and a
    // chained map keeps whatever `sourcesContent` it arrives with — so it has
    // to carry the authored text from here.
    const result = loadSwcCore().transformSync(transformedCode, {
      filename,
      sourceMaps: true,
      inlineSourcesContent: options.inlineSourcesContent ?? true,
      inputSourceMap,
      jsc: {
        parser: { syntax: 'typescript', tsx: admitsJsx(filename) },
        // A newer target does not keep a `using` declaration: SWC lowers it for each target.
        target: 'es2022',
        // This pass must change only what the plugins change. By default, SWC also compiles
        // JSX to `React.createElement`, but most modules do not import `React`. With the JSX
        // kept, the import of a JSX runtime looks unused, and SWC would remove it.
        transform: {
          react: { runtime: 'preserve' },
          verbatimModuleSyntax: JAVASCRIPT_MODULE.test(filename),
        },
        // Without the attributes, `import data from './data.json'` fails in Node.js.
        experimental: { plugins: options.swcPlugins, keepImportAssertions: true },
      },
    });
    transformedCode = result.code;
    if (result.map) {
      inputSourceMap = result.map;
    }
  }

  // Strip TS-only fields before passing to native transform
  const {
    swcPlugins: _swcPlugins,
    include: _include,
    exclude: _exclude,
    ...nativeOptions
  } = options;

  return nativeBinding.transform(filename, transformedCode, {
    ...nativeOptions,
    inputSourceMap,
  });
}

// ── moduleImports ───────────────────────────────────────────────────

/**
 * Lists the modules that `source` imports: each static import, each re-export, and each
 * dynamic import with a literal specifier. An import of a type is not in the list.
 *
 * For a module that does not use StyleX, this is the `imports` field of `transform`, for less
 * work: there is no StyleX transform and no output code. A syntax error throws the same error
 * as `transform`. There is no file filter, and `swcPlugins` do not run.
 */
export function moduleImports(filename: string, source: string): string[] {
  return nativeBinding.moduleImports(filename, source);
}
