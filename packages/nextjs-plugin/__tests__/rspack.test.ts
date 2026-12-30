import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { NextConfig, WebpackConfigContext } from 'next/dist/server/config-shared';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import type webpack from 'webpack';

import withStyleXWebpack from '../src/index';
import withStyleX from '../src/rspack';
import type { StyleXNextRspackPluginOption } from '../src/rspack';

const { existsSyncCalls, rspackPluginOptions, warn } = vi.hoisted(() => ({
  existsSyncCalls: [] as string[],
  rspackPluginOptions: [] as Array<Record<string, unknown>>,
  warn: vi.fn(),
}));

// Partially mocked so the probe paths can be asserted while the real
// filesystem helpers below keep working against temporary directories.
vi.mock('node:fs', async importOriginal => {
  const actual = await importOriginal<typeof import('node:fs')>();
  const existsSync = (candidate: Parameters<typeof actual.existsSync>[0]) => {
    existsSyncCalls.push(String(candidate));

    return actual.existsSync(candidate);
  };

  // `default` too, so consumers using a default `fs` import are unaffected
  return { ...actual, existsSync, default: { ...actual, existsSync } };
});

vi.mock('next/dist/build/output/log', () => ({ warn }));

// The entry loads the plugin with `require`, which `vi.mock` does not change.
const pluginModule = createRequire(__filename)('@stylexswc/rspack-plugin') as {
  default: unknown;
};
const RealPlugin = pluginModule.default;

beforeAll(() => {
  pluginModule.default = function (options: Record<string, unknown>) {
    rspackPluginOptions.push(options);
  };
});

afterAll(() => {
  pluginModule.default = RealPlugin;
});

const originalNextRspack = process.env.NEXT_RSPACK;
const temporaryDirectories: string[] = [];

const createProject = (entry: string): string => {
  const projectDirectory = mkdtempSync(path.join(tmpdir(), 'stylex-nextjs-plugin-'));
  const entryPath = path.join(projectDirectory, entry);

  temporaryDirectories.push(projectDirectory);
  mkdirSync(path.dirname(entryPath), { recursive: true });
  writeFileSync(entryPath, '');

  return projectDirectory;
};

const createContext = (
  dir: string,
  overrides: Partial<Pick<WebpackConfigContext, 'dev' | 'isServer' | 'nextRuntime'>> = {},
  pageExtensions = ['tsx', 'ts', 'jsx', 'js']
): WebpackConfigContext =>
  ({
    buildId: 'test-build',
    config: {
      pageExtensions,
    },
    defaultLoaders: {
      babel: {},
    },
    dev: false,
    dir,
    isServer: true,
    totalPages: 0,
    webpack: {},
    ...overrides,
  }) as WebpackConfigContext;

const createRspackConfigRunner = (
  nextConfig: NextConfig = {},
  pluginOptions: StyleXNextRspackPluginOption = { extractCSS: false }
): ((context: WebpackConfigContext) => webpack.Configuration) => {
  const wrappedConfig = withStyleX({
    extractCSS: false,
    ...pluginOptions,
  })(nextConfig);

  const configureWebpack = wrappedConfig.webpack;

  if (typeof configureWebpack !== 'function') {
    throw new TypeError('Expected the Rspack wrapper to provide a webpack configuration hook.');
  }

  return context =>
    configureWebpack(
      {
        experiments: {
          cache: {
            type: 'persistent',
          },
        },
      },
      context
    ) as webpack.Configuration;
};

const applyRspackConfig = (
  nextConfig: NextConfig,
  context: WebpackConfigContext,
  pluginOptions?: StyleXNextRspackPluginOption
): webpack.Configuration => createRspackConfigRunner(nextConfig, pluginOptions)(context);

beforeEach(() => {
  process.env.NEXT_RSPACK = 'true';
  existsSyncCalls.splice(0);
  rspackPluginOptions.splice(0);
  warn.mockClear();
});

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { force: true, recursive: true });
  }

  if (originalNextRspack === undefined) {
    delete process.env.NEXT_RSPACK;
  } else {
    process.env.NEXT_RSPACK = originalNextRspack;
  }
});

