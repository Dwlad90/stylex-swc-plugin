/**
 * The rule ledger: the rules of each module on disk, which the ledger transport uses
 * in dev. The JavaScript loader writes an entry for each module that it compiles, and
 * the loader of the carrier stylesheet reads all entries.
 *
 * This file loads no compiler, because a Next.js config reads it.
 */

import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

import type { StyleXRule } from '@stylexswc/rs-compiler';

import {
  createGeneratedDirectory,
  readIfPresent,
  stateDirectory,
  writeFileAtomic,
  writeGeneratedFile,
} from './generated-files';

const STAMP_NAME = 'stamp';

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

const isLedgerEntry = (value: unknown): value is LedgerEntry =>
  typeof value === 'object' &&
  value !== null &&
  'file' in value &&
  typeof value.file === 'string' &&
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
 */
export function createChangeStamp(projectDir: string): string {
  const changeStamp = path.join(createGeneratedDirectory(projectDir), STAMP_NAME);

  return readIfPresent(changeStamp) === undefined ? writeStamp(projectDir) : changeStamp;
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
  const text = isEmpty ? undefined : JSON.stringify(entry);

  if (readIfPresent(file) === text) {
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
  /** Changes with each write, because a write makes a new file. */
  version: string;
  entry: LedgerEntry;
}

/**
 * The entries that this process read before, by path. Each new rule makes the stylesheet
 * again, and usually one entry is new. A check of a file is much faster than a read.
 */
const cachedEntries = new Map<string, CachedEntry>();

function readEntry(file: string): LedgerEntry | undefined {
  const stats = statSync(file, { throwIfNoEntry: false });

  if (stats === undefined) {
    return undefined;
  }

  const version = `${stats.ino} ${stats.mtimeMs} ${stats.size}`;
  const cached = cachedEntries.get(file);

  if (cached?.version === version) {
    return cached.entry;
  }

  const text = readIfPresent(file);

  if (text === undefined) {
    return undefined;
  }

  const entry = parseEntry(file, text);

  // If the file changed after the check, the next check gives a different version.
  cachedEntries.set(file, { version, entry });

  return entry;
}

/** Reads all entries. Read the change stamp before, so that no later change is lost. */
export function readEntries(distDir: string): LedgerEntry[] {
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

function parseEntry(file: string, text: string): LedgerEntry {
  let entry: unknown;
  let cause: unknown;

  try {
    entry = JSON.parse(text);
  } catch (error) {
    cause = error;
  }

  if (isLedgerEntry(entry)) {
    return entry;
  }

  // Without this entry, some styles would be absent with no message.
  throw new Error(
    `StyleX cannot read its saved file ${file}. Stop the dev server, delete the output directory of Next.js, and start again.`,
    { cause }
  );
}
