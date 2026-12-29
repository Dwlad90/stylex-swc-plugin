/** The part of the setup that is the same for webpack and for Rspack. */

import path from 'node:path';

import { buildVirtualCssPattern } from '@stylexswc/plugin-shared';
import type { StyleXPluginOption } from '@stylexswc/plugin-shared';
import { DEFAULT_STYLEX_PACKAGES } from '@stylexswc/plugin-shared/constants';
import { lazyPostCSS } from 'next/dist/build/webpack/config/blocks/css';
import browserslist from 'next/dist/compiled/browserslist';
import type { NextConfig, WebpackConfigContext } from 'next/dist/server/config-shared';
import type { Processor as PostCSSProcessor } from 'postcss';
import type webpack from 'webpack';

export type BundlerPlugin = NonNullable<webpack.Configuration['plugins']>[number];

export interface CssExtractPluginClass {
  new (_options: { filename: string; chunkFilename: string; ignoreOrder: boolean }): BundlerPlugin;
  loader: string;
}

/** What is different between webpack and Rspack. */
export interface StyleXBundler {
  /** The entry that the user imports, for the messages. */
  packageName: string;
  defaultCarrierPath: string;
  getCssExtractPlugin(isDev: boolean): CssExtractPluginClass;
  createPlugin(options: StyleXPluginOption): BundlerPlugin;
}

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

// Adopt from Next.js' getGlobalCssLoader
// https://github.com/vercel/next.js/blob/d61b0761efae09bd9cb1201ff134ed8950d9deca/packages/next/src/build/webpack/config/blocks/css/loaders/global.ts#L7
function getStyleXVirtualCssLoader(
  ctx: WebpackConfigContext,
  cssExtractPlugin: CssExtractPluginClass,
  postcss: () => Promise<unknown>
) {
  const loaders: webpack.RuleSetUseItem[] = [];

  // Adopt from Next.js' getClientStyleLoader
  // https://github.com/vercel/next.js/blob/56d35ede8ed2ab25fa8e29583d4e81e3e76a0e29/packages/next/src/build/webpack/config/blocks/css/loaders/global.ts#L18
  if (!ctx.isServer) {
    loaders.push({
      loader: cssExtractPlugin.loader,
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

/** Adds the StyleX plugin, and the rule and the plugin that extract its stylesheet. */
export function addStyleX(
  config: Pick<webpack.Configuration, 'module' | 'optimization' | 'plugins'>,
  ctx: WebpackConfigContext,
  nextConfig: NextConfig,
  options: StyleXPluginOption,
  bundler: StyleXBundler
): void {
  // For some reason, Next 11.0.1 has `config.optimization.splitChunks`
  // set to `false` when webpack 5 is enabled.
  config.optimization ||= {};
  config.optimization.splitChunks ||= {};
  config.optimization.splitChunks.cacheGroups ||= {};

  const extractCSS = options.extractCSS ?? true;

  // Resolved once and shared by the css rule test below and the plugin
  // (via `carrierCss`), so the two can never disagree about the carrier
  // location when `compiler.context` differs from the project dir
  const carrierPath = options.carrierCss
    ? path.resolve(ctx.dir, options.carrierCss)
    : bundler.defaultCarrierPath;

  config.plugins ??= [];

  let lazyPostCSSPromise: Promise<{
    postcss: typeof import('postcss');
    postcssWithPlugins: PostCSSProcessor;
  }> | null = null;
  const postcss = () => {
    lazyPostCSSPromise ||= lazyPostCSS(
      ctx.dir,
      getSupportedBrowsers(ctx.dir, ctx.dev),
      nextConfig.experimental?.disablePostcssPresetEnv,
      nextConfig.experimental?.useLightningcss
    );
    return lazyPostCSSPromise;
  };

  if (extractCSS) {
    const CssExtractPlugin = bundler.getCssExtractPlugin(ctx.dev);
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
          `${bundler.packageName}: could not find Next.js' css oneOf rules`,
          'in the bundler config. StyleX CSS extraction cannot be wired up -',
          'this likely indicates an incompatible Next.js version. Please report this issue.',
        ].join(' ')
      );
    }

    // Here we matches virtual css file emitted by StyleXPlugin
    // (carrier + HMR dummies; honors a custom `carrierCss` path)
    cssRules.unshift({
      test: buildVirtualCssPattern(carrierPath),
      use: getStyleXVirtualCssLoader(ctx, CssExtractPlugin, postcss),
    });

    // StyleX need to emit the css file on both server and client, both during the
    // development and production.
    // However, Next.js only add CssExtractPlugin on client + production.
    //
    // To simplify the logic at our side, we will add CssExtractPlugin based on
    // the "instanceof" check (We will only add our required CssExtractPlugin if
    // Next.js hasn't added it yet).
    // This also prevent multiple CssExtractPlugin being added (which will cause
    // RealContentHashPlugin to panic)
    if (!config.plugins.some((plugin: unknown) => plugin instanceof CssExtractPlugin)) {
      // HMR reloads the CSS file when the content changes but does not use
      // the new file name, which means it can't contain a hash.
      const filename = ctx.dev ? 'static/css/[name].css' : 'static/css/[contenthash].css';

      // Logic adopted from https://git.io/JtdBy
      config.plugins.push(
        new CssExtractPlugin({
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
      ...(options.stylexPackages ?? DEFAULT_STYLEX_PACKAGES),
      ...(nextConfig.transpilePackages ?? []),
    ])
  );

  config.plugins.push(
    bundler.createPlugin({
      // Built-in Next.js defaults come first so user options can
      // override them (e.g. `nextjsAppRouterMode: false` for the Pages
      // Router, where each compiler sees the complete rule set)
      nextjsMode: true,
      nextjsAppRouterMode: true,
      ...options,
      // Pre-resolved absolute path: the plugin's chunk pattern and the
      // css rule above can never disagree about the carrier location
      ...(options.carrierCss ? { carrierCss: carrierPath } : {}),
      // Computed values always win: `dev` must reflect this Next.js
      // build, and stylexPackages merges in transpilePackages
      stylexPackages,
      rsOptions: {
        ...options.rsOptions,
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

              if (typeof options.transformCss === 'function') {
                return options.transformCss(result.css, filePath);
              }

              return result.css;
            },
          }
        : { transformCss: undefined }),
    })
  );
}
