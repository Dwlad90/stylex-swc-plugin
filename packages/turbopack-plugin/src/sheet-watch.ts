/** Finds out in `next dev` that no module imports the carrier stylesheet. */

import { existsSync } from 'node:fs';

import { ignoreDiskError, stateDirectory, writeGeneratedFile } from './generated-files';
import { lastEntryTimeOf } from './rule-ledger';

/** The loader of the stylesheet is in the same queue as the other loaders, and can wait there. */
const CHECK_INTERVAL_MS = 10_000;

/**
 * The file that shows that a loader made the stylesheet. It is beside the cache of Turbopack,
 * which can give the stylesheet to the next server with no loader. A user deletes the two
 * together.
 */
const sheetMarkOf = (stateDir: string): string => stateDirectory(stateDir, 'sheet');

/** Tells that a loader makes the stylesheet. Only a message depends on this. */
export function noteSheet(stateDir: string): void {
  ignoreDiskError(() => {
    writeGeneratedFile(sheetMarkOf(stateDir), 'made');
  });
}

/** The directories that have a timer. Next.js reads the config more than one time. */
const watchedDirectories = new Set<string>();

/**
 * Calls `warn` one time if this server compiles modules with styles, and no loader makes the
 * stylesheet.
 *
 * Turbopack tells a loader nothing about the other modules, so this looks at the files that the
 * loaders write. It waits until no loader writes more, because a large application can take
 * a long time for its first route.
 */
export function watchForSheet(stateDir: string, warn: () => void): void {
  if (watchedDirectories.has(stateDir)) {
    return;
  }

  watchedDirectories.add(stateDir);

  // The entries of an earlier server do not show that the user opened a page now.
  const timeAtStart = lastEntryTimeOf(stateDir);
  let timeBefore = timeAtStart;

  /** Tells whether the answer is known, so that no more checks are necessary. */
  const check = (): boolean => {
    if (existsSync(sheetMarkOf(stateDir))) {
      return true;
    }

    const time = lastEntryTimeOf(stateDir);
    const isAbsent = time !== undefined && time !== timeAtStart && time === timeBefore;

    timeBefore = time;

    if (isAbsent) {
      warn();
    }

    return isAbsent;
  };

  const timer: { unref?: () => unknown } & ReturnType<typeof setInterval> = setInterval(() => {
    let isDone = true;

    // If the disk refuses a read, the loaders give the error. The checks then only stop.
    ignoreDiskError(() => {
      isDone = check();
    });

    if (isDone) {
      clearInterval(timer);
    }
  }, CHECK_INTERVAL_MS);

  // A command that only reads the config must be able to stop. In a test with a DOM, the timer
  // is a number.
  timer.unref?.();
}
