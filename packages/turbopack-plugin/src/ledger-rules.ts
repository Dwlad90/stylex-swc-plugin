/** Gets the rules of all modules that are compiled so far in dev. */

import { existsSync } from 'node:fs';

import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { StyleXOptions, StyleXRule } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { compileOtherFile } from './compile-module';
import type { CompiledModule } from './compile-module';
import { fileStateOf, readIfPresent } from './file-state';
import { canRead } from './resolve-imports';
import { readEntries, recoverLostLedger } from './rule-ledger';
import type { RuleLedger, SavedEntry } from './rule-ledger';
import type { StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

/** The options of the JavaScript loader with the ledger transport. */
export type LedgerLoaderOptions = Partial<StyleXTurbopackLoaderOptions> &
  RuleLedger & { transport: 'ledger' };

type Context = Pick<LoaderContext<unknown>, 'addDependency' | 'fs' | 'getResolve' | 'sourceMap'>;

/**
 * Reads a file, or gives `undefined` if Turbopack finds no such file in its root. The
 * ledger can have a file from before `turbopack.root` changed.
 *
 * Turbopack starts to watch the file before it reads the text. With `addDependency`, it
 * starts at the end of the loader, and would not see a change that comes before that.
 */
async function readWatched(context: Context, file: string): Promise<string | undefined> {
  if (!(await canRead(context, file))) {
    return undefined;
  }

  return new Promise((resolve, reject) => {
    context.fs.readFile(file, (error, text) => {
      // The file can be deleted after the search.
      if (error && existsSync(file)) {
        reject(error);
      } else {
        resolve(error ? undefined : String(text));
      }
    });
  });
}

/** Compiles a token file, or gives `undefined` if it does not exist or has no StyleX. */
async function compileTokenFile(
  context: Context,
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
 * Tells whether the rules of an entry are still in use: its file still has StyleX, or the
 * module never had a file that shows this.
 *
 * If the loader ran on the old text after an edit, the entry is newer than the file, and
 * its rules stay until the next edit. They only make the sheet larger. A read of each file
 * would find this, but it is slow in a large application.
 */
function isCurrent(
  { file, wasOnDisk, savedAt }: SavedEntry,
  compilerOptions: Partial<StyleXOptions>
): boolean {
  if (!wasOnDisk) {
    return true;
  }

  const changeTime = fileStateOf(file)?.changeTime;

  if (changeTime === undefined) {
    return false;
  }

  if (changeTime <= savedAt || checkedSources.get(file) === changeTime) {
    return true;
  }

  const isFound = shouldProcessSource(readIfPresent(file) ?? '', compilerOptions);

  if (isFound) {
    checkedSources.set(file, changeTime);
  }

  return isFound;
}

/**
 * Reads the entries of the modules that have StyleX now.
 *
 * Turbopack runs no loader on a module that is deleted or that has no StyleX now, so its
 * entry stays. The entry is not removed here: if the same text comes back, Turbopack can
 * use its cache and run no loader, and the entry is then correct again.
 */
async function readCurrentEntries(
  context: Context,
  loaderOptions: LedgerLoaderOptions
): Promise<SavedEntry[]> {
  const compilerOptions = compilerOptionsOf(loaderOptions);
  const current: SavedEntry[] = [];
  const unused: SavedEntry[] = [];

  for (const entry of readEntries(loaderOptions.distDir)) {
    (isCurrent(entry, compilerOptions) ? current : unused).push(entry);
  }

  // Turbopack watches these files from here, and makes the stylesheet again when one of
  // them is back. It can already be back, so the new text decides.
  const sources = await Promise.all(unused.map(({ file }) => readWatched(context, file)));

  return current.concat(
    unused.filter((_entry, index) => shouldProcessSource(sources[index] ?? '', compilerOptions))
  );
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
  context: Context,
  loaderOptions: LedgerLoaderOptions
): Promise<Array<readonly StyleXRule[]>> {
  // This read must be first. A module that writes its entry later then starts the loader
  // of the stylesheet again.
  await readWatched(context, loaderOptions.changeStamp);
  // An edit of the carrier or of a token file runs only this loader. If the ledger is lost,
  // this stylesheet is not complete, and the other loaders start this one again.
  recoverLostLedger(loaderOptions);

  const entries = await readCurrentEntries(context, loaderOptions);
  const rulesByFile = new Map(entries.map(({ file, rules }) => [file, rules]));

  const visited = new Set<string>();
  let wave = new Set(entries.flatMap(entry => entry.tokenFiles));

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
        rulesByFile.set(file, module.metadata?.stylex ?? []);
        imported.push(...module.tokenFiles);
      }
    }

    wave = new Set(imported.filter(file => !visited.has(file)));
  }

  return Array.from(rulesByFile.values());
}
