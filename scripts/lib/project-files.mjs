/** Writes the files of a generated project. */

import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Writes a fixture project, and removes an older project in the same directory.
 *
 * @param {string} dir
 * @param {Record<string, string>} files File text by path, with `/` separators.
 */
export function writeProject(dir, files) {
  // Windows can keep a file of a stopped server open for a moment.
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });

  writeFiles(dir, files);
}

/**
 * Writes files into a project that exists.
 *
 * @param {string} dir
 * @param {Record<string, string>} files File text by path, with `/` separators.
 */
export function writeFiles(dir, files) {
  for (const [file, text] of Object.entries(files)) {
    const target = path.join(dir, ...file.split('/'));

    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
}
