import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { onTestFinished } from 'vitest';

/**
 * Makes an empty directory for one test, and removes it after the test and its hooks.
 *
 * It gives the real path, because Turbopack gives real paths to a loader, and the temporary
 * directory of macOS is a link.
 */
export function makeTemporaryDirectory(name: string): string {
  const directory = realpathSync(mkdtempSync(path.join(tmpdir(), `stylex-${name}-`)));

  onTestFinished(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  return directory;
}
