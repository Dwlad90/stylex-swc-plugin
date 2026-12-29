/** Writes the files that this plugin generates. */

import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { GENERATED_DIRECTORY } from '@stylexswc/plugin-shared/constants';
import { writeRegExpAsJson } from '@stylexswc/plugin-shared/regexp';

import { hasErrorCode, readIfPresent } from './file-state';

/**
 * The directory of one kind of saved state. It is in the `cache` directory, which Next.js
 * keeps between two runs and a CI can save.
 */
export const stateDirectory = (stateDir: string, name: string): string =>
  path.join(stateDir, 'cache', 'stylexswc', name);

export const hashOf = (value: unknown): string =>
  createHash('sha256').update(JSON.stringify(value, writeRegExpAsJson)).digest('hex');

/** The name of the entry of a module. A new entry replaces the old one and adds no file. */
export const entryNameOf = (file: string): string => `${hashOf(file)}.json`;

const ENTRY_NAME = /^[0-9a-f]{64}\.json$/;

export const isEntryName = (name: string): boolean => ENTRY_NAME.test(name);

/** The name of the file that has the id of a saved state. */
export const ID_NAME = 'id';

/** The id in a file. The file can be empty if the system stopped during the write. */
export const savedIdIn = (file: string): string | undefined => readIfPresent(file) || undefined;

/** The last wait of `replaceFile`. All waits together are about two seconds. */
const MAX_WAIT_MS = 1024;

/** Whether Windows refused to replace a file because a different process has it open. */
const isLocked = (error: unknown): boolean =>
  process.platform === 'win32' && hasErrorCode(error, 'EPERM', 'EACCES', 'EBUSY');

/** Renames a file. On Windows it waits until no other process has the old file open. */
function replaceFile(from: string, to: string): void {
  for (let wait = 1; ; wait *= 2) {
    try {
      renameSync(from, to);

      return;
    } catch (error) {
      if (!isLocked(error) || wait > MAX_WAIT_MS) {
        throw error;
      }

      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, wait);
    }
  }
}

/** Makes a change that a build can do without, for example to a file that only saves time. */
export function ignoreDiskError(change: () => void): void {
  try {
    change();
  } catch {
    // The build continues without the change.
  }
}

/**
 * Writes a file with a rename, so that a reader never sees a part of it. The
 * temporary name is different for each write, because two processes can write one
 * file at the same time.
 */
export function writeFileAtomic(file: string, text: string): void {
  const temporary = `${file}.${randomUUID()}.tmp`;

  try {
    writeFileSync(temporary, text);
    replaceFile(temporary, file);
  } catch (error) {
    rmSync(temporary, { force: true });
    throw error;
  }
}

/**
 * Deletes the directory of one kind of saved state. Its id goes first. If the process stops
 * before the end, the state has no id, and nothing uses the files that remain.
 */
export function removeState(directory: string): void {
  rmSync(path.join(directory, ID_NAME), { force: true });
  // A loader can write an entry at the same time, thus the retries.
  rmSync(directory, { recursive: true, force: true, maxRetries: 5 });
}

/**
 * Writes a file that a watcher can see. A file with the same text is not written
 * again, because a watcher would see that as a change.
 */
export function writeGeneratedFile(file: string, text: string): void {
  if (readIfPresent(file) === text) {
    return;
  }

  mkdirSync(path.dirname(file), { recursive: true });
  writeFileAtomic(file, text);
}

/**
 * Makes the directory of the generated files, and returns its path.
 *
 * The directory ignores itself in git, so the user has nothing to add.
 */
export function createGeneratedDirectory(projectDir: string): string {
  const directory = path.join(projectDir, GENERATED_DIRECTORY);

  writeGeneratedFile(path.join(directory, '.gitignore'), '*\n');

  return directory;
}
