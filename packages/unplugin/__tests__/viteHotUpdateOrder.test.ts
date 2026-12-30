import { writeFile } from 'node:fs/promises';

import type { Plugin } from 'vite';
import { afterAll, describe, expect, test } from 'vitest';

import { KEEP_REPLACED_RULES_MS } from '../src/utils/replacedRules';
import { placeholder, removeFixtureRoots } from './viteFixtures';
import {
  ACCEPT_UPDATES,
  plain,
  styled,
  reloads,
  wait,
  slowCompile,
  holdCompile,
  startHotServer,
} from './viteHotServer';

// Not after each test, because other tests still use their directories.
afterAll(removeFixtureRoots);

// The tests wait much more than they work, so they run at the same time. Their
// waits can be longer than the default limit of 5 seconds.
describe('Vite hot update', { concurrent: true, timeout: 60_000 }, () => {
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
      const held = holdCompile('blue', 1);
      const hot = await startHotServer(
        { 'main.js': styled('red', '') },
        { options, plugins: [held] }
      );

      try {
        await hot.open('/main.js');

        const edit = hot.edit('main.js', styled('blue'));

        await held.started;
        await hot.get('/main.js');
        held.release();
        await edit;
        await hot.quiet();

        expect(hot.updatedPaths()).toContain('/main.js');
        expect(reloads(hot.sent)).toBe(0);
      } finally {
        held.release();
        await hot.close();
      }
    });

    // The hook compiles each edit first, and the browser after it.
    test('keeps the rules of the newest edit when an older request ends last', async () => {
      const held = holdCompile('orange', 2);
      const hot = await startHotServer({ 'main.js': styled('red') }, { options, plugins: [held] });

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('orange'));

        const oldRequest = hot.get('/main.js');

        await held.started;
        await hot.edit('main.js', styled('blue'));
        await hot.get('/main.js');
        held.release();
        await oldRequest;
        await hot.quiet();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        held.release();
        await hot.close();
      }
    });

    // Vite has no result of the newer request yet, so only its start tells which one is older.
    test.each([
      ['an edit that the hook compiled', true],
      ['a change with no hook', false],
    ])('keeps the newest rules when two requests overlap after %s', async (_name, hasHook) => {
      const oldCompile = holdCompile('orange', hasHook ? 2 : 1);
      const newCompile = holdCompile('blue-text', 1, 'post');
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options, plugins: [oldCompile, newCompile] }
      );
      const change = async (source: string) => {
        if (hasHook) return hot.edit('main.js', source);

        await writeFile(hot.pathOf('main.js'), source);
        for (const { moduleGraph } of Object.values(hot.server.environments)) {
          moduleGraph.onFileChange(hot.pathOf('main.js'));
        }
      };

      try {
        await hot.open('/main.js');
        await change(styled('orange'));

        const oldRequest = hot.get('/main.js');

        await oldCompile.started;
        await change(styled('blue', "export const text = 'blue-text';\n"));

        const newRequest = hot.get('/main.js');

        await newCompile.started;
        oldCompile.release();
        await oldRequest;
        newCompile.release();
        await newRequest;
        await hot.forgetReplacedRules();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        oldCompile.release();
        newCompile.release();
        await hot.close();
      }
    });

    // The page then runs the code of the older edit until it gets the newest one.
    test('keeps the replaced rules when an older request ends after a new edit', async () => {
      const held = holdCompile('orange', 2);
      const hot = await startHotServer({ 'main.js': styled('red') }, { options, plugins: [held] });

      try {
        await hot.open('/main.js');
        await hot.edit('main.js', styled('orange'));

        const oldRequest = hot.get('/main.js');

        await held.started;
        await hot.edit('main.js', styled('blue'));
        held.release();
        await oldRequest;
        await wait(2 * KEEP_REPLACED_RULES_MS);

        expect(await hot.css()).toMatch(/color:\s*orange/);

        await hot.get('/main.js');
        await hot.quiet();
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        held.release();
        await hot.close();
      }
    });

    // Nothing asks for the module after the last edit, so no request can correct the rules.
    test('keeps the rules of the newest edit when an older server request ends last', async () => {
      // The hook compiles for the browser and for the server, and then the request comes.
      const held = holdCompile('orange', 3);
      const hot = await startHotServer({ 'main.js': styled('red') }, { options, plugins: [held] });
      const { ssr } = hot.server.environments;

      try {
        await ssr.transformRequest('/main.js');
        await hot.open('/main.js');
        await hot.edit('main.js', styled('orange'));

        const oldRequest = ssr.transformRequest('/main.js');

        await held.started;
        await hot.edit('main.js', styled('blue'));
        held.release();
        await oldRequest;
        await hot.forgetReplacedRules();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        held.release();
        await hot.close();
      }
    });

    // The request ends after the hook has the older rules, and before it has the newer ones.
    test('keeps the rules of a request that starts while the hook compiles an older edit', async () => {
      const oldCompile = holdCompile('orange', 1);
      const newCompile = holdCompile('blue', 1);
      const hot = await startHotServer(
        { 'main.js': styled('red') },
        { options, plugins: [oldCompile, newCompile] }
      );

      try {
        await hot.open('/main.js');
        await hot.write('main.js', styled('orange'));
        await oldCompile.started;

        const edit = hot.edit('main.js', styled('blue'));
        // The hook waits for its older compile, so this is the first compile of the new text.
        const request = hot.get('/main.js');

        await newCompile.started;
        oldCompile.release();
        // The second compile of the new text is from the hook, and nothing holds it.
        await edit;
        newCompile.release();
        expect((await request).ok).toBe(true);
        await hot.forgetReplacedRules();

        expect(await hot.css()).toMatch(/color:\s*blue/);
        expect(await hot.css()).not.toMatch(/color:\s*orange/);
      } finally {
        oldCompile.release();
        newCompile.release();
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
        const held = holdCompile('orange', 1);
        const hot = await startHotServer(
          { 'main.js': styled('red') },
          { options, plugins: [held] }
        );

        try {
          await hot.server.environments[side].transformRequest('/main.js');
          await hot.open();
          await hot.write('main.js', styled('orange'));
          await held.started;

          const edit = hot.edit('main.js', styled('blue'));

          held.release();
          await edit;
          await hot.forgetReplacedRules();

          expect(await hot.css()).toMatch(/color:\s*blue/);
          expect(await hot.css()).not.toMatch(/color:\s*orange/);
        } finally {
          held.release();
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
});
