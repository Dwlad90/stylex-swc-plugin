/**
 * The import lists of the modules that have no rules for the stylesheet.
 *
 * The rules graph goes through such a module, and only the compiler can find its imports.
 * An application can have thousands of these modules, so one file has all lists. An entry
 * in the compile memo for each one would make a build with no cache slower.
 */

import { mkdirSync } from 'node:fs';
import path from 'node:path';

import { moduleImports } from '@stylexswc/rs-compiler';

import { memoDirectory } from './compile-memo';
import { hasKnownPlugins } from './compile-module';
import { readIfPresent } from './file-state';
import { hashOf, ignoreDiskError, writeFileAtomic } from './generated-files';
import type { GraphLoaderOptions } from './types';
import { compilerOptionsOf, isListOfTexts, isObject } from './utils';

/** A tuple, because the file has thousands of these. */
type ImportList = readonly [sourceHash: string, imports: readonly string[]];

interface SavedLists {
  /** The hash of the options that made the lists. */
  readonly options: string;
  /** The list of each module, by its path. */
  readonly lists: Readonly<Record<string, ImportList>>;
}

export interface ImportLists {
  /**
   * Gives the imports of a module.
   *
   * @throws If the compiler cannot read the source.
   */
  readonly importsOf: (file: string, source: string) => readonly string[];
  /** Writes the lists of this run. A module that this run did not reach is not in them. */
  readonly save: () => void;
}

const isSavedLists = (value: unknown): value is SavedLists =>
  isObject(value) &&
  isObject(value.lists) &&
  Object.values(value.lists).every(list => Array.isArray(list) && isListOfTexts(list[1]));

/** A file that is absent, damaged or from different options gives no lists. */
function readLists(file: string, options: string): Map<string, ImportList> {
  try {
    const saved: unknown = JSON.parse(readIfPresent(file) ?? '');

    return new Map(
      isSavedLists(saved) && saved.options === options ? Object.entries(saved.lists) : []
    );
  } catch {
    return new Map();
  }
}

/** Each way to load a different module has one of these words. */
const IMPORT_WORD = /\b(?:import|from|require)\b/;

/** Makes a function that finds the imports of a module that has no rules for the stylesheet. */
function importFinder(
  loaderOptions: GraphLoaderOptions,
  swcPluginsKeepImports: boolean
): ImportLists['importsOf'] {
  const { swcPlugins = [] } = compilerOptionsOf(loaderOptions);

  // A SWC plugin can change the imports, but to run it takes most of the time.
  if (swcPlugins.length > 0 && !swcPluginsKeepImports) {
    return (file, source) => moduleImports(file, source, { swcPlugins });
  }

  // Many modules import nothing, for example a file of constants.
  return (file, source) => (IMPORT_WORD.test(source) ? moduleImports(file, source) : []);
}

export function openImportLists(
  loaderOptions: GraphLoaderOptions,
  swcPluginsKeepImports: boolean
): ImportLists {
  const findImports = importFinder(loaderOptions, swcPluginsKeepImports);

  if (!hasKnownPlugins(loaderOptions)) {
    return { importsOf: findImports, save: () => undefined };
  }

  const savedFile = path.join(memoDirectory(loaderOptions.stateDir), 'imports.json');
  const optionsHash = hashOf([loaderOptions, swcPluginsKeepImports]);
  const known = readLists(savedFile, optionsHash);
  const used = new Map<string, ImportList>();

  return {
    importsOf: (file, source) => {
      const sourceHash = hashOf(source);
      const [savedHash, savedImports] = known.get(file) ?? [];
      const imports =
        savedImports !== undefined && savedHash === sourceHash
          ? savedImports
          : findImports(file, source);

      used.set(file, [sourceHash, imports]);

      return imports;
    },
    save: () => {
      ignoreDiskError(() => {
        const lists: SavedLists = { options: optionsHash, lists: Object.fromEntries(used) };

        mkdirSync(path.dirname(savedFile), { recursive: true });
        writeFileAtomic(savedFile, JSON.stringify(lists));
      });
    },
  };
}
