/** Reads what a loader must know about a file that it does not own. */

import { readFileSync, statSync } from 'node:fs';

/** Tells whether the system gave an error with one of these codes, such as `ENOENT`. */
export const hasErrorCode = (error: unknown, ...codes: string[]): boolean =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  codes.some(code => code === error.code);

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
      // An atomic write makes a new file, which has a new number.
      version: `${stats.ino} ${stats.mtimeMs} ${stats.size}`,
    }
  );
}

/** A file of a build that is absent, or that has a form that this plugin does not know. */
export class UnreadableFileError extends Error {
  constructor(file: string, cause: unknown) {
    super(`StyleX cannot read ${file}. ${cause instanceof Error ? cause.message : String(cause)}`, {
      cause,
    });
  }
}
