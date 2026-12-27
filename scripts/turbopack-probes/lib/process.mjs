/** Child process helpers that behave the same on POSIX and on Windows. */

import { spawn, spawnSync } from 'node:child_process';
import { constants } from 'node:os';

const IS_WINDOWS = process.platform === 'win32';

/** The time that a server gets to stop before it is killed. */
const STOP_GRACE_MS = 10_000;

const running = new Set();

// Each child leads its own process group, so Ctrl+C does not reach it. The exit
// is explicit, because Playwright also handles these signals and then a second
// signal does not end the process.
for (const signal of ['SIGHUP', 'SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    process.exit(128 + constants.signals[signal]);
  });
}

// Also after an error that nothing handles.
process.once('exit', () => {
  for (const child of running) killTree(child);
});

/**
 * Starts a command and collects its output.
 *
 * `output()` returns stdout and stderr in the order they arrived. `exited`
 * resolves with the exit code, or rejects if the command cannot start.
 */
export function start(command, args, options = {}) {
  const child = spawn(command, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    // A process group lets `killTree` reach the workers of the child.
    detached: !IS_WINDOWS,
    ...options,
  });
  const chunks = [];

  running.add(child);
  child.stdout?.on('data', chunk => chunks.push(chunk));
  child.stderr?.on('data', chunk => chunks.push(chunk));

  const exited = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', code => resolve(code ?? 1));
  }).finally(() => running.delete(child));

  // A caller can await `exited` much later. Without this handler, a command
  // that cannot start would end the process before the caller sees the error.
  exited.catch(() => {});

  return { child, exited, output: () => Buffer.concat(chunks).toString('utf8') };
}

/**
 * Runs a command to its end, or stops it after `timeoutMs`. The result has the
 * process id, which is also the id of the process group on POSIX.
 */
export async function run(command, args, { timeoutMs, ...options }) {
  // A timer with no time ends after 1 ms, and would stop each command at its start.
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError(`timeoutMs must be a positive number of ms. Got ${timeoutMs}.`);
  }

  const { child, exited, output } = start(command, args, options);
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    killTree(child);
  }, timeoutMs);

  try {
    const code = await exited;
    const note = timedOut ? `The command was stopped after ${timeoutMs} ms.\n` : '';

    return { code, timedOut, pid: child.pid, output: note + output() };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Runs pnpm as `run` does. On Windows, `pnpm` is a `.cmd` file and only a shell can
 * start it, so each argument must be a text that needs no quote.
 */
export const runPnpm = (args, options) => run('pnpm', args, { shell: IS_WINDOWS, ...options });

/** Tells whether a process ended, also by a signal, which gives no exit code. */
export const hasEnded = ({ exitCode, signalCode }) => exitCode !== null || signalCode !== null;

/** Stops a server, and kills it if it does not stop in time. */
export async function stop({ child, exited }) {
  if (hasEnded(child)) return;

  // Windows has no SIGINT for another process, so there the stop is hard.
  if (IS_WINDOWS) killTree(child);
  else child.kill('SIGINT');

  const timer = setTimeout(() => killTree(child), STOP_GRACE_MS);
  await exited.catch(() => {});
  clearTimeout(timer);
}

function killTree(child) {
  // A command that did not start has no process id.
  if (child.pid === undefined) return;

  if (IS_WINDOWS) {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F']);
    return;
  }

  try {
    process.kill(-child.pid, 'SIGKILL');
  } catch (error) {
    // The group has already ended.
    if (error.code !== 'ESRCH') throw error;
  }
}
