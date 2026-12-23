/** Finds the package of a file. */

import { readFileSync } from 'node:fs';
import path from 'node:path';

/** A process runs loaders for one build only, so an answer stays correct. */
const packages = new Map<string, string>();

/** The directory and the name of the package that has a directory. */
function packageOfDirectory(directory: string): string {
  const known = packages.get(directory);

  if (known !== undefined) {
    return known;
  }

  const parent = path.dirname(directory);
  let found: string;

  try {
    const manifest = JSON.parse(readFileSync(path.join(directory, 'package.json'), 'utf8')) as {
      name?: unknown;
    } | null;

    found = JSON.stringify([directory, manifest?.name]);
  } catch {
    found = parent === directory ? '' : packageOfDirectory(parent);
  }

  packages.set(directory, found);

  return found;
}

/** A text that changes when the package of a file changes its name or its place. */
export const packageOf = (file: string): string => packageOfDirectory(path.dirname(file));
