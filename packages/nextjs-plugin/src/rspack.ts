import { existsSync } from 'node:fs';
import path from 'node:path';

import type { StyleXPluginOption } from '@stylexswc/plugin-shared';
import { exportAsCommonJs } from '@stylexswc/plugin-shared/cjs-interop';
import { INCLUDE_EXTENSIONS } from '@stylexswc/plugin-shared/constants';
import { warn } from 'next/dist/build/output/log';
import type { ConfigurationContext as WebpackConfigurationContext } from 'next/dist/build/webpack/config/utils';
import type { NextConfig, WebpackConfigContext } from 'next/dist/server/config-shared';
import { getRspackCore } from 'next/dist/shared/lib/get-rspack';
import type webpack from 'webpack';

import { addStyleX } from './css-pipeline';
import type { BundlerPlugin, CssExtractPluginClass, StyleXBundler } from './css-pipeline';
import { loadOptionalPackage } from './optional-package';

/** Rspack-only; absent from the webpack `Configuration` type Next.js hands us */
type RspackCache = boolean | { type: 'persistent' | 'memory'; [key: string]: unknown };

type RspackExperiments = NonNullable<webpack.Configuration['experiments']> & {
  /** Next.js 16.1 and 16.2 have the persistent cache here, and not in `cache`. */
  cache?: RspackCache;
};

type RspackConfiguration = Omit<webpack.Configuration, 'cache' | 'experiments'> &
  WebpackConfigurationContext & {
    cache?: RspackCache;
    experiments?: RspackExperiments;
  };

export interface StyleXNextRspackPluginOption extends StyleXPluginOption {
  /**
   * Whether the server compilers keep Rspack's persistent cache.
   *
   * Next.js turns on the persistent cache for every `next-rspack` compiler
   * since 16.1. In 16.1 and 16.2, a `proxy.ts`/`middleware.ts` entry makes
   * that cache very slow in the server compilers: the build spends its time in
   * Rspack's native filesystem layer walking the whole workspace, and warm
   * builds are slower than cold ones (measured on the example app: 1.6s -> 27s
   * cold, 50s warm; unbounded in large monorepos). Next.js 16.4.6 does not
   * have this problem.
   *
   * Left unset, the cache is disabled only with Next.js 16.1 and 16.2, for the
   * server compilers of a **production build** when a proxy/middleware entry
   * is detected. `next dev` is left alone: it shows no such stall, and keeping
   * its cache is worth ~200ms on the first compile of a route. Set `true` to
   * keep Next.js' setting untouched, `false` to always disable it (dev
   * included, in each version of Next.js).
   *
   * Auto-detection also stands down when your own `webpack()` hook configures
   * `experiments.cache` itself, so an explicit choice there always wins.
   *
   * @default undefined (auto-detect, production builds of Next.js 16.1 and 16.2 only)
   */
  rspackServerPersistentCache?: boolean;
}

/**
 * Next.js resolves the proxy/middleware entry from `<root>` or `<root>/src`
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 */
const NEXTJS_PROXY_FILENAMES = ['proxy', 'middleware'] as const;
const NEXTJS_PROXY_DIRS = ['', 'src'] as const;
/**
 * Extensions are interpolated into a probe path, so anything that could escape
 * the project directory is rejected. Anchored and single-class: no backtracking.
 */
const SAFE_EXTENSION_PATTERN = /^[A-Za-z0-9]+$/;

/** Warning text and test assertions must not vary with the platform separator */
const toPosixPath = (value: string): string => value.split(path.sep).join('/');

/**
 * Stable stringification of `experiments.cache`, used to tell whether a user's
 * `webpack()` hook configured it. Returns `undefined` when the field is absent,
 * which callers must treat as "no choice made" rather than as a change.
 */
const snapshotPersistentCache = (cache: RspackCache | undefined): string | undefined => {
  if (cache === undefined) {
    return undefined;
  }

  try {
    return JSON.stringify(cache);
  } catch {
    // Circular or non-serializable value: it came from somewhere other than
    // Next.js' plain defaults, so treat it as a deliberate configuration.
    return '[unserializable]';
  }
};

/**
 * Probes for Next.js' proxy/middleware entry with a bounded set of synchronous
 * `existsSync` calls — `webpack()` is a synchronous API, so this cannot be
 * deferred, and the result is memoized per config by the caller.
 *
 * @param dir - project root (`ctx.dir`)
 * @param pageExtensions - normalized `ctx.config.pageExtensions`, merged into
 *   the built-in superset; malformed values are skipped
 * @returns the entry's path relative to `dir` with POSIX separators, or
 *   `undefined` when the project has no proxy/middleware entry
 */
