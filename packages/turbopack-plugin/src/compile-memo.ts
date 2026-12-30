/**
 * The compile memo: compile results on disk, so that all loaders and all their
 * processes compile a module one time.
 *
 * If the disk refuses a read or a write, the loader compiles the module itself, and the check
 * for missing styles does not know the module.
 *
 * The memo is also the record of the modules that a build compiled. The check for missing
 * styles reads it after the build.
 */

import { randomUUID } from 'node:crypto';
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

import { writeConstantAsText } from '@stylexswc/plugin-shared/rules-json';
import type { StyleXRule, StyleXTransformResult } from '@stylexswc/rs-compiler';

import { UnreadableFileError, fileStateOf, hasErrorCode, readIfPresent } from './file-state';
import {
  ID_NAME,
  entryNameOf,
  hashOf,
  ignoreDiskError,
  isEntryName,
  removeState,
  savedIdIn,
  stateDirectory,
  writeFileAtomic,
  writeGeneratedFile,
} from './generated-files';
import { isObject } from './utils';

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
  readonly file: string;
  /**
   * Whether the module had a file. A rule of the user can make a module with a new name from
   * a different file, for example `icon.svg.js` from `icon.svg`.
   */
  readonly wasOnDisk: boolean;
  /** The hash of `MemoRequest.inputs`. */
  readonly inputs: string;
  /** What the result needs from other files. */
  readonly dependencies: string;
  readonly result: StyleXTransformResult;
}

/** The other files that a result needs. */
export interface Dependencies<Files> {
  /** A text that changes when one of the files changes the result. */
  readonly key: string;
  readonly files: Files;
}

export interface MemoRequest<Files> {
  /** The directory where Next.js writes its output. */
  readonly stateDir: string;
  /** The path of the module, which has one entry. */
  readonly file: string;
  /** The source text, and each option that changes the result. */
  readonly inputs: unknown;
  /** Finds the files that a result names. Thus they are not a part of the inputs. */
  readonly dependenciesOf: (result: StyleXTransformResult) => Promise<Dependencies<Files>>;
  readonly compile: () => StyleXTransformResult;
}

/** A result, and the files that `dependenciesOf` found for it. */
export interface MemoizedResult<Files> {
  readonly result: StyleXTransformResult;
  readonly files: Files;
}

export const memoDirectory = (stateDir: string): string => stateDirectory(stateDir, 'compile');

const hasRules = (metadata: unknown): boolean =>
  isObject(metadata) && (!('stylex' in metadata) || Array.isArray(metadata.stylex));

const isEntry = (value: unknown): value is MemoEntry =>
  isObject(value) &&
  typeof value.file === 'string' &&
  typeof value.wasOnDisk === 'boolean' &&
  'inputs' in value &&
  'dependencies' in value &&
  isObject(value.result) &&
  hasRules(value.result.metadata);

