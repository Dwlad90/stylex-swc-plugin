/**
 * Finds the styles that a page uses and that no stylesheet of a build has.
 *
 * This runs after the compile. It compares the modules that the loaders compiled with the
 * modules in the carrier stylesheet, and compiles nothing. The result must be the same
 * with a warm cache, when no loader runs, so it uses only the output of the build and the
 * files that the loaders keep beside the compile memo.
 *
 * This file loads no compiler, because a Next.js config reads it.
 */

import { memoized } from '@stylexswc/plugin-shared/memoized';
import { escapeRegExp } from '@stylexswc/plugin-shared/regexp';

import {
  SHARED_ENTRIES,
  filesFrom,
  firstStylesheetsOf,
  outputReader,
  pagesOf,
  stylesheetsIn,
} from './build-output';
import type { OutputFile, ReadOutput } from './build-output';
import { compiledRulesWithout } from './compile-memo';
import { UnreadableFileError } from './file-state';
import { keysInText, readSheetRecord } from './sheet-record';
import type { SavedSheetRecord } from './sheet-record';

export interface BuildDirectories {
  /** Where the loaders keep their files: the `stateDir` of the loader options. */
  readonly stateDir: string;
  /** Where Next.js wrote the output of the build. */
  readonly outputDir: string;
}

/** The answer of the check. */
export type MissingStyles =
  | {
      /**
       * The check cannot read the output. A new version of Next.js can change its files, and
       * an error would then stop a correct build.
       */
      readonly kind: 'unknown-output';
      /** Absent if the output has the sheet, but no page seems to have it. */
      readonly cause?: Error;
    }
  | {
      /** No page has the carrier stylesheet. */
      readonly kind: 'no-sheet';
      /** The absolute path of each module whose styles a page uses, sorted. */
      readonly files: readonly string[];
    }
  | {
      /** One page or more has the carrier stylesheet. */
      readonly kind: 'checked';
      /** The absolute path of each module whose styles are in no stylesheet, sorted. */
      readonly files: readonly string[];
      /**
       * The name of each page that uses styles of the carrier stylesheet and does not have
       * it, sorted.
       */
      readonly pages: readonly string[];
    };

/**
 * The characters of a key, for a pattern. `classNamePrefix` can have a letter that is not in
 * ASCII, which CSS and JavaScript permit in a name.
 */
const KEY_CHARACTERS = '[\\w\\u0080-\\uffff-]';

/** Gives the keys that a file has. */
type KeysIn = (file: OutputFile) => ReadonlySet<string>;

/** Makes a function that searches a file for some keys, and each file only one time. */
function keySearch(keys: readonly string[]): KeysIn {
  // One key can be the start of a different one, thus the checks at both ends. One pattern
  // for all keys is much faster than a search for each key.
  const pattern = new RegExp(
    `(?<!${KEY_CHARACTERS})(?:${keys.map(escapeRegExp).join('|')})(?!${KEY_CHARACTERS})`,
    'g'
  );
  const answers = new Map<OutputFile, ReadonlySet<string>>();

  return file => memoized(answers, file, ({ text }) => new Set(text.match(pattern)));
}

/** The keys that the scripts of some files have, and that no stylesheet of them has. */
function missingKeysOf(files: readonly OutputFile[], keysIn: KeysIn): Set<string> {
  const missing = new Set<string>();

  for (const file of files) {
    if (!file.isStylesheet) {
      for (const key of keysIn(file)) {
        missing.add(key);
      }
    }
  }

  for (const file of files) {
    if (file.isStylesheet) {
      for (const key of keysIn(file)) {
        missing.delete(key);
      }
    }
  }

  return missing;
}

/**
 * Makes a function that tells whether some stylesheets have the content of the sheet.
 *
 * A package can bring its own stylesheet with some of the same rules, and a plugin of the
 * user can remove some rules. Most of the keys must thus be there, and not one or all.
 */
