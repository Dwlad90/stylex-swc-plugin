/** Writes the files that this plugin generates. */

import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** The text of a file, or `undefined` if it cannot be read. */
function readIfPresent(file: string): string | undefined {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return undefined;
  }
}

/**
 * Writes a file with a rename, so that a reader never sees a part of it.
 *
 * Next.js can evaluate its config in two processes at one time. The temporary
 * name is thus different for each write. A file with the same text is not
 * written again, because a watcher would see that as a change.
 */
export function writeGeneratedFile(file: string, text: string): void {
  if (readIfPresent(file) === text) {
    return;
  }

  const temporary = `${file}.${randomUUID()}.tmp`;

  mkdirSync(path.dirname(file), { recursive: true });

  try {
    writeFileSync(temporary, text);
    renameSync(temporary, file);
  } catch (error) {
    rmSync(temporary, { force: true });
    throw error;
  }
}
