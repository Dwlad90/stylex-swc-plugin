/**
 * The rule ledger: the rules of each module on disk, which the ledger transport uses
 * in dev. The JavaScript loader writes an entry for each module that it compiles, and
 * the loader of the carrier stylesheet reads all entries.
 *
 * This file loads no compiler, because a Next.js config reads it.
 */

import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, utimesSync } from 'node:fs';
import path from 'node:path';

import { writeConstantAsText } from '@stylexswc/plugin-shared/rules-json';
import type { StyleXRule } from '@stylexswc/rs-compiler';

import { fileStateOf, hasErrorCode, readIfPresent } from './file-state';
import {
  ID_NAME,
  createGeneratedDirectory,
  entryNameOf,
  hashOf,
  ignoreDiskError,
  isEntryName,
  removeState,
  savedIdIn,
  stateDirectory,
  writeFileAtomic,
  writeGeneratedFile,
} from './generated-files';
import type { CompileOptions } from './types';
import { isListOfTexts, isObject } from './utils';

const STAMP_NAME = 'stamp';

/** What one module gives to the stylesheet. */
export interface LedgerEntry {
  /** The absolute path of the module. */
  readonly file: string;
  readonly rules: readonly StyleXRule[];
  /**
   * The token files that the module imports. Turbopack drops an import that is not
   * used after the compile, and then no loader runs on the token file.
   */
  readonly tokenFiles: readonly string[];
  /**
   * The hash of the source text that gave the rules. If the user restores an old text, Turbopack
   * can use its cache and run no loader, and the entry is then from a different text.
   */
  readonly source: string;
}

interface StoredEntry extends LedgerEntry {
  /**
   * Whether `file` was on the disk at some time. A rule of the user can make a module with
   * a new name from a different file, for example `icon.svg.js` from `icon.svg`.
   */
  readonly wasOnDisk: boolean;
}

export interface SavedEntry extends StoredEntry {
  /** When the entry was written, as `mtimeMs`. */
  readonly savedAt: number;
}

export interface RuleLedger {
  /** The directory of the generated state. */
  readonly stateDir: string;
  /**
   * The absolute path of the change stamp. This file gets a new text when an entry
   * changes. Turbopack does not watch the ledger, but it watches this file.
   */
  readonly changeStamp: string;
  /** The hash of the options that made the rules. */
  readonly optionsHash: string;
}

const ledgerDirectory = (stateDir: string): string => stateDirectory(stateDir, 'ledger');

const isStoredEntry = (value: unknown): value is StoredEntry =>
  isObject(value) &&
  typeof value.file === 'string' &&
  typeof value.wasOnDisk === 'boolean' &&
  Array.isArray(value.rules) &&
  value.rules.every(Array.isArray) &&
  isListOfTexts(value.tokenFiles) &&
  typeof value.source === 'string';

/** The directory of the project, which has the generated files. */
export const projectDirOf = ({ changeStamp }: Pick<RuleLedger, 'changeStamp'>): string =>
  path.dirname(path.dirname(changeStamp));

/** Writes a new text into the change stamp. */
function renewStamp(ledger: RuleLedger): void {
  // The user can delete the directory while the server runs.
  createGeneratedDirectory(projectDirOf(ledger));
  writeGeneratedFile(ledger.changeStamp, randomUUID());
}

/**
 * The file that has the id of the ledger and that the loader of each module must watch.
 *
 * Turbopack keeps the result of a loader until something that the loader watches changes,
 * and does not see that the ledger is deleted. The ledger thus has its own copy of the id.
 * If that copy is lost, this file gets a new id, so each loader runs again and writes its
 * entry again.
 */
export const watchedIdFileOf = ({ changeStamp }: RuleLedger): string =>
  path.join(path.dirname(changeStamp), ID_NAME);

/** The end of each id, which tells the options and the project of the ledger. */
const idEndOf = (ledger: RuleLedger): string => ` ${ledger.optionsHash} ${projectDirOf(ledger)}`;

const ledgerIdFileOf = (stateDir: string): string => path.join(ledgerDirectory(stateDir), ID_NAME);

/**
 * Writes the id of the ledger into the watched file. A ledger with no id gets a new one.
 *
 * @returns Whether the id is new.
 */
