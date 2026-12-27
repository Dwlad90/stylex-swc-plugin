import path from 'node:path';

import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { normalizePath } from '../src/utils/bundledDevCss';
import { STYLESHEET_REPORT_EVENT } from '../src/utils/stylesheetReport';
import createViteDevSheet from '../src/utils/viteDevSheet';
import type { StyleXRules } from '../src/utils/viteDevSheet';
import { placeholder, removeFixtureRoots, writeFixtureRoot } from './viteFixtures';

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
  await removeFixtureRoots();
});

/** The rules of a module, with a different class for each name. */
const rulesOf = (name: string): StyleXRules[string] => [[name, { ltr: `.${name}{}` }, 3000]];

/** A server whose messages go to `send`. No browser connects to it. */
async function startServer(
  send: (paths: string[]) => void,
  root = process.cwd()
): Promise<ViteDevServer> {
  const server = await createServer({
    root,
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

function createSheet({ isBundled = false, hasMarker = false, onBundledRefresh = () => {} } = {}) {
  return createViteDevSheet({
    bundledDevCss: { enabled: isBundled, configureServer() {}, refresh: onBundledRefresh },
    cssPlaceholder: hasMarker ? placeholder : false,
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

  // The Vite client ignores an update of a module that the page did not run yet.
  describe('when a page reports the stylesheet that it runs', () => {
    async function startPage() {
      const root = await writeFixtureRoot('.stylex-dev-sheet-', { 'global.css': placeholder });
      const server = await startServer(() => {}, root);
      const sheet = createSheet({ hasMarker: true });
      const send = vi.fn<(payload: unknown) => void>();
      let report: (data: unknown, page: { send: typeof send }) => void = () => {};

      Object.assign(server.ws, {
        on(event: string, handler: typeof report) {
          if (event === STYLESHEET_REPORT_EVENT) report = handler;
        },
      });
      sheet.configureServer(server);
      await server.transformRequest('/global.css');

      const id = normalizePath(path.join(root, 'global.css'));

      sheet.noteStylesheetRules(id);

      return {
        id,
        server,
        sheet,
        send,
        revision: sheet.stylesheetRevisionOf(id),
        /** Adds a module with StyleX and waits for the refresh. */
        addRules: async (name: string) => {
          const sent = vi.spyOn(server.ws, 'send');

          sheet.recordRules(name, rulesOf(name));
          await vi.waitFor(() => expect(sent).toHaveBeenCalled());
          // The refresh is complete a moment after its message.
          await Promise.resolve();
          sent.mockRestore();
        },
        report: (data: unknown) => report(data, { send }),
      };
    }

    test('sends an update to a page that has old rules', async () => {
      const { addRules, id, report, revision, send } = await startPage();

      await addRules('a');
      report({ id, revision });

      expect(send).toHaveBeenCalledTimes(1);
      expect(send.mock.calls[0]?.[0]).toMatchObject({
        type: 'update',
        updates: [
          { type: 'css-update', path: '/global.css' },
          { type: 'js-update', path: '/global.css' },
        ],
      });
    });

    test('sends nothing to a page that has the newest rules', async () => {
      const { addRules, id, report, send, sheet } = await startPage();

      await addRules('a');
      sheet.noteStylesheetRules(id);
      report({ id, revision: sheet.stylesheetRevisionOf(id) });

      expect(send).not.toHaveBeenCalled();
    });

    // The page runs the stylesheet now, so it will use the update that is due.
    test('sends nothing if the refresh for the new rules is still due', async () => {
      const { id, report, revision, send, sheet } = await startPage();

      sheet.recordRules('a', rulesOf('a'));
      report({ id, revision });

      expect(send).not.toHaveBeenCalled();
    });

    test('ignores a report that is not correct, or that comes after the server closes', async () => {
      const { addRules, id, report, revision, send, server } = await startPage();

      await addRules('a');
      for (const data of [
        undefined,
        null,
        'global.css',
        { id },
        { id: 1, revision },
        { id, revision: '0' },
        { id: '/other.css', revision },
      ]) {
        report(data);
      }
      server.watcher.emit('close');
      report({ id, revision });

      expect(send).not.toHaveBeenCalled();
    });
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
