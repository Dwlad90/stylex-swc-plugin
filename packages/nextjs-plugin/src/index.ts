import path from 'path';

import { exportAsCommonJs } from '@stylexswc/plugin-shared/cjs-interop';
import StyleXWebpackPlugin, {
  DEFAULT_STYLEX_PACKAGES,
  buildVirtualCssPattern,
} from '@stylexswc/webpack-plugin';
import type { StyleXPluginOption } from '@stylexswc/webpack-plugin';
import { warn, warnOnce } from 'next/dist/build/output/log';
import { lazyPostCSS } from 'next/dist/build/webpack/config/blocks/css';
import type { ConfigurationContext as WebpackConfigurationContext } from 'next/dist/build/webpack/config/utils';
import nextMiniCssExtractPluginExports from 'next/dist/build/webpack/plugins/mini-css-extract-plugin';
import browserslist from 'next/dist/compiled/browserslist';
import type { NextConfig, WebpackConfigContext } from 'next/dist/server/config-shared';
import type { Processor as PostCSSProcessor } from 'postcss';
import type webpack from 'webpack';

import { markOwnWebpackFunction } from './own-webpack-function';

/** Next.js' precompilation add "__esModule: true", but doesn't add an actual default exports */
const NextMiniCssExtractPlugin: (typeof import('next/dist/build/webpack/plugins/mini-css-extract-plugin'))['default'] =
  nextMiniCssExtractPluginExports;

// Adopted from https://github.com/vercel/next.js/blob/1f1632979c78b3edfe59fd85d8cce62efcdee688/packages/next/build/webpack-config.ts#L60-L72
const getSupportedBrowsers = (dir: string, isDevelopment: boolean) => {
  try {
    return browserslist.loadConfig({
      path: dir,
      env: isDevelopment ? 'development' : 'production',
    });
  } catch {
    // Ignore: browserslist config is optional, fall back to the caller's default.
    return undefined;
  }
};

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

// Adopt from Next.js' getGlobalCssLoader
// https://github.com/vercel/next.js/blob/d61b0761efae09bd9cb1201ff134ed8950d9deca/packages/next/src/build/webpack/config/blocks/css/loaders/global.ts#L7
function getStyleXVirtualCssLoader(
  ctx: WebpackConfigContext,
  MiniCssExtractPlugin: typeof NextMiniCssExtractPlugin,
  postcss: () => Promise<unknown>
) {
  const loaders: webpack.RuleSetUseItem[] = [];

  // Adopt from Next.js' getClientStyleLoader
  // https://github.com/vercel/next.js/blob/56d35ede8ed2ab25fa8e29583d4e81e3e76a0e29/packages/next/src/build/webpack/config/blocks/css/loaders/global.ts#L7
  if (!ctx.isServer) {
    // https://github.com/vercel/next.js/blob/56d35ede8ed2ab25fa8e29583d4e81e3e76a0e29/packages/next/src/build/webpack/config/blocks/css/loaders/global.ts#L18
    // https://github.com/vercel/next.js/blob/56d35ede8ed2ab25fa8e29583d4e81e3e76a0e29/packages/next/src/build/webpack/config/blocks/css/loaders/client.ts#L3
    loaders.push({
      // oxlint-disable-next-line typescript/no-explicit-any
      loader: (MiniCssExtractPlugin as any).loader,
      options: {
        publicPath: `${ctx.config.assetPrefix}/_next/`,
        esModule: false,
      },
    });
  }

  // We don't actually use postcss-loader or css-loader to run against
  // the stylex css (which doesn't exist yet).
  // We use this loader to run against the virtual dummy css.
  loaders.push({
    // https://github.com/vercel/next.js/blob/0572e218afe130656be53f7367bf18c4ea389f7d/packages/next/build/webpack/config/blocks/css/loaders/global.ts#L29-L38
    loader: require.resolve('next/dist/build/webpack/loaders/css-loader/src'),
    options: {
      // https://github.com/vercel/next.js/blob/88a5f263f11cb55907f0d89a4cd53647ee8e96ac/packages/next/build/webpack/config/blocks/css/index.ts#L142-L147
      postcss,
      importLoaders: 1,
      modules: false,
    },
  });

  return loaders;
}

