/** Gets the rules of all modules that are compiled so far in dev. */

import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { memoized } from '@stylexswc/plugin-shared/memoized';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { StyleXOptions, StyleXRule } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { compileOtherFile } from './compile-module';
import type { CompiledModule } from './compile-module';
import { fileStateOf, readIfPresent } from './file-state';
import { canRead } from './resolve-imports';
import { projectDirOf, readEntries, recoverLostLedger } from './rule-ledger';
import type { SavedEntry } from './rule-ledger';
import type { LedgerLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

/** What this file needs from the loader context of Turbopack. */
export type LedgerContext = Pick<
  LoaderContext<unknown>,
  'addDependency' | 'addMissingDependency' | 'getResolve' | 'sourceMap'
> & {
  readonly fs: {
    readFile(file: string, done: (error: Error | null, text?: Uint8Array) => void): void;
  };
};

/** The text of the bytes, with no copy of them. */
const textOf = (bytes: Uint8Array): string =>
  Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('utf8');

/**
 * Reads a file, or gives `undefined` if Turbopack finds no such file in its root. The
 * ledger can have a file from before `turbopack.root` changed.
 *
 * Turbopack starts to watch the file before it reads the text. With `addDependency`, it
 * starts at the end of the loader, and would not see a change that comes before that.
 */
async function readWatched(context: LedgerContext, file: string): Promise<string | undefined> {
  if (!(await canRead(context, file))) {
    return undefined;
  }

  return new Promise((resolve, reject) => {
    context.fs.readFile(file, (error, text) => {
      // The file can be deleted after the search.
      if (error && existsSync(file)) {
        reject(error);
      } else {
        // Only a `Buffer` gives its text as a string, and the type permits each `Uint8Array`.
        resolve(error || text === undefined ? undefined : textOf(text));
      }
    });
  });
}

/** Compiles a token file, or gives `undefined` if it does not exist or has no StyleX. */
async function compileTokenFile(
  context: LedgerContext,
  loaderOptions: LedgerLoaderOptions,
  file: string
): Promise<CompiledModule | undefined> {
  const source = await readWatched(context, file);

  if (source === undefined || !shouldProcessSource(source, compilerOptionsOf(loaderOptions))) {
    return undefined;
  }

  return compileOtherFile(context, loaderOptions, file, source);
}

/** The change time of each source file that is newer than its entry and still has StyleX. */
const checkedSources = new Map<string, number>();

/**
 * Tells whether the rules of an entry are still in use.
 *
 * - `current`: its file still has StyleX, or the module never had a file that shows this.
 * - `changed`: its file has no StyleX now.
 * - `deleted`: it has no file now.
 *
 * If the loader ran on the old text after an edit, the entry is newer than the file, and
 * its rules stay until the next edit. They only make the sheet larger. A read of each file
 * would find this, but it is slow in a large application.
 */
function stateOf(
  { file, wasOnDisk, savedAt }: SavedEntry,
  compilerOptions: Partial<StyleXOptions>
): 'current' | 'changed' | 'deleted' {
  if (!wasOnDisk) {
    return 'current';
  }

  const changeTime = fileStateOf(file)?.changeTime;

  if (changeTime === undefined) {
    return 'deleted';
  }

  if (changeTime <= savedAt || checkedSources.get(file) === changeTime) {
    return 'current';
  }

  if (!shouldProcessSource(readIfPresent(file) ?? '', compilerOptions)) {
    return 'changed';
  }

  checkedSources.set(file, changeTime);

  return 'current';
}

/** Finds a file beside a deleted file, or in the nearest directory above it that has one. */
function findNeighbour(deletedFile: string): string | undefined {
  let directory = path.dirname(deletedFile);

  while (directory !== path.dirname(directory)) {
    if (existsSync(directory)) {
      const neighbour = readdirSync(directory, { withFileTypes: true }).find(item => item.isFile());

      if (neighbour !== undefined) {
        return path.join(directory, neighbour.name);
      }
    }

    directory = path.dirname(directory);
  }

  return undefined;
}

/** Gives the nearest directory that has the project and the file, if they have one. */
function sharedDirectoryOf(projectDir: string, file: string): string | undefined {
  let directory = projectDir;

  while (!file.startsWith(`${directory}${path.sep}`)) {
    const parent = path.dirname(directory);

    if (parent === directory) {
      return undefined;
    }

    directory = parent;
  }

  return directory;
}

/**
 * Watches the deleted files that are in the root of Turbopack, and gives the others.
 *
 * Turbopack gets all these paths in one message. After a change of the branch, there can be
 * thousands. But the loader stops at a path outside the root, which is the project or a
 * directory above it. The files that share a directory with the project are thus all in the
 * root, or all outside, and a search for one file shows which.
 */
async function watchDeletedFiles(
  context: LedgerContext,
  projectDir: string,
  deleted: readonly SavedEntry[]
): Promise<SavedEntry[]> {
  const inRoot = new Map<string, Promise<boolean>>([[projectDir, Promise.resolve(true)]]);

  const watched = await Promise.all(
    deleted.map(({ file }) => {
      const directory = sharedDirectoryOf(projectDir, file);

      if (directory === undefined) {
        return Promise.resolve(false);
      }

      return memoized(inRoot, directory, async () => {
        const neighbour = findNeighbour(file);

        return neighbour !== undefined && canRead(context, neighbour);
      });
    })
  );

  return deleted.filter(({ file }, index) => {
    if (watched[index]) {
      context.addMissingDependency(file);
    }

    return !watched[index];
  });
}

/** The entries of the ledger, by the present state of their files. */
interface LedgerEntries {
  readonly current: readonly SavedEntry[];
  readonly deleted: readonly SavedEntry[];
}

/**
 * Reads the entries, and finds the modules that have StyleX now.
 *
 * Turbopack runs no loader on a module that is deleted or that has no StyleX now, so its
 * entry stays. The entry is not removed here: if the same text comes back, Turbopack can
 * use its cache and run no loader, and the entry is then correct again.
 */
async function readCurrentEntries(
  context: LedgerContext,
  loaderOptions: LedgerLoaderOptions
): Promise<LedgerEntries> {
  const compilerOptions = compilerOptionsOf(loaderOptions);
  const current: SavedEntry[] = [];
  const changed: SavedEntry[] = [];
  const deleted: SavedEntry[] = [];

  for (const entry of readEntries(loaderOptions.stateDir)) {
    const state = stateOf(entry, compilerOptions);

    if (state === 'current') {
      current.push(entry);
    } else {
      (state === 'changed' ? changed : deleted).push(entry);
    }
  }

  const unused = changed.concat(
    await watchDeletedFiles(context, projectDirOf(loaderOptions), deleted)
  );

  // Turbopack watches these files from here, and makes the stylesheet again when one of
  // them is back. It can already be back, so the new text decides.
  const sources = await Promise.all(unused.map(({ file }) => readWatched(context, file)));

  return {
    current: current.concat(
      unused.filter((_entry, index) => shouldProcessSource(sources[index] ?? '', compilerOptions))
    ),
    deleted,
  };
}

/**
 * Gets the rules of each module in the ledger, and of each token file that one of them
 * imports.
 *
 * The compiler puts the names of the tokens into the code, so the import of a token file
 * is often not used after the compile. Turbopack then drops the import and runs no
 * loader on the token file. This function thus compiles the token files. It does this
 * here and not in the loader of each module that imports one, because an edit of a token
 * file would then run all these loaders again.
 */
export async function rulesOfLedger(
  context: LedgerContext,
  loaderOptions: LedgerLoaderOptions
): Promise<Array<readonly StyleXRule[]>> {
  // This read must be first. A module that writes its entry later then starts the loader
  // of the stylesheet again.
  await readWatched(context, loaderOptions.changeStamp);
  // An edit of the carrier or of a token file runs only this loader. If the ledger is lost,
  // this stylesheet is not complete, and the other loaders start this one again.
  recoverLostLedger(loaderOptions);

  const { current, deleted } = await readCurrentEntries(context, loaderOptions);
  const rulesByFile = new Map(current.map(({ file, rules }) => [file, rules]));

  const visited = new Set<string>();
  let wave = new Set(current.flatMap(entry => entry.tokenFiles));

  // The files of one wave are read together, because each read is a message to Turbopack.
  while (wave.size > 0) {
    const compiled = await Promise.all(
      Array.from(wave, async file => {
        visited.add(file);

        return { file, module: await compileTokenFile(context, loaderOptions, file) };
      })
    );
    const imported: string[] = [];

    for (const { file, module } of compiled) {
      if (module !== undefined) {
        // The ledger can have an old entry for this file, from a time when its import was
        // used.
        rulesByFile.set(file, module.metadata.stylex);
        imported.push(...module.tokenFiles);
      }
    }

    wave = new Set(imported.filter(file => !visited.has(file)));
  }

  // Turbopack starts to watch a deleted file at the end of the loader, so it does not see
  // one that came back before that.
  if (deleted.some(({ file }) => !rulesByFile.has(file) && fileStateOf(file) !== undefined)) {
    return rulesOfLedger(context, loaderOptions);
  }

  // In the order of the paths, as in a build. See `rulesOfGraph`.
  return Array.from(rulesByFile.keys())
    .sort()
    .map(file => rulesByFile.get(file) ?? []);
}
