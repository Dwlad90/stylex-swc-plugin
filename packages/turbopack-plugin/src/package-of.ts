/** Finds the package of a file, and of an import. */

import { readFileSync } from 'node:fs';
import path from 'node:path';

interface Package {
  /** The directory of the `package.json`. */
  readonly directory: string;
  /** Absent in a `package.json` that only has settings, such as `{ "type": "module" }`. */
  readonly name?: string;
}

/** A process runs loaders for one build only, so an answer stays correct. */
const packages = new Map<string, Package | undefined>();

/** The package with the nearest `package.json`. */
function packageOfDirectory(directory: string): Package | undefined {
  if (packages.has(directory)) {
    return packages.get(directory);
  }

  const parent = path.dirname(directory);
  let found: Package | undefined;

  try {
    const manifest = JSON.parse(readFileSync(path.join(directory, 'package.json'), 'utf8')) as {
      name?: unknown;
    } | null;

    found = {
      directory,
      name: typeof manifest?.name === 'string' ? manifest.name : undefined,
    };
  } catch {
    found = parent === directory ? undefined : packageOfDirectory(parent);
  }

  packages.set(directory, found);

  return found;
}

/** A text that changes when the package of a file changes its name or its place. */
export function packageOf(file: string): string {
  const found = packageOfDirectory(path.dirname(file));

  return found === undefined ? '' : JSON.stringify([found.directory, found.name]);
}

/** The nearest package of a file that has a name. */
export function namedPackageOf(file: string): Package | undefined {
  let found = packageOfDirectory(path.dirname(file));

  while (found !== undefined && found.name === undefined) {
    const parent = path.dirname(found.directory);

    found = parent === found.directory ? undefined : packageOfDirectory(parent);
  }

  return found;
}

/** The package that an import names: `@scope/ui` for `@scope/ui/button`. */
export const packageNameIn = (specifier: string): string =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/');
