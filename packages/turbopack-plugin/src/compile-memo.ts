/**
 * The compile memo: compile results on disk, so that all loaders and all their
 * processes compile a module one time.
 *
 * It is an optimization only. If the disk refuses a read or a write, the loader
 * compiles the module itself.
 */

import { createHash } from 'node:crypto';
import { closeSync, mkdirSync, openSync, readFileSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import type { StyleXTransformResult } from '@stylexswc/rs-compiler';

import { writeFileAtomic } from './generated-files';

/**
 * A process that was stopped leaves its lock, and the next build waits this long
 * for it. If a compile takes longer, a second loader compiles the module too.
 */
const LOCK_LIFETIME_MS = 2000;

const POLL_INTERVAL_MS = 5;

interface MemoEntry {
  /** The hash of `MemoRequest.inputs`. */
  inputs: string;
  /** What the result needs from other files. */
  dependencies: string;
  result: StyleXTransformResult;
}

export interface MemoRequest {
  /** The absolute `distDir` of the Next.js config. */
  distDir: string;
  /** The path of the module, which has one entry. */
  file: string;
  /** The source text, and each option that changes the result. */
  inputs: unknown;
  /**
   * Gives a text that changes when a different file changes the result. The
   * result names these files, so this is not a part of the inputs.
   */
  dependenciesOf: (result: StyleXTransformResult) => Promise<string>;
  compile: () => StyleXTransformResult;
}

/**
 * The directory is in the `cache` directory, which Next.js keeps between builds
 * and a CI can save.
 */
const memoDirectory = (distDir: string): string =>
  path.join(distDir, 'cache', 'stylexswc', 'compile');

const hashOf = (value: unknown): string =>
  createHash('sha256').update(JSON.stringify(value)).digest('hex');

const isEntry = (value: unknown): value is MemoEntry =>
  typeof value === 'object' &&
  value !== null &&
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

/** The memo must not stop a build. Without the entry, the next loader compiles the module. */
function ignoreDiskError(change: () => void): void {
  try {
    change();
  } catch {
    // See above.
  }
}

/**
 * Tries to make the lock file, which only one process can do.
 *
 * @throws If the disk refuses the file.
 */
function takeLock(lock: string): boolean {
  try {
    closeSync(openSync(lock, 'wx'));

    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
      return false;
    }

    throw error;
  }
}

/** Removes a lock that is too old. If two loaders do this, both compile, and that is safe. */
function removeOldLock(lock: string): void {
  const age = Date.now() - (statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? Date.now());

  // The time of the file can be in the future if the clock of the system changed.
  if (Math.abs(age) > LOCK_LIFETIME_MS) {
    rmSync(lock, { force: true });
  }
}

/** Gives the saved result of a compile, or compiles and saves the result. */
export async function memoizeCompile(request: MemoRequest): Promise<StyleXTransformResult> {
  const { dependenciesOf } = request;
  const directory = memoDirectory(request.distDir);
  // One entry for each module, so a new input replaces it and adds no file.
  const file = path.join(directory, `${hashOf(request.file)}.json`);
  const lock = `${file}.lock`;
  const inputs = hashOf(request.inputs);

  const readResult = async (): Promise<StyleXTransformResult | undefined> => {
    const entry = readEntry(file);

    return entry?.inputs === inputs && entry.dependencies === (await dependenciesOf(entry.result))
      ? entry.result
      : undefined;
  };

  const compile = async (): Promise<Omit<MemoEntry, 'inputs'>> => {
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
        removeOldLock(lock);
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
        writeFileAtomic(file, JSON.stringify({ inputs, ...compiled } satisfies MemoEntry));
      });

      return compiled.result;
    } finally {
      ignoreDiskError(() => {
        rmSync(lock, { force: true });
      });
    }
  }
}

/** Removes all saved results. */
export function clearCompileMemo(distDir: string): void {
  // A loader can write an entry at the same time, thus the retries.
  rmSync(memoDirectory(distDir), { recursive: true, force: true, maxRetries: 5 });
}