const findNextjsProxyEntry = (dir: string, pageExtensions?: string[]): string | undefined => {
  // Detection only gates a cache optimization, so a superset of Next.js'
  // `pageExtensions` is deliberate: a false positive costs build cache, a
  // false negative costs a hanging build. The shared list is that superset, and
  // it stays correct when a new extension joins it.
  const extensions = new Set(
    [...INCLUDE_EXTENSIONS, ...(pageExtensions ?? [])].filter(extension =>
      SAFE_EXTENSION_PATTERN.test(extension)
    )
  );

  for (const subDir of NEXTJS_PROXY_DIRS) {
    for (const filename of NEXTJS_PROXY_FILENAMES) {
      for (const extension of extensions) {
        const candidate = path.join(dir, subDir, `${filename}.${extension}`);

        if (existsSync(candidate)) {
          return toPosixPath(path.relative(dir, candidate));
        }
      }
    }
  }

  return undefined;
};

/** Turns off the persistent cache, in the field where this version of Next.js has it. */
const disablePersistentCache = (
  config: RspackConfiguration,
  hasCacheInExperiments: boolean,
  isDev: boolean
): void => {
  if (hasCacheInExperiments) {
    config.experiments = { ...config.experiments, cache: false };
  } else if (typeof config.cache === 'object' && config.cache.type === 'persistent') {
    // The dev server still needs the memory cache for its rebuilds.
    config.cache = isDev ? { type: 'memory' } : false;
  }
};

/**
 * Resolves CssExtractRspackPlugin from the exact module instance Next.js uses
 * (`next-rspack/rspack-core`), so the `instanceof` dedup check below cannot be
 * defeated by a second copy of @rspack/core
 */
const getCssExtractPlugin = (): CssExtractPluginClass => {
  const rspackCore = getRspackCore();

  const plugin = rspackCore.rspack?.CssExtractRspackPlugin ?? rspackCore.CssExtractRspackPlugin;

  if (!plugin) {
    throw new Error(
      '@stylexswc/nextjs-plugin/rspack: CssExtractRspackPlugin not found in next-rspack/rspack-core.'
    );
  }

  return plugin as CssExtractPluginClass;
};

/**
 * Loads the plugin only when Rspack compiles. `next start` also reads the config, and can run
 * without the development packages.
 */
const loadRspack = (): StyleXBundler => {
  const { default: StyleXRspackPlugin } = loadOptionalPackage(
    '@stylexswc/rspack-plugin',
    // oxlint-disable-next-line typescript/no-require-imports
    () => require('@stylexswc/rspack-plugin') as typeof import('@stylexswc/rspack-plugin'),
    '@stylexswc/nextjs-plugin/rspack needs one more package. Install `@stylexswc/rspack-plugin` in the same version.'
  );

  return {
    packageName: '@stylexswc/nextjs-plugin/rspack',
    defaultCarrierPath: require.resolve('@stylexswc/rspack-plugin/stylex.css'),
    getCssExtractPlugin,
    // Next.js gives the config of Rspack the types of webpack.
    createPlugin: options => new StyleXRspackPlugin(options) as unknown as BundlerPlugin,
  };
};

/** Loads the Rspack adapter of Next.js. */
const loadAdapter = (): ((config: NextConfig) => NextConfig) =>
  loadOptionalPackage(
    'next-rspack',
    // oxlint-disable-next-line typescript/no-require-imports
    () => require('next-rspack') as typeof import('next-rspack'),
    '@stylexswc/nextjs-plugin/rspack needs the Rspack adapter. Install `next-rspack` in the version of your Next.js.'
  );

