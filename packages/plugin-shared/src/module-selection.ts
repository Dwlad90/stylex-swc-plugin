/**
 * Which modules a bundler plugin hands to the compiler.
 *
 * Every plugin runs this scan over the module source before it pays for a
 * compile. The answer must be the same in all of them, so it lives here
 * rather than in each plugin.
 *
 * Kept in its own module — and out of the package entry — so a plugin can pull
 * it in without also loading the plugin core and its webpack dependencies.
 */

import { inspect } from 'node:util';

import { memoized } from './memoized';
import { escapeRegExp } from './regexp';

/**
 * An import source as any plugin may carry it: a bare specifier, or a pair of
 * the source it comes `from` and the name it is imported `as`.
 *
 * Both fields are optional here because the plugins disagree: the compiler
 * options declare both, while the PostCSS plugin option lets `as` be left out.
 */
export type ModuleImportSource = string | { from?: string; as?: string };

/**
 * The `sxPropName` option: the name of the `sx` shorthand prop, or `false` to
 * disable the feature. Absent means the compiler default, `sx`.
 */
export type SxPropNameOption = string | false;

/** What the scan needs to know about the resolved plugin options. */
export interface ModuleSelectionOptions {
  /** The import sources configured on top of the built-in ones. */
  readonly importSources?: readonly ModuleImportSource[];
  /** The `sx` shorthand prop name, as the user configured it. */
  readonly sxPropName?: SxPropNameOption;
}

/**
 * The text that finds the import sources the compiler always recognises.
 *
 * The compiler adds the configured sources to `stylex` and `@stylexjs/stylex`;
 * it does not replace them. The scan must do the same. If it read the
 * configured list alone, adding a custom source would drop every module that
 * imports `@stylexjs/stylex`. Both names contain `stylex`, so one search finds
 * either.
 */
const BUILT_IN_IMPORT_SOURCE_TEXT = 'stylex';

/**
 * The prop name the compiler uses when the option is left out.
 *
 * The scan runs before the compiler sees the module, so it must resolve the
 * absent option itself. Keep this value equal to the compiler default: if the
 * two disagree, the scan drops modules the compiler would have transformed.
 */
const DEFAULT_SX_PROP_NAME = 'sx';

/**
 * Reads the `from` field out of an import source that arrived as JSON text.
 *
 * Some hosts pass the options through a serialising layer, which turns an
 * object import source into its own JSON text. Searching the module for that
 * text would never match, so the specifier is read out of it instead.
 *
 * Returns `undefined` when the text is not JSON carrying a string `from`;
 * the caller then falls back to the plain substring scan.
 */
function readSerializedFrom(text: string): string | undefined {
  if (!text.trimStart().startsWith('{')) {
    return undefined;
  }

  try {
    const parsed: unknown = JSON.parse(text);

    if (typeof parsed === 'object' && parsed !== null && 'from' in parsed) {
      const { from } = parsed;

      if (typeof from === 'string') {
        return from.trim();
      }
    }
  } catch {
    // Not valid JSON. The plain substring scan still applies.
  }

  return undefined;
}

/**
 * The two memos below are for the scan, which runs once for every module in the
 * project, while what it reads out of the plugin options does not depend on the
 * module. The keys are plugin options, so a build holds one entry per configured
 * value. A caller of the published `shouldProcessSource` that derived a key per
 * module would grow a memo without bound; no plugin here does.
 */

/** Search texts already read, keyed by the specifier they came from. */
const importSourceTexts = new Map<string, string>();

/** The text to search a module for, given one specifier. */
function importSourceText(importSource: string): string {
  return memoized(importSourceTexts, importSource, readImportSourceText);
}

/**
 * Reads one specifier into the text to search a module for.
 *
 * This costs a parse when the specifier arrived as JSON text, which is why the
 * answer is kept.
 */
function readImportSourceText(importSource: string): string {
  return readSerializedFrom(importSource) ?? importSource.trim();
}

/** The two options that can give the import sources. The scan does not know which one did. */
const IMPORT_SOURCES_OPTION = 'importSources or stylexImports';

/**
 * The import sources of the options. A JavaScript config has no type check, and a wrong
 * value would give an error that does not name the option.
 */
