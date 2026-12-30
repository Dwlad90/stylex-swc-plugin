/** Reads what a loader must know about a file that it does not own. */

import { readFileSync, statSync } from 'node:fs';

import { errorMessage, isObject } from './utils';

/** Tells whether the system gave an error with one of these codes, such as `ENOENT`. */
export const hasErrorCode = (error: unknown, ...codes: string[]): boolean =>
  isObject(error) && codes.some(code => code === error.code);

/** The text of a file, or `undefined` if it cannot be read. */
export function readIfPresent(file: string): string | undefined {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return undefined;
  }
}

/** Tells whether a path is a file, or a link to one. A link that goes in a circle is not. */
export function isFile(file: string): boolean {
  try {
    return statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;
  } catch {
    return false;
  }
}

export interface FileState {
  /** The time of the last change, as `mtimeMs`. */
  readonly changeTime: number;
  /**
   * The later of `changeTime` and the time when the file got its name. A file that is moved here
   * keeps an old `changeTime`.
   */
  readonly arrivalTime: number;
  /** A text that changes with each write. */
  readonly version: string;
}

/**
 * The state of a file or of a directory, or `undefined` if there is none. This is much
 * faster than a read of the text.
 */
export function fileStateOf(file: string): FileState | undefined {
  const stats = statSync(file, { throwIfNoEntry: false });

  return (
    stats && {
      changeTime: stats.mtimeMs,
      arrivalTime: Math.max(stats.mtimeMs, stats.ctimeMs),
      // An atomic write makes a new file, which has a new number.
      version: `${stats.ino} ${stats.mtimeMs} ${stats.size}`,
    }
  );
}

/** The version of each file that a loader read, by its path. An absent file has none. */
export type FileVersions = ReadonlyMap<string, string | undefined>;

/** Gives the files that have a different version now. */
export const changedFilesOf = (versions: FileVersions): string[] =>
  Array.from(versions)
    .filter(([file, version]) => fileStateOf(file)?.version !== version)
    .map(([file]) => file);

/** How many times a loader reads files again that change while it runs. */
export const MAX_REPEATS = 10;

/** The warning for a file that changed after the last repeat. */
export const unstableFileWarning = (file: string): string =>
  `${file} changes again and again while StyleX makes the stylesheet. The stylesheet can have the old styles of this file. Stop the program that writes the file, and run Next.js again.`;

/** A file of a build that is absent, or that has a form that this plugin does not know. */
export class UnreadableFileError extends Error {
  constructor(file: string, cause: unknown) {
    super(`StyleX cannot read ${file}. ${errorMessage(cause)}`, { cause });
  }
}
