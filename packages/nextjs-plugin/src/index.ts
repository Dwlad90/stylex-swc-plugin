import type { StyleXPluginOption } from '@stylexswc/plugin-shared';
import { exportAsCommonJs } from '@stylexswc/plugin-shared/cjs-interop';
import { warn, warnOnce } from 'next/dist/build/output/log';
import type { ConfigurationContext as WebpackConfigurationContext } from 'next/dist/build/webpack/config/utils';
import nextMiniCssExtractPluginExports from 'next/dist/build/webpack/plugins/mini-css-extract-plugin';
import type { NextConfig, WebpackConfigContext } from 'next/dist/server/config-shared';
import type webpack from 'webpack';

import { addStyleX } from './css-pipeline';
import type { StyleXBundler } from './css-pipeline';
import { loadOptionalPackage } from './optional-package';
import { isTurbopackEntryUsed, isTurbopackSelected, markOwnWebpackFunction } from './used-entries';

/** Next.js' precompilation add "__esModule: true", but doesn't add an actual default exports */
const NextMiniCssExtractPlugin: (typeof import('next/dist/build/webpack/plugins/mini-css-extract-plugin'))['default'] =
  nextMiniCssExtractPluginExports;

const getNextMiniCssExtractPlugin = (isDev: boolean) => {
  // Use own MiniCssExtractPlugin to ensure HMR works
  // v9 has issues when using own plugin in production
  // v10.2.1 has issues when using built-in plugin in development since it
  // doesn't bundle HMR files
  // v12.1.7 finaly fixes the issue by adding the missing hmr/hotModuleReplacement.js file
  if (isDev) {
    try {
      // Check if hotModuleReplacement exists
      require.resolve('next/dist/compiled/mini-css-extract-plugin/hmr/hotModuleReplacement');
      return NextMiniCssExtractPlugin;
    } catch {
      warn(
        'Next.js built-in mini-css-extract-plugin is broken, will fallback to "mini-css-extract-plugin"'
      );
      // oxlint-disable-next-line typescript/no-require-imports
      return require('mini-css-extract-plugin');
    }
  }
  // Always use Next.js built-in MiniCssExtractPlugin in production
  return NextMiniCssExtractPlugin;
};

/**
 * Loads the plugin only when webpack compiles. `next start` also reads the config, and can run
 * without the development packages.
 */
const loadWebpack = (): StyleXBundler => {
  const { default: StyleXWebpackPlugin } = loadOptionalPackage(
    '@stylexswc/webpack-plugin',
    // oxlint-disable-next-line typescript/no-require-imports
    () => require('@stylexswc/webpack-plugin') as typeof import('@stylexswc/webpack-plugin'),
    '@stylexswc/nextjs-plugin needs one more package for webpack. Install `@stylexswc/webpack-plugin` in the same version.'
  );

  return {
    packageName: '@stylexswc/nextjs-plugin',
    defaultCarrierPath: require.resolve('@stylexswc/webpack-plugin/stylex.css'),
    getCssExtractPlugin: getNextMiniCssExtractPlugin,
    createPlugin: options => new StyleXWebpackPlugin(options),
  };
};

/**
 * Warns if Turbopack compiles the project. It ignores webpack plugins, so StyleX does not
 * compile, and Next.js does not always tell.
 *
 * A production server also selects Turbopack and compiles nothing, so the warning is only for
 * `next build` and for development. A project with its own Turbopack rules, or with our entry
 * for Turbopack, can compile StyleX there.
 */
const warnAboutTurbopack = ({ turbopack }: NextConfig): void => {
  const isCompiling = process.env.NODE_ENV === 'development' || process.argv.includes('build');
  const hasRules = Object.keys(turbopack?.rules ?? {}).length > 0;

  if (!isTurbopackSelected() || !isCompiling || hasRules) {
    return;
  }

  // A later statement of the config can use the entry for Turbopack, so this waits until the
  // config is read.
  setImmediate(() => {
    if (isTurbopackEntryUsed()) {
      return;
    }

    warnOnce(
      [
        '@stylexswc/nextjs-plugin works with webpack, and Next.js uses Turbopack now.',
        'This plugin then compiles nothing. Add the flag `--webpack` to `next dev` and `next build`,',
        'use `next({ webpack: true })` in a custom server,',
        'or import the plugin from `@stylexswc/nextjs-plugin/turbopack`.',
      ].join(' ')
    );
  });
};

const withStyleX =
  (pluginOptions?: StyleXPluginOption) =>
  (nextConfig: NextConfig = {}): NextConfig => {
    warnAboutTurbopack(nextConfig);

    // Scoped per `withStyleX(...)` call rather than module-level, so it doesn't
    // leak across unrelated Next.js configs sharing this process (e.g. a
    // monorepo building multiple apps, or repeated calls in tests).
    let count = 0;

    // The App Router cross-compiler rule registry lives on `globalThis`, so
    // the client/server/edge-server compilers must share one build process.
    // Only enforced when the registry is in use — Pages Router builds
    // (`nextjsAppRouterMode: false`) keep the user's setting.
    const useAppRouterRegistry = pluginOptions?.nextjsAppRouterMode ?? true;

    if (useAppRouterRegistry && nextConfig.experimental?.webpackBuildWorker) {
      warn(
        '@stylexswc/nextjs-plugin: disabling "experimental.webpackBuildWorker" — the StyleX cross-compiler rule registry requires all compilers to run in a single process.'
      );
    }

    return markOwnWebpackFunction(nextConfig, {
      ...nextConfig,
      ...(useAppRouterRegistry
        ? {
            experimental: {
              ...nextConfig.experimental,
              webpackBuildWorker: false,
            },
          }
        : {}),
      webpack(
        config: webpack.Configuration & WebpackConfigurationContext,
        ctx: WebpackConfigContext
      ) {
        if (typeof nextConfig.webpack === 'function') {
          config = nextConfig.webpack(config, ctx);

          // Next.js reports a function that returns nothing.
          if (!config) {
            return config;
          }
        }

        const { buildId, dev, isServer } = ctx;

        count += 1;

        if (pluginOptions?.rsOptions?.debug || process.env.STYLEX_DEBUG) {
          warn(
            `@stylexswc/nextjs-plugin: webpack config #${count} (buildId=${buildId}, server=${isServer}, env=${dev ? 'dev' : 'prod'})`
          );
        }

        addStyleX(config, ctx, nextConfig, pluginOptions ?? {}, loadWebpack());

        return config;
      },
    });
  };

export default withStyleX;

exportAsCommonJs(typeof module === 'undefined' ? undefined : module, withStyleX);
