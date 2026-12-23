/** Gets the rules of all modules that are compiled so far in dev. */

import { existsSync } from 'node:fs';
import path from 'node:path';

import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { StyleXRule } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import type { CompiledModule } from './compile-module';
import { readEntries } from './rule-ledger';
import type { RuleLedger } from './rule-ledger';
import type { StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

/** The options of the JavaScript loader with the ledger transport. */
export type LedgerLoaderOptions = Partial<StyleXTurbopackLoaderOptions> &
  RuleLedger & { transport: 'ledger' };

type Context = Pick<LoaderContext<unknown>, 'fs' | 'getResolve' | 'sourceMap'>;

/**
 * Reads a file, or gives `undefined` if there is no file.
 *
 * Turbopack starts to watch the file before it reads the text. With `addDependency`, it
 * starts at the end of the loader, and would not see a change that comes before that.
 */
const readWatched = ({ fs }: Context, file: string): Promise<string | undefined> =>
  new Promise((resolve, reject) => {
    fs.readFile(file, (error, text) => {
      // The error of Turbopack has no code that shows if the file exists.
      if (error && existsSync(file)) {
        reject(error);
      } else {
        resolve(error ? undefined : String(text));
      }
    });
  });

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

  const { getResolve, sourceMap } = context;

  return compileModule(
    { context: path.dirname(file), resourcePath: file, getResolve, sourceMap },
    loaderOptions,
    source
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

  const entries = readEntries(loaderOptions.distDir);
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