function shareId(ledger: RuleLedger): boolean {
  const ledgerIdFile = ledgerIdFileOf(ledger.stateDir);
  const savedId = savedIdIn(ledgerIdFile);
  const id = savedId ?? `${randomUUID()}${idEndOf(ledger)}`;

  createGeneratedDirectory(projectDirOf(ledger));
  // The ledger is last. If the process stops between the two writes, the ledger has no id,
  // and the next check corrects that. If two processes do this together, the two files can
  // have different ids. The next start then runs each loader one more time.
  writeGeneratedFile(watchedIdFileOf(ledger), id);
  writeGeneratedFile(ledgerIdFile, id);

  return savedId === undefined;
}

/**
 * Runs the loader of each module again if the ledger was deleted while the server runs. If
 * only the watched file was deleted, it gets the same id again.
 *
 * This does not compare the two copies of the id. A server with a different output
 * directory can write its id into the watched file, and each new rule would then run all
 * loaders of both servers.
 */
export function recoverLostLedger(ledger: RuleLedger): void {
  if (
    savedIdIn(ledgerIdFileOf(ledger.stateDir)) === undefined ||
    !existsSync(watchedIdFileOf(ledger))
  ) {
    shareId(ledger);
  }
}

/**
 * Deletes a ledger with rules that this server must not use.
 *
 * It can come with a copy of a different project. The paths in it can still exist, and the
 * stylesheet would then have the token values of that project. It can also be from different
 * options or a different version of the compiler, which can give one class name a different
 * rule. The new ledger has a new id, so each loader writes its entry again, also if the user
 * restores old options and Turbopack has the old results in its cache.
 *
 * Entries with no id are foreign too. They remain if the process stops during this removal, and
 * nothing tells which options made them.
 */
function removeForeignLedger(ledger: RuleLedger): void {
  const directory = ledgerDirectory(ledger.stateDir);
  let hasEntries = false;

  // A different process can make a new ledger now. It writes the id first, so this reads it last.
  // If the process deletes the ledger, Windows can refuse the read, and the start must not stop.
  // If the disk always refuses it, the loader of the stylesheet gives the error.
  ignoreDiskError(() => {
    hasEntries = entryNamesIn(directory).length > 0;
  });

  const id = savedIdIn(ledgerIdFileOf(ledger.stateDir));
  const isForeign = id === undefined ? hasEntries : !id.endsWith(idEndOf(ledger));

  if (isForeign) {
    removeState(directory);
  }
}

/**
 * The hash of the options. A value that JSON cannot hold gives an empty text, because the
 * Next.js config stops after this with an error that names the problem.
 */
function optionsHashOf(options: CompileOptions): string {
  try {
    return hashOf(options);
  } catch {
    return '';
  }
}

/**
 * Opens the ledger of a project, or makes a new one if there is none.
 *
 * @param options - Each option that changes the rules of a module.
 */
export function openLedger(
  projectDir: string,
  stateDir: string,
  options: CompileOptions
): RuleLedger {
  const changeStamp = path.join(createGeneratedDirectory(projectDir), STAMP_NAME);
  const ledger = { stateDir, changeStamp, optionsHash: optionsHashOf(options) };

  removeForeignLedger(ledger);

  const isNew = shareId(ledger);
  const stampTime = fileStateOf(changeStamp)?.changeTime;
  // The time of a directory changes when a file in it is written or removed.
  const ledgerTime = fileStateOf(ledgerDirectory(stateDir))?.changeTime ?? 0;

  // A new text makes the stylesheet again, so a stamp that is good stays. If the last
  // process stopped after it wrote an entry and before it wrote the stamp, the ledger is
  // newer, and the stylesheet does not have that entry.
  if (isNew || stampTime === undefined || ledgerTime > stampTime) {
    renewStamp(ledger);
  }

  return ledger;
}

/**
 * Saves what a module gives to the stylesheet. If that is the same as before, the change stamp
 * stays, so an edit that changes no style does not make the stylesheet again.
 */
