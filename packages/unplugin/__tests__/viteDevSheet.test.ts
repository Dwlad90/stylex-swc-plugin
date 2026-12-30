import { promises } from 'node:fs';
import path from 'node:path';

import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { normalizePath } from '../src/utils/filePath';
import type { StyleXRules } from '../src/utils/getStyleXRules';
import { PAGE_REPORT_EVENT, STYLESHEET_REPORT_EVENT } from '../src/utils/stylesheetReport';
import createViteDevSheet from '../src/utils/viteDevSheet';
import { compiledModuleOf } from '../src/utils/viteEnvironment';
import { placeholder, removeFixtureRoots, settle, writeFixtureRoot } from './viteFixtures';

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
    bundledDevCss: { enabled: isBundled, refresh: onBundledRefresh },
    cssPlaceholder: hasMarker ? placeholder : false,
    hasRules: true,
    hasStyleX: () => true,
    hasValidExtension: () => true,
    isSelected: () => true,
    linkPath: () => STYLESHEET,
    rules: {},
  });
}

/** Holds the first read of a file. All other reads, also those of Vite, get to the disk. */
function holdFirstRead(name: string) {
  const start = Promise.withResolvers<true>();
  const answer = Promise.withResolvers<string>();
  const readFromDisk = promises.readFile;
  let isHeld = false;
  const readFile = vi.spyOn(promises, 'readFile').mockImplementation((file, options) => {
    if (isHeld || typeof file !== 'string' || path.basename(file) !== name) {
      return readFromDisk(file, options);
    }

    isHeld = true;
    start.resolve(true);

    return answer.promise;
  });

  return {
    started: start.promise,
    finish: answer.resolve,
    restore: () => {
      readFile.mockRestore();
    },
  };
}

/** The revision in the report of a stylesheet that is compiled now. */
function revisionOf(sheet: ReturnType<typeof createSheet>, id: string): number | undefined {
  const module = compiledModuleOf({}, id, undefined);

  sheet.noteTransform(module);

  return sheet.stylesheetRevisionOf(module);
}

type SendToPage = (payload: unknown) => void;

