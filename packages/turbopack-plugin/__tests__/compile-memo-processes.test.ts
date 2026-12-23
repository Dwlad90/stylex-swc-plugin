import { fork } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, expect, test } from 'vitest';

const PROCESS = path.join(__dirname, '__fixtures__', 'memo-process.mjs');
const PROCESS_COUNT = 6;
const MODULE_COUNT = 40;

interface Report {
  compiles: number;
  wrong: number[];
}

let distDir: string;
let processes: ChildProcess[] = [];

/** Waits for the next message of a process. A process that stops gives an error. */
const messageFrom = (child: ChildProcess): Promise<unknown> =>
  new Promise((resolve, reject) => {
    child.once('message', resolve);
    child.once('exit', code => {
      reject(new Error(`A process stopped with the code ${code}. Its error is in the output.`));
    });
  });

beforeEach(() => {
  distDir = mkdtempSync(path.join(tmpdir(), 'stylex-memo-processes-'));
});

afterEach(async () => {
  // A process that still runs would make the directory again.
  await Promise.all(
    processes
      .filter(child => child.exitCode === null && child.signalCode === null)
      .map(child => {
        const exit = once(child, 'exit');

        child.kill();

        return exit;
      })
  );
  rmSync(distDir, { recursive: true, force: true });
});

// This test uses `dist`, because a new process cannot load the TypeScript source.
// Build the package first if you run Vitest directly. Turbo does this for you.
test('processes that ask for the same modules at one time share the results', async () => {
  processes = Array.from({ length: PROCESS_COUNT }, () =>
    fork(PROCESS, [distDir, String(MODULE_COUNT)])
  );

  await Promise.all(processes.map(messageFrom));

  const reports = await Promise.all(
    processes.map(async child => {
      const answer = messageFrom(child);

      child.send('start');

      return (await answer) as Report;
    })
  );

  expect(reports.flatMap(({ wrong }) => wrong)).toEqual([]);

  // Exactly one compile for each module is usual. On a busy machine, a process can
  // stop for longer than the life of its lock, and a second one then compiles too.
  const compiles = reports.reduce((sum, report) => sum + report.compiles, 0);

  expect(compiles).toBeGreaterThanOrEqual(MODULE_COUNT);
  expect(compiles).toBeLessThan(MODULE_COUNT * 1.5);

  // No lock and no temporary file stays.
  const files = readdirSync(path.join(distDir, 'cache', 'stylexswc', 'compile'));

  expect(files).toHaveLength(MODULE_COUNT);
  expect(files.filter(name => !name.endsWith('.json'))).toEqual([]);
}, 30_000);