function importSourcesOf({
  importSources,
}: ModuleSelectionOptions): NonNullable<ModuleSelectionOptions['importSources']> {
  const sources: unknown = importSources ?? [];

  if (!Array.isArray(sources)) {
    throw new TypeError(
      `${IMPORT_SOURCES_OPTION} must be an array, but it is ${inspect(sources)}.`
    );
  }

  return sources;
}

/**
 * The texts to search a module for, given one import source.
 *
 * A missing or blank name gives no text. It would otherwise match every module
 * and turn one misconfigured entry into a full-project compile. The webpack and
 * Turbopack loaders used to search the module for the text `undefined` when an
 * import source left `as` out, which had the same effect on a smaller scale.
 *
 * Each text is trimmed, because a padded specifier names the same module.
 */
function searchTexts(importSource: ModuleImportSource): string[] {
  if (typeof importSource !== 'string' && (typeof importSource !== 'object' || !importSource)) {
    throw new TypeError(
      `${IMPORT_SOURCES_OPTION} can have only texts and objects, but it has ${inspect(importSource)}.`
    );
  }

  const names =
    typeof importSource === 'string'
      ? [importSourceText(importSource)]
      : [importSource.as, importSource.from];

  return names.flatMap(name => (typeof name === 'string' && name.trim()) || []);
}

/**
 * Patterns already built, keyed by prop name.
 *
 * A build can run two plugins with two different names, which is why this
 * keeps an entry for each rather than only the last.
 */
const sxPropPatterns = new Map<string, RegExp>();

/** The characters that continue an identifier, as the content of a class. */
const WORD_CHARACTERS = '\\p{ID_Continue}$';

/** White space in JavaScript. The `\s` of Rust does not have the byte order mark. */
const WHITE_SPACE = '[\\s\\uFEFF]';

/** A pattern matching the prop name, built once per configured name. */
function sxPropPattern(name: string): RegExp {
  return memoized(sxPropPatterns, name, buildSxPropPattern);
}

/**
 * A pattern matching the prop name in a prop-like position.
 *
 * The name occurs in two shapes, and the compiler transforms both. Bare, the
 * name is followed by `=`, `:`, `,` or `}`: the attribute `sx={...}`, the
 * property `sx: ...`, the shorthand `{ sx }` and the shorthand before further
 * properties, `{ sx, ... }`. A single `=` is required, because a JSX attribute
 * value always opens with `{` or a quote: that drops the arrow `sx => ...` and
 * the comparison `sx === other`, which any module with a variable of that name
 * holds. Quoted, the name is wrapped in matching quotes and followed by `:` or
 * `,`, with an optional `]` between: the string key `"sx": ...`, the computed
 * key `["sx"]: ...` that a minifier writes, and the Solid.js attribute call
 * `_$setAttribute(el, "sx", ...)`.
 *
 * A bare name must also start a word. Without that, every identifier that ends
 * with the name matches too: with the default name, `import { jsx } from
 * "react/jsx-runtime"` matches on `jsx }`, which selects almost every module
 * a build step has already compiled. A quoted name needs no such guard, because
 * the opening quote already ends the identifier before it.
 *
 * The name is escaped, so a name carrying pattern metacharacters matches
 * itself instead of corrupting the pattern.
 *
 * One known limit: the compiler reads a key after the escape sequences in it
 * are decoded, while this reads the text as written. A key spelled `"\x73x"`
 * is therefore transformed but not matched. No common tool writes a key that
 * way, and a pattern cannot decode text, so the gap is accepted.
 */
function buildSxPropPattern(name: string): RegExp {
  return new RegExp(sxPropText(name, `(?<![${WORD_CHARACTERS}])`), 'u');
}

/**
 * The text of the pattern above.
 *
 * It has no lookahead and no back reference, because the fast engine of
 * Turbopack has none. `wordStart` is the one part that differs between the
 * engines: see {@link selectionPattern}.
 */
function sxPropText(name: string, wordStart: string): string {
  const escaped = escapeRegExp(name);
  const spaces = `${WHITE_SPACE}*`;
  const bare = `${wordStart}${escaped}${spaces}(?:=(?:[^=>]|$)|[:,}])`;
  // The closing quote must match the opening one, so `"sx\`` is not a mention.
  // The `]` sits inside the optional group with the space run that follows it,
  // so no two space runs are ever adjacent. Written as `\s*\]?\s*`, a long run
  // of spaces could be split between the two in as many ways as it is long,
  // and the scan would take minutes on one large module.
  const quotedNames = ['"', "'", '`'].map(quote => `${quote}${escaped}${quote}`).join('|');
  const quoted = `(?:${quotedNames})${spaces}(?:\\]${spaces})?[:,]`;

  return `${bare}|${quoted}`;
}

