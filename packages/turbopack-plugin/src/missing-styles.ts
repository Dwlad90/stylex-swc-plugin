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

import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { escapeRegExp } from '@stylexswc/plugin-shared/regexp';
import type { StyleXRule } from '@stylexswc/rs-compiler';

import {
  SHARED_ENTRIES,
  filesFrom,
  firstStylesheetsOf,
  outputReader,
  pagesOf,
  stylesheetsIn,
} from './build-output';
import type { OutputFile, ReadOutput } from './build-output';
import { compiledRulesWithout, memoDirectory } from './compile-memo';
import { writeFileAtomic } from './generated-files';

/** What the loader of the carrier stylesheet put into the sheet. */
interface SheetRecord {
  /** The absolute path of each module in the rules graph. */
  files: string[];
  /**
   * The key of each rule, which is usually a class name. The text of the rule has it, and
   * the compiled code of a module that uses the rule has it too.
   */
  keys: string[];
}

export interface BuildDirectories {
  /** Where the loaders keep their files: the `distDir` of the loader options. */
  stateDir: string;
  /** Where Next.js wrote the output of the build. */
  outputDir: string;
}

export interface MissingStyles {
  /** Whether one page or more has the carrier stylesheet. */
  hasCarrier: boolean;
  /** The absolute path of each module whose styles are in no stylesheet, sorted. */
  files: string[];
  /**
   * The name of each page that uses styles of the carrier stylesheet and does not have it,
   * sorted. Empty if no page has the stylesheet.
   */
  pages: string[];
}

const sheetRecordOf = (stateDir: string): string =>
  path.join(memoDirectory(stateDir), 'sheet.json');

/**
 * The keys that the text of the rules has. A constant has no text, and its key can be a usual
 * word, such as `primary`.
 */
const keysInText = (rules: readonly StyleXRule[]): Set<string> =>
  new Set(rules.filter(([key, { ltr }]) => ltr.includes(key)).map(([key]) => key));

/**
 * Saves what is in the stylesheet. An error stops the build, because the check would use
 * the record of an older build.
 */
export function saveSheetRecord(
  stateDir: string,
  files: Iterable<string>,
  rules: readonly StyleXRule[]
): void {
  const record: SheetRecord = { files: Array.from(files), keys: Array.from(keysInText(rules)) };

  mkdirSync(memoDirectory(stateDir), { recursive: true });
  writeFileAtomic(sheetRecordOf(stateDir), JSON.stringify(record));
}

/** Gives `undefined` if no loader made the stylesheet. */
function readSheetRecord(stateDir: string): SheetRecord | undefined {
  try {
    return JSON.parse(readFileSync(sheetRecordOf(stateDir), 'utf8')) as SheetRecord;
  } catch {
    return undefined;
  }
}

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

  return file => {
    const answer = answers.get(file) ?? new Set(file.text.match(pattern));

    answers.set(file, answer);

    return answer;
  };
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

  return stylesheets => {
    const id = stylesheets.join('\n');
    const answer = answers.get(id) ?? search(stylesheets);

    answers.set(id, answer);

    return answer;
  };
}

/** A module that is not in the sheet, and its keys that the sheet does not have. */
interface Suspect {
  file: string;
  keys: string[];
}

/** Finds the modules that have rules that the sheet does not have. */
function suspectsOf(stateDir: string, sheet: SheetRecord | undefined): Suspect[] {
  // Lightning CSS can remove a rule that is not correct, so the output alone is not enough.
  const keysInSheet = new Set(sheet?.keys);

  return compiledRulesWithout(stateDir, sheet?.files ?? [])
    .map(({ file, rules }) => ({
      file,
      keys: Array.from(keysInText(rules)).filter(key => !keysInSheet.has(key)),
    }))
    .filter(({ keys }) => keys.length > 0);
}

/** The path of each suspect that has one of the keys, sorted. */
function filesWith(suspects: readonly Suspect[], keys: ReadonlySet<string>): string[] {
  const files = suspects
    .filter(suspect => suspect.keys.some(key => keys.has(key)))
    .map(({ file }) => file)
    .sort();
  // A module with a new name has the same styles as its old entry. A module that a rule of
  // the user makes is never on the disk, so it stays if there is no other one.
  const filesOnDisk = files.filter(file => existsSync(file));

  return filesOnDisk.length > 0 ? filesOnDisk : files;
}

/**
 * Finds the styles that the pages of a build use and do not have.
 *
 * The memo can also have a module that is not in the application now, and Turbopack can
 * remove a style that nobody uses. A style is thus missing only if a script of the last
 * build has its key.
 *
 * @returns `undefined` if the output has the sheet, but no page has it. A new version of
 * Next.js can change its manifests, and an error would then stop a correct build.
 */
export function findMissingStyles({
  stateDir,
  outputDir,
}: BuildDirectories): MissingStyles | undefined {
  const record = readSheetRecord(stateDir);
  const read = outputReader(outputDir);
  const pages = pagesOf(outputDir);
  const keysOfRecord = record?.keys ?? [];
  const hasSheet = sheetSearch(read, keysOfRecord);
  const barePages =
    record === undefined ? pages : pages.filter(page => !hasSheet(firstStylesheetsOf(read, page)));
  const hasCarrier = barePages.length < pages.length;
  const sheet = hasCarrier ? record : undefined;

  if (!hasCarrier && keysOfRecord.length > 0 && hasSheet(stylesheetsIn(outputDir))) {
    return undefined;
  }

  const suspects = suspectsOf(stateDir, sheet);
  // If no page has the sheet, the message is not about single pages.
  const pagesToCheck = sheet === undefined || sheet.keys.length === 0 ? [] : barePages;

  // Many builds stop here and do not search the scripts.
  if (suspects.length === 0 && pagesToCheck.length === 0) {
    return { hasCarrier, files: [], pages: [] };
  }

  const suspectKeys = new Set(suspects.flatMap(({ keys }) => keys));
  const keysIn = keySearch([...suspectKeys, ...(sheet?.keys ?? [])]);
  const hasSheetKey = (keys: ReadonlySet<string>): boolean =>
    Array.from(keys).some(key => !suspectKeys.has(key));
  const allEntries = [...pages.flatMap(({ entries }) => entries), ...SHARED_ENTRIES];

  return {
    hasCarrier,
    files:
      suspects.length === 0
        ? []
        : filesWith(suspects, missingKeysOf(filesFrom(read, allEntries), keysIn)),
    pages: pagesToCheck
      .filter(({ entries }) => hasSheetKey(missingKeysOf(filesFrom(read, entries), keysIn)))
      .map(({ name }) => name)
      .sort(),
  };
}