export function recordEntry(ledger: RuleLedger, entry: LedgerEntry): void {
  // This is first. If a write fails, no entry is saved, so the next run is a full one.
  recoverLostLedger(ledger);

  const directory = ledgerDirectory(ledger.stateDir);
  const file = path.join(directory, entryNameOf(entry.file));
  const savedText = readIfPresent(file);

  // Many modules only use the styles of other modules. But an entry that lost its rules stays,
  // because its hash shows when the text with the rules is back.
  if (savedText === undefined && entry.rules.length === 0 && entry.tokenFiles.length === 0) {
    return;
  }

  // The new entry replaces a damaged one.
  const saved = storedEntryIn(savedText);
  // Turbopack can run a loader on the old text of a module that was deleted just before.
  const wasOnDisk = existsSync(entry.file) || saved?.wasOnDisk === true;
  const textWith = (source: string): string =>
    JSON.stringify({ ...entry, wasOnDisk, source } satisfies StoredEntry, writeConstantAsText);
  const text = textWith(entry.source);

  if (savedText === text) {
    return;
  }

  mkdirSync(directory, { recursive: true });

  const timeBefore = fileStateOf(directory)?.changeTime;

  writeFileAtomic(file, text);

  if (saved === undefined || savedText !== textWith(saved.source)) {
    // The stamp is last, so the loader that it starts can read the new entry.
    renewStamp(ledger);
  } else if (timeBefore !== undefined) {
    // Only the hash of the source is new. The next start must not find a ledger that is newer
    // than the stamp, because it would then make the stylesheet again.
    ignoreDiskError(() => {
      utimesSync(directory, new Date(), timeBefore / 1000);
    });
  }
}

/** Without the entry, some styles would be absent with no message. */
const unreadableEntryError = (file: string, cause?: unknown): Error =>
  new Error(
    `StyleX cannot read its saved file ${file}. Stop the dev server, delete the output directory of Next.js, and start again.`,
    { cause }
  );

interface CachedEntry {
  readonly version: string;
  readonly entry: SavedEntry;
}

/**
 * The entries that this process read before, by path. Each new rule makes the stylesheet
 * again, and usually one entry is new.
 */
const cachedEntries = new Map<string, CachedEntry>();

function readLedgerEntry(file: string): SavedEntry | undefined {
  const state = fileStateOf(file);

  if (state === undefined) {
    return undefined;
  }

  const cached = cachedEntries.get(file);

  if (cached?.version === state.version) {
    return cached.entry;
  }

  let stored: StoredEntry | undefined;

  try {
    stored = storedEntryIn(readFileSync(file, 'utf8'));
  } catch (error) {
    // A different loader can remove the ledger at the same time.
    if (hasErrorCode(error, 'ENOENT')) {
      return undefined;
    }

    throw unreadableEntryError(file, error);
  }

  if (stored === undefined) {
    throw unreadableEntryError(file);
  }

  const entry = { ...stored, savedAt: state.changeTime };

  // If the file changed after the check, the next check gives a different version.
  cachedEntries.set(file, { version: state.version, entry });

  return entry;
}

/** The entries on the disk. If there is no directory, no module with styles is compiled yet. */
function entryNamesIn(directory: string): string[] {
  try {
    return readdirSync(directory).filter(isEntryName);
  } catch (error) {
    if (hasErrorCode(error, 'ENOENT')) {
      return [];
    }

    throw error;
  }
}

/** When a loader last wrote or removed an entry. A ledger with no entry has no time. */
export function lastEntryTimeOf(stateDir: string): number | undefined {
  const directory = ledgerDirectory(stateDir);

  return entryNamesIn(directory).length === 0 ? undefined : fileStateOf(directory)?.changeTime;
}

/** Reads all entries. Read the change stamp before, so that no later change is lost. */
export function readEntries(stateDir: string): SavedEntry[] {
  const directory = ledgerDirectory(stateDir);
  const files = new Set(entryNamesIn(directory).map(name => path.join(directory, name)));

  for (const file of cachedEntries.keys()) {
    if (!files.has(file)) {
      cachedEntries.delete(file);
    }
  }

  // A different loader can remove an entry at the same time.
  return Array.from(files).flatMap(file => readLedgerEntry(file) ?? []);
}

/** Gives the entry in a text, or `undefined` if the text is absent or damaged. */
function storedEntryIn(text = ''): StoredEntry | undefined {
  try {
    const entry: unknown = JSON.parse(text);

    return isStoredEntry(entry) ? entry : undefined;
  } catch {
    return undefined;
  }
}
