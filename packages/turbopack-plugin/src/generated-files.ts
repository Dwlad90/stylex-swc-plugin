/** Writes the files that this plugin generates. */

import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The directory of the generated files, in the root of the project.
 *
 * It cannot be in `.next`: Turbopack does not read modules from there, and does not
 * watch the files.
 */
const GENERATED_DIRECTORY = '.stylexswc';

/**
 * The directory of one kind of saved state. It is in the `cache` directory, which Next.js
 * keeps between two runs and a CI can save.
 */
export const stateDirectory = (distDir: string, name: string): string =>
  path.join(distDir, 'cache', 'stylexswc', name);

/** The text of a file, or `undefined` if it cannot be read. */
export function readIfPresent(file: string): string | undefined {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return undefined;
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
    renameSync(temporary, file);
  } catch (error) {
    rmSync(temporary, { force: true });
    throw error;
  }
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
