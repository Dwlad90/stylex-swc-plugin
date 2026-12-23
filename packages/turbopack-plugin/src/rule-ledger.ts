/**
 * The rule ledger: the rules of each module on disk, which the ledger transport uses
 * in dev. The JavaScript loader writes an entry for each module that it compiles, and
 * the loader of the carrier stylesheet reads all entries.
 *
 * This file loads no compiler, because a Next.js config reads it.
 */

import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

import type { StyleXRule } from '@stylexswc/rs-compiler';

import { fileStateOf, readIfPresent } from './file-state';
import {
  createGeneratedDirectory,
  stateDirectory,
  writeFileAtomic,
  writeGeneratedFile,
} from './generated-files';

const STAMP_NAME = 'stamp';
const ID_NAME = 'id';

/** What one module gives to the stylesheet. */
export interface LedgerEntry {
  /** The absolute path of the module. */
  file: string;
  rules: readonly StyleXRule[];
  /**
   * The token files that the module imports. Turbopack drops an import that is not
   * used after the compile, and then no loader runs on the token file.
   */
  tokenFiles: readonly string[];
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
  distDir: string;
  /**
   * The absolute path of the change stamp. This file gets a new text when an entry
   * changes. Turbopack does not watch the ledger, but it watches this file.
   */
  changeStamp: string;
}

const ledgerDirectory = (distDir: string): string => stateDirectory(distDir, 'ledger');

const isStoredEntry = (value: unknown): value is StoredEntry =>
  typeof value === 'object' &&
  value !== null &&
  'file' in value &&
  typeof value.file === 'string' &&
  'wasOnDisk' in value &&
  typeof value.wasOnDisk === 'boolean' &&
  'rules' in value &&
  Array.isArray(value.rules) &&
  'tokenFiles' in value &&
  Array.isArray(value.tokenFiles);

const projectDirOf = (changeStamp: string): string => path.dirname(path.dirname(changeStamp));

/** Writes a new text into the change stamp. */
function renewStamp(changeStamp: string): void {
  // The user can delete the directory while the server runs.
  createGeneratedDirectory(projectDirOf(changeStamp));
  writeGeneratedFile(changeStamp, randomUUID());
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

const ledgerIdFileOf = (distDir: string): string => path.join(ledgerDirectory(distDir), ID_NAME);

/**
 * Writes the id of the ledger into the watched file. A ledger with no id gets a new one.
 *
 * @returns Whether the id is new.
 */
function shareId(ledger: RuleLedger): boolean {
  const ledgerIdFile = ledgerIdFileOf(ledger.distDir);
  // The file can be empty if the system stopped during the write.
  const savedId = readIfPresent(ledgerIdFile);
  const id = savedId || randomUUID();

  createGeneratedDirectory(projectDirOf(ledger.changeStamp));
  // The ledger is last. If the process stops between the two writes, the ledger has no id,
  // and the next check corrects that. If two processes do this together, the two files can
  // have different ids. The next start then runs each loader one more time.
  writeGeneratedFile(watchedIdFileOf(ledger), id);
  writeGeneratedFile(ledgerIdFile, id);

  return !savedId;
}

/**
 * Runs the loader of each module again if the ledger was deleted while the server runs.
 *
 * This does not compare the two copies of the id. A server with a different output
 * directory can write its id into the watched file, and each new rule would then run all
 * loaders of both servers.
 */
export function recoverLostLedger(ledger: RuleLedger): void {
  if (!readIfPresent(ledgerIdFileOf(ledger.distDir))) {
    shareId(ledger);
  }
}

/** Opens the ledger of a project, or makes a new one if there is none. */
export function openLedger(projectDir: string, distDir: string): RuleLedger {
  const changeStamp = path.join(createGeneratedDirectory(projectDir), STAMP_NAME);
  const ledger = { distDir, changeStamp };
  const isNew = shareId(ledger);
  const stampTime = fileStateOf(changeStamp)?.changeTime;
  // The time of a directory changes when a file in it is written or removed.
  const ledgerTime = fileStateOf(ledgerDirectory(distDir))?.changeTime ?? 0;

  // A new text makes the stylesheet again, so a stamp that is good stays. If the last
  // process stopped after it wrote an entry and before it wrote the stamp, the ledger is
  // newer, and the stylesheet does not have that entry.
  if (isNew || stampTime === undefined || ledgerTime > stampTime) {
    renewStamp(changeStamp);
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

  const directory = ledgerDirectory(ledger.distDir);
  const name = createHash('sha256').update(entry.file).digest('hex');
  const file = path.join(directory, `${name}.json`);
  const isEmpty = entry.rules.length === 0 && entry.tokenFiles.length === 0;
  const savedText = readIfPresent(file);
  // Turbopack can run a loader on the old text of a module that was deleted just before.
  const wasOnDisk =
    existsSync(entry.file) || (savedText !== undefined && parseEntry(file, savedText).wasOnDisk);
  const text = isEmpty ? undefined : JSON.stringify({ ...entry, wasOnDisk } satisfies StoredEntry);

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
  renewStamp(ledger.changeStamp);
}

interface CachedEntry {
  version: string;
  entry: SavedEntry;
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
export function readEntries(distDir: string): SavedEntry[] {
  const directory = ledgerDirectory(distDir);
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

  const files = new Set(
    names.filter(name => name.endsWith('.json')).map(name => path.join(directory, name))
  );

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