/** Lets a test do what a page does: open its socket, and report its stylesheet. */
function capturePage(server: ViteDevServer) {
  const handlers = new Map<string, (data?: unknown, page?: { send: SendToPage }) => void>();
  const send = vi.fn<SendToPage>();

  Object.assign(server.ws, {
    on(event: string, handler: (data?: unknown, page?: { send: SendToPage }) => void) {
      handlers.set(event, handler);
    },
  });

  return {
    send,
    connect: () => handlers.get('connection')?.(),
    report: (data: unknown) => handlers.get(STYLESHEET_REPORT_EVENT)?.(data, { send }),
    reportPage: (data: unknown) => handlers.get(PAGE_REPORT_EVENT)?.(data, { send }),
  };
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

  test('sends one message for two edits at the same time', async () => {
    const send = vi.fn<(paths: string[]) => void>();
    const sheet = createSheet();
    const server = await startServer(send);
    // The plugin of the framework compiles such a file, so the hook only sends the rules.
    const edit = (file: string) =>
      sheet.handleHotUpdate({ file, server, modules: [], read: () => '', timestamp: 0 });

    sheet.configureServer(server);
    sheet.recordRules('a', rulesOf('a'));
    await Promise.all([edit('/a.vue'), edit('/b.vue')]);
    expect(send.mock.calls).toEqual([[[STYLESHEET]]]);

    sheet.recordRules('b', rulesOf('b'));
    await edit('/b.vue');
    expect(send).toHaveBeenCalledTimes(2);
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
    await oldServer.close();
    await passTime();

    expect(sheet.server).toBe(newServer);
    expect(sendOld).not.toHaveBeenCalled();
    expect(sendNew).not.toHaveBeenCalled();

    sheet.recordRules('b', rulesOf('b'));
    await passTime();
    expect(sendNew.mock.calls).toEqual([[[STYLESHEET]]]);
  });

  test('ignores the end of a refresh that an old server started', async () => {
    const root = await writeFixtureRoot('.stylex-dev-sheet-', { 'global.css': placeholder });
    const send = vi.fn<(paths: string[]) => void>();
    const [oldServer, server] = [await startServer(send, root), await startServer(() => {}, root)];
    const sheet = createSheet({ hasMarker: true });
    const read = holdFirstRead('global.css');

    try {
      await Promise.all(
        [oldServer, server].map(({ moduleGraph }) => moduleGraph.ensureEntryFromUrl('/global.css'))
      );
      sheet.configureServer(oldServer);
      sheet.recordRules('a', rulesOf('a'));
      await read.started;
      sheet.recordRules('b', rulesOf('b'));
      sheet.configureServer(server);
      read.finish(placeholder);
      await settle();

      expect(send).not.toHaveBeenCalled();
      // No rule changed after the restart, so Vite must not update the stylesheet.
      expect(
        await sheet.handleHotUpdate({
          file: '/a.js',
          modules: [],
          read: () => '',
          server,
          timestamp: 0,
        })
      ).toBeUndefined();
    } finally {
      read.restore();
    }
  });

  // The first refresh waits for the disk, and the second one does not.
  test('sends no message again when an older refresh ends last', async () => {
    const root = await writeFixtureRoot('.stylex-dev-sheet-', { 'global.css': placeholder });
    const send = vi.fn<(paths: string[]) => void>();
    const server = await startServer(send, root);
    const sheet = createSheet({ hasMarker: true });
    const read = holdFirstRead('global.css');

    try {
      await server.moduleGraph.ensureEntryFromUrl('/global.css');
      sheet.configureServer(server);
      sheet.recordRules('a', rulesOf('a'));
      await read.started;
      sheet.recordRules('b', rulesOf('b'));
      await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(1));
      read.finish(placeholder);
      await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2));
      // Longer than the time before the next refresh.
      await settle();

      expect(send).toHaveBeenCalledTimes(2);
    } finally {
      read.restore();
    }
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
      const page = capturePage(server);

      sheet.configureServer(server);
      await server.transformRequest('/global.css');

      const id = normalizePath(path.join(root, 'global.css'));

      sheet.noteStylesheetRules(id);

      return {
        id,
        server,
        sheet,
        ...page,
        revision: revisionOf(sheet, id),
        /** Adds a module with StyleX and waits for the refresh. */
        addRules: async (name: string) => {
          const sent = vi.spyOn(server.ws, 'send');

          sheet.recordRules(name, rulesOf(name));
          await vi.waitFor(() => expect(sent).toHaveBeenCalled());
          // The refresh is complete a moment after its message.
          await Promise.resolve();
          sent.mockRestore();
        },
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
      report({ id, revision: revisionOf(sheet, id) });

      expect(send).not.toHaveBeenCalled();
    });

    // The page runs the stylesheet now, so it will use the update that is due.
    test('sends nothing if the refresh for the new rules is still due', async () => {
      const { id, report, revision, send, sheet } = await startPage();

      sheet.recordRules('a', rulesOf('a'));
      report({ id, revision });

      expect(send).not.toHaveBeenCalled();
    });

    // The message of the edit came too early for this page, and the refresh does not repeat it.
    test.each(['imported', 'linked'])(
      'sends the %s stylesheet to a page that missed the message of an edit',
      async kind => {
        const { id, report, reportPage, revision, send, server, sheet } = await startPage();
        const page = sheet.notePage();

        if (kind === 'linked') {
          await server.transformRequest('/global.css?direct');
          sheet.noteLinkedStylesheet(`${id}?direct`);
        }

        sheet.recordRules('a', rulesOf('a'));
        await sheet.handleHotUpdate({
          file: '/a.vue',
          modules: [],
          read: () => '',
          server,
          timestamp: Date.now(),
        });

        if (kind === 'linked') reportPage({ page, isRestored: false });
        else report({ id, revision });

        expect(send).toHaveBeenCalledTimes(1);
      }
    );

    test('sends an update to a page with old HTML only if a page links the stylesheet', async () => {
      const { addRules, id, reportPage, send, server, sheet } = await startPage();
      const oldPage = { page: sheet.notePage(), isRestored: false };

      await server.transformRequest('/global.css?direct');
      await addRules('a');
      reportPage(oldPage);
      expect(send).not.toHaveBeenCalled();

      sheet.noteLinkedStylesheet(`${id}?direct`);
      reportPage(oldPage);
      expect(send).toHaveBeenCalledTimes(1);
    });

    test('sends no update of a linked stylesheet whose file is deleted', async () => {
      const { addRules, id, reportPage, send, server, sheet } = await startPage();
      const oldPage = { page: sheet.notePage(), isRestored: false };

      await server.transformRequest('/global.css?direct');
      sheet.noteLinkedStylesheet(`${id}?direct`);
      server.watcher.emit('unlink', id);
      // Vite sends its own message about the file.
      await settle();
      await addRules('a');
      reportPage(oldPage);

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
      await server.close();
      report({ id, revision });

      expect(send).not.toHaveBeenCalled();
    });
  });

  // A page asks for a stylesheet behind a `<link>` before its socket opens.
  describe('when a page reports its HTML', () => {
    async function startPage() {
      const broadcast = vi.fn<(paths: string[]) => void>();
      const server = await startServer(broadcast);
      const sheet = createSheet();
      const page = capturePage(server);

      sheet.configureServer(server);

      const oldPage = { page: sheet.notePage(), isRestored: false };

      vi.useFakeTimers();
      sheet.recordRules('a', rulesOf('a'));
      await passTime();
      broadcast.mockClear();

      return { ...page, broadcast, oldPage, server, sheet };
    }

    test('sends an update to a page that has old rules', async () => {
      const { oldPage, reportPage, send } = await startPage();

      reportPage(oldPage);

      expect(send).toHaveBeenCalledTimes(1);
      expect(send.mock.calls[0]?.[0]).toMatchObject({
        type: 'update',
        updates: [{ type: 'css-update', path: STYLESHEET }],
      });
    });

    test('sends nothing to a page that has the newest rules', async () => {
      const { reportPage, send, sheet } = await startPage();

      reportPage({ page: sheet.notePage(), isRestored: false });

      expect(send).not.toHaveBeenCalled();
    });

    // The Vite client can load the page again for each answer.
    test('answers HTML that the host keeps one time for each change of the rules', async () => {
      const { oldPage, reportPage, send, sheet } = await startPage();

      reportPage(oldPage);
      reportPage(oldPage);
      expect(send).toHaveBeenCalledTimes(1);

      sheet.recordRules('b', rulesOf('b'));
      await passTime();
      reportPage(oldPage);
      reportPage(oldPage);
      expect(send).toHaveBeenCalledTimes(2);
    });

    // Vite can give an old stylesheet from its cache until the refresh.
    test('sends an update to a page whose HTML is newer than the last refresh', async () => {
      const { reportPage, send, sheet } = await startPage();

      sheet.recordRules('b', rulesOf('b'));

      const page = { page: sheet.notePage(), isRestored: false };

      await passTime();
      reportPage(page);

      expect(send).toHaveBeenCalledTimes(1);
    });

    // The browser can show old code and an old stylesheet from its cache.
    test('loads a page again after a step back if an edit changed the rules', async () => {
      const { oldPage, reportPage, send, server, sheet } = await startPage();

      server.watcher.emit('change', '/a.js');
      reportPage({ page: sheet.notePage(), isRestored: true });
      expect(send).not.toHaveBeenCalled();

      // Also if the page got an update before the user left it.
      reportPage(oldPage);
      reportPage({ ...oldPage, isRestored: true });
      expect(send).toHaveBeenCalledTimes(2);
      expect(send).toHaveBeenLastCalledWith({ type: 'full-reload', path: '*' });
    });

    // The modules of the first page compile after its HTML, and this also changes the rules.
    test('sends only an update after a step back if no file changed', async () => {
      const { oldPage, reportPage, send } = await startPage();

      reportPage(oldPage);
      reportPage({ ...oldPage, isRestored: true });

      expect(send).toHaveBeenCalledTimes(2);
      expect(send.mock.calls[1]?.[0]).toMatchObject({
        type: 'update',
        updates: [{ type: 'css-update', path: STYLESHEET }],
      });
    });

    test('sends one update to the first page, which got no message before', async () => {
      const { broadcast, connect, oldPage, reportPage, send } = await startPage();

      connect();
      reportPage(oldPage);
      await passTime();

      expect(send).not.toHaveBeenCalled();
      expect(broadcast.mock.calls).toEqual([[[STYLESHEET]]]);
    });

    // Each load of a page adds one, and a dev server can run for days.
    test('forgets the oldest pages if there are too many', async () => {
      const { oldPage, reportPage, send, sheet } = await startPage();
      const pages = Array.from({ length: 1000 }, () => sheet.notePage());

      sheet.recordRules('b', rulesOf('b'));
      await passTime();
      reportPage(oldPage);
      expect(send).not.toHaveBeenCalled();

      reportPage({ page: pages[0], isRestored: false });
      reportPage({ page: pages.at(-1), isRestored: false });
      expect(send).toHaveBeenCalledTimes(2);
    });

    test('ignores a report that is not correct, or that comes after the server closes', async () => {
      const { oldPage, reportPage, send, server } = await startPage();

      for (const data of [
        undefined,
        null,
        1,
        { page: oldPage.page },
        { ...oldPage, page: '1' },
        { ...oldPage, page: 99 },
      ]) {
        reportPage(data);
      }
      await server.close();
      reportPage(oldPage);

      expect(send).not.toHaveBeenCalled();
    });
  });

  test('does nothing without a server', async () => {
    const sheet = createSheet();

    vi.useFakeTimers();
    sheet.recordRules('a', rulesOf('a'));
    await passTime();

    expect(sheet.server).toBeNull();
    expect(sheet.acceptCompile(compiledModuleOf({}, 'a', undefined), false)).toBe(true);
    expect(logged).not.toHaveBeenCalled();
  });
});
