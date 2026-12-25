/** The temporary directory of a script. */

import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/**
 * Makes a temporary directory, and removes it at the exit.
 *
 * @param {string} prefix - The start of the name of the directory.
 * @param {{ keep?: boolean, kept: string }} options - With `keep`, the directory stays, and
 *   the text of `kept` comes before its path in the message.
 * @returns {string} The path, with no link in it.
 */
export function createWorkDir(prefix, { keep = false, kept }) {
  // Turbopack compares paths. The native call removes links, and on Windows it also
  // expands a short name such as `RUNNER~1`.
  const dir = realpathSync.native(mkdtempSync(path.join(tmpdir(), prefix)));

  // The `exit` event also occurs after an error and after Ctrl+C.
  process.once('exit', () => {
    if (keep) {
      console.log(`${kept} ${dir}`);
      return;
    }

    // An error in the removal must not hide the result of the script.
    try {
      rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
    } catch (error) {
      console.warn(`Could not remove ${dir}: ${error.message}`);
    }
  });

  return dir;
}
