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

/** The ledger that a config gives to the loaders. */
export interface OpenLedger extends RuleLedger {
  /**
   * A new text for each new ledger. No loader uses it. Turbopack keeps the result of a
   * loader on the disk until its options change, and a ledger can be lost while that cache
   * stays. The new id then runs each loader again, and each one writes its entry.
   */
  readonly ledgerId: string;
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

/** Writes a new change stamp into a project, and returns its path. */
function writeStamp(projectDir: string): string {
  // The user can delete the directory while the server runs.
  const changeStamp = path.join(createGeneratedDirectory(projectDir), STAMP_NAME);

  writeGeneratedFile(changeStamp, randomUUID());

  return changeStamp;
}

/**
 * Makes the change stamp of a project, and returns its path. It keeps a stamp that
 * exists, because a new text makes the stylesheet again.
 *
 * If the last process stopped after it wrote an entry and before it wrote the stamp, the
 * ledger is newer than the stamp. The stylesheet then does not have that entry, so the
 * stamp gets a new text.
 */
function createChangeStamp(projectDir: string, distDir: string): string {
  const changeStamp = path.join(createGeneratedDirectory(projectDir), STAMP_NAME);
  const stampTime = fileStateOf(changeStamp)?.changeTime;
  // The time of a directory changes when a file in it is written or removed.
  const ledgerTime = fileStateOf(ledgerDirectory(distDir))?.changeTime ?? 0;

  return stampTime === undefined || ledgerTime > stampTime ? writeStamp(projectDir) : changeStamp;
}

/**
 * Reads the id of the ledger, or gives the ledger a new one. A loader makes the directory
 * again if it was deleted, but not the id, so an incomplete ledger gets a new id too.
 */
function readOrCreateId(distDir: string): string {
  const file = path.join(ledgerDirectory(distDir), ID_NAME);
  const savedId = readIfPresent(file);

  // The file can be empty if the system stopped during the write.
  if (savedId) {
    return savedId;
  }

  const id = randomUUID();

  // Next.js can read the config in two processes together, for example when the server
  // starts soon after a stop. One id is then not on the disk. The next start runs each
  // loader one more time, and no style is lost.
  writeGeneratedFile(file, id);

  return id;
}

/** Opens the ledger of a project, or makes a new one if there is none. */
export function openLedger(projectDir: string, distDir: string): OpenLedger {
  // The id is first, because it makes the ledger newer than the stamp.
  const ledgerId = readOrCreateId(distDir);

  return { distDir, changeStamp: createChangeStamp(projectDir, distDir), ledgerId };
}

/**
 * Saves what a module gives to the stylesheet. If that is the same as before, it
 * writes nothing, so an edit that changes no style does not make the stylesheet again.
 */
export function recordEntry({ distDir, changeStamp }: RuleLedger, entry: LedgerEntry): void {
  const directory = ledgerDirectory(distDir);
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
  writeStamp(path.dirname(path.dirname(changeStamp)));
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
