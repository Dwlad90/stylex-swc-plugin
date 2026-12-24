/**
 * The import lists of the modules that have no rules for the stylesheet.
 *
 * The rules graph goes through such a module, and only the compiler can find its imports.
 * An application can have thousands of these modules, so one file has all lists. An entry
 * in the compile memo for each one would make a build with no cache slower.
 */

import { mkdirSync } from 'node:fs';
import path from 'node:path';

import { generateStyleXOutput } from '@stylexswc/plugin-shared/compile';
import { moduleImports } from '@stylexswc/rs-compiler';

import { ignoreDiskError, memoDirectory } from './compile-memo';
import { hasKnownPlugins } from './compile-module';
import { readIfPresent } from './file-state';
import { hashOf, writeFileAtomic } from './generated-files';
import type { GraphLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

/** The hash of the source text of a module, and its imports. */
type ImportList = readonly [hash: string, imports: readonly string[]];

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
  typeof value === 'object' &&
  value !== null &&
  'options' in value &&
  'lists' in value &&
  typeof value.lists === 'object' &&
  value.lists !== null &&
  Object.values(value.lists).every(
    list =>
      Array.isArray(list) &&
      Array.isArray(list[1]) &&
      list[1].every(specifier => typeof specifier === 'string')
  );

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

/** Selects how to find the imports of a module that has no rules for the stylesheet. */
function importFinder(loaderOptions: GraphLoaderOptions): ImportLists['importsOf'] {
  // The compiler gives no import list for a file that `include` or `exclude` skips.
  const { include: _include, exclude: _exclude, ...options } = compilerOptionsOf(loaderOptions);

  // A SWC plugin can change the imports, and only a full compile runs it. The module can have
  // StyleX that needs the other options, for example an alias.
  return options.swcPlugins?.length
    ? (file, source) => generateStyleXOutput(file, source, options, undefined, false).imports ?? []
    : moduleImports;
}

export function openImportLists(loaderOptions: GraphLoaderOptions): ImportLists {
  const findImports = importFinder(loaderOptions);

  if (!hasKnownPlugins(loaderOptions)) {
    return { importsOf: findImports, save: () => undefined };
  }

  const savedFile = path.join(memoDirectory(loaderOptions.stateDir), 'imports.json');
  const optionsHash = hashOf(loaderOptions);
  const known = readLists(savedFile, optionsHash);
  const used = new Map<string, ImportList>();

  return {
    importsOf: (file, source) => {
      const hash = hashOf(source);
      const saved = known.get(file);
      const list: ImportList = saved?.[0] === hash ? saved : [hash, findImports(file, source)];

      used.set(file, list);

      return list[1];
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
