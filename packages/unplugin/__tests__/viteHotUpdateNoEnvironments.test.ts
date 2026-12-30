import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { createServer } from 'vite';
import { afterAll, describe, expect, test } from 'vitest';

import stylexSwc from '../src/vite';
import {
  NO_FILE_EVENTS,
  placeholder,
  removeFixtureRoots,
  stylexRuntimeStub,
  writeFixtureRoot,
} from './viteFixtures';
import { styled } from './viteHotServer';

// Not after each test, because other tests still use their directories.
afterAll(removeFixtureRoots);

// The tests wait much more than they work, so they run at the same time. Their
// waits can be longer than the default limit of 5 seconds.
describe('Vite hot update', { concurrent: true, timeout: 60_000 }, () => {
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
