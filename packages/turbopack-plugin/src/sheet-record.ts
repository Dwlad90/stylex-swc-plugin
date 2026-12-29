/**
 * The sheet record: what the loader of the carrier stylesheet put into the sheet. The check
 * for missing styles reads it after the build.
 */

import { mkdirSync } from 'node:fs';
import path from 'node:path';

import type { StyleXRule } from '@stylexswc/rs-compiler';

import { memoDirectory } from './compile-memo';
import { fileStateOf, readIfPresent } from './file-state';
import { writeFileAtomic } from './generated-files';
import { isListOfNames } from './utils';

export interface SheetRecord {
  /** The absolute path of each module in the rules graph. */
  readonly files: readonly string[];
  /**
   * The key of each rule, which is usually a class name. The text of the rule has it, and
   * the compiled code of a module that uses the rule has it too.
   */
  readonly keys: readonly string[];
}

export interface SavedSheetRecord extends SheetRecord {
  /** When the record was written, as `mtimeMs`. */
  readonly savedAt: number;
}

const sheetRecordOf = (stateDir: string): string =>
  path.join(memoDirectory(stateDir), 'sheet.json');

const isSheetRecord = (value: unknown): value is SheetRecord =>
  typeof value === 'object' &&
  value !== null &&
  'files' in value &&
  isListOfNames(value.files) &&
  'keys' in value &&
  isListOfNames(value.keys);

/**
 * The keys that the text of the rules has. A constant has no text, and its key can be a usual
 * word, such as `primary`.
 */
export const keysInText = (rules: readonly StyleXRule[]): Set<string> =>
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

/** Gives `undefined` if no loader made the stylesheet, or if the record is damaged. */
export function readSheetRecord(stateDir: string): SavedSheetRecord | undefined {
  const file = sheetRecordOf(stateDir);

  try {
    const record: unknown = JSON.parse(readIfPresent(file) ?? '');

    return isSheetRecord(record)
      ? { ...record, savedAt: fileStateOf(file)?.changeTime ?? 0 }
      : undefined;
  } catch {
    return undefined;
  }
}
