import { once } from 'node:events';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';

import vue from '@vitejs/plugin-vue';
import { createServer } from 'vite';
import type { HotPayload, Plugin, PluginOption, ViteDevServer } from 'vite';
import { afterAll, describe, expect, test, vi } from 'vitest';

import type { UnpluginStylexRSOptions } from '../src/types';
import { KEEP_REPLACED_RULES_MS } from '../src/utils/replacedRules';
import stylexSwc from '../src/vite';
import {
  NO_FILE_EVENTS,
  buildFixtureHtml,
  placeholder,
  removeFixtureRoots,
  stylexRuntimeStub,
  waitUntilSteady,
  writeFixtureRoot,
} from './viteFixtures';

// Not after each test, because other tests still use their directories.
afterAll(removeFixtureRoots);

// Stands in for a compile-time macro. StyleX cannot read `brand()`, so a module
// that has it compiles only after this plugin.
const expandBrandMacro: Plugin = {
  name: 'expand-brand-macro',
  enforce: 'pre',
  transform(code) {
    return code.includes('brand(') ? code.replaceAll(/brand\(('[^']+')\)/g, '$1') : null;
  },
};

const macroSource = (...colors: string[]): string => `import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
${colors.map((color, index) => `  s${index}: { color: brand('${color}') },`).join('\n')}
});
`;

const ACCEPT_UPDATES = 'import.meta.hot.accept();\n';

const plain = (text: string): string => `export const text = '${text}';\n${ACCEPT_UPDATES}`;

const styled = (color: string, rest = ACCEPT_UPDATES): string =>
  `import * as stylex from '@stylexjs/stylex';
export const styles = stylex.create({ s: { color: '${color}' } });
${rest}`;

const reloads = (payloads: HotPayload[]): number =>
  payloads.filter(payload => payload.type === 'full-reload').length;

const wait = (ms: number): Promise<void> =>
  new Promise(resolve => {
    setTimeout(resolve, ms);
  });

function isHotPayload(payload: unknown): payload is HotPayload {
  return typeof payload === 'object' && payload !== null && 'type' in payload;
}

/** Makes each compile of a text slow, before StyleX gets it. */
const slowCompile = (text: string, ms: number): Plugin => ({
  name: 'slow-compile',
  enforce: 'pre',
  async transform(code) {
    if (code.includes(text)) await wait(ms);
    return null;
  },
});

/** Makes the first compiles of a text slow, each with its own time. */
const slowInTurn = (text: string, ...delays: number[]): Plugin => ({
  name: 'slow-in-turn',
  enforce: 'pre',
  async transform(code) {
    if (code.includes(text)) await wait(delays.shift() ?? 0);
    return null;
  },
});

/** Records each file that goes through the plugin pipeline, before StyleX gets it. */
function recordCompiles(): Plugin & { compiled: string[] } {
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
function recordMessages(server: ViteDevServer): HotPayload[] {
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

const updatedPathsIn = (payloads: HotPayload[]): string[] =>
  payloads.flatMap(payload =>
    payload.type === 'update' ? payload.updates.map(update => update.path) : []
  );

interface HotServerOptions {
  preTransformRequests?: boolean;
  options?: UnpluginStylexRSOptions;
  plugins?: PluginOption[];
}

// A dev server with a browser that the test drives: it opens modules over HTTP,
// edits files as an editor does, and reads the messages that the browser got.
async function startHotServer(
  files: Record<string, string>,
  { options = {}, plugins = [], preTransformRequests = false }: HotServerOptions = {}
) {
  const root = await writeFixtureRoot('.stylex-vite-hot-', {
    'index.html': buildFixtureHtml,
    'global.css': `${placeholder}\n`,
    ...files,
  });
  // Resolves when each plugin saw the edit. Vite sends its message immediately
  // after that. A test that only waits for a time measures a slow machine.
  let hooksEnded = Promise.withResolvers<true>();
  const lastHook: Plugin = {
    name: 'last-hook',
    enforce: 'post',
    handleHotUpdate() {
      hooksEnded.resolve(true);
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

  return {
    server,
    sent,
    cssPath,
    updatedPaths: () => updatedPathsIn(sent),
    /** What the server does when the socket of a page opens. */
    connectBrowser() {
      for (const handler of onConnection) handler();
    },
    /** From now, a connected page asks for the stylesheet after each message. */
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
    /** Waits until all messages are sent, also if there are none, and the old rules are gone. */
    async quiet() {
      await waitUntilSteady(() => sent.length, 'sending messages', { allowZero: true });
      await wait(KEEP_REPLACED_RULES_MS);
    },
    /** Leaves only the rules of the newest compile, with no request for a module. */
    forgetReplacedRules: () => server.restart(),
    /** Opens the page: its modules, then the stylesheet. Forgets the messages of that. */
    async open(...urls: string[]) {
      for (const url of urls) await server.transformRequest(url);
      await server.transformRequest('/global.css');
      await server.transformIndexHtml('/index.html', buildFixtureHtml);
      // A browser with the stylesheet: a stale copy in the server is now possible.
      await this.css();
      await this.quiet();
      this.forgetMessages();
    },
    /** Writes a file and does not wait for the hot update. */
    async write(file: string, source: string) {
      await writeFile(path.join(root, file), source);
      server.watcher.emit('change', path.join(root, file));
    },
    /** Writes a file and waits until the plugins finish the hot update. */
    async edit(file: string, source: string) {
      hooksEnded = Promise.withResolvers<true>();
      await this.write(file, source);
      await hooksEnded.promise;
    },
    firstMessage: () =>
      vi.waitFor(() => expect(sent).not.toEqual([]), { timeout: 10_000, interval: 5 }),
    async close() {
      http.closeAllConnections();
      http.close();
      await server.close();
    },
  };
}

interface MacroEdit {
  /** The errors before the browser asks for the module. */
  errors: HotPayload[];
  /** The stylesheet immediately after the first message. */
  servedCss: string;
  /** The stylesheet after the browser got the new module, without the replaced rules. */
  settledCss: string;
  /** A message made the browser get the stylesheet again: an update of it, or a page reload. */
  isRefreshed: boolean;
}

// Edits one module. After the first message from the dev server it fetches only
// the stylesheet, because a page reload can ask for the stylesheet before the
// module. Reports what the browser got.
async function editMacroModule(
  before: string,
  after: string,
  {
    options = {},
    ssr = false,
    truncateFirst = false,
    file = 'main.js',
    url = `/${file}`,
  }: {
    file?: string;
    options?: UnpluginStylexRSOptions;
    ssr?: boolean;
    truncateFirst?: boolean;
    url?: string;
  } = {}
): Promise<MacroEdit> {
  const hot = await startHotServer({ [file]: before }, { options, plugins: [expandBrandMacro] });

  try {
    await hot.server.environments[ssr ? 'ssr' : 'client'].transformRequest(url);
    await hot.open();

    // Some editors make the file empty before they write it, and the watcher
    // can report the empty file. Vite waits for the content up to 100 ms.
    if (truncateFirst) {
      await hot.write(file, '');
      await wait(30);
      await writeFile(hot.pathOf(file), after);
    } else {
      await hot.edit(file, after);
    }

    await hot.firstMessage();

    const servedCss = await hot.css();
    const errors = hot.sent.filter(payload => payload.type === 'error');

    // The old rules stay until the browser gets the new code.
    if (!ssr) await hot.get(url);
    await hot.quiet();

    return {
      errors,
      servedCss,
      settledCss: await hot.css(),
      isRefreshed: hot.updatedPaths().includes(hot.cssPath) || reloads(hot.sent) > 0,
    };
  } finally {
    await hot.close();
  }
}

// The tests wait much more than they work, so they run at the same time. Their
// waits can be longer than the default limit of 5 seconds.
describe('Vite hot update', { concurrent: true, timeout: 60_000 }, () => {
  // A hot update must use the output of the plugins that run before StyleX. The
  // raw file can have macros that StyleX cannot read.
  describe.each([
    ['a stylesheet with the marker', { useCssPlaceholder: placeholder }],
    ['a standalone stylesheet', { fileName: 'stylex.css' }],
  ])('of a module with macros, with %s', (_name, options) => {
    test('updates the rules of a module with macros', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), { options });

      expect(edit.errors).toEqual([]);
      expect(edit.isRefreshed).toBe(true);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('drops the old rules of a module that has a query', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        url: '/main.js?part=1',
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('updates the rules of a module that only the server uses', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        ssr: true,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('drops the rules of a module that loses its styles', async () => {
      const edit = await editMacroModule(macroSource('red'), 'export const styles = {};\n', {
        options,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.isRefreshed).toBe(true);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('keeps the replaced rules until the page can have the new code', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), { options });

      expect(edit.servedCss).toMatch(/color:\s*red/);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
      expect(edit.settledCss).toMatch(/color:\s*blue/);
    });

    test('does not keep the old value of a variable', async () => {
      // The value of a media query has its own rule, which the edit removes.
      const tokens = (value: string) => `import * as stylex from '@stylexjs/stylex';
export const tokens = stylex.defineVars({ text: ${value} });
`;
      const edit = await editMacroModule(
        tokens("{ default: brand('red'), '@media (min-width: 1px)': 'blue' }"),
        tokens("brand('red')"),
        { options, file: 'tokens.stylex.js' }
      );

      expect(edit.servedCss).toMatch(/:\s*red/);
      expect(edit.servedCss).not.toMatch(/:\s*blue/);
    });

    test('keeps the last good rules after an edit that does not compile', async () => {
      const edit = await editMacroModule(macroSource('red'), `${macroSource('blue')}const =`, {
        options,
      });

      // The hook is silent. The error comes with the module request.
      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*red/);
    });

    test('waits for an editor that makes the file empty first', async () => {
      const edit = await editMacroModule(macroSource('red'), macroSource('blue'), {
        options,
        truncateFirst: true,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
      expect(edit.settledCss).not.toMatch(/color:\s*red/);
    });

    test('updates a very large module', async () => {
      const colors = Array.from({ length: 2000 }, (_, i) => `#${(i + 0x100000).toString(16)}`);
      const edit = await editMacroModule(macroSource('red'), macroSource(...colors), { options });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toContain(colors[0]);
      expect(edit.servedCss).toContain(colors.at(-1));
    });

    test('updates a module that gets its first styles', async () => {
      const edit = await editMacroModule('export const styles = {};\n', macroSource('blue'), {
        options,
      });

      expect(edit.errors).toEqual([]);
      expect(edit.servedCss).toMatch(/color:\s*blue/);
    });
  });

  // Vite chooses between an update and a page reload from the code that the
  // browser has, so a compile inside the hook must not change that choice.
  describe('and the choice between an update and a reload', () => {
    // Stands in for the refresh plugin of a framework: a file with a component
    // accepts its own updates.
    const refreshPlugin: Plugin = {
      name: 'refresh-plugin',
      transform(code) {
        return code.includes('component') ? `${code}\nimport.meta.hot.accept();\n` : null;
      },
    };
    const component = 'export const component = () => styles;\n';
    const options = { useCssPlaceholder: placeholder };

    test('reloads the page when a styles file gets its first component', async () => {
      const hot = await startHotServer(
        { 'main.js': "import './card.js';\n", 'card.js': styled('red', '') },
        { options, plugins: [refreshPlugin] }
      );

      try {
        await hot.open('/main.js', '/card.js');
        await hot.edit('card.js', styled('blue', component));
        await hot.quiet();

        expect(reloads(hot.sent)).toBe(1);
        expect(hot.updatedPaths()).not.toContain('/card.js');
        expect(await hot.css()).toMatch(/color:\s*blue/);
      } finally {
        await hot.close();
      }
    });

    test('reloads the page when a file with a new component has no styles now', async () => {
      const hot = await startHotServer(
        { 'main.js': "import './card.js';\n", 'card.js': styled('red', '') },
        { options, plugins: [refreshPlugin] }
      );

      try {
        await hot.open('/main.js', '/card.js');
        await hot.edit('card.js', 'export const component = () => null;\n');
        await hot.get('/card.js');
        await hot.quiet();

        expect(reloads(hot.sent)).toBe(1);
        expect(hot.updatedPaths()).not.toContain('/card.js');
        expect(await hot.css()).not.toMatch(/color:\s*red/);
      } finally {
        await hot.close();
      }
    });

    // The refresh plugin of React adds this import, and Vite then compiles the module
    // for itself. One save can also give two events.
    test('reloads the page when the new code imports itself, also after two events', async () => {
      const importItself: Plugin = {
        name: 'import-itself',
        transform(code, id) {
          if (!code.includes(component)) return null;
          return `import * as self from ${JSON.stringify(id)};\nvoid self;\n${code}`;
        },
      };
      const hot = await startHotServer(
        { 'main.js': "import './card.js';\n", 'card.js': styled('red', '') },
        { options, plugins: [refreshPlugin, importItself], preTransformRequests: true }
      );

      try {
        await hot.open('/main.js', '/card.js');
        await hot.write('card.js', styled('blue', component));
        await wait(20);
        await hot.edit('card.js', styled('blue', component));
        await hot.quiet();

        expect(hot.updatedPaths()).not.toContain('/card.js');
        expect(reloads(hot.sent)).toBeGreaterThan(0);
      } finally {
        await hot.close();
      }
    });

    test('keeps the page when a lazy module that is not open changes', async () => {
      const hot = await startHotServer(
        { 'main.js': "void import('./lazy.js');\n", 'lazy.js': styled('red', '') },
        { options, plugins: [refreshPlugin] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('lazy.js', styled('blue', ''));
        await hot.quiet();

        expect(reloads(hot.sent)).toBe(0);
        expect(hot.sent.filter(payload => payload.type === 'error')).toEqual([]);
      } finally {
        await hot.close();
      }
    });

    // Vite compiles the imports of a module that it compiles. Here nothing asked for it.
    test('compiles nothing for a lazy module that is not open', async () => {
      const record = recordCompiles();
      const hot = await startHotServer(
        {
          'main.js': "void import('./lazy.js');\n",
          'lazy.js': styled('red'),
          'deep.js': plain('deep'),
        },
        { options, plugins: [record], preTransformRequests: true }
      );

      try {
        await hot.open('/main.js');
        await hot.quiet();
        record.compiled.length = 0;
        await hot.edit('lazy.js', `import './deep.js';\n${styled('blue')}`);
        await hot.quiet();

        expect(record.compiled).toEqual([]);
        expect(hot.sent).toEqual([]);
      } finally {
        await hot.close();
      }
    });

    test('shows the error of an import that does not resolve and does not reload', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red', component) },
        { options, plugins: [refreshPlugin] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', `import './missing.js';\n${styled('blue', component)}`);
        await hot.quiet();

        expect(reloads(hot.sent)).toBe(0);
        expect(hot.updatedPaths()).toContain('/main.js');

        expect((await hot.get('/main.js')).ok).toBe(false);
        await hot.quiet();
        expect(hot.sent.some(payload => payload.type === 'error')).toBe(true);
      } finally {
        await hot.close();
      }
    });

    // The component keeps its old classes until the browser can compile it again.
    test('keeps the replaced rules while an import stops the new code', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'card.js': styled('green') },
        { options }
      );

      try {
        await hot.open('/main.js', '/card.js');
        await hot.edit('main.js', `import './missing.js';\n${styled('blue')}`);
        expect((await hot.get('/main.js')).ok).toBe(false);
        await wait(2 * KEEP_REPLACED_RULES_MS);
        await hot.edit('card.js', styled('orange'));
        expect(await hot.css()).toMatch(/color:\s*red/);

        await hot.edit('main.js', styled('blue'));
        expect((await hot.get('/main.js')).ok).toBe(true);
        expect(await hot.css()).toMatch(/color:\s*red/);
        await hot.quiet();
        expect(await hot.css()).not.toMatch(/color:\s*red/);
      } finally {
        await hot.close();
      }
    });

    // Without all the constants of its rules, the plugin gives no stylesheet.
    test.each([
      ['the user of the constant first', ['main.js', 'media.stylex.js'], 0],
      ['the constant a long time before its user', ['media.stylex.js', 'main.js'], 1.5],
    ])('gives a stylesheet after an edit of %s', async (_name, order, periods) => {
      const sources = (name: string): Record<string, string> => ({
        'media.stylex.js': `import * as stylex from '@stylexjs/stylex';
export const media = stylex.defineConsts({ ${name}: '@media (min-width: 9px)' });
`,
        'main.js': `import * as stylex from '@stylexjs/stylex';
import { media } from './media.stylex.js';
export const styles = stylex.create({ s: { color: { default: 'red', [media.${name}]: 'blue' } } });
${ACCEPT_UPDATES}`,
      });
      const renamed = sources('large');
      const hot = await startHotServer(sources('wide'), { options });

      try {
        await hot.open('/media.stylex.js', '/main.js');

        const [first = '', second = ''] = order;

        await hot.edit(first, renamed[first] ?? '');
        await wait(periods * KEEP_REPLACED_RULES_MS);
        await hot.edit(second, renamed[second] ?? '');

        expect(await hot.css()).toContain('@media (min-width: 9px)');
      } finally {
        await hot.close();
      }
    });

    test('drops the old rules also after an edit of the stylesheet', async () => {
      const hot = await startHotServer({ 'main.js': styled('red') }, { options });

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('blue'));
        // The refresh for the edit reads the stylesheet, so it must end before the next edit.
        await waitUntilSteady(() => hot.sent.length, 'sending messages');
        await hot.edit('global.css', `body{margin:0}${placeholder}\n`);
        // Vite keeps this answer, and it has the old rule.
        expect(await hot.css()).toMatch(/margin:\s*0[^]*color:\s*red/);
        await hot.get('/main.js');
        await hot.quiet();

        expect(await hot.css()).not.toMatch(/color:\s*red/);
      } finally {
        await hot.close();
      }
    });

    // The server keeps data in its modules, and a second run of them loses it.
    test('does not run the modules of the server again when it drops the old rules', async () => {
      const acceptInBrowser = 'import.meta.hot?.accept();\n';
      const hot = await startHotServer(
        {
          'main.js': styled('red', acceptInBrowser),
          'entry.js': "import './global.css';\nimport './main.js';\nexport const run = {};\n",
        },
        { options }
      );
      const run = async (): Promise<unknown> => (await hot.server.ssrLoadModule('/entry.js')).run;

      try {
        await hot.open('/main.js');
        await run();
        await hot.edit('main.js', styled('blue', acceptInBrowser));
        await hot.firstMessage();
        await wait(KEEP_REPLACED_RULES_MS / 2);

        const afterEdit = await run();

        await hot.get('/main.js');
        await hot.quiet();

        expect(await run()).toBe(afterEdit);
        expect(await hot.css()).not.toMatch(/color:\s*red/);
      } finally {
        await hot.close();
      }
    });

    test('sends the module and the marker stylesheet in one update', async () => {
      const hot = await startHotServer(
        { 'main.js': `import './global.css';\n${styled('red', component)}` },
        { options, plugins: [refreshPlugin] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', `import './global.css';\n${styled('blue', component)}`);
        await hot.quiet();

        const together = hot.sent
          .filter(payload => payload.type === 'update')
          .map(payload => payload.updates.map(update => update.path));

        expect(together).toContainEqual(expect.arrayContaining(['/main.js', '/global.css']));
      } finally {
        await hot.close();
      }
    });

    // The browser starts all updates of one message at the same time.
    test.each([
      ['a linked stylesheet with the marker', options, '/global.css?direct'],
      ['a standalone stylesheet', { fileName: 'stylex.css' }, '/stylex.css'],
    ])('sends %s before the module', async (_name, pluginOptions, stylesheet) => {
      const hot = await startHotServer(
        { 'main.js': styled('red', component) },
        { options: pluginOptions, plugins: [refreshPlugin] }
      );

      try {
        await hot.open('/main.js');
        await hot.get('/global.css');
        await hot.edit('main.js', styled('blue', component));
        await hot.quiet();

        const [first = [], second = []] = hot.sent.map(payload => updatedPathsIn([payload]));

        expect(first).toContain(stylesheet);
        expect(second).toContain('/main.js');
        expect(second).not.toContain(stylesheet);
      } finally {
        await hot.close();
      }
    });

    test('gives the compile error to the browser and recovers after the next good edit', async () => {
      const logged: string[] = [];
      const error = vi.spyOn(console, 'error').mockImplementation((message: unknown) => {
        logged.push(String(message));
      });
      // Other tests can log an error at the same time.
      const loggedErrors = () =>
        logged.filter(message => message.includes(hot.pathOf('main.js'))).length;
      const hot = await startHotServer(
        { 'main.js': styled('red', component) },
        { options, plugins: [refreshPlugin] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('blue', `${component}const =`));
        await hot.quiet();

        expect((await hot.get('/main.js')).ok).toBe(false);
        await hot.quiet();
        expect(hot.sent.some(payload => payload.type === 'error')).toBe(true);
        expect(await hot.css()).toMatch(/color:\s*red/);
        // The hook, the browser and each environment compile the same text.
        expect(loggedErrors()).toBe(1);

        hot.forgetMessages();
        await hot.edit('main.js', styled('green', component));
        await hot.quiet();

        expect((await hot.get('/main.js')).ok).toBe(true);
        expect(hot.updatedPaths()).toContain('/main.js');
        expect(await hot.css()).toMatch(/color:\s*green/);

        // The same error after a good compile is news again.
        await hot.edit('main.js', styled('blue', `${component}const =`));
        await hot.quiet();
        expect(loggedErrors()).toBe(2);

        // Also after an edit that removes all StyleX.
        await hot.edit('main.js', plain('one'));
        await hot.get('/main.js');
        await hot.edit('main.js', styled('blue', `${component}const =`));
        await hot.quiet();
        expect(loggedErrors()).toBe(3);
      } finally {
        await hot.close();
        error.mockRestore();
      }
    });

    test('does not show an error for a compile that throws immediately', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red', component) },
        { options, plugins: [refreshPlugin] }
      );

      try {
        await hot.open('/main.js');

        // Vite throws like this while the server closes or restarts.
        let compiles = 0;

        Object.assign(hot.server.environments.client.pluginContainer, {
          load() {
            compiles += 1;
            throw new Error('The server is being restarted or closed.');
          },
        });

        await hot.edit('main.js', styled('blue', component));
        await hot.quiet();

        expect(compiles).toBe(1);
        expect(hot.sent.filter(payload => payload.type === 'error')).toEqual([]);
      } finally {
        await hot.close();
      }
    });
  });

  describe('and its work', () => {
    const cssModes: [string, UnpluginStylexRSOptions][] = [
      ['a stylesheet with the marker', { useCssPlaceholder: placeholder }],
      ['a standalone stylesheet', { fileName: 'stylex.css' }],
    ];

    test('compiles an edited module with no StyleX one time', async () => {
      const record = recordCompiles();
      const hot = await startHotServer(
        { 'main.js': plain('one') },
        { options: { useCssPlaceholder: placeholder }, plugins: [record] }
      );

      try {
        await hot.open('/main.js');
        record.compiled.length = 0;
        await hot.edit('main.js', plain('two'));
        await hot.firstMessage();

        expect(record.compiled).toEqual([]);

        expect(await (await hot.get('/main.js')).text()).toContain('two');
        expect(record.compiled).toEqual(['main.js']);
      } finally {
        await hot.close();
      }
    });

    // A macro can add the first StyleX of a file, and its text does not tell
    // that. The rules then come with the module and not before it.
    test('gets the first styles that only a macro adds with the module request', async () => {
      const macro: Plugin = {
        name: 'expand-tint',
        enforce: 'pre',
        transform(code) {
          const color = /tint\('(\w+)'\)/.exec(code)?.[1];

          return color ? styled(color) : null;
        },
      };
      const hot = await startHotServer(
        { 'main.js': plain('one') },
        { options: { useCssPlaceholder: placeholder }, plugins: [macro] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', `tint('blue');\n${ACCEPT_UPDATES}`);
        await hot.quiet();
        expect(await hot.css()).not.toMatch(/color:\s*blue/);

        hot.forgetMessages();
        await hot.get('/main.js');
        await hot.quiet();
        expect(hot.updatedPaths()).toContain('/global.css');
        expect(await hot.css()).toMatch(/color:\s*blue/);

        // The plugin now knows the module, so its rules are ready first.
        hot.forgetMessages();
        await hot.edit('main.js', `tint('green');\n${ACCEPT_UPDATES}`);
        await hot.firstMessage();
        expect(await hot.css()).toMatch(/color:\s*green/);
      } finally {
        await hot.close();
      }
    });

    test.each(cssModes)(
      'sends no stylesheet for an edit that keeps the rules, with %s',
      async (_name, options) => {
        const hot = await startHotServer({ 'main.js': styled('red') }, { options });

        try {
          await hot.open('/main.js');
          await hot.edit(
            'main.js',
            styled('red', `export const logic = 'new';\n${ACCEPT_UPDATES}`)
          );
          await hot.quiet();
          expect(await (await hot.get('/main.js')).text()).toContain('logic');
          await hot.quiet();

          expect(hot.updatedPaths()).toEqual(['/main.js']);
        } finally {
          await hot.close();
        }
      }
    );

    test('gives the new rules when a request compiles the module before the hook', async () => {
      const early: Plugin = {
        name: 'early-request',
        enforce: 'pre',
        async handleHotUpdate({ server }) {
          await server.transformRequest('/main.js');
        },
      };
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { useCssPlaceholder: placeholder }, plugins: [early] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('blue'));
        await hot.firstMessage();

        expect(await hot.css()).toMatch(/color:\s*blue/);
      } finally {
        await hot.close();
      }
    });

    test.each(cssModes)(
      'updates the stylesheet when a module loses its styles, with %s',
      async (_name, options) => {
        const hot = await startHotServer({ 'main.js': styled('red') }, { options });

        try {
          await hot.open('/main.js');
          await hot.edit('main.js', plain('one'));
          await hot.get('/main.js');
          await hot.quiet();

          expect(hot.updatedPaths()).toContain(hot.cssPath);
          expect(await hot.css()).not.toMatch(/color:\s*red/);
        } finally {
          await hot.close();
        }
      }
    );

    test.each(cssModes)('drops the rules of a deleted file, with %s', async (_name, options) => {
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'card.js': styled('blue') },
        { options }
      );

      try {
        await hot.open('/main.js', '/card.js?part=1');
        expect(await hot.css()).toMatch(/color:\s*blue/);

        await rm(hot.pathOf('card.js'));
        hot.server.watcher.emit('unlink', hot.pathOf('card.js'));
        await hot.quiet();

        expect(hot.updatedPaths()).toContain(hot.cssPath);
        expect(await hot.css()).not.toMatch(/color:\s*blue/);
        expect(await hot.css()).toMatch(/color:\s*red/);
      } finally {
        await hot.close();
      }
    });

    test('shows no error for a file that is deleted immediately after a change', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'card.js': styled('blue') },
        { options: { useCssPlaceholder: placeholder } }
      );
      const card = hot.pathOf('card.js');

      try {
        await hot.open('/main.js', '/card.js');
        await rm(card);
        hot.server.watcher.emit('change', card);
        hot.server.watcher.emit('unlink', card);
        await hot.quiet();

        expect(hot.sent.filter(payload => payload.type === 'error')).toEqual([]);
        expect(await hot.css()).not.toMatch(/color:\s*blue/);
      } finally {
        await hot.close();
      }
    });

    test('drops the rules of a file that is deleted after a restart', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'card.js': styled('blue') },
        { options: { useCssPlaceholder: placeholder } }
      );

      try {
        await hot.open('/main.js', '/card.js');
        await hot.server.restart();
        // The rules stay after a restart, also before a module compiles again.
        expect(await hot.css()).toMatch(/color:\s*blue/);

        await rm(hot.pathOf('card.js'));
        hot.server.watcher.emit('unlink', hot.pathOf('card.js'));
        await hot.quiet();

        expect(await hot.css()).not.toMatch(/color:\s*blue/);
      } finally {
        await hot.close();
      }
    });

    // A module can compile before the page opens its socket, so the message about
    // the new stylesheet can get to nobody.
    test.each(cssModes)(
      'sends the stylesheet to a page that connects after the message, with %s',
      async (_name, options) => {
        const hot = await startHotServer(
          { 'main.js': styled('red'), 'late.js': styled('green') },
          { options }
        );

        try {
          await hot.open('/main.js');
          await hot.server.transformRequest('/late.js');
          await hot.quiet();
          hot.forgetMessages();

          hot.connectBrowser();
          await hot.quiet();
          expect(hot.updatedPaths()).toContain(hot.cssPath);

          // A page reload gets the current stylesheet, so it needs no message.
          hot.answerMessages();
          await hot.edit('main.js', styled('blue'));
          await hot.quiet();
          hot.forgetMessages();
          hot.connectBrowser();
          await hot.quiet();
          expect(hot.sent).toEqual([]);
        } finally {
          await hot.close();
        }
      }
    );

    // The server finds a page with old rules only by this report.
    test('adds the report of the page only to an imported stylesheet', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'plain.css': 'body { margin: 0; }' },
        { options: { useCssPlaceholder: placeholder } }
      );
      const { client, ssr } = hot.server.environments;
      const codeOf = async (environment: typeof client, url: string) =>
        (await environment.transformRequest(url))?.code;

      try {
        await hot.open('/main.js');

        const code = await codeOf(client, '/global.css');

        expect(code).toMatch(/import_meta\.hot|import\.meta\.hot/);
        expect(code).toMatch(/hot\.send\("stylexswc:stylesheet", ?\{.*"revision":\d+\}\)/);
        expect(await codeOf(client, '/global.css?direct')).not.toContain('stylexswc:');
        expect(await codeOf(client, '/plain.css')).not.toContain('stylexswc:');
        expect(await codeOf(ssr, '/global.css')).not.toContain('stylexswc:');
      } finally {
        await hot.close();
      }
    });

    // The page must not show its content before its styles.
    test('gives the rules of a slow module in the first stylesheet', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { useCssPlaceholder: placeholder }, plugins: [slowCompile('red', 300)] }
      );

      try {
        const [, stylesheet] = await Promise.all([
          hot.server.transformRequest('/main.js'),
          hot.server.transformRequest('/global.css'),
        ]);

        expect(stylesheet?.code).toMatch(/color:\s*red/);
      } finally {
        await hot.close();
      }
    });

    // A repeated message must not make Vite compile the stylesheet again.
    test('compiles a slow stylesheet one time for new rules', async () => {
      let compiles = 0;
      const slow: Plugin = {
        name: 'slow-stylesheet',
        async transform(_code, id) {
          if (!id.endsWith('.css')) return null;

          compiles += 1;
          await wait(1000);
          return null;
        },
      };
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'late.js': styled('green') },
        { options: { useCssPlaceholder: placeholder }, plugins: [slow] }
      );

      try {
        await hot.open('/main.js');
        hot.answerMessages();
        compiles = 0;
        await hot.server.transformRequest('/late.js');
        await vi.waitFor(() => expect(compiles).toBe(1), { timeout: 10_000 });
        await wait(2000);

        expect(compiles).toBe(1);
      } finally {
        await hot.close();
      }
    });

    // Vite sends an imported stylesheet with the component, and the hook sends a linked one.
    test.each([
      ['imported', 'global.css'],
      ['linked', 'global.css?direct'],
    ])('compiles the %s stylesheet one time for an edit', async (_name, stylesheet) => {
      const record = recordCompiles();
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { useCssPlaceholder: placeholder }, plugins: [record] }
      );
      const compiles = () => record.compiled.filter(file => file === stylesheet).length;

      try {
        await hot.server.transformRequest('/main.js');
        await hot.server.transformRequest(`/${stylesheet}`);
        await hot.quiet();
        hot.answerMessages(`/${stylesheet}`);
        record.compiled.length = 0;
        await hot.edit('main.js', styled('blue'));
        await waitUntilSteady(compiles, 'compiling the stylesheet');

        expect(compiles()).toBe(1);
        // The next edit is not a repeat of this one.
        await hot.edit('main.js', styled('green'));
        await vi.waitFor(() => expect(compiles()).toBe(2), { timeout: 10_000 });
      } finally {
        await hot.close();
      }
    });

    // A framework can answer an edit with its own message.
    test('still sends the stylesheet if a plugin stops the update of Vite', async () => {
      const stopUpdate: Plugin = {
        name: 'stop-update',
        enforce: 'post',
        hotUpdate() {
          return this.environment.name === 'client' ? [] : undefined;
        },
      };
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { useCssPlaceholder: placeholder }, plugins: [stopUpdate] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('blue'));
        await hot.quiet();

        expect(hot.updatedPaths()).toContain('/global.css');
      } finally {
        await hot.close();
      }
    });

    test('compiles a module a few times for many fast edits', async () => {
      const record = recordCompiles();
      const colors = Array.from({ length: 8 }, (_, index) => `#00000${index}`);
      const lastEdit = Promise.withResolvers<true>();
      let editCount = 0;
      // Holds each compile until the server knows all edits. A fixed time would measure the
      // machine, because a slow one ends a compile between two edits.
      const holdCompiles: Plugin = {
        name: 'hold-compiles',
        enforce: 'pre',
        async transform(code) {
          if (code.includes('#')) await lastEdit.promise;
          return null;
        },
        handleHotUpdate() {
          editCount += 1;
        },
      };
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { useCssPlaceholder: placeholder }, plugins: [record, holdCompiles] }
      );

      try {
        await hot.open('/main.js');
        record.compiled.length = 0;

        for (const color of colors) await hot.write('main.js', styled(color));
        await vi.waitFor(() => expect(editCount).toBe(colors.length), { timeout: 10_000 });
        // The hook of StyleX comes after this one, in the same turn of the event loop.
        await wait(0);
        lastEdit.resolve(true);
        await hot.quiet();

        expect(await hot.css()).toContain('#000007');
        expect(record.compiled.length).toBeLessThanOrEqual(3);
      } finally {
        lastEdit.resolve(true);
        await hot.close();
      }
    });

    test.each(cssModes)(
      'refreshes the stylesheet one time for many modules, with %s',
      async (_name, options) => {
        const files = Array.from({ length: 200 }, (_, index) => `m${index}.js`);
        const hot = await startHotServer(
          {
            'main.js': plain('one'),
            ...Object.fromEntries(files.map((file, i) => [file, styled(`#${i + 100000}`)])),
          },
          { options }
        );

        try {
          await hot.open('/main.js');
          await Promise.all(files.map(file => hot.server.transformRequest(`/${file}`)));
          await hot.quiet();

          // A slow machine can need more than one refresh for the burst.
          expect(hot.sent.length).toBeGreaterThan(0);
          expect(hot.sent.length).toBeLessThan(files.length / 4);
          expect(await hot.css()).toContain('#100199');
        } finally {
          await hot.close();
        }
      }
    );

    test('sends the standalone stylesheet through the server after a restart', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { fileName: 'stylex.css' } }
      );

      try {
        await hot.open('/main.js');
        // The plugin objects are the same ones after a restart, and only the
        // server and its socket are new.
        await hot.server.restart();

        const sent = recordMessages(hot.server);

        await hot.server.transformRequest('/main.js');
        await hot.edit('main.js', styled('blue'));
        await waitUntilSteady(() => sent.length, 'sending messages');

        expect(updatedPathsIn(sent)).toContain('/stylex.css');
        expect(await hot.css()).toMatch(/color:\s*blue/);
      } finally {
        await hot.close();
      }
    });

    // Vue, Svelte and Astro compare an edit with the version that they compiled
    // last, so an early compile takes the edit away from them.
    test('does not compile a file of a framework but still refreshes the stylesheet', async () => {
      const record = recordCompiles();
      const framework: Plugin = {
        name: 'framework-file',
        enforce: 'pre',
        transform(code, id) {
          return id.endsWith('.svelte') ? code.slice('<script>'.length, -'</script>'.length) : null;
        },
      };
      const hot = await startHotServer(
        {
          'main.js': "import './global.css';\nimport './card.svelte';\n",
          'card.svelte': `<script>${styled('red')}</script>`,
        },
        {
          options: {
            pageExtensions: ['js', 'svelte'],
            useCssPlaceholder: placeholder,
          },
          plugins: [record, framework],
        }
      );

      try {
        await hot.open('/main.js', '/card.svelte');
        expect(await hot.css()).toMatch(/color:\s*red/);
        record.compiled.length = 0;
        await hot.edit('card.svelte', `<script>${styled('blue')}</script>`);
        await hot.quiet();

        expect(record.compiled).not.toContain('card.svelte');
        expect(hot.updatedPaths()).toEqual(expect.arrayContaining(['/card.svelte', '/global.css']));
      } finally {
        await hot.close();
      }
    });

    // The Vue plugin compiles the file, and the hook leaves the file to it.
    test.each(cssModes)(
      'updates the script and the template of a Vue file, with %s',
      async (_name, options) => {
        const component = (color: string, text: string) => `<script setup>
import * as stylex from '@stylexjs/stylex';
const styles = stylex.create({ s: { color: '${color}' } });
</script>
<template><p :class="styles.s">${text}</p></template>
`;
        const hot = await startHotServer(
          {
            'main.js': `import './global.css';\nimport './App.vue';\n`,
            'App.vue': component('red', 'one'),
          },
          { options: { ...options, pageExtensions: ['js', 'vue'] }, plugins: [vue()] }
        );

        try {
          await hot.open('/main.js', '/App.vue');
          expect(await hot.css()).toMatch(/color:\s*red/);

          await hot.edit('App.vue', component('blue', 'one'));
          await hot.quiet();
          expect(hot.updatedPaths()).toContain('/App.vue');
          await hot.get('/App.vue');
          await hot.quiet();
          expect(await hot.css()).toMatch(/color:\s*blue/);
          expect(await hot.css()).not.toMatch(/color:\s*red/);

          hot.forgetMessages();
          await hot.edit('App.vue', component('blue', 'two'));
          await hot.quiet();
          expect(await (await hot.get('/App.vue')).text()).toContain('two');
          await hot.quiet();

          expect(hot.updatedPaths()).toContain('/App.vue');
          expect(reloads(hot.sent)).toBe(0);
          expect(await hot.css()).toMatch(/color:\s*blue/);
        } finally {
          await hot.close();
        }
      }
    );

    // The watcher of Windows reports paths with a backslash.
    test('reads a stylesheet again after a change that has a Windows path', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'extra.css': '.extra{outline:0}\n' },
        { options: { useCssPlaceholder: placeholder } }
      );
      const { sep } = path;

      try {
        await hot.open('/main.js', '/extra.css');
        // This refresh reads both stylesheets and keeps the answers.
        await hot.edit('main.js', styled('green'));
        await hot.quiet();
        hot.forgetMessages();
        await writeFile(hot.pathOf('extra.css'), `${placeholder}\n`);
        Object.defineProperty(path, 'sep', { value: '\\' });
        hot.server.watcher.emit('change', hot.pathOf('extra.css').replaceAll('/', '\\'));
        Object.defineProperty(path, 'sep', { value: sep });
        await hot.edit('main.js', styled('blue'));
        await hot.quiet();

        expect(hot.updatedPaths()).toContain('/extra.css');
      } finally {
        Object.defineProperty(path, 'sep', { value: sep });
        await hot.close();
      }
    });

    test('compiles no file that StyleX does not select', async () => {
      const record = recordCompiles();
      const hot = await startHotServer(
        {
          'main.js': "import './skipped.js';\nimport './notes.txt?raw';\n",
          'skipped.js': styled('red'),
          'notes.txt': 'stylex',
          'unknown.js': styled('red'),
        },
        {
          options: {
            rsOptions: {
              dev: true,
              exclude: ['**/skipped.js'],
              unstable_moduleResolution: { type: 'commonJS' },
            },
            useCssPlaceholder: placeholder,
          },
          plugins: [record],
        }
      );

      try {
        await hot.open('/main.js', '/skipped.js', '/notes.txt?raw');
        record.compiled.length = 0;
        await hot.edit('skipped.js', styled('blue'));
        await hot.edit('notes.txt', 'stylex again');
        await hot.edit('unknown.js', styled('blue'));
        await hot.quiet();

        expect(record.compiled).toEqual([]);
      } finally {
        await hot.close();
      }
    });

    test('updates the rules after an edit of a file that a macro reads', async () => {
      const tokens: Plugin = {
        name: 'read-tokens',
        enforce: 'pre',
        async transform(code, id) {
          if (!code.includes('token()')) return null;

          const file = path.join(path.dirname(id), 'tokens.js');

          this.addWatchFile(file);
          return code.replace('token()', `'${(await readFile(file, 'utf8')).trim()}'`);
        },
      };
      const source = styled('x').replace("'x'", 'token()');
      const hot = await startHotServer(
        { 'main.js': source, 'tokens.js': 'red' },
        { options: { useCssPlaceholder: placeholder }, plugins: [tokens] }
      );

      try {
        await hot.open('/main.js');
        expect(await hot.css()).toMatch(/color:\s*red/);

        await hot.edit('tokens.js', 'blue');
        await hot.quiet();
        expect(hot.updatedPaths()).toContain('/main.js');

        await hot.get('/main.js');
        await hot.quiet();
        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*red/);
      } finally {
        await hot.close();
      }
    });

    test('keeps the rules of the newest edit when an older compile ends last', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { useCssPlaceholder: placeholder }, plugins: [slowCompile('orange', 400)] }
      );

      try {
        await hot.open('/main.js');
        await hot.write('main.js', styled('orange'));
        // The first compile must have the old text before the next edit.
        await wait(100);
        await hot.edit('main.js', styled('blue'));
        await hot.firstMessage();
        await hot.get('/main.js');
        await wait(500);
        await hot.quiet();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        await hot.close();
      }
    });
  });

  // The compile of the hook must leave no mark on the module, because the
  // browser and other plugins also use the module.
  describe('next to other work on the same module', () => {
    const lazyFiles = {
      'main.js': `void import('./lazy.js');\n${ACCEPT_UPDATES}`,
      'lazy.js': styled('red'),
    };
    const options = { useCssPlaceholder: placeholder };

    // Only the new code accepts updates. The page gets it before the hook ends, so an
    // update is sufficient.
    test('does not reload a page that got the new code during the hook', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red', '') },
        { options, plugins: [slowInTurn('blue', 500)] }
      );

      try {
        await hot.open('/main.js');

        const edit = hot.edit('main.js', styled('blue'));

        await wait(100);
        await hot.get('/main.js');
        await edit;
        await hot.quiet();

        expect(hot.updatedPaths()).toContain('/main.js');
        expect(reloads(hot.sent)).toBe(0);
      } finally {
        await hot.close();
      }
    });

    test('keeps the rules of the newest edit when an older request ends last', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        // The hook compiles first, and the browser after it.
        { options, plugins: [slowInTurn('orange', 0, 500)] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('orange'));

        const oldRequest = hot.get('/main.js');

        await wait(100);
        await hot.edit('main.js', styled('blue'));
        await hot.get('/main.js');
        await oldRequest;
        await hot.quiet();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        await hot.close();
      }
    });

    // The page then runs the code of the older edit until it gets the newest one.
    test('keeps the replaced rules when an older request ends after a new edit', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        // The hook compiles first, and the browser after it.
        { options, plugins: [slowInTurn('orange', 0, 500)] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('orange'));

        const oldRequest = hot.get('/main.js');

        await wait(100);
        await hot.edit('main.js', styled('blue'));
        await oldRequest;
        await wait(2 * KEEP_REPLACED_RULES_MS);
        await hot.server.transformRequest('/global.css');

        expect(await hot.css()).toMatch(/color:\s*orange/);

        await hot.get('/main.js');
        await hot.quiet();
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        await hot.close();
      }
    });

    // Nothing asks for the module after the last edit, so no request can correct the rules.
    test('keeps the rules of the newest edit when an older server request ends last', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        // The hook compiles for the browser and for the server, and then the request comes.
        { options, plugins: [slowInTurn('orange', 0, 0, 500)] }
      );
      const { ssr } = hot.server.environments;

      try {
        await ssr.transformRequest('/main.js');
        await hot.open('/main.js');
        await hot.edit('main.js', styled('orange'));

        const oldRequest = ssr.transformRequest('/main.js');

        await wait(100);
        await hot.edit('main.js', styled('blue'));
        await oldRequest;
        await hot.forgetReplacedRules();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        await hot.close();
      }
    });

    test('keeps the rules of a request that starts while the hook compiles an older edit', async () => {
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        // The request ends after the hook has the older rules, and before it has the newer ones.
        { options, plugins: [slowInTurn('orange', 300), slowCompile('blue', 300)] }
      );

      try {
        await hot.open('/main.js');
        await hot.write('main.js', styled('orange'));
        await wait(100);
        await hot.write('main.js', styled('blue'));
        await wait(50);
        expect((await hot.get('/main.js')).ok).toBe(true);
        await wait(500);
        await hot.quiet();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        await hot.close();
      }
    });

    // A macro plugin can run modules on the server, and they can import the edited file.
    test('does not stop a request that a plugin starts during the compile', async () => {
      const requests: Array<Promise<unknown>> = [];
      const askForItself: Plugin = {
        name: 'ask-for-itself',
        enforce: 'pre',
        transform(code, id) {
          if (code.includes('blue') && requests.length === 0) {
            requests.push(hot.server.environments.client.transformRequest(id));
          }
          return null;
        },
      };
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options, plugins: [askForItself, slowCompile('blue', 50)] }
      );

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('blue'));

        expect(requests).toHaveLength(1);
        await expect(Promise.all(requests)).resolves.toMatchObject([
          { code: expect.stringContaining('styles') },
        ]);
        expect(await hot.css()).toMatch(/color:\s*blue/);
      } finally {
        await hot.close();
      }
    });

    test('still updates a module after a plugin stopped one update', async () => {
      let isStopped = true;
      const stopUpdate: Plugin = {
        name: 'stop-update',
        enforce: 'post',
        hotUpdate() {
          return isStopped && this.environment.name === 'client' ? [] : undefined;
        },
      };
      const hot = await startHotServer(lazyFiles, { options, plugins: [stopUpdate] });

      try {
        await hot.open('/main.js');
        await hot.write('lazy.js', styled('blue'));
        await hot.quiet();
        isStopped = false;
        await hot.get('/lazy.js');
        hot.forgetMessages();
        await hot.edit('lazy.js', styled('green'));
        await hot.quiet();

        expect(hot.updatedPaths()).toContain('/lazy.js');
      } finally {
        await hot.close();
      }
    });

    // Server components do this: one environment gets a reference and not the code.
    test('keeps the rules of the browser when the server has only a stub', async () => {
      const stub: Plugin = {
        name: 'server-stub',
        async transform(_code, id) {
          if (this.environment.name !== 'ssr' || !id.endsWith('main.js')) return null;

          await wait(50);
          return 'export const reference = 1;\n';
        },
      };
      const hot = await startHotServer({ 'main.js': styled('red') }, { options, plugins: [stub] });

      try {
        await hot.server.environments.ssr.transformRequest('/main.js');
        await hot.open('/main.js');
        await hot.edit('main.js', styled('blue'));
        await hot.quiet();
        expect(await hot.css()).toMatch(/color:\s*blue/);

        await hot.edit('main.js', plain('one'));
        await hot.get('/main.js');
        await hot.quiet();
        expect(await hot.css()).not.toMatch(/color/);
      } finally {
        await hot.close();
      }
    });

    test.each(['client', 'ssr'] as const)(
      'keeps the rules of the newest edit when nobody asks for the module, in %s',
      async side => {
        const hot = await startHotServer(
          { 'main.js': styled('red') },
          { options, plugins: [slowCompile('orange', 400)] }
        );

        try {
          await hot.server.environments[side].transformRequest('/main.js');
          await hot.open();
          await hot.write('main.js', styled('orange'));
          await wait(100);
          await hot.edit('main.js', styled('blue'));
          await wait(600);
          await hot.forgetReplacedRules();

          expect(await hot.css()).toMatch(/color:\s*blue/);
          expect(await hot.css()).not.toMatch(/color:\s*orange/);
        } finally {
          await hot.close();
        }
      }
    );

    test('has the rules of a TypeScript module before the module request', async () => {
      const typed = (color: string) =>
        `${styled(color)}export const label = <T extends string>(text: T): T => text;\n`;
      const hot = await startHotServer({ 'card.ts': typed('red') }, { options });

      try {
        await hot.open('/card.ts');
        await hot.edit('card.ts', typed('blue'));
        await hot.firstMessage();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(reloads(hot.sent)).toBe(0);
      } finally {
        await hot.close();
      }
    });
  });

  // Vite 4 and 5 have one module graph and no environments. The peer range of
  // the plugin includes them, so the plugin gets a server of that shape here.
  describe('without environments', () => {
    test.each([
      ['a module of the browser', ['client'], ['browser']],
      ['a module of the server', ['ssr'], ['server']],
      ['a module of both sides', ['ssr', 'client'], ['browser']],
      ['a module of both sides in the other order', ['client', 'ssr'], ['browser']],
    ] as const)('compiles %s for the correct side', async (_name, sides, expected) => {
      const root = await writeFixtureRoot('.stylex-vite-no-environments-', {
        'main.js': styled('red'),
        'global.css': `${placeholder}\n`,
      });
      const file = path.join(root, 'main.js');
      const [plugin] = [
        stylexSwc({
          rsOptions: { dev: true, unstable_moduleResolution: { type: 'commonJS' } },
          useCssPlaceholder: placeholder,
        }),
      ].flat();
      const hook = plugin?.handleHotUpdate;
      const configure = plugin?.configureServer;
      const transform = plugin?.transform;

      if (
        typeof hook !== 'function' ||
        typeof configure !== 'function' ||
        typeof transform !== 'function'
      ) {
        throw new Error('The plugin has no hooks for the dev server.');
      }

      // The old module nodes are plain objects.
      const module = { id: file, url: '/main.js', isSelfAccepting: false };
      let oldServer: unknown;
      const compiles: string[] = [];

      const server = await createServer({
        configFile: false,
        logLevel: 'silent',
        optimizeDeps: { noDiscovery: true },
        plugins: [
          stylexRuntimeStub,
          {
            ...plugin,
            name: 'stylex-without-environments',
            transform(...args) {
              const oldContext: unknown = Object.create(this, {
                environment: { value: undefined },
              });

              return Reflect.apply(transform, oldContext, args);
            },
            configureServer(current) {
              oldServer = Object.create(current, {
                environments: { value: undefined },
                pluginContainer: {
                  value: {
                    load: () => null,
                    transform: (code: string, id: string, side: { ssr: boolean }) => {
                      compiles.push(side.ssr ? 'server' : 'browser');
                      return current.environments[
                        side.ssr ? 'ssr' : 'client'
                      ].pluginContainer.transform(code, id);
                    },
                  },
                },
                moduleGraph: {
                  value: Object.create(current.moduleGraph, {
                    getModulesByFile: { value: () => new Set([module]) },
                  }),
                },
              });
              Reflect.apply(configure, this, [oldServer]);
            },
          },
        ],
        root,
        server: { middlewareMode: true, preTransformRequests: false, watch: NO_FILE_EVENTS },
      });

      try {
        for (const side of sides) await server.environments[side].transformRequest('/main.js');
        await server.transformRequest('/global.css');

        await writeFile(file, styled('blue'));
        for (const { moduleGraph } of Object.values(server.environments)) {
          moduleGraph.onFileChange(file);
        }
        await Reflect.apply(hook, undefined, [
          { file, modules: [module], read: () => readFile(file, 'utf8'), server: oldServer },
        ]);

        expect(compiles).toEqual(expected);
        expect((await server.transformRequest('/global.css'))?.code).toMatch(/color:\s*blue/);
      } finally {
        await server.close();
      }
    });
  });
});