/**
 * Warns if Turbopack compiles the project. It ignores webpack plugins, so StyleX does not
 * compile, and Next.js does not always tell.
 *
 * Next.js sets `TURBOPACK` before it reads the config, and uses Rspack if `NEXT_RSPACK` is
 * there too. A production server also sets it and compiles nothing, so the warning is only
 * for `next build` and for development. A project with its own Turbopack rules can compile
 * StyleX with them.
 */
const warnAboutTurbopack = ({ turbopack }: NextConfig): void => {
  // Next.js sets this variable in its own process, so no Turbo task reads it.
  // oxlint-disable-next-line turbo/no-undeclared-env-vars
  const isTurbopack = Boolean(process.env.TURBOPACK) && !process.env.NEXT_RSPACK;
  const isCompiling = process.env.NODE_ENV === 'development' || process.argv.includes('build');
  const hasOwnRules = Object.keys(turbopack?.rules ?? {}).length > 0;

  if (isTurbopack && isCompiling && !hasOwnRules) {
    warnOnce(
      [
        '@stylexswc/nextjs-plugin works with webpack, and Next.js uses Turbopack now.',
        'StyleX does not compile. Add the flag `--webpack` to `next dev` and `next build`,',
        'use `next({ webpack: true })` in a custom server,',
        'or import the plugin from `@stylexswc/nextjs-plugin/turbopack`.',
      ].join(' ')
    );
  }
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
        }

        const { buildId, dev, isServer } = ctx;

        count += 1;

        if (pluginOptions?.rsOptions?.debug || process.env.STYLEX_DEBUG) {
          warn(
            `@stylexswc/nextjs-plugin: webpack config #${count} (buildId=${buildId}, server=${isServer}, env=${dev ? 'dev' : 'prod'})`
          );
        }

        // For some reason, Next 11.0.1 has `config.optimization.splitChunks`
        // set to `false` when webpack 5 is enabled.
        config.optimization ||= {};
        config.optimization.splitChunks ||= {};
        config.optimization.splitChunks.cacheGroups ||= {};

        const extractCSS = pluginOptions?.extractCSS ?? true;

        // Resolved once and shared by the css rule test below and the plugin
        // (via `carrierCss`), so the two can never disagree about the carrier
        // location when `compiler.context` differs from the project dir
        const carrierPath = pluginOptions?.carrierCss
          ? path.resolve(ctx.dir, pluginOptions.carrierCss)
          : require.resolve('@stylexswc/webpack-plugin/stylex.css');

        config.plugins ??= [];

        let lazyPostCSSPromise: Promise<{
          postcss: typeof import('postcss');
          postcssWithPlugins: PostCSSProcessor;
        }> | null = null;
        const postcss = () => {
          lazyPostCSSPromise ||= lazyPostCSS(
            ctx.dir,
            getSupportedBrowsers(ctx.dir, ctx.dev),
            nextConfig?.experimental?.disablePostcssPresetEnv,
            nextConfig?.experimental?.useLightningcss
          );
          return lazyPostCSSPromise;
        };

        if (extractCSS) {
          const MiniCssExtractPlugin = getNextMiniCssExtractPlugin(ctx.dev);
          // Based on https://github.com/vercel/next.js/blob/88a5f263f11cb55907f0d89a4cd53647ee8e96ac/packages/next/build/webpack/config/helpers.ts#L12-L18
          const cssContainerRule = config.module?.rules?.find(
            rule =>
              typeof rule === 'object' &&
              rule !== null &&
              Array.isArray(rule.oneOf) &&
              rule.oneOf.some(
                setRule =>
                  setRule &&
                  setRule.test instanceof RegExp &&
                  typeof setRule.test.test === 'function' &&
                  setRule.test.test('filename.css')
              )
          ) as webpack.RuleSetRule | undefined;
          const cssRules = cssContainerRule?.oneOf;

          if (!cssRules) {
            throw new Error(
              [
                "@stylexswc/nextjs-plugin: could not find Next.js' css oneOf rules",
                'in the Webpack config. StyleX CSS extraction cannot be wired up -',
                'this likely indicates an incompatible Next.js version. Please report this issue.',
              ].join(' ')
            );
          }

          // Here we matches virtual css file emitted by StyleXPlugin
          // (carrier + HMR dummies; honors a custom `carrierCss` path)
          cssRules.unshift({
            test: buildVirtualCssPattern(carrierPath),
            use: getStyleXVirtualCssLoader(ctx, MiniCssExtractPlugin, postcss),
          });

          // StyleX need to emit the css file on both server and client, both during the
          // development and production.
          // However, Next.js only add MiniCssExtractPlugin on client + production.
          //
          // To simplify the logic at our side, we will add MiniCssExtractPlugin based on
          // the "instanceof" check (We will only add our required MiniCssExtractPlugin if
          // Next.js hasn't added it yet).
          // This also prevent multiple MiniCssExtractPlugin being added (which will cause
          // RealContentHashPlugin to panic)
          if (!config.plugins.some((plugin: unknown) => plugin instanceof MiniCssExtractPlugin)) {
            // HMR reloads the CSS file when the content changes but does not use
            // the new file name, which means it can't contain a hash.
            const filename = ctx.dev ? 'static/css/[name].css' : 'static/css/[contenthash].css';

            // Logic adopted from https://git.io/JtdBy
            config.plugins.push(
              new MiniCssExtractPlugin({
                filename,
                chunkFilename: filename,
                // Next.js guarantees that CSS order "doesn't matter", due to imposed
                // restrictions:
                // 1. Global CSS can only be defined in a single entrypoint (_app)
                // 2. CSS Modules generate scoped class names by default and cannot
                //    include Global CSS (:global() selector).
                //
                // While not a perfect guarantee (e.g. liberal use of `:global()`
                // selector), this assumption is required to code-split CSS.
                //
                // As for StyleX, the CSS is always atomic (so classes are always unique),
                // and StyleX Plugin will always sort the css based on media query and pseudo
                // selector.
                //
                // If this warning were to trigger, it'd be unactionable by the user,
                // but likely not valid -- so just disable it.
                ignoreOrder: true,
              })
            );
          }
        }

        // Packages in transpilePackages ship untransformed source (Next requirement
        // for StyleX-authoring packages), so they are exactly the node_modules
        // packages the stylex-loader must process
        const stylexPackages = Array.from(
          new Set([
            ...(pluginOptions?.stylexPackages ?? DEFAULT_STYLEX_PACKAGES),
            ...(nextConfig.transpilePackages ?? []),
          ])
        );

        config.plugins.push(
          new StyleXWebpackPlugin({
            // Built-in Next.js defaults come first so user options can
            // override them (e.g. `nextjsAppRouterMode: false` for the Pages
            // Router, where each compiler sees the complete rule set)
            nextjsMode: true,
            nextjsAppRouterMode: true,
            ...pluginOptions,
            // Pre-resolved absolute path: the plugin's chunk pattern and the
            // css rule above can never disagree about the carrier location
            ...(pluginOptions?.carrierCss ? { carrierCss: carrierPath } : {}),
            // Computed values always win: `dev` must reflect this Next.js
            // build, and stylexPackages merges in transpilePackages
            stylexPackages,
            rsOptions: {
              ...pluginOptions?.rsOptions,
              dev: ctx.dev,
            },
            ...(extractCSS
              ? {
                  async transformCss(css, filePath) {
                    const { postcssWithPlugins } = await postcss();

                    const result = await postcssWithPlugins.process(css, {
                      from: filePath,
                      map: {
                        inline: false,
                        annotation: false,
                      },
                    });

                    if (typeof pluginOptions?.transformCss === 'function') {
                      return pluginOptions.transformCss(result.css, filePath);
                    }

                    return result.css;
                  },
                }
              : { transformCss: undefined }),
          })
        );

        return config;
      },
    });
  };

export default withStyleX;

exportAsCommonJs(typeof module === 'undefined' ? undefined : module, withStyleX);