function sheetSearch(
  read: ReadOutput,
  keys: readonly string[]
): (stylesheets: readonly string[]) => boolean {
  const keysIn = keySearch(keys);
  /** Most pages have the same stylesheets. */
  const answers = new Map<string, boolean>();

  const search = (stylesheets: readonly string[]): boolean => {
    const files = stylesheets.map(read).filter(file => file !== undefined);
    const found = new Set(files.flatMap(file => [...keysIn(file)]));

    // A sheet with no rule also makes a file.
    return files.length > 0 && found.size >= keys.length / 2;
  };

  return stylesheets => memoized(answers, stylesheets.join('\n'), () => search(stylesheets));
}

/** A module, and its keys that the sheet does not have. */
interface Suspect {
  readonly file: string;
  readonly keys: readonly string[];
}

/**
 * Finds the modules that have rules that the sheet does not have. A module of the sheet can be
 * one of them, if it changed during the build.
 */
function suspectsOf(stateDir: string, sheet: SavedSheetRecord | undefined): Suspect[] {
  // Lightning CSS can remove a rule that is not correct, so the output alone is not enough.
  const keysInSheet = new Set(sheet?.keys);

  return compiledRulesWithout(stateDir, sheet)
    .map(({ file, rules }) => ({
      file,
      keys: Array.from(keysInText(rules)).filter(key => !keysInSheet.has(key)),
    }))
    .filter(({ keys }) => keys.length > 0);
}

/** The path of each suspect that has one of the keys, sorted. */
const filesWith = (suspects: readonly Suspect[], keys: ReadonlySet<string>): string[] =>
  suspects
    .filter(suspect => suspect.keys.some(key => keys.has(key)))
    .map(({ file }) => file)
    .sort();

function checkOutput({ stateDir, outputDir }: BuildDirectories): MissingStyles {
  const record = readSheetRecord(stateDir);
  const read = outputReader(outputDir);
  const pages = pagesOf(outputDir);
  const keysOfRecord = record?.keys ?? [];
  const hasSheet = sheetSearch(read, keysOfRecord);
  const barePages =
    record === undefined ? pages : pages.filter(page => !hasSheet(firstStylesheetsOf(read, page)));
  const sheet = barePages.length < pages.length ? record : undefined;

  if (sheet === undefined && keysOfRecord.length > 0 && hasSheet(stylesheetsIn(outputDir))) {
    return { kind: 'unknown-output' };
  }

  const suspects = suspectsOf(stateDir, sheet);
  // If no page has the sheet, the message is not about single pages.
  const pagesToCheck = sheet === undefined || sheet.keys.length === 0 ? [] : barePages;
  const suspectKeys = new Set(suspects.flatMap(({ keys }) => keys));
  const keysIn = keySearch([...suspectKeys, ...(sheet?.keys ?? [])]);

  /** Many builds have no suspect, and do not search the scripts. */
  const findFiles = (): string[] => {
    const allEntries = [...pages.flatMap(({ entries }) => entries), ...SHARED_ENTRIES];

    return suspects.length === 0
      ? []
      : filesWith(suspects, missingKeysOf(filesFrom(read, allEntries), keysIn));
  };

  if (sheet === undefined) {
    return { kind: 'no-sheet', files: findFiles() };
  }

  const hasSheetKey = (keys: ReadonlySet<string>): boolean =>
    Array.from(keys).some(key => !suspectKeys.has(key));

  return {
    kind: 'checked',
    files: findFiles(),
    pages: pagesToCheck
      .filter(({ entries }) => hasSheetKey(missingKeysOf(filesFrom(read, entries), keysIn)))
      .map(({ name }) => name)
      .sort(),
  };
}

/**
 * Finds the styles that the pages of a build use and do not have.
 *
 * The memo can also have a module that is not in the application now, and Turbopack can
 * remove a style that nobody uses. A style is thus missing only if a script of the last
 * build has its key.
 */
export function findMissingStyles(directories: BuildDirectories): MissingStyles {
  try {
    return checkOutput(directories);
  } catch (error) {
    if (error instanceof UnreadableFileError) {
      return { kind: 'unknown-output', cause: error };
    }

    throw error;
  }
}
