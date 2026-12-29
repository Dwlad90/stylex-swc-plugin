import { readFileSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from 'vitest';

import type { StyleXNextRspackPluginOption } from '../src/rspack';
import { BUILD_TEST_TIMEOUT, assertBuilt, buildProject } from './build-project';
import type { ProjectFiles } from './build-project';

/** Writes the cache of each compiler to a file, as the plugin gives it to Next.js. */
const configWith = (options: StyleXNextRspackPluginOption): string => `
import { appendFileSync } from 'node:fs';

import withStyleX from '../../../src/rspack';

const config = withStyleX({ extractCSS: false, ...${JSON.stringify(options)} })({
  typescript: { ignoreBuildErrors: true },
});

export default {
  ...config,
  webpack(rspackConfig, context) {
    const result = config.webpack(rspackConfig, context);

    appendFileSync(
      'caches.jsonl',
      JSON.stringify([result.name, result.cache?.type ?? result.cache]) + '\\n'
    );

    return result;
  },
};
`;

const FILES: ProjectFiles = {
  'app/layout.js':
    'export default function L({ children }) { return <html><body>{children}</body></html>; }',
  'app/page.js': 'export default function P() { return <p>page</p>; }',
  'proxy.js': 'export function proxy() {}',
};

/** Builds a project that has a proxy entry, and reads the cache of each compiler. */
const cachesOfBuild = (
  options: StyleXNextRspackPluginOption
): Promise<{ caches: Record<string, unknown>; output: string }> =>
  buildProject(
    'carrier',
    { ...FILES, 'next.config.ts': configWith(options) },
    result => {
      assertBuilt(result);

      const lines = readFileSync(path.join(result.projectDir, 'caches.jsonl'), 'utf8').trim();

      return {
        caches: Object.fromEntries(
          lines.split('\n').map(line => JSON.parse(line) as [string, unknown])
        ),
        output: result.output,
      };
    },
    { bundler: 'no-flag' }
  );

// Only the config of the installed Next.js shows where the cache is.
test(
  'rspackServerPersistentCache: false stops the cache of the server compilers in a real build',
  async () => {
    const { caches, output } = await cachesOfBuild({ rspackServerPersistentCache: false });

    expect(caches).toEqual({ client: 'persistent', server: false, 'edge-server': false });
    expect(output).toContain('"rspackServerPersistentCache: false" was set');
  },
  BUILD_TEST_TIMEOUT
);

test(
  'a proxy entry does not stop the cache, and gives no notice',
  async () => {
    const { caches, output } = await cachesOfBuild({});

    expect(caches).toEqual({
      client: 'persistent',
      server: 'persistent',
      'edge-server': 'persistent',
    });
    expect(output).not.toContain('persistent cache');
  },
  BUILD_TEST_TIMEOUT
);
