/** A dev server of Vite with a browser that the test drives, for the tests of hot updates. */

import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';

import { createServer } from 'vite';
import type { HotPayload, Plugin, PluginOption, ViteDevServer } from 'vite';
import { expect, vi } from 'vitest';

import type { UnpluginStylexRSOptions } from '../src/types';
import { KEEP_REPLACED_RULES_MS } from '../src/utils/replacedRules';
import stylexSwc from '../src/vite';
import {
  NO_FILE_EVENTS,
  buildFixtureHtml,
  placeholder,
  stylexRuntimeStub,
  waitUntilSteady,
  writeFixtureRoot,
} from './viteFixtures';

export const ACCEPT_UPDATES: string = 'import.meta.hot.accept();\n';

export const plain = (text: string): string => `export const text = '${text}';\n${ACCEPT_UPDATES}`;

export const styled = (color: string, rest: string = ACCEPT_UPDATES): string =>
  `import * as stylex from '@stylexjs/stylex';
export const styles = stylex.create({ s: { color: '${color}' } });
${rest}`;

export const reloads = (payloads: HotPayload[]): number =>
  payloads.filter(payload => payload.type === 'full-reload').length;

export const wait = (ms: number): Promise<void> =>
  new Promise(resolve => {
    setTimeout(resolve, ms);
  });

function isHotPayload(payload: unknown): payload is HotPayload {
  return typeof payload === 'object' && payload !== null && 'type' in payload;
}

/** Makes each compile of a text slow, before StyleX gets it. */
export const slowCompile = (text: string, ms: number): Plugin => ({
  name: 'slow-compile',
  enforce: 'pre',
  async transform(code) {
    if (code.includes(text)) await wait(ms);
    return null;
  },
});

/** A plugin that stops one compile until the test lets it continue. */
export interface HeldCompile extends Plugin {
  /** Resolves when the compile stops. */
  readonly started: Promise<true>;
  readonly release: () => void;
}

/**
 * Holds one compile of a text. The first compile has the turn 1. StyleX gets the text after
 * that, or before it with `post`. A test that waits for a time measures the machine.
 */
export function holdCompile(
  text: string,
  turn: number,
  enforce: 'pre' | 'post' = 'pre'
): HeldCompile {
  const start = Promise.withResolvers<true>();
  const end = Promise.withResolvers<true>();
  let compiles = 0;

  return {
    name: `hold-compile-${enforce}`,
    enforce,
    started: start.promise,
    release: () => end.resolve(true),
    async transform(code) {
      if (!code.includes(text)) return null;

      compiles += 1;

      if (compiles === turn) {
        start.resolve(true);
        await end.promise;
      }

      return null;
    },
  };
}

/** Records each file that goes through the plugin pipeline, before StyleX gets it. */
export function recordCompiles(): Plugin & { compiled: string[] } {
  const compiled: string[] = [];

  return {
    name: 'record-compiles',
    enforce: 'pre',
    compiled,
    transform(_code, id) {
      compiled.push(path.basename(id));
      return null;
    },
  };
}

// Not a spy: Vitest clears the calls of all spies when one test ends, and these
// tests run at the same time.
export function recordMessages(server: ViteDevServer): HotPayload[] {
  const sent: HotPayload[] = [];
  const send = server.ws.send.bind(server.ws);

  Object.assign(server.ws, {
    send(payload: unknown) {
      if (!isHotPayload(payload)) return;

      sent.push(payload);
      send(payload);
    },
  });

  return sent;
}

export const updatedPathsIn = (payloads: HotPayload[]): string[] =>
  payloads.flatMap(payload =>
    payload.type === 'update' ? payload.updates.map(update => update.path) : []
  );

interface HotServerOptions {
  preTransformRequests?: boolean;
  options?: UnpluginStylexRSOptions;
  plugins?: PluginOption[];
}

/** What a test can do with the dev server and its browser. */
export interface HotServer {
  readonly server: ViteDevServer;
  /** The messages that the browser got. */
  readonly sent: HotPayload[];
  /** The path of the stylesheet with the rules. */
  readonly cssPath: string;
  updatedPaths(): string[];
  /** What the server does when the socket of a page opens. */
  connectBrowser(): void;
  /** From now, a connected page asks for the stylesheet after each message. */
  answerMessages(stylesheet?: string): void;
  forgetMessages(): void;
  pathOf(file: string): string;
  get(url: string): Promise<Response>;
  css(): Promise<string>;
  /** Waits until all messages are sent, also if there are none, and the old rules are gone. */
  quiet(): Promise<void>;
  /** Leaves only the rules of the newest compile, with no request for a module. */
  forgetReplacedRules(): Promise<void>;
  /** Opens the page: its modules, then the stylesheet. Forgets the messages of that. */
  open(...urls: string[]): Promise<void>;
  /** Writes a file and does not wait for the hot update. */
  write(file: string, source: string): Promise<void>;
  /** Writes a file and waits until the plugins finish the hot update. */
  edit(file: string, source: string): Promise<void>;
  firstMessage(): Promise<void>;
  close(): Promise<void>;
}

