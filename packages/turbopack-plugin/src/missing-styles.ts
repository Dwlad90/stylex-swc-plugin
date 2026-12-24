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

import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { escapeRegExp } from '@stylexswc/plugin-shared/regexp';
import type { StyleXRule } from '@stylexswc/rs-compiler';

import { compiledRulesWithout, memoDirectory } from './compile-memo';
import type { CompiledRules } from './compile-memo';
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
  /** Whether the output has the carrier stylesheet. */
  hasCarrier: boolean;
  /** The absolute path of each module whose styles are missing, sorted. */
  files: string[];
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

/** The text of each file in the output with this extension, one at a time. */
function* textsIn(outputDir: string, directories: string[], extension: string): Generator<string> {
  for (const directory of directories.map(name => path.join(outputDir, name))) {
    if (!existsSync(directory)) {
      continue;
    }

    for (const file of readdirSync(directory, { recursive: true, withFileTypes: true })) {
      if (file.isFile() && file.name.endsWith(extension)) {
        yield readFileSync(path.join(file.parentPath, file.name), 'utf8');
      }
    }
  }
}

/** The keys that the scripts of the server or of the browser use. */
function keysInScripts(outputDir: string, keys: ReadonlySet<string>): Set<string> {
  // One key can be the start of a different one, thus the checks at both ends. One pattern
  // for all keys is much faster than a search for each key.
  const pattern = new RegExp(
    `(?<!${KEY_CHARACTERS})(?:${Array.from(keys, escapeRegExp).join('|')})(?!${KEY_CHARACTERS})`,
    'g'
  );
  const found = new Set<string>();

  for (const text of textsIn(outputDir, ['server', 'static'], '.js')) {
    for (const [key] of text.matchAll(pattern)) {
      found.add(key);
    }
  }

  return found;
}

/**
 * Tells whether the stylesheets of the output have the content of the carrier stylesheet.
 *
 * A package can bring its own stylesheet with some of the same rules, and a plugin of the
 * user can remove some rules. Most of the keys must thus be there, and not one or all.
 */
function hasContentOf({ keys }: SheetRecord, wordsInCss: ReadonlySet<string>): boolean {
  return keys.filter(key => wordsInCss.has(key)).length >= keys.length / 2;
}

/**
 * Gives the modules whose styles are missing in the output, or `undefined` if there are
 * none.
 *
 * The memo can also have a module that is not in the application now, and Turbopack can
 * remove a style that nobody uses. A style is thus missing only if a script in the output
 * has its key.
 */
export function findMissingStyles({
  stateDir,
  outputDir,
}: BuildDirectories): MissingStyles | undefined {
  const word = new RegExp(`${KEY_CHARACTERS}+`, 'g');
  const wordsInCss = new Set<string>();

  for (const text of textsIn(outputDir, ['static'], '.css')) {
    for (const [found] of text.matchAll(word)) {
      wordsInCss.add(found);
    }
  }

  const record = readSheetRecord(stateDir);
  const sheet = record !== undefined && hasContentOf(record, wordsInCss) ? record : undefined;
  // Lightning CSS can remove a rule that is not correct, so the output alone is not enough.
  const keysInSheet = new Set(sheet?.keys);
  const missingKeysOf = ({ rules }: CompiledRules): string[] =>
    Array.from(keysInText(rules)).filter(key => !keysInSheet.has(key) && !wordsInCss.has(key));

  const suspects = compiledRulesWithout(stateDir, sheet?.files ?? [])
    .map(compiled => ({ file: compiled.file, keys: missingKeysOf(compiled) }))
    .filter(({ keys }) => keys.length > 0);

  // Most builds stop here and do not read the scripts.
  if (suspects.length === 0) {
    return undefined;
  }

  const usedKeys = keysInScripts(outputDir, new Set(suspects.flatMap(({ keys }) => keys)));
  const files = suspects
    .filter(({ keys }) => keys.some(key => usedKeys.has(key)))
    .map(({ file }) => file)
    .sort();

  if (files.length === 0) {
    return undefined;
  }

  // A module with a new name has the same styles as its old entry. A module that a rule of
  // the user makes is never on the disk, so it stays if there is no other one.
  const filesOnDisk = files.filter(file => existsSync(file));

  return {
    hasCarrier: sheet !== undefined,
    files: filesOnDisk.length > 0 ? filesOnDisk : files,
  };
}