/**
 * True when the source text uses the configured `sx` prop.
 *
 * A module that only forwards the prop has no StyleX import to find, so the
 * import scan alone would drop it and leave the element unstyled. The prop
 * transform does not read the import sources, so this half stands on its own.
 *
 * Returns false when the prop is disabled, or when the name is blank and so
 * cannot be searched for; module selection is then what it was before this
 * half existed.
 */
function mentionsSxProp(sourceCode: string, sxPropName: SxPropNameOption | undefined): boolean {
  const name = searchableSxPropName(sxPropName);

  return name !== undefined && sxPropPattern(name).test(sourceCode);
}

/** The prop name to search for, or `undefined` if there is none. */
function searchableSxPropName(sxPropName: SxPropNameOption | undefined): string | undefined {
  if (sxPropName === false) {
    return undefined;
  }

  const name: unknown = sxPropName ?? DEFAULT_SX_PROP_NAME;

  if (typeof name !== 'string') {
    throw new TypeError(`sxPropName must be a text or false, but it is ${inspect(name)}.`);
  }

  return name.trim() === '' ? undefined : name;
}

/**
 * Folds the `stylexImports` plugin option into the compiler options.
 *
 * The webpack-family plugins and the Turbopack loader take import sources in
 * two options: `stylexImports`, and `rsOptions.importSources`, which wins. The
 * compiler reads only the second. Hand the result to both the scan and the
 * compiler: when the scan read `stylexImports` apart from the compiler
 * options, the two disagreed, and a module the compiler recognises was
 * skipped.
 *
 * @param rsOptions the compiler options, as the user configured them
 * @param stylexImports the `stylexImports` plugin option
 */
export function withStylexImports<T extends ModuleSelectionOptions>(
  rsOptions: T,
  stylexImports: T['importSources']
): T {
  return { ...rsOptions, importSources: rsOptions.importSources ?? stylexImports };
}

/**
 * Decide whether a module source is worth handing to the compiler.
 *
 * This is a text scan, not a parse: a mention inside a string or a comment
 * counts. The trade is deliberate. A false positive costs one compile that
 * produces unchanged output, while a false negative costs a silently
 * unstyled element.
 *
 * @param sourceCode the module source, as text
 * @param options the resolved plugin options
 */
export function shouldProcessSource(sourceCode: string, options: ModuleSelectionOptions): boolean {
  // The import half answers first, because a substring sweep is the cheaper of
  // the two. The built-in sources are searched before the configured ones.
  const mentionsAnyImportSource =
    sourceCode.includes(BUILT_IN_IMPORT_SOURCE_TEXT) ||
    importSourcesOf(options).some(importSource =>
      searchTexts(importSource).some(text => sourceCode.includes(text))
    );

  return mentionsAnyImportSource || mentionsSxProp(sourceCode, options.sxPropName);
}

/**
 * The answer of {@link shouldProcessSource} as one pattern, for a bundler that
 * selects modules in its own process. Turbopack does this with the `content`
 * condition of a rule, and Rspack 2.3 and later with the `codeFilter` of a loader.
 *
 * The regular expressions of Rust have no lookbehind, and Turbopack reads a
 * pattern that needs one with a much slower engine. So a word start is written
 * as the character before the word, or the start of the text. Both forms match
 * the same modules. `shouldProcessSource` keeps the lookbehind, because V8 is
 * several times slower with the other form.
 */
export function selectionPattern(options: ModuleSelectionOptions): RegExp {
  const texts = [BUILT_IN_IMPORT_SOURCE_TEXT, ...importSourcesOf(options).flatMap(searchTexts)].map(
    escapeRegExp
  );
  const sxName = searchableSxPropName(options.sxPropName);

  if (sxName !== undefined) {
    texts.push(sxPropText(sxName, `(?:^|[^${WORD_CHARACTERS}])`));
  }

  return new RegExp(texts.join('|'), 'u');
}
