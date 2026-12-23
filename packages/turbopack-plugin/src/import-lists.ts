/**
 * The import lists of the modules that have no rules for the stylesheet.
 *
 * The rules graph goes through such a module, and only the compiler can find its imports.
 * An application can have thousands of these modules, so one file has all lists. An entry
 * in the compile memo for each one would make a build with no cache slower.
 */

import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { hashOf, ignoreDiskError, memoDirectory } from './compile-memo';
import { canBeSaved } from './compile-module';
import { writeFileAtomic } from './generated-files';
import type { StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf, generateStyleXOutput } from './utils';

/** The hash of the source text of a module, and its imports. */
type ImportList = [hash: string, imports: string[]];

interface SavedLists {
  /** The hash of the options that made the lists. */
  options: string;
  /** The list of each module, by its path. */
  lists: Record<string, ImportList>;
}

export interface ImportLists {
  /**
   * Gives the imports of a module.
   *
   * @throws If the compiler cannot read the source.
   */
  importsOf: (file: string, source: string) => string[];
  /** Writes the lists of this run. A module that this run did not reach is not in them. */
  save: () => void;
}

/** A file that is absent, damaged or from different options gives no lists. */
function readLists(file: string, options: string): Map<string, ImportList> {
  try {
    const saved = JSON.parse(readFileSync(file, 'utf8')) as SavedLists;

    return new Map(saved.options === options ? Object.entries(saved.lists) : []);
  } catch {
    return new Map();
  }
}

export function openImportLists(loaderOptions: Partial<StyleXTurbopackLoaderOptions>): ImportLists {
  const { distDir } = loaderOptions;
  // The compiler gives no import list for a file that `include` or `exclude` skips.
  const { include: _include, exclude: _exclude, ...options } = compilerOptionsOf(loaderOptions);
  const compile = (file: string, source: string): string[] =>
    // Nothing reads a source map here.
    generateStyleXOutput(file, source, options, undefined, false).imports ?? [];

  if (distDir === undefined || !canBeSaved(options)) {
    return { importsOf: compile, save: () => undefined };
  }

  const savedFile = path.join(memoDirectory(distDir), 'imports.json');
  const optionsHash = hashOf(loaderOptions);
  const known = readLists(savedFile, optionsHash);
  const used = new Map<string, ImportList>();

  return {
    importsOf: (file, source) => {
      const hash = hashOf(source);
      const saved = known.get(file);
      const list: ImportList = saved?.[0] === hash ? saved : [hash, compile(file, source)];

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
