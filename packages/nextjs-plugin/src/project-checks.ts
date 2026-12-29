/** The checks of what is around the options of the Turbopack entry: the bundler and PostCSS. */

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import type { NextConfig } from 'next/dist/server/config-shared';
import type webpack from 'webpack';

import { isOwnWebpackFunction } from './own-webpack-function';
import { PLUGIN_NAME } from './turbopack-options';

type WebpackFunction = NonNullable<NextConfig['webpack']>;

/**
 * Writes a warning if Next.js selected Turbopack itself and the config has a `webpack` function.
 * Next.js stops for such a config, but not if the config also has the `turbopack` field, which
 * this plugin adds.
 */
export function warnAboutWebpackFunction({ webpack, turbopack }: NextConfig): void {
  // oxlint-disable-next-line turbo/no-undeclared-env-vars -- Next.js sets it in its own process.
  const isDefault = process.env.TURBOPACK === 'auto' && !process.env.NEXT_RSPACK;

  if (isDefault && webpack && !turbopack && !isOwnWebpackFunction(webpack)) {
    console.warn(
      `${PLUGIN_NAME}: Next.js uses Turbopack, which ignores the webpack function of your config. Move its work to turbopack.rules, or use webpack: run Next.js with --webpack and import @stylexswc/nextjs-plugin. If you do not need the function, run Next.js with --turbopack to hide this warning.`
    );
  }
}

/** Tells whether a plugin of webpack or Rspack is one of ours, or the official one, by its name. */
const compilesStyleX = (plugin: unknown): boolean =>
  // An object with no prototype has no constructor.
  plugin instanceof Object && /stylex/i.test(plugin.constructor.name);

/**
 * Writes a warning if webpack or Rspack compiles the project and has no StyleX plugin.
 *
 * It is no error, because a different tool can compile StyleX, for example Babel or a plugin with
 * no name. A module that nothing compiles gives an error itself when it runs.
 */
function warnWithoutStyleXPlugin({ options }: webpack.Compiler): void {
  // Next.js starts three compilers, and one message is sufficient.
  if (options.name !== 'client' || options.plugins.some(compilesStyleX)) {
    return;
  }

  const [bundler, entry] = process.env.NEXT_RSPACK
    ? ['Rspack', '@stylexswc/nextjs-plugin/rspack']
    : ['webpack', '@stylexswc/nextjs-plugin'];

  console.warn(
    `${PLUGIN_NAME}: Next.js uses ${bundler}, which does not run this plugin. If no other tool compiles StyleX, run Next.js with --turbopack, or import ${entry} in your Next.js config.`
  );
}

/** Adds the check to a config of webpack. It runs when all plugins are in the list. */
const checkBundler: WebpackFunction = (config: webpack.Configuration) => {
  config.plugins = [...(config.plugins ?? []), warnWithoutStyleXPlugin];

  return config;
};

/** The functions that have the check. A config can go through the plugin more than one time. */
const checkedFunctions = new WeakSet<WebpackFunction>([checkBundler]);

/**
 * Adds a check to the `webpack` function of the config. Next.js calls this function only if it
 * compiles with webpack or Rspack, which do not read the rules of this plugin.
 */
export function warnAboutOtherBundlers(userFunction: NextConfig['webpack']): WebpackFunction {
  if (!userFunction) {
    return checkBundler;
  }

  if (checkedFunctions.has(userFunction)) {
    return userFunction;
  }

  const checked: WebpackFunction = (config, context) => {
    const result: webpack.Configuration | undefined = userFunction(config, context);

    // Next.js reports a function that returns nothing.
    return result && checkBundler(result, context);
  };

  checkedFunctions.add(checked);

  return checked;
}

/** The files that can have a PostCSS config for Next.js. */
const POSTCSS_CONFIG = /^(?:\.postcssrc(?:\.\w+)?|postcss\.config\.\w+|package\.json)$/;

/** A line that has only a comment, in JavaScript or in YAML. */
const COMMENT_LINE = /^\s*(?:\/[/*]|\*|#)/;

/** The part of a file that is about PostCSS. */
function postcssTextOf(file: string): string {
  try {
    const text = readFileSync(file, 'utf8');

    return path.basename(file) === 'package.json'
      ? JSON.stringify((JSON.parse(text) as { postcss?: unknown }).postcss ?? {})
      : text;
  } catch {
    // Next.js reports a file that it cannot read. This check only warns.
    return '';
  }
}

/**
 * Writes a warning if the PostCSS config has the plugin that makes the stylesheet in the other
 * setup. The two setups together would give each rule two times.
 *
 * This reads the text of the config in the project. It does not see a config in a parent
 * directory, or a plugin that comes from a shared preset.
 */
export function warnAboutPostcssPlugin(projectDir: string): void {
  const config = readdirSync(projectDir).find(
    name =>
      POSTCSS_CONFIG.test(name) &&
      postcssTextOf(path.join(projectDir, name))
        .split('\n')
        .some(line => line.includes('@stylexswc/postcss-plugin') && !COMMENT_LINE.test(line))
  );

  if (config !== undefined) {
    console.warn(
      `${PLUGIN_NAME}: ${config} has @stylexswc/postcss-plugin, but cssExtraction: 'carrier' makes the CSS itself. The page can get each rule two times. Remove that plugin, and the @stylex; directive from your CSS.`
    );
  }
}
