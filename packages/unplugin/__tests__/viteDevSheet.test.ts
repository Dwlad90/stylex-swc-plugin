import path from 'node:path';

import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { normalizePath } from '../src/utils/bundledDevCss';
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
  describe('with a page that did not run its stylesheets', () => {
    // The refresh also reads files, so the time passes in steps.
    async function passSeconds(seconds: number, stepMs = 10) {
      for (let passed = 0; passed < seconds * 1000; passed += stepMs) {
        await vi.advanceTimersByTimeAsync(stepMs);
        await new Promise(resolve => {
          setImmediate(resolve);
        });
      }
    }

    /** A page gets the stylesheets, and a module with StyleX comes some seconds later. */
    async function openPage({ loaded = ['global.css', 'other.css'], secondsLater = 0 } = {}) {
      const send = vi.fn<(paths: string[]) => void>();
      const root = await writeFixtureRoot('.stylex-dev-sheet-', {
        'global.css': placeholder,
        'other.css': placeholder,
      });
      const server = await startServer(send, root);
      const sheet = createSheet({ hasMarker: true });

      Object.defineProperty(server.ws, 'clients', { value: new Set([{}]) });
      sheet.configureServer(server);
      await server.transformRequest('/global.css');
      await server.transformRequest('/other.css');
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });

      const fileOf = (name: string) => normalizePath(path.join(root, name));

      for (const name of loaded) sheet.noteStylesheetLoad(fileOf(name))();
      await passSeconds(secondsLater, 200);
      sheet.recordRules('a', rulesOf('a'));
      while (send.mock.calls.length === 0) await passSeconds(0.01);

      return {
        server,
        sheet,
        fileOf,
        /** The stylesheets in each message, without the kind of the update. */
        messages: () => send.mock.calls.map(([paths]) => Array.from(new Set(paths)).toSorted()),
      };
    }

    test('repeats the message only for the stylesheets that no page loads', async () => {
      const { fileOf, messages, sheet } = await openPage();

      expect(messages()).toEqual([['/global.css', '/other.css']]);

      sheet.noteStylesheetLoad(fileOf('other.css'));
      await passSeconds(0.2);
      expect(messages().slice(1)).toEqual([['/global.css']]);

      sheet.noteStylesheetLoad(fileOf('global.css'))();
      await passSeconds(20, 200);
      expect(messages()).toHaveLength(2);
    });

    test('repeats the message if the last answer has old rules', async () => {
      const { fileOf, messages, sheet } = await openPage();

      sheet.noteStylesheetLoad(fileOf('global.css'))();
      sheet.noteStylesheetLoad(fileOf('other.css'))();
      sheet.recordRules('b', rulesOf('b'));
      while (messages().length === 1) await passSeconds(0.01);
      await passSeconds(0.2);

      // The first message, the one for the new rules, and its repeat.
      expect(messages()).toHaveLength(3);
    });

    test('stops after some seconds if no page loads the stylesheet', async () => {
      const { messages } = await openPage();

      await passSeconds(30, 200);

      const { length } = messages();

      await passSeconds(30, 200);
      expect(length).toBeGreaterThan(1);
      expect(messages()).toHaveLength(length);
    });

    // The client closes its error overlay for each message.
    test.each([
      ['no page loaded', { loaded: [] }],
      ['a page loaded some time ago', { secondsLater: 11 }],
    ])('does not repeat the message for a stylesheet that %s', async (_name, page) => {
      const { messages } = await openPage(page);

      await passSeconds(20, 200);
      expect(messages()).toHaveLength(1);
    });

    test('sends no message after the server closes', async () => {
      const { messages, server } = await openPage();

      const { length } = messages();

      server.watcher.emit('close');
      await passSeconds(20, 200);
      expect(messages()).toHaveLength(length);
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
