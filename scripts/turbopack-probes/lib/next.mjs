/** Runs `next build` and `next dev`. */

import { createServer } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';

import { run, start, stop } from './process.mjs';

/**
 * The limit of one build. The builds of the fixtures take less than 10 seconds
 * on a developer machine. A build that waits for itself never ends.
 */
const BUILD_TIMEOUT_MS = 60_000;

const READY_TIMEOUT_MS = 60_000;

const nextEnv = () => ({ ...process.env, NEXT_TELEMETRY_DISABLED: '1', NO_COLOR: '1' });

/** Builds one project. Returns the exit code and the output. */
export const buildProject = (install, dir) =>
  run(process.execPath, [install.nextBin, 'build', dir], {
    cwd: dir,
    env: nextEnv(),
    timeoutMs: BUILD_TIMEOUT_MS,
  });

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

/** Runs `use` with the URL of a dev server, and always stops the server. */
export async function withDevServer(install, dir, use) {
  const port = await freePort();
  const server = start(
    process.execPath,
    [install.nextBin, 'dev', dir, '--port', String(port), '--hostname', '127.0.0.1'],
    { cwd: dir, env: nextEnv() }
  );

  try {
    await waitUntilReady(server);
    return await use(`http://127.0.0.1:${port}`);
  } catch (error) {
    throw new Error(`${error.message}\n--- next dev ---\n${server.output()}`, { cause: error });
  } finally {
    await stop(server);
  }
}

async function waitUntilReady(server) {
  const deadline = Date.now() + READY_TIMEOUT_MS;

  while (!/ready in/i.test(server.output())) {
    if (server.child.exitCode !== null) throw new Error('next dev stopped before it was ready.');
    if (Date.now() > deadline) throw new Error('next dev was not ready in time.');
    await sleep(50);
  }
}