// A dev server with a browser that the test drives: it opens modules over HTTP,
// edits files as an editor does, and reads the messages that the browser got.
export async function startHotServer(
  files: Record<string, string>,
  { options = {}, plugins = [], preTransformRequests = false }: HotServerOptions = {}
): Promise<HotServer> {
  const root = await writeFixtureRoot('.stylex-vite-hot-', {
    'index.html': buildFixtureHtml,
    'global.css': `${placeholder}\n`,
    ...files,
  });
  // An edit ends when each plugin saw it. Vite sends its message immediately after that.
  let editCount = 0;
  let endedEditCount = 0;
  const lastHook: Plugin = {
    name: 'last-hook',
    enforce: 'post',
    handleHotUpdate() {
      endedEditCount += 1;
    },
  };
  const onConnection: Array<() => void> = [];
  const keepConnectionHandlers: Plugin = {
    name: 'keep-connection-handlers',
    configureServer(current) {
      const on = current.ws.on.bind(current.ws);

      Object.assign(current.ws, {
        on(event: string, handler: () => void) {
          if (event === 'connection') onConnection.push(handler);
          else on(event, handler);
        },
      });
    },
  };
  const server = await createServer({
    configFile: false,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    plugins: [
      keepConnectionHandlers,
      lastHook,
      ...plugins,
      stylexRuntimeStub,
      stylexSwc({
        rsOptions: { dev: true, unstable_moduleResolution: { type: 'commonJS' } },
        ...options,
      }),
    ],
    root,
    server: { middlewareMode: true, preTransformRequests, watch: NO_FILE_EVENTS },
  });
  const http = createHttpServer(server.middlewares);
  const sent = recordMessages(server);

  http.listen(0, '127.0.0.1');
  await once(http, 'listening');

  const address = http.address();

  if (!address || typeof address === 'string') throw new Error('The server has no port.');

  const cssPath = options.useCssPlaceholder ? '/global.css' : '/stylex.css';

  const hot: HotServer = {
    server,
    sent,
    cssPath,
    updatedPaths: () => updatedPathsIn(sent),
    connectBrowser() {
      for (const handler of onConnection) handler();
    },
    answerMessages(stylesheet = '/global.css') {
      const send = server.ws.send.bind(server.ws);

      Object.defineProperty(server.ws, 'clients', { value: new Set([{}]) });
      Object.assign(server.ws, {
        send(payload: unknown) {
          if (isHotPayload(payload)) send(payload);
          // The test can close the server before the answer.
          void server.transformRequest(stylesheet).catch(() => {});
        },
      });
    },
    forgetMessages() {
      sent.length = 0;
    },
    pathOf: (file: string) => path.join(root, file),
    get: (url: string) =>
      fetch(`http://127.0.0.1:${address.port}${url}`, {
        headers: { accept: url.endsWith('.css') ? 'text/css' : '*/*' },
      }),
    async css() {
      return (await this.get(cssPath)).text();
    },
    async quiet() {
      await waitUntilSteady(() => sent.length, 'sending messages', { allowZero: true });
      await wait(KEEP_REPLACED_RULES_MS);
    },
    forgetReplacedRules: () => server.restart(),
    async open(...urls: string[]) {
      for (const url of urls) await server.transformRequest(url);
      await server.transformRequest('/global.css');
      await server.transformIndexHtml('/index.html', buildFixtureHtml);
      // A browser with the stylesheet: a stale copy in the server is now possible.
      await this.css();
      await this.quiet();
      this.forgetMessages();
    },
    async write(file: string, source: string) {
      await writeFile(path.join(root, file), source);
      editCount += 1;
      server.watcher.emit('change', path.join(root, file));
    },
    async edit(file: string, source: string) {
      await this.write(file, source);

      const ownNumber = editCount;

      // Also the edits before this one, because their hooks can still run.
      await vi.waitFor(() => expect(endedEditCount).toBeGreaterThanOrEqual(ownNumber), {
        timeout: 30_000,
        interval: 1,
      });
    },
    firstMessage: () =>
      vi.waitFor(() => expect(sent).not.toEqual([]), { timeout: 10_000, interval: 5 }),
    async close() {
      http.closeAllConnections();
      http.close();
      await server.close();
    },
  };

  return hot;
}