// `rspack-cache-build.test.ts` tests the installed Next.js, which has the cache in a different field.
describe('the persistent cache with the config of Next.js 16.1 and 16.2', () => {
  test('uses the normalized Next.js page extensions when detecting a proxy entry', () => {
    const projectDirectory = createProject('proxy.custom');
    const config = applyRspackConfig(
      {},
      createContext(projectDirectory, { isServer: true }, ['custom'])
    );

    expect(config.experiments?.cache).toBe(false);
    expect(warn).toHaveBeenCalledOnce();
  });

  test('does not forward wrapper-only cache options to the Rspack plugin', () => {
    const projectDirectory = createProject('proxy.ts');

    applyRspackConfig(
      {
        pageExtensions: ['ts'],
      },
      createContext(projectDirectory),
      {
        rspackServerPersistentCache: false,
      }
    );

    expect(rspackPluginOptions).toHaveLength(1);
    expect(rspackPluginOptions[0]).not.toHaveProperty('rspackServerPersistentCache');
  });

  test('keeps the persistent cache for production client compilers', () => {
    const projectDirectory = createProject('proxy.ts');
    const config = applyRspackConfig(
      {
        pageExtensions: ['ts'],
      },
      createContext(projectDirectory, { isServer: false })
    );

    expect(config.experiments?.cache).toEqual({ type: 'persistent' });
    expect(warn).not.toHaveBeenCalled();
  });

  test('keeps the persistent cache for development server compilers by default', () => {
    const projectDirectory = createProject('proxy.ts');
    const config = applyRspackConfig(
      {
        pageExtensions: ['ts'],
      },
      createContext(projectDirectory, { dev: true })
    );

    expect(config.experiments?.cache).toEqual({ type: 'persistent' });
    expect(warn).not.toHaveBeenCalled();
  });

  test('keeps the persistent cache when explicitly enabled', () => {
    const projectDirectory = createProject('proxy.ts');
    const config = applyRspackConfig(
      {
        pageExtensions: ['ts'],
      },
      createContext(projectDirectory),
      {
        rspackServerPersistentCache: true,
      }
    );

    expect(config.experiments?.cache).toEqual({ type: 'persistent' });
    expect(warn).not.toHaveBeenCalled();
  });

  test('disables the persistent cache in development when explicitly disabled', () => {
    const projectDirectory = createProject('proxy.ts');
    const config = applyRspackConfig(
      {
        pageExtensions: ['ts'],
      },
      createContext(projectDirectory, { dev: true }),
      {
        rspackServerPersistentCache: false,
      }
    );

    expect(config.experiments?.cache).toBe(false);
    expect(warn).toHaveBeenCalledOnce();
  });

  test('keeps the persistent cache when no proxy or middleware entry exists', () => {
    const projectDirectory = createProject('app.ts');
    const config = applyRspackConfig(
      {
        pageExtensions: ['ts'],
      },
      createContext(projectDirectory)
    );

    expect(config.experiments?.cache).toEqual({ type: 'persistent' });
    expect(warn).not.toHaveBeenCalled();
  });

  test('warns once when both server compilers use the same wrapped config', () => {
    const projectDirectory = createProject(path.join('src', 'middleware.ts'));
    const runRspackConfig = createRspackConfigRunner({
      pageExtensions: ['ts'],
    });

    const nodeConfig = runRspackConfig(createContext(projectDirectory, { nextRuntime: 'nodejs' }));
    const edgeConfig = runRspackConfig(createContext(projectDirectory, { nextRuntime: 'edge' }));

    expect(nodeConfig.experiments?.cache).toBe(false);
    expect(edgeConfig.experiments?.cache).toBe(false);
    expect(warn).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('src/middleware.ts'));
  });

  test('detects a root-level middleware entry', () => {
    const projectDirectory = createProject('middleware.js');
    const config = applyRspackConfig({}, createContext(projectDirectory));

    expect(config.experiments?.cache).toBe(false);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('middleware.js'));
  });

  test('never probes outside the project directory for a malformed page extension', () => {
    const projectDirectory = createProject('app.ts');

    applyRspackConfig({}, createContext(projectDirectory, {}, ['../../../etc/passwd']));

    expect(existsSyncCalls).not.toHaveLength(0);
    for (const candidate of existsSyncCalls) {
      expect(candidate.startsWith(`${projectDirectory}${path.sep}`)).toBe(true);
      expect(candidate).not.toContain('..');
    }
  });

  test("keeps a persistent cache configured by the user's own webpack hook", () => {
    const projectDirectory = createProject('proxy.ts');
    const userCache = {
      type: 'persistent',
      storage: { type: 'filesystem' },
    } as const;
    const config = applyRspackConfig(
      {
        pageExtensions: ['ts'],
        webpack: (webpackConfig: Record<string, unknown>) => ({
          ...webpackConfig,
          experiments: { cache: userCache },
        }),
      },
      createContext(projectDirectory)
    );

    expect(config.experiments?.cache).toEqual(userCache);
    expect(warn).not.toHaveBeenCalled();
  });

  test('still applies the workaround when a webpack hook drops experiments entirely', () => {
    const projectDirectory = createProject('proxy.ts');
    const config = applyRspackConfig(
      {
        pageExtensions: ['ts'],
        webpack: () => ({}),
      },
      createContext(projectDirectory)
    );

    expect(config.experiments?.cache).toBe(false);
    expect(warn).toHaveBeenCalledOnce();
  });
});

test('the dev server keeps a memory cache when the option stops the persistent one', () => {
  const { webpack: configure } = withStyleX({
    extractCSS: false,
    rspackServerPersistentCache: false,
  })({});
  const context = createContext(createProject('app.ts'), { dev: true });
  const config = configure?.({ cache: { type: 'persistent' } }, context) as webpack.Configuration;

  expect(config.cache).toEqual({ type: 'memory' });
});

// Next.js then stops with its own error.
test.each([
  ['webpack', withStyleXWebpack],
  ['Rspack', withStyleX],
])('a webpack function that returns nothing gets to Next.js: %s', (_name, withPlugin) => {
  for (const result of [undefined, null]) {
    const userFunction = vi.fn().mockReturnValue(result);
    const { webpack: configure } = withPlugin({})({ webpack: userFunction });

    expect(configure?.({}, createContext(tmpdir()))).toBe(result);
    expect(userFunction).toHaveBeenCalledOnce();
  }
});
