/** Finds the package of a file, and of an import. */

import path from 'node:path';

import { fileStateOf, readIfPresent } from './file-state';
import { isObject } from './utils';

export interface Package {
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
  /** Whether an import of the package can get a different file for the server. */
  readonly selectsByRuntime: boolean;
  /** The same for the private imports of the package, such as `#button`. */
  readonly hasRuntimeImports: boolean;
}

/**
 * The conditions that match for each runtime or for none. See `importResolveOptions`. A
 * different one can be from the Next.js config, which does not add it for the edge runtime.
 */
const SAME_FOR_EACH_RUNTIME = new Set([
  'default',
  'development',
  'import',
  'module',
  'production',
  'require',
  'types',
]);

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

/** Tells whether `exports` or `imports` has a condition, at each depth, that a runtime selects. */
function hasRuntimeCondition(targets: unknown): boolean {
  return (
    isObject(targets) &&
    Object.entries(targets).some(
      ([key, target]) =>
        // The other keys are paths, private names, or positions in an array.
        !(/^(?:[.#]|\d+$)/.test(key) || SAME_FOR_EACH_RUNTIME.has(key)) ||
        hasRuntimeCondition(target)
    )
  );
}

function readPackage(directory: string, manifest: string, version: string): Package {
  const fields = parseManifest(readIfPresent(manifest) ?? '');
  const { name, browser, module, exports, imports } = isObject(fields) ? fields : {};

  return {
    directory,
    manifest,
    version,
    name: typeof name === 'string' ? name : undefined,
    hasBrowserMap: isObject(browser),
    selectsByRuntime:
      browser != null ||
      // `exports` hides this field.
      (module != null && exports == null) ||
      hasRuntimeCondition(exports),
    hasRuntimeImports: hasRuntimeCondition(imports),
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

  // Nothing is above the root of the disk.
  if (directory === file) {
    return undefined;
  }

  if (lookups?.has(directory)) {
    return lookups.get(directory);
  }

  const found = findPackage(directory, lookups);

  lookups?.set(directory, found);

  return found;
}

function findPackage(directory: string, lookups?: PackageLookups): Package | undefined {
  const manifest = path.join(directory, 'package.json');
  const state = fileStateOf(manifest);

  if (state === undefined) {
    return nearestPackageOf(directory, lookups);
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

/**
 * Each `package.json` above a file, the nearest one first. A build tool can write one into a
 * directory of a package, also with a name. For a file in `node_modules`, the list ends there, so
 * it does not have the package that holds that `node_modules`.
 */
export function packagesAbove(file: string, lookups?: PackageLookups): Package[] {
  const found = nearestPackageOf(file, lookups);
  // The directory that holds the last `node_modules`, with a separator at its end.
  const holder = file.slice(0, file.lastIndexOf(`${path.sep}node_modules${path.sep}`) + 1);

  return found === undefined || holder.startsWith(found.directory)
    ? []
    : [found, ...packagesAbove(found.directory, lookups)];
}

/** The package that an import names: `@scope/ui` for `@scope/ui/button`. */
export const packageNameIn = (specifier: string): string =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/');
