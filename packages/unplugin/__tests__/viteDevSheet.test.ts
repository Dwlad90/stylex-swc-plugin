import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import createViteDevSheet from '../src/utils/viteDevSheet';
import type { StyleXRules } from '../src/utils/viteDevSheet';

const STYLESHEET = '/stylex.css';

const servers: ViteDevServer[] = [];
const logged = vi.spyOn(console, 'error');

beforeEach(() => {
  logged.mockImplementation(() => {});
});

afterEach(async () => {
  vi.useRealTimers();
  logged.mockReset();
  await Promise.all(servers.splice(0).map(server => server.close()));
});

/** The rules of a module, with a different class for each name. */
const rulesOf = (name: string): StyleXRules[string] => [[name, { ltr: `.${name}{}` }, 3000]];

/** A server whose messages go to `send`. No browser connects to it. */
async function startServer(send: (paths: string[]) => void): Promise<ViteDevServer> {
  const server = await createServer({
    configFile: false,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, watch: null, ws: false },
  });

  servers.push(server);
  Object.assign(server.ws, {
    send(payload: { updates: Array<{ path: string }> }) {
      send(payload.updates.map(update => update.path));
    },
  });

  return server;
}

function createSheet({ isBundled = false, onBundledRefresh = () => {} } = {}) {
  return createViteDevSheet({
    bundledDevCss: { enabled: isBundled, configureServer() {}, refresh: onBundledRefresh },
    cssPlaceholder: false,
    hasStyleX: () => true,
    hasValidExtension: () => true,
    isSelected: () => true,
    linkPath: () => STYLESHEET,
    rules: {},
  });
}

const passTime = () => vi.advanceTimersByTimeAsync(1000);

describe('the dev stylesheet', () => {
  test('sends one message for the rules of many modules', async () => {
    const send = vi.fn<(paths: string[]) => void>();
    const sheet = createSheet();

    sheet.configureServer(await startServer(send));
    vi.useFakeTimers();
    for (const name of ['a', 'b', 'c']) sheet.recordRules(name, rulesOf(name));
    await passTime();

    expect(send.mock.calls).toEqual([[[STYLESHEET]]]);
  });

  test('sends the message again after a failure', async () => {
    const send = vi.fn<(paths: string[]) => void>().mockImplementationOnce(() => {
      throw new Error('The socket is closed.');
    });
    const sheet = createSheet();

    sheet.configureServer(await startServer(send));
    vi.useFakeTimers();
    sheet.recordRules('a', rulesOf('a'));
    await passTime();

    expect(send).toHaveBeenCalledTimes(2);
    expect(logged).toHaveBeenCalledTimes(1);
  });

  test('stops after three failures, and new rules start it again', async () => {
    const send = vi.fn<(paths: string[]) => void>(() => {
      throw new Error('The socket is closed.');
    });
    const sheet = createSheet();

    sheet.configureServer(await startServer(send));
    vi.useFakeTimers();
    sheet.recordRules('a', rulesOf('a'));
    await passTime();
    expect(send).toHaveBeenCalledTimes(3);

    sheet.recordRules('b', rulesOf('b'));
    await passTime();
    expect(send).toHaveBeenCalledTimes(6);
  });

  test('sends no old message to a new server', async () => {
    const sendOld = vi.fn<(paths: string[]) => void>();
    const sendNew = vi.fn<(paths: string[]) => void>();
    const sheet = createSheet();
    const [oldServer, newServer] = [await startServer(sendOld), await startServer(sendNew)];

    sheet.configureServer(oldServer);
    vi.useFakeTimers();
    sheet.recordRules('a', rulesOf('a'));
    sheet.configureServer(newServer);
    // Vite closes the old server after it starts the new one.
    oldServer.watcher.emit('close');
    await passTime();

    expect(sheet.server).toBe(newServer);
    expect(sendOld).not.toHaveBeenCalled();
    expect(sendNew).not.toHaveBeenCalled();

    sheet.recordRules('b', rulesOf('b'));
    await passTime();
    expect(sendNew.mock.calls).toEqual([[[STYLESHEET]]]);
  });

  test('refreshes again for rules that come during a refresh', async () => {
    const refresh = vi.fn<() => void>().mockImplementationOnce(() => {
      sheet.recordRules('b', rulesOf('b'));
    });
    const sheet = createSheet({ isBundled: true, onBundledRefresh: refresh });

    sheet.configureServer(await startServer(() => {}));
    vi.useFakeTimers();
    sheet.recordRules('a', rulesOf('a'));
    await passTime();

    expect(refresh).toHaveBeenCalledTimes(2);
  });

  test('does nothing without a server', async () => {
    const sheet = createSheet();

    vi.useFakeTimers();
    sheet.recordRules('a', rulesOf('a'));
    await passTime();

    expect(sheet.server).toBeNull();
    expect(sheet.noteCompile({}, 'a', false, undefined)).toBe(true);
    expect(logged).not.toHaveBeenCalled();
  });
});
