/** Finds the package of a file, and of an import. */

import path from 'node:path';

import { fileStateOf, readIfPresent } from './file-state';

interface Package {
  /** The directory of the `package.json`. */
  readonly directory: string;
  /** The path of the `package.json`. */
  readonly manifest: string;
  /** Changes with each write of the `package.json`. */
  readonly version: string;
  /** Absent in a `package.json` that only has settings, such as `{ "type": "module" }`. */
  readonly name?: string;
  /** Whether the `browser` field gives the browser a different file for some imports. */
  readonly hasBrowserMap: boolean;
}

/** The packages that this process read, by the path of the `package.json`. */
const packages = new Map<string, Package>();

/** A text that is not correct gives `undefined`. The user can be in the middle of an edit. */
function parseManifest(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function readPackage(directory: string, manifest: string, version: string): Package {
  const fields = parseManifest(readIfPresent(manifest) ?? '');
  const isObject = typeof fields === 'object' && fields !== null;

  return {
    directory,
    manifest,
    version,
    name: isObject && 'name' in fields && typeof fields.name === 'string' ? fields.name : undefined,
    hasBrowserMap:
      isObject &&
      'browser' in fields &&
      typeof fields.browser === 'object' &&
      fields.browser !== null,
  };
}

/** The nearest package of each directory, for the time of one loader run. */
export type PackageLookups = Map<string, Package | undefined>;

/**
 * The package with the nearest `package.json`, which can have no name.
 *
 * Without `lookups`, each call looks at the disk. In dev, one process runs for a long time,
 * and the user can change, add or remove a `package.json`.
 */
export function nearestPackageOf(file: string, lookups?: PackageLookups): Package | undefined {
  const directory = path.dirname(file);

  if (lookups?.has(directory)) {
    return lookups.get(directory);
  }

  const found = findPackage(file, directory, lookups);

  lookups?.set(directory, found);

  return found;
}

function findPackage(
  file: string,
  directory: string,
  lookups?: PackageLookups
): Package | undefined {
  const manifest = path.join(directory, 'package.json');
  const state = fileStateOf(manifest);

  if (state === undefined) {
    return directory === file ? undefined : nearestPackageOf(directory, lookups);
  }

  const known = packages.get(manifest);

  if (known?.version === state.version) {
    return known;
  }

  const found = readPackage(directory, manifest, state.version);

  packages.set(manifest, found);

  return found;
}

/** A text that changes when the package of a file changes its name or its place. */
export function packageFingerprintOf(file: string): string {
  const found = nearestPackageOf(file);

  return found === undefined ? '' : JSON.stringify([found.directory, found.name]);
}

/** The nearest package of a file that has a name. */
export function namedPackageOf(file: string, lookups?: PackageLookups): Package | undefined {
  const found = nearestPackageOf(file, lookups);

  return found === undefined || found.name !== undefined
    ? found
    : namedPackageOf(found.directory, lookups);
}

/** The package that an import names: `@scope/ui` for `@scope/ui/button`. */
export const packageNameIn = (specifier: string): string =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/');
