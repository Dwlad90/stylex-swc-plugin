/**
 * The compile memo: compile results on disk, so that all loaders and all their
 * processes compile a module one time.
 *
 * If the disk refuses a read or a write, the loader compiles the module itself.
 *
 * The memo is also the record of the modules that a build compiled. The check for missing
 * styles reads it after the build.
 */

import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import type { StyleXRule, StyleXTransformResult } from '@stylexswc/rs-compiler';

import { fileStateOf, readIfPresent } from './file-state';
import { stateDirectory, writeFileAtomic, writeGeneratedFile } from './generated-files';

/**
 * The longest time that a loader waits for a process that runs. A compile takes some
 * milliseconds, but a busy system can stop the process for some seconds. The limit is
 * for a lock that nobody removes while its process number is in use: the process hangs,
 * only its worker thread stopped, or a different process got the same number.
 */
const LOCK_LIFETIME_MS = 10_000;

const POLL_INTERVAL_MS = 5;

interface MemoEntry {
  /** The absolute path of the module. */
  file: string;
  /** The hash of `MemoRequest.inputs`. */
  inputs: string;
  /** What the result needs from other files. */
  dependencies: string;
  result: StyleXTransformResult;
}

export interface MemoRequest {
  /** The directory where Next.js writes its output. */
  distDir: string;
  /** The path of the module, which has one entry. */
  file: string;
  /** The source text, and each option that changes the result. */
  inputs: unknown;
  /**
   * Gives a text that changes when a different file changes the result. The
   * result names these files, so this is not a part of the inputs.
   * The last call is always for the result that `memoizeCompile` returns.
   */
  dependenciesOf: (result: StyleXTransformResult) => Promise<string>;
  compile: () => StyleXTransformResult;
}

export const memoDirectory = (distDir: string): string => stateDirectory(distDir, 'compile');

export const hashOf = (value: unknown): string =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex');

/** The name of the entry of a module. A new input replaces the entry and adds no file. */
const entryNameOf = (file: string): string => `${hashOf(file)}.json`;

const ENTRY_NAME = /^[0-9a-f]{64}\.json$/;

const isEntry = (value: unknown): value is MemoEntry =>
  typeof value === 'object' &&
  value !== null &&
  'file' in value &&
  typeof value.file === 'string' &&
  'inputs' in value &&
  'dependencies' in value &&
  'result' in value &&
  typeof value.result === 'object' &&
  value.result !== null;

