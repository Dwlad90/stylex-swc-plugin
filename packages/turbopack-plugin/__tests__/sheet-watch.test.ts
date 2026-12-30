/** The message of `next dev` when no module imports the carrier stylesheet. */

import { rmSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { openLedger, recordEntry } from '../src/rule-ledger';
import type { RuleLedger } from '../src/rule-ledger';
import { noteSheet, watchForSheet } from '../src/sheet-watch';
import { makeTemporaryDirectory } from './temporary-directory';

const CHECK_MS = 10_000;

let ledger: RuleLedger;
const warn = vi.fn<() => void>();

beforeEach(() => {
  const projectDir = makeTemporaryDirectory('sheet-watch');

  vi.useFakeTimers();
  warn.mockClear();
  ledger = openLedger(projectDir, path.join(projectDir, '.next', 'dev'), {});
});

afterEach(() => {
  vi.useRealTimers();
});

const compile = (name: string): void => {
  recordEntry(ledger, {
    file: path.join(ledger.stateDir, name),
    rules: [['x1', { ltr: '.x1{color:red}', rtl: null }, 3000]],
    tokenFiles: [],
    source: name,
  });
};

/** Gives the ledger the time of a later compile, because the clock of the test does not move it. */
const setLedgerTime = (seconds: number): void => {
  utimesSync(path.join(ledger.stateDir, 'cache', 'stylexswc', 'ledger'), seconds, seconds);
};

test('gives one warning if a module has styles and no loader makes the stylesheet', () => {
  watchForSheet(ledger.stateDir, warn);
  compile('a.js');
  vi.advanceTimersByTime(CHECK_MS);
  expect(warn).not.toHaveBeenCalled();

  vi.advanceTimersByTime(10 * CHECK_MS);
  expect(warn).toHaveBeenCalledOnce();
});

test('waits until no more modules are compiled', () => {
  watchForSheet(ledger.stateDir, warn);
  compile('a.js');

  for (let second = 1; second <= 5; second += 1) {
    setLedgerTime(second);
    vi.advanceTimersByTime(CHECK_MS);
  }

  expect(warn).not.toHaveBeenCalled();
  vi.advanceTimersByTime(CHECK_MS);
  expect(warn).toHaveBeenCalledOnce();
});

test('gives no warning if a loader makes the stylesheet, also in the run before', () => {
  noteSheet(ledger.stateDir);
  watchForSheet(ledger.stateDir, warn);
  compile('a.js');
  vi.advanceTimersByTime(10 * CHECK_MS);

  expect(warn).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

test('gives no warning if no module has styles, or if the user deletes the state', () => {
  watchForSheet(ledger.stateDir, warn);
  vi.advanceTimersByTime(10 * CHECK_MS);
  rmSync(ledger.stateDir, { recursive: true });
  vi.advanceTimersByTime(10 * CHECK_MS);

  expect(warn).not.toHaveBeenCalled();
});

test('does not count the modules that an earlier server compiled', () => {
  compile('a.js');
  watchForSheet(ledger.stateDir, warn);
  vi.advanceTimersByTime(10 * CHECK_MS);
  expect(warn).not.toHaveBeenCalled();

  compile('b.js');
  setLedgerTime(1);
  vi.advanceTimersByTime(2 * CHECK_MS);
  expect(warn).toHaveBeenCalledOnce();
});

test('stops without an error if it cannot read the state', () => {
  watchForSheet(ledger.stateDir, warn);

  const directory = path.join(ledger.stateDir, 'cache', 'stylexswc', 'ledger');

  // A file in the place of the directory gives an error that is not "absent".
  rmSync(directory, { recursive: true });
  writeFileSync(directory, '');

  expect(() => vi.advanceTimersByTime(CHECK_MS)).not.toThrow();
  expect(warn).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

test('works in a test with a DOM, where a timer is a number', () => {
  const setTimer = vi.spyOn(globalThis, 'setInterval').mockReturnValue(1 as never);

  expect(() => {
    watchForSheet(ledger.stateDir, warn);
  }).not.toThrow();
  setTimer.mockRestore();
});

// Next.js reads the config more than one time.
test('has one timer for each output directory', () => {
  watchForSheet(ledger.stateDir, warn);
  watchForSheet(ledger.stateDir, warn);

  expect(vi.getTimerCount()).toBe(1);
});
