import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import vue from '@vitejs/plugin-vue';
import type { Plugin } from 'vite';
import { afterAll, describe, expect, test, vi } from 'vitest';

import type { UnpluginStylexRSOptions } from '../src/types';
import { placeholder, removeFixtureRoots, waitUntilSteady } from './viteFixtures';
import {
  ACCEPT_UPDATES,
  plain,
  styled,
  reloads,
  wait,
  slowCompile,
  recordCompiles,
  holdCompile,
  recordMessages,
  updatedPathsIn,
  startHotServer,
} from './viteHotServer';

// Not after each test, because other tests still use their directories.
afterAll(removeFixtureRoots);

// The tests wait much more than they work, so they run at the same time. Their
// waits can be longer than the default limit of 5 seconds.
describe('Vite hot update', { concurrent: true, timeout: 60_000 }, () => {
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

    // Vite then keeps the old server, and the page must still get its updates.
    test('still updates the page after a restart that fails', async () => {
      let isBroken = false;
      const breakRestart: Plugin = {
        name: 'break-restart',
        // After StyleX has the new server.
        enforce: 'post',
        configureServer() {
          if (isBroken) throw new Error('This plugin cannot start.');
        },
      };
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { useCssPlaceholder: placeholder }, plugins: [breakRestart] }
      );

      try {
        await hot.open('/main.js');
        isBroken = true;
        await hot.server.restart();
        await hot.edit('main.js', styled('blue'));
        await hot.quiet();

        expect(hot.updatedPaths()).toContain('/global.css');
        expect(await hot.css()).toMatch(/color:\s*blue/);
      } finally {
        await hot.close();
      }
    });

    test.each([
      ['has no rules of a file that is deleted during its compile', false],
      ['keeps the rules of a file that comes back during its compile', true],
    ])('%s', async (_name, isWrittenAgain) => {
      const held = holdCompile('blue', 1);
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'card.js': styled('green') },
        { options: { useCssPlaceholder: placeholder }, plugins: [held] }
      );
      const card = hot.pathOf('card.js');

      try {
        await hot.open('/main.js', '/card.js');

        const edit = hot.edit('card.js', styled('blue'));

        await held.started;
        await rm(card);
        hot.server.watcher.emit('unlink', card);
        if (isWrittenAgain) await writeFile(card, styled('blue'));
        held.release();
        await edit;
        await hot.quiet();

        expect(/color:\s*blue/.test(await hot.css())).toBe(isWrittenAgain);
      } finally {
        held.release();
        await hot.close();
      }
    });

    test('compiles no edit for its rules if the CSS is not extracted', async () => {
      const record = recordCompiles();
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { extractCSS: false }, plugins: [record] }
      );

      try {
        await hot.open('/main.js');
        record.compiled.length = 0;
        await hot.edit('main.js', styled('blue'));
        await hot.firstMessage();

        expect(record.compiled).toEqual([]);
        expect(hot.updatedPaths()).toEqual(['/main.js']);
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

    // `transformCss` runs in the load hook, before Vite knows the stylesheet.
    test('gives the rules that come while the first stylesheet is slow', async () => {
      const start = Promise.withResolvers<true>();
      const end = Promise.withResolvers<true>();
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'late.js': styled('green') },
        {
          options: {
            useCssPlaceholder: placeholder,
            async transformCss(css) {
              start.resolve(true);
              await end.promise;
              return css;
            },
          },
        }
      );

      try {
        await hot.server.transformRequest('/main.js');

        const slow = hot.server.transformRequest('/global.css');

        await start.promise;
        await hot.server.transformRequest('/late.js');
        // The refresh for the new rules finds no stylesheet.
        await hot.quiet();
        end.resolve(true);

        expect((await slow)?.code).toMatch(/color:\s*green/);
        expect((await hot.server.transformRequest('/global.css'))?.code).toMatch(/color:\s*green/);
      } finally {
        end.resolve(true);
        await hot.close();
      }
    });

    // The page with the old rules missed the update, and only its report shows this.
    test('reports the rules that a slow stylesheet has, and not the newest ones', async () => {
      const start = Promise.withResolvers<true>();
      const end = Promise.withResolvers<true>();
      let isHeld = false;
      // Between the load of the stylesheet and the plugin that adds the report.
      const holdStylesheet: Plugin = {
        name: 'hold-stylesheet',
        async transform(_code, id) {
          if (isHeld || !id.endsWith('/global.css')) return null;

          isHeld = true;
          start.resolve(true);
          await end.promise;
          return null;
        },
      };
      const hot = await startHotServer(
        { 'main.js': styled('red'), 'late.js': styled('green') },
        { options: { useCssPlaceholder: placeholder }, plugins: [holdStylesheet] }
      );
      const revisionIn = (code = '') => Number(/"revision":(\d+)/.exec(code)?.[1]);

      try {
        await hot.server.transformRequest('/main.js');

        const slow = hot.server.transformRequest('/global.css');

        await start.promise;
        await hot.server.transformRequest('/late.js');
        await vi.waitFor(() => expect(hot.updatedPaths()).toContain('/global.css'), {
          timeout: 10_000,
        });

        const newest = await hot.server.transformRequest('/global.css');

        end.resolve(true);

        const old = await slow;

        expect(newest?.code).toMatch(/color:\s*green/);
        expect(old?.code).not.toMatch(/color:\s*green/);
        expect(revisionIn(old?.code)).toBeLessThan(revisionIn(newest?.code));
      } finally {
        end.resolve(true);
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
        async transform() {
          // An editor empties a file before it writes it, so the text can have no color.
          if (editCount > 0) await lastEdit.promise;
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
      const held = holdCompile('orange', 1);
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options: { useCssPlaceholder: placeholder }, plugins: [held] }
      );

      try {
        await hot.open('/main.js');
        await hot.write('main.js', styled('orange'));
        await held.started;

        await hot.write('main.js', styled('blue'));
        await hot.get('/main.js');
        held.release();
        await hot.quiet();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        held.release();
        await hot.close();
      }
    });
  });
});
