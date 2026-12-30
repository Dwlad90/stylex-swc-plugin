import type { Plugin } from 'vite';
import { afterAll, describe, expect, test, vi } from 'vitest';

import { KEEP_REPLACED_RULES_MS } from '../src/utils/replacedRules';
import { placeholder, removeFixtureRoots, waitUntilSteady } from './viteFixtures';
import {
  ACCEPT_UPDATES,
  plain,
  styled,
  reloads,
  wait,
  recordCompiles,
  holdCompile,
  updatedPathsIn,
  startHotServer,
} from './viteHotServer';

// Not after each test, because other tests still use their directories.
afterAll(removeFixtureRoots);

// The tests wait much more than they work, so they run at the same time. Their
// waits can be longer than the default limit of 5 seconds.
describe('Vite hot update', { concurrent: true, timeout: 60_000 }, () => {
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
      // The second event comes while the hook compiles the first one.
      const held = holdCompile('blue', 1);
      const hot = await startHotServer(
        { 'main.js': "import './card.js';\n", 'card.js': styled('red', '') },
        { options, plugins: [held, refreshPlugin, importItself], preTransformRequests: true }
      );

      try {
        await hot.open('/main.js', '/card.js');
        await hot.write('card.js', styled('blue', component));
        await held.started;

        const edit = hot.edit('card.js', styled('blue', component));

        held.release();
        await edit;
        await hot.quiet();

        expect(hot.updatedPaths()).not.toContain('/card.js');
        expect(reloads(hot.sent)).toBeGreaterThan(0);
      } finally {
        held.release();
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

    // Such an import gives the text or the path of the file, which has no rules in it.
    test.each(['inline', 'raw', 'url'])(
      'keeps the page when a module imports the marker stylesheet with ?%s',
      async query => {
        const hot = await startHotServer(
          {
            'main.js': `import './card.js';\nimport './global.css';\nimport text from './global.css?${query}';\nvoid text;\n`,
            'card.js': styled('red'),
          },
          { options }
        );

        try {
          await hot.open('/main.js', '/card.js', `/global.css?${query}`);
          await hot.edit('card.js', styled('blue'));
          await hot.quiet();

          expect(reloads(hot.sent)).toBe(0);
          expect(hot.updatedPaths()).toEqual(expect.arrayContaining(['/card.js', '/global.css']));
          expect(hot.updatedPaths()).not.toContain(`/global.css?${query}`);
          expect(await hot.css()).toMatch(/color:\s*blue/);
        } finally {
          await hot.close();
        }
      }
    );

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
});