/** An entry that is absent or damaged gives `undefined`. */
function readMemoEntry(file: string): MemoEntry | undefined {
  try {
    const entry: unknown = JSON.parse(readFileSync(file, 'utf8'));

    return isEntry(entry) ? entry : undefined;
  } catch {
    return undefined;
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
    if (hasErrorCode(error, 'EEXIST')) {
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
    return !hasErrorCode(error, 'ESRCH');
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

/**
 * The name of the entry that the last one replaced. The user can edit a module between the read
 * of Turbopack and the one of the carrier loader. The code then has a style that only this
 * entry has.
 */
const replacedNameOf = (name: string): string => `replaced-${name}`;

const rulesOf = ({ result }: Pick<MemoEntry, 'result'>): readonly StyleXRule[] =>
  result.metadata.stylex ?? [];

/**
 * Writes an entry into the directory of the memo, which must exist. If the rules change, the old
 * entry stays under a different name.
 */
function writeMemoEntry(directory: string, entry: Omit<MemoEntry, 'wasOnDisk'>): void {
  const name = entryNameOf(entry.file);
  const file = path.join(directory, name);
  const wasOnDisk = existsSync(entry.file);
  const replaced = readMemoEntry(file);
  const textOf = (value: unknown): string => JSON.stringify(value, writeConstantAsText);

  if (
    replaced !== undefined &&
    rulesOf(replaced).length > 0 &&
    textOf(rulesOf(replaced)) !== textOf(rulesOf(entry))
  ) {
    // Only the check for missing styles reads this, so the code is not necessary.
    const result = { code: '', metadata: replaced.result.metadata };

    writeFileAtomic(path.join(directory, replacedNameOf(name)), textOf({ ...replaced, result }));
  }

  writeFileAtomic(file, textOf({ ...entry, wasOnDisk } satisfies MemoEntry));
}

/** The version of an entry, or `undefined` if there is none or the disk refuses the question. */
function entryVersionOf(file: string): string | undefined {
  try {
    return fileStateOf(file)?.version;
  } catch {
    return undefined;
  }
}

/**
 * Compiles the module, and finds the files that the result needs.
 *
 * @returns `dependencies` is the key of the files.
 */
async function compileWithDependencies<Files>({
  compile,
  dependenciesOf,
}: MemoRequest<Files>): Promise<MemoizedResult<Files> & { readonly dependencies: string }> {
  const result = compile();
  const { key, files } = await dependenciesOf(result);

  return { result, files, dependencies: key };
}

/**
 * Makes a function that reads the saved result, or gives `undefined` if there is none for this
 * request.
 *
 * A loader that waits for the lock reads many times. The function compares an entry that is not
 * for this request one time, and not again at each read.
 */
function savedResultReader<Files>(
  { dependenciesOf }: MemoRequest<Files>,
  file: string,
  inputs: string
): () => Promise<MemoizedResult<Files> | undefined> {
  let staleVersion: string | undefined;

  return async () => {
    const version = entryVersionOf(file);

    if (version === undefined || version === staleVersion) {
      return undefined;
    }

    const entry = readMemoEntry(file);

    if (entry?.inputs === inputs) {
      const { key, files } = await dependenciesOf(entry.result);

      if (entry.dependencies === key) {
        return { result: entry.result, files };
      }
    }

    staleVersion = version;

    return undefined;
  };
}

/** Gives the saved result of a compile, or compiles and saves the result. */
export async function memoizeCompile<Files>(
  request: MemoRequest<Files>
): Promise<MemoizedResult<Files>> {
  const directory = memoDirectory(request.stateDir);
  const file = path.join(directory, entryNameOf(request.file));
  const lock = `${file}.lock`;
  const inputs = hashOf(request.inputs);
  const readSavedResult = savedResultReader(request, file, inputs);

  for (;;) {
    const saved = await readSavedResult();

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
      const { result, files } = await compileWithDependencies(request);

      return { result, files };
    }

    try {
      // A different loader can write the entry before this one takes the lock.
      const written = await readSavedResult();

      if (written !== undefined) {
        return written;
      }

      const { result, files, dependencies } = await compileWithDependencies(request);

      ignoreDiskError(() => {
        writeMemoEntry(directory, { file: request.file, inputs, dependencies, result });
      });

      return { result, files };
    } finally {
      ignoreDiskError(() => {
        rmSync(lock, { force: true });
      });
    }
  }
}

export interface CompiledRules {
  /** The absolute path of the module. */
  readonly file: string;
  readonly rules: readonly StyleXRule[];
}

/** Records the rules of a module whose result no other loader can use. */
export function recordRules(stateDir: string, { file, rules }: CompiledRules): void {
  const directory = memoDirectory(stateDir);

  ignoreDiskError(() => {
    mkdirSync(directory, { recursive: true });
    writeMemoEntry(directory, {
      file,
      // No hash is an empty text, so `memoizeCompile` does not use this entry.
      inputs: '',
      dependencies: '',
      result: { code: '', metadata: { stylex: Array.from(rules) } },
    });
  });
}

/** @throws `UnreadableFileError` if the memo is lost. */
function namesIn(directory: string): string[] {
  try {
    return readdirSync(directory);
  } catch (error) {
    throw new UnreadableFileError(directory, error);
  }
}

/** The modules whose rules the caller has, and when it got them. */
export interface KnownModules {
  readonly files: Iterable<string>;
  /** As `mtimeMs`. A module that was compiled again at this time or later is not known. */
  readonly savedAt: number;
}

/**
 * Gives the rules of each module in the memo, without the modules that are known and those
 * whose file is deleted. For a known module whose rules changed at some time, it gives the rules
 * of the last two texts, because the caller can have either.
 *
 * The entry of a deleted file stays on the disk: if the same text comes back, Turbopack uses its
 * cache, and no loader writes the entry again.
 *
 * @throws `UnreadableFileError` if the memo is lost.
 */
export function compiledRulesWithout(stateDir: string, known?: KnownModules): CompiledRules[] {
  const directory = memoDirectory(stateDir);
  const knownNames = new Set(Array.from(known?.files ?? [], entryNameOf));
  // A check of the time is much faster than a read of the entry.
  const isNew = (name: string): boolean =>
    (fileStateOf(path.join(directory, name))?.changeTime ?? 0) >= (known?.savedAt ?? 0);

  const names = new Set(namesIn(directory));
  const readNow = (name: string): MemoEntry | undefined => {
    const entry = readMemoEntry(path.join(directory, name));

    return entry?.wasOnDisk && !existsSync(entry.file) ? undefined : entry;
  };

  const namesToRead = (name: string): string[] => {
    const replacedName = replacedNameOf(name);

    if (knownNames.has(name) && names.has(replacedName)) {
      return [name, replacedName];
    }

    return !knownNames.has(name) || isNew(name) ? [name] : [];
  };

  return Array.from(names)
    .filter(isEntryName)
    .flatMap(name => {
      const entries = namesToRead(name).flatMap(nameToRead => readNow(nameToRead) ?? []);
      const [first] = entries;

      return first === undefined ? [] : { file: first.file, rules: entries.flatMap(rulesOf) };
    });
}

/**
 * Makes the memo if there is none, and gives its id, which is a random text.
 *
 * The id is in the options of each loader. If the memo is lost, the new one has a new id,
 * so Turbopack runs each loader again and the memo gets all its entries. With the old
 * options, Turbopack would use its cache, and the memo would not have these modules.
 */
export function openCompileMemo(stateDir: string): string {
  const idFile = path.join(memoDirectory(stateDir), ID_NAME);
  const id = savedIdIn(idFile) ?? randomUUID();

  writeGeneratedFile(idFile, id);

  return id;
}

/** Removes all saved results. */
export function clearCompileMemo(stateDir: string): void {
  removeState(memoDirectory(stateDir));
}
