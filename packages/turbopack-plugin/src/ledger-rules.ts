/** Gets the rules of all modules that are compiled so far in dev. */

import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { memoized } from '@stylexswc/plugin-shared/memoized';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { StyleXRule } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { compileOtherFile } from './compile-module';
import type { SharedRun } from './compile-module';
import {
  MAX_REPEATS,
  changedFilesOf,
  fileStateOf,
  readIfPresent,
  unstableFileWarning,
} from './file-state';
import type { FileVersions } from './file-state';
import { hashOf } from './generated-files';
import { MAX_COMPILES, limitConcurrency } from './limit-concurrency';
import type { WhenFree } from './limit-concurrency';
import { cacheResolves, canRead, createDiskLookups } from './resolve-imports';
import { projectDirOf, readEntries, recoverLostLedger } from './rule-ledger';
import type { LedgerEntry, SavedEntry } from './rule-ledger';
import { countSearches, createRunCounts, writeRunSummary } from './run-summary';
import type { RunCounts } from './run-summary';
import type { LedgerLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

/** What this file needs from the loader context of Turbopack. */
export type LedgerContext = Pick<
  LoaderContext<unknown>,
  'addDependency' | 'addMissingDependency' | 'emitWarning' | 'getResolve' | 'sourceMap'
> & {
  readonly fs: {
    readFile(file: string, done: (error: Error | null, text?: Uint8Array) => void): void;
  };
};

/** What all steps of one loader run share. */
interface Run {
  readonly loader: LedgerContext;
  readonly loaderOptions: LedgerLoaderOptions;
  readonly shared: SharedRun;
}

/** What a module gives to the stylesheet now. */
type ModuleStyles = Pick<LedgerEntry, 'rules' | 'tokenFiles'>;

/** The text of the bytes, with no copy of them. */
const textOf = (bytes: Uint8Array): string =>
  Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('utf8');

/** Reads a file through Turbopack, or gives `undefined` if it does not exist now. */
const readThroughTurbopack = (loader: LedgerContext, file: string): Promise<string | undefined> =>
  new Promise((resolve, reject) => {
    loader.fs.readFile(file, (error, text) => {
      // The file can be deleted after the search.
      if (error && existsSync(file)) {
        reject(error);
      } else {
        // Only a `Buffer` gives its text as a string, and the type permits each `Uint8Array`.
        resolve(error || text === undefined ? undefined : textOf(text));
      }
    });
  });

/**
 * The files that Turbopack found before. Each search is a message to Turbopack, and each style
 * edit reads all token files again. The root of Turbopack stays the same in one process.
 */
const readableFiles = new Set<string>();

/**
 * Reads a file, or gives `undefined` if Turbopack finds no such file in its root. The
 * ledger can have a file from before `turbopack.root` changed.
 *
 * Turbopack starts to watch the file before it reads the text. With `addDependency`, it
 * starts at the end of the loader, and would not see a change that comes before that.
 */
async function readWatched(loader: LedgerContext, file: string): Promise<string | undefined> {
  if (readableFiles.has(file)) {
    const text = await readThroughTurbopack(loader, file);

    if (text !== undefined) {
      return text;
    }

    // Only a search makes Turbopack run the loader again when a deleted file is back.
    readableFiles.delete(file);
  }

  if (!(await canRead(loader, file))) {
    return undefined;
  }

  readableFiles.add(file);

  return readThroughTurbopack(loader, file);
}

/** Makes a loader context that keeps the answer of each search, for one read of the ledger. */
const withSharedSearches = (loader: LedgerContext, counts: RunCounts): LedgerContext => ({
  // The methods of the context of Turbopack need their `this`, so a spread cannot copy them.
  addDependency: file => {
    loader.addDependency(file);
  },
  addMissingDependency: file => {
    loader.addMissingDependency(file);
  },
  emitWarning: warning => {
    loader.emitWarning(warning);
  },
  fs: loader.fs,
  getResolve: cacheResolves({ getResolve: countSearches(loader, counts) }),
  sourceMap: loader.sourceMap,
});

/** Compiles a file, or gives `undefined` if it does not exist or has no StyleX. */
async function compileStyles(
  { loader, loaderOptions, shared }: Run,
  file: string,
  source: string | undefined
): Promise<ModuleStyles | undefined> {
  if (source === undefined || !shouldProcessSource(source, compilerOptionsOf(loaderOptions))) {
    return undefined;
  }

  const { metadata, tokenFiles } = await compileOtherFile(
    loader,
    loaderOptions,
    file,
    source,
    shared
  );

  return { rules: metadata.stylex, tokenFiles };
}

/** Finds a file beside a file, or in the nearest directory above it that has one. */
function findNeighbour(file: string): string | undefined {
  let directory = path.dirname(file);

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
 * Makes a function that tells whether a file, which can be absent, is in the root of Turbopack.
 * A loader stops if it watches a path outside.
 *
 * After a change of the branch, there can be thousands of files to ask about. The root is the
 * project or a directory above it. The files that share a directory with the project are thus
 * all in the root, or all outside, and a search for one file shows which.
 */
function rootSearch({ loader, loaderOptions }: Run): (file: string) => Promise<boolean> {
  const projectDir = projectDirOf(loaderOptions);
  const inRoot = new Map<string, Promise<boolean>>([[projectDir, Promise.resolve(true)]]);

  return async file => {
    const directory = sharedDirectoryOf(projectDir, file);

    return (
      directory !== undefined &&
      memoized(inRoot, directory, async () => {
        const neighbour = findNeighbour(file);

        return neighbour !== undefined && canRead(loader, neighbour);
      })
    );
  };
}

/** A module whose file is newer than its entry. */
interface CheckedModule {
  readonly entry: SavedEntry;
  readonly version: string;
  /** Whether the file has the text that made the entry. */
  readonly isSameText: boolean;
  /** Gives `undefined` if the file has no StyleX now. */
  readonly styles: Promise<ModuleStyles | undefined>;
}

/**
 * The last check of each module whose file is newer than its entry, by its path. Most runs find
 * the same files and entries.
 */
const checkedModules = new Map<string, CheckedModule>();

/**
 * Reads a file that is newer than its entry, and compiles it if the entry is from a
 * different text.
 */
function checkModule(
  run: Run,
  entry: SavedEntry,
  version: string,
  whenFree: WhenFree
): CheckedModule {
  const { file } = entry;
  const known = checkedModules.get(file);

  if (known?.entry === entry && known.version === version) {
    return known;
  }

  const source = readIfPresent(file);
  const isSameText = source !== undefined && hashOf(source) === entry.source;
  const checked: CheckedModule = {
    entry,
    version,
    isSameText,
    styles: isSameText
      ? Promise.resolve(entry)
      : // The JavaScript loader reports the error, if a page uses the module.
        whenFree(() => compileStyles(run, file, source)).catch(() => entry),
  };

  checkedModules.set(file, checked);

  return checked;
}

/** The styles of the modules in the ledger, and the files that no loader watches. */
interface LedgerStyles {
  readonly styles: ReadonlyMap<string, ModuleStyles>;
  /** The version of each file that this run watches. A deleted file has none. */
  readonly watched: FileVersions;
}

/**
 * Gets what each module in the ledger gives to the stylesheet now.
 *
 * Turbopack runs no loader on a module that is deleted or that has no StyleX now, and also
 * not on an old text that is back and that is in its cache. The entry is then from a
 * different text, and it stays, because its own text can come back too.
 *
 * If the loader ran on the old text after an edit, the entry is newer than the file, and
 * its rules stay until the next edit. They only make the sheet larger. A read of each file
 * would find this, but it is slow in a large application.
 */
async function readLedgerStyles(run: Run): Promise<LedgerStyles> {
  const { loader, loaderOptions } = run;
  const isInRoot = rootSearch(run);
  const whenFree = limitConcurrency(MAX_COMPILES);
  const styles = new Map<string, ModuleStyles>();
  const watched = new Map<string, string | undefined>();

  const readModule = async (entry: SavedEntry): Promise<void> => {
    const { file, wasOnDisk, savedAt } = entry;
    const state = wasOnDisk ? fileStateOf(file) : undefined;

    // A module with no file has nothing to compare with.
    if (!wasOnDisk || (state !== undefined && state.arrivalTime <= savedAt)) {
      checkedModules.delete(file);
      styles.set(file, entry);

      return;
    }

    if (state === undefined) {
      checkedModules.delete(file);

      if (await isInRoot(file)) {
        watched.set(file, undefined);
        loader.addMissingDependency(file);
      }

      return;
    }

    const { isSameText, styles: present } = checkModule(run, entry, state.version, whenFree);

    // The loader of the module writes a stamp only for rules that are different from the entry.
    // The stylesheet has the rules of a different text here, so it must see each edit itself.
    if (!isSameText && (await isInRoot(file))) {
      watched.set(file, state.version);
      loader.addDependency(file);
    }

    const moduleStyles = await present;

    if (moduleStyles !== undefined) {
      styles.set(file, moduleStyles);
    }
  };

  await Promise.all(readEntries(loaderOptions.stateDir).map(readModule));

  return { styles, watched };
}

/** The rules of one read of the ledger, and the files that no loader watches. */
interface LedgerRules extends Pick<LedgerStyles, 'watched'> {
  readonly rulesByFile: ReadonlyMap<string, readonly StyleXRule[]>;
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
async function readRules(run: Run): Promise<LedgerRules> {
  const { loader, loaderOptions } = run;

  // This read must be first. A module that writes its entry later then starts the loader
  // of the stylesheet again.
  await readWatched(loader, loaderOptions.changeStamp);
  // An edit of the carrier or of a token file runs only this loader. If the ledger is lost,
  // this stylesheet is not complete, and the other loaders start this one again.
  recoverLostLedger(loaderOptions);

  const { styles, watched } = await readLedgerStyles(run);
  const rulesByFile = new Map(Array.from(styles, ([file, { rules }]) => [file, rules]));

  const visited = new Set<string>();
  let wave = new Set(Array.from(styles.values()).flatMap(({ tokenFiles }) => tokenFiles));

  // The files of one wave are read together, because each read is a message to Turbopack.
  while (wave.size > 0) {
    const compiled = await Promise.all(
      Array.from(wave, async file => {
        visited.add(file);

        return { file, styles: await compileStyles(run, file, await readWatched(loader, file)) };
      })
    );
    const imported: string[] = [];

    for (const { file, styles: tokenStyles } of compiled) {
      if (tokenStyles !== undefined) {
        // The ledger can have an old entry for this file, from a time when its import was
        // used.
        rulesByFile.set(file, tokenStyles.rules);
        imported.push(...tokenStyles.tokenFiles);
      }
    }

    wave = new Set(imported.filter(file => !visited.has(file)));
  }

  return { rulesByFile, watched };
}

/** Gets the rules of each module in the ledger, and of the token files that they need. */
export async function rulesOfLedger(
  loader: LedgerContext,
  loaderOptions: LedgerLoaderOptions
): Promise<Array<readonly StyleXRule[]>> {
  const startedAt = performance.now();
  const counts = createRunCounts();
  let changed: string[] = [];
  let rulesByFile: LedgerRules['rulesByFile'] = new Map();

  // Turbopack starts to watch the files at the end of the loader, so it does not see a change
  // that comes before that.
  for (let repeat = 0; repeat === 0 || (repeat <= MAX_REPEATS && changed.length > 0); repeat += 1) {
    const read = await readRules({
      loader: withSharedSearches(loader, counts),
      loaderOptions,
      shared: { counts, lookups: createDiskLookups() },
    });

    ({ rulesByFile } = read);
    changed = changedFilesOf(read.watched);
  }

  for (const file of changed) {
    loader.emitWarning(new Error(unstableFileWarning(file)));
  }

  writeRunSummary(loaderOptions, counts, { modules: rulesByFile.size, startedAt });

  // In the order of the paths, as in a build. See `rulesOfGraph`.
  return Array.from(rulesByFile.keys())
    .sort()
    .map(file => rulesByFile.get(file) ?? []);
}