/** An entry that is absent or damaged gives `undefined`. */
function readEntry(file: string): MemoEntry | undefined {
  try {
    const entry: unknown = JSON.parse(readFileSync(file, 'utf8'));

    return isEntry(entry) ? entry : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The memo must not stop a build. Without the entry, the next loader compiles the module, and
 * the check for missing styles does not know the module.
 */
export function ignoreDiskError(change: () => void): void {
  try {
    change();
  } catch {
    // See above.
  }
}

/**
 * Tries to make the lock file, which only one process can do. The file has the number
 * of the process, so that the other processes know if it still runs.
 *
 * @throws If the disk refuses the file.
 */
function takeLock(lock: string): boolean {
  let descriptor: number;

  try {
    descriptor = openSync(lock, 'wx');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      return false;
    }

    throw error;
  }

  // A full disk can refuse the number. The lock is good without it, and this loader
  // removes it as usual.
  ignoreDiskError(() => {
    writeFileSync(descriptor, String(process.pid));
  });
  closeSync(descriptor);

  return true;
}

/** Tells whether the process that made the lock can still remove it. */
function hasRunningOwner(lock: string): boolean {
  const owner = Number(readIfPresent(lock));

  // The file is empty before the process writes its number, or if the disk is full.
  if (!Number.isInteger(owner) || owner <= 0) {
    return true;
  }

  try {
    // The signal 0 does not go to the process. It only checks that the process exists.
    process.kill(owner, 0);

    return true;
  } catch (error) {
    // A different error, such as EPERM, is for a process that exists.
    return (error as NodeJS.ErrnoException).code !== 'ESRCH';
  }
}

/**
 * Removes a lock that its process left, for example in a build that was stopped. If two
 * loaders do this, both compile, and that is safe.
 */
function removeAbandonedLock(lock: string): void {
  const age = Date.now() - (fileStateOf(lock)?.changeTime ?? Date.now());

  // The time of the file can be in the future if the clock of the system changed.
  if (Math.abs(age) > LOCK_LIFETIME_MS || !hasRunningOwner(lock)) {
    rmSync(lock, { force: true });
  }
}

/** Gives the saved result of a compile, or compiles and saves the result. */
export async function memoizeCompile(request: MemoRequest): Promise<StyleXTransformResult> {
  const { dependenciesOf } = request;
  const directory = memoDirectory(request.distDir);
  const file = path.join(directory, entryNameOf(request.file));
  const lock = `${file}.lock`;
  const inputs = hashOf(request.inputs);

  const readResult = async (): Promise<StyleXTransformResult | undefined> => {
    const entry = readEntry(file);

    return entry?.inputs === inputs && entry.dependencies === (await dependenciesOf(entry.result))
      ? entry.result
      : undefined;
  };

  const compile = async (): Promise<Pick<MemoEntry, 'dependencies' | 'result'>> => {
    const result = request.compile();

    return { result, dependencies: await dependenciesOf(result) };
  };

  for (;;) {
    const saved = await readResult();

    if (saved !== undefined) {
      return saved;
    }

    try {
      mkdirSync(directory, { recursive: true });

      if (!takeLock(lock)) {
        removeAbandonedLock(lock);
        await wait(POLL_INTERVAL_MS);
        continue;
      }
    } catch {
      return (await compile()).result;
    }

    try {
      // A different loader can write the entry before this one takes the lock.
      const written = await readResult();

      if (written !== undefined) {
        return written;
      }

      const compiled = await compile();

      ignoreDiskError(() => {
        writeFileAtomic(
          file,
          JSON.stringify({ file: request.file, inputs, ...compiled } satisfies MemoEntry)
        );
      });

      return compiled.result;
    } finally {
      ignoreDiskError(() => {
        rmSync(lock, { force: true });
      });
    }
  }
}

export interface CompiledRules {
  /** The absolute path of the module. */
  file: string;
  rules: readonly StyleXRule[];
}

/** Records the rules of a module whose result no other loader can use. */
export function recordRules(distDir: string, { file, rules }: CompiledRules): void {
  const directory = memoDirectory(distDir);
  const entry: MemoEntry = {
    file,
    // No hash is an empty text, so `memoizeCompile` does not use this entry.
    inputs: '',
    dependencies: '',
    result: { code: '', metadata: { stylex: Array.from(rules) } },
  };

  mkdirSync(directory, { recursive: true });
  writeFileAtomic(path.join(directory, entryNameOf(file)), JSON.stringify(entry));
}

/**
 * Gives the rules of each module in the memo, without the modules in `skipped`. A module
 * that an older build compiled, and that is not in the application now, can be there too.
 */
export function compiledRulesWithout(distDir: string, skipped: Iterable<string>): CompiledRules[] {
  const directory = memoDirectory(distDir);
  const skippedNames = new Set(Array.from(skipped, entryNameOf));

  return readdirSync(directory)
    .filter(name => ENTRY_NAME.test(name) && !skippedNames.has(name))
    .flatMap(name => {
      const entry = readEntry(path.join(directory, name));

      return entry === undefined
        ? []
        : { file: entry.file, rules: entry.result.metadata.stylex ?? [] };
    });
}

/**
 * Makes the memo if there is none, and gives its id, which is a random text.
 *
 * The id is in the options of each loader. If the memo is lost, the new one has a new id,
 * so Turbopack runs each loader again and the memo gets all its entries. With the old
 * options, Turbopack would use its cache, and the memo would not have these modules.
 */
export function openCompileMemo(distDir: string): string {
  const idFile = path.join(memoDirectory(distDir), 'id');
  // The file can be empty if the system stopped during the write.
  const id = readIfPresent(idFile) || randomUUID();

  writeGeneratedFile(idFile, id);

  return id;
}

/** Removes all saved results. */
export function clearCompileMemo(distDir: string): void {
  // A loader can write an entry at the same time, thus the retries.
  rmSync(memoDirectory(distDir), { recursive: true, force: true, maxRetries: 5 });
}