const withStyleX =
  (pluginOptions?: StyleXNextRspackPluginOption) =>
  (nextConfig: NextConfig = {}): NextConfig => {
    const { rspackServerPersistentCache, ...rspackPluginOptions } = pluginOptions ?? {};
    // Scoped per `withStyleX(...)` call rather than module-level, so it doesn't
    // leak across unrelated Next.js configs sharing this process (e.g. a
    // monorepo building multiple apps, or repeated calls in tests).
    let count = 0;
    // The server and edge-server compilers both run `webpack()`; the notice
    // belongs in the log once per config, not once per compiler.
    let persistentCacheNoticeShown = false;
    // Both server compilers use the same project root and normalized config, so
    // the bounded synchronous probe runs once. Keyed by its inputs so the memo
    // cannot hand back an answer computed for different arguments.
    let proxyEntryCacheKey: string | undefined;
    let detectedProxyEntry: string | undefined;
    const getNextjsProxyEntry = (dir: string, pageExtensions?: string[]) => {
      const cacheKey = JSON.stringify([dir, pageExtensions ?? []]);

      if (cacheKey !== proxyEntryCacheKey) {
        proxyEntryCacheKey = cacheKey;
        detectedProxyEntry = findNextjsProxyEntry(dir, pageExtensions);
      }

      return detectedProxyEntry;
    };

    // The App Router cross-compiler rule registry lives on `globalThis`, so
    // the client/server/edge-server compilers must share one build process.
    // Only enforced when the registry is in use — Pages Router builds
    // (`nextjsAppRouterMode: false`) keep the user's setting.
    const useAppRouterRegistry = rspackPluginOptions.nextjsAppRouterMode ?? true;

    if (useAppRouterRegistry && nextConfig.experimental?.webpackBuildWorker) {
      warn(
        '@stylexswc/nextjs-plugin/rspack: disabling "experimental.webpackBuildWorker" — the StyleX cross-compiler rule registry requires all compilers to run in a single process.'
      );
    }

    // `withRspack` switches Next.js to the Rspack bundler for this config
    // (sets NEXT_RSPACK); applied to the final config object so users don't
    // have to compose `next-rspack` themselves
    return loadAdapter()({
      ...nextConfig,
      ...(useAppRouterRegistry
        ? {
            experimental: {
              ...nextConfig.experimental,
              webpackBuildWorker: false,
            },
          }
        : {}),
      webpack(config: RspackConfiguration, ctx: WebpackConfigContext) {
        if (!process.env.NEXT_RSPACK) {
          throw new Error(
            [
              '@stylexswc/nextjs-plugin/rspack requires Next.js to run with Rspack.',
              'Run `next dev`/`next build` without the `--webpack` or `--turbopack` flags',
              '(set NEXT_RSPACK=true for `next start`),',
              'or use `@stylexswc/nextjs-plugin` for the default webpack bundler.',
            ].join(' ')
          );
        }

        const hasCacheInExperiments = config.experiments?.cache !== undefined;

        // Snapshotted around the user's hook so an `experiments.cache` they set
        // themselves wins over the auto-detected workaround below. Serialized
        // rather than compared by reference: hooks commonly mutate the existing
        // object in place, which reference equality would miss.
        const cacheBeforeUserHook = snapshotPersistentCache(config.experiments?.cache);

        if (typeof nextConfig.webpack === 'function') {
          config = nextConfig.webpack(config, ctx);

          // Next.js reports a function that returns nothing.
          if (!config) {
            return config;
          }
        }

        const cacheAfterUserHook = snapshotPersistentCache(config.experiments?.cache);
        // An absent value is not a choice: a hook that returns a fresh config
        // object without `experiments` must not disable the workaround.
        const userConfiguredCache =
          cacheAfterUserHook !== undefined && cacheAfterUserHook !== cacheBeforeUserHook;

        const { buildId, dev, isServer } = ctx;

        count += 1;

        const debugEnabled = Boolean(
          rspackPluginOptions.rsOptions?.debug || process.env.STYLEX_DEBUG
        );

        if (debugEnabled) {
          warn(
            `@stylexswc/nextjs-plugin/rspack: rspack config #${count} (buildId=${buildId}, server=${isServer}, env=${dev ? 'dev' : 'prod'})`
          );
        }

        // Upstream workaround: with Next.js 16.1 and 16.2, a proxy/middleware
        // entry makes Rspack's persistent cache pathological in the server
        // compilers (see `rspackServerPersistentCache`). Scoped to
        // the server compilers so the client keeps its cache, and to production
        // builds — `next dev` shows no such stall, and keeping its cache is
        // worth ~200ms on first compile of a route.
        if (isServer && rspackServerPersistentCache !== true) {
          const autoDetect =
            hasCacheInExperiments &&
            !dev &&
            rspackServerPersistentCache !== false &&
            !userConfiguredCache;
          const proxyEntry = autoDetect
            ? getNextjsProxyEntry(ctx.dir, ctx.config.pageExtensions)
            : undefined;
          // An explicit `false` disables the cache everywhere, dev included, and
          // outranks a cache configured in the user's own `webpack()` hook
          const disableCache = rspackServerPersistentCache === false || proxyEntry != null;

          // Only meaningful where auto-detection would otherwise have run: in
          // dev the cache is left alone regardless of the user's hook
          if (
            debugEnabled &&
            !dev &&
            userConfiguredCache &&
            rspackServerPersistentCache === undefined
          ) {
            warn(
              [
                '@stylexswc/nextjs-plugin/rspack: leaving "experiments.cache" alone —',
                'it was configured by the "webpack" hook in your Next.js config.',
              ].join(' ')
            );
          }

          if (disableCache) {
            disablePersistentCache(config, hasCacheInExperiments, dev);

            if (!persistentCacheNoticeShown) {
              persistentCacheNoticeShown = true;
              warn(
                proxyEntry
                  ? [
                      "@stylexswc/nextjs-plugin/rspack: disabling Rspack's persistent cache for the",
                      `server compilers — "${proxyEntry}" makes it pathologically slow on Next.js 16.1 and 16.2`,
                      '(builds can appear to hang). Set "rspackServerPersistentCache: true" to keep it.',
                    ].join(' ')
                  : [
                      "@stylexswc/nextjs-plugin/rspack: disabling Rspack's persistent cache for the",
                      'server compilers — "rspackServerPersistentCache: false" was set.',
                    ].join(' ')
              );
            }
          }
        }

        addStyleX(config, ctx, nextConfig, rspackPluginOptions, loadRspack());

        return config;
      },
    });
  };

export default withStyleX;

exportAsCommonJs(typeof module === 'undefined' ? undefined : module, withStyleX);
