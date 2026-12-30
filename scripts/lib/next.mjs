/** Runs `next build` and `next dev`, and reads which Next.js is installed. */

import { readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';

import { hasEnded, run, start, stop } from './process.mjs';

/**
 * The limit of one build. The builds of the fixtures take less than 10 seconds
 * on a developer machine. A build that hangs must not stop the job.
 */
const BUILD_TIMEOUT_MS = 60_000;

const READY_TIMEOUT_MS = 60_000;

const nextEnv = env => ({
  ...process.env,
  NEXT_TELEMETRY_DISABLED: '1',
  NO_COLOR: '1',
  ...env,
});

/** Builds one project. Returns the exit code, the output and the process id. */
export const buildProject = (
  install,
  dir,
  { args = [], env = {}, timeoutMs = BUILD_TIMEOUT_MS } = {}
) =>
  run(process.execPath, [install.nextBin, 'build', dir, ...args], {
    cwd: dir,
    env: nextEnv(env),
    timeoutMs,
  });

/** The versions and the command of the Next.js that is installed in a directory. */
export function readInstalledNext(root) {
  const packageDir = name => path.join(root, 'node_modules', name);
  const versionOf = name =>
    JSON.parse(readFileSync(path.join(packageDir(name), 'package.json'), 'utf8')).version;

  return {
    nextVersion: versionOf('next'),
    reactVersion: versionOf('react'),
    nextBin: path.join(packageDir('next'), 'dist', 'bin', 'next'),
  };
}

async function freePort() {
  const server = createServer();

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address();

  await promisify(server.close.bind(server))();

  return port;
}

/**
 * Runs `use` with the URL of a dev server, and always stops the server. `use`
 * also gets the process id and the `performance.now()` time of the start.
 */
export async function withDevServer(install, dir, use, { args = [], env = {} } = {}) {
  const port = await freePort();
  const startedAt = performance.now();
  const server = start(
    process.execPath,
    [install.nextBin, 'dev', dir, '--port', String(port), '--hostname', '127.0.0.1', ...args],
    { cwd: dir, env: nextEnv(env) }
  );

  try {
    await waitUntilReady(server);
    return await use(`http://127.0.0.1:${port}`, {
      pid: server.child.pid,
      startedAt,
    });
  } catch (error) {
    throw new Error(`${error.message}\n--- next dev ---\n${server.output()}`, { cause: error });
  } finally {
    await stop(server);
  }
}

async function waitUntilReady(server) {
  const deadline = Date.now() + READY_TIMEOUT_MS;

  while (!/ready in/i.test(server.output())) {
    if (hasEnded(server.child)) throw new Error('next dev stopped before it was ready.');
    if (Date.now() > deadline) throw new Error('next dev was not ready in time.');
    await sleep(50);
  }
}
