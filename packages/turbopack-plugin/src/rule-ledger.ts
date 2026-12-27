/**
 * The rule ledger: the rules of each module on disk, which the ledger transport uses
 * in dev. The JavaScript loader writes an entry for each module that it compiles, and
 * the loader of the carrier stylesheet reads all entries.
 *
 * This file loads no compiler, because a Next.js config reads it.
 */

import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

import { writeConstantAsText } from '@stylexswc/plugin-shared/rules-json';
import type { StyleXRule } from '@stylexswc/rs-compiler';

import { fileStateOf, readIfPresent } from './file-state';
import {
  ID_NAME,
  createGeneratedDirectory,
  entryNameOf,
  isEntryName,
  savedIdIn,
  stateDirectory,
  writeFileAtomic,
  writeGeneratedFile,
} from './generated-files';
import { isListOfNames } from './utils';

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
}

const ledgerDirectory = (stateDir: string): string => stateDirectory(stateDir, 'ledger');

const isStoredEntry = (value: unknown): value is StoredEntry =>
  typeof value === 'object' &&
  value !== null &&
  'file' in value &&
  typeof value.file === 'string' &&
  'wasOnDisk' in value &&
  typeof value.wasOnDisk === 'boolean' &&
  'rules' in value &&
  Array.isArray(value.rules) &&
  value.rules.every(Array.isArray) &&
  'tokenFiles' in value &&
  isListOfNames(value.tokenFiles);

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

/** The end of each id, which tells the project of the ledger. */
const idEndOf = (projectDir: string): string => ` ${projectDir}`;

const ledgerIdFileOf = (stateDir: string): string => path.join(ledgerDirectory(stateDir), ID_NAME);

/**
 * Writes the id of the ledger into the watched file. A ledger with no id gets a new one.
 *
 * @returns Whether the id is new.
 */
function shareId(ledger: RuleLedger): boolean {
  const ledgerIdFile = ledgerIdFileOf(ledger.stateDir);
  const savedId = savedIdIn(ledgerIdFile);
  const projectDir = projectDirOf(ledger);
  const id = savedId ?? `${randomUUID()}${idEndOf(projectDir)}`;

  createGeneratedDirectory(projectDir);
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
 * Deletes a ledger that came with a copy of a different project. The paths in it can still
 * exist, and the stylesheet would then have the token values of that project.
 */
function removeCopiedLedger(projectDir: string, stateDir: string): void {
  const id = savedIdIn(ledgerIdFileOf(stateDir));

  if (id !== undefined && !id.endsWith(idEndOf(projectDir))) {
    rmSync(ledgerDirectory(stateDir), { recursive: true, force: true, maxRetries: 5 });
  }
}

/** Opens the ledger of a project, or makes a new one if there is none. */
export function openLedger(projectDir: string, stateDir: string): RuleLedger {
  const changeStamp = path.join(createGeneratedDirectory(projectDir), STAMP_NAME);
  const ledger = { stateDir, changeStamp };

  removeCopiedLedger(projectDir, stateDir);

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
 * Saves what a module gives to the stylesheet. If that is the same as before, it
 * writes nothing, so an edit that changes no style does not make the stylesheet again.
 */
export function recordEntry(ledger: RuleLedger, entry: LedgerEntry): void {
  // This is first. If a write fails, no entry is saved, so the next run is a full one.
  recoverLostLedger(ledger);

  const directory = ledgerDirectory(ledger.stateDir);
  const file = path.join(directory, entryNameOf(entry.file));
  const isEmpty = entry.rules.length === 0 && entry.tokenFiles.length === 0;
  const savedText = readIfPresent(file);
  // Turbopack can run a loader on the old text of a module that was deleted just before.
  const wasOnDisk =
    existsSync(entry.file) || (savedText !== undefined && parseEntry(file, savedText).wasOnDisk);
  const text = isEmpty
    ? undefined
    : JSON.stringify({ ...entry, wasOnDisk } satisfies StoredEntry, writeConstantAsText);

  if (savedText === text) {
    return;
  }

  if (text === undefined) {
    rmSync(file, { force: true });
  } else {
    mkdirSync(directory, { recursive: true });
    writeFileAtomic(file, text);
  }

  // The stamp is last, so the loader that it starts can read the new entry.
  renewStamp(ledger);
}

interface CachedEntry {
  readonly version: string;
  readonly entry: SavedEntry;
}

/**
 * The entries that this process read before, by path. Each new rule makes the stylesheet
 * again, and usually one entry is new.
 */
const cachedEntries = new Map<string, CachedEntry>();

function readEntry(file: string): SavedEntry | undefined {
  const state = fileStateOf(file);

  if (state === undefined) {
    return undefined;
  }

  const cached = cachedEntries.get(file);

  if (cached?.version === state.version) {
    return cached.entry;
  }

  const text = readIfPresent(file);

  if (text === undefined) {
    return undefined;
  }

  const entry = { ...parseEntry(file, text), savedAt: state.changeTime };

  // If the file changed after the check, the next check gives a different version.
  cachedEntries.set(file, { version: state.version, entry });

  return entry;
}

/** Reads all entries. Read the change stamp before, so that no later change is lost. */
export function readEntries(stateDir: string): SavedEntry[] {
  const directory = ledgerDirectory(stateDir);
  let names: string[];

  try {
    names = readdirSync(directory);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      // No module with styles is compiled yet.
      return [];
    }

    throw error;
  }

  const files = new Set(names.filter(isEntryName).map(name => path.join(directory, name)));

  for (const file of cachedEntries.keys()) {
    if (!files.has(file)) {
      cachedEntries.delete(file);
    }
  }

  // A different loader can remove an entry at the same time.
  return Array.from(files).flatMap(file => readEntry(file) ?? []);
}

function parseEntry(file: string, text: string): StoredEntry {
  let entry: unknown;
  let cause: unknown;

  try {
    entry = JSON.parse(text);
  } catch (error) {
    cause = error;
  }

  if (isStoredEntry(entry)) {
    return entry;
  }

  // Without this entry, some styles would be absent with no message.
  throw new Error(
    `StyleX cannot read its saved file ${file}. Stop the dev server, delete the output directory of Next.js, and start again.`,
    { cause }
  );
}
