import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { afterEach, describe, expect, test } from 'vitest';
import webpack from 'webpack';
import type { Configuration, WebpackPluginInstance } from 'webpack';

import stylexWebpack from '../src/webpack';
import { readBuiltCss, testWarmDiskCache } from './warmDiskCache';
import type { BuildSettings, BuiltCssFile } from './warmDiskCache';

const roots: string[] = [];
const placeholder = '/* @stylex-placeholder */';

afterEach(async () => {
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })));
});

// webpack resolves the runtime for real, so the fixture ships a stub rather
// than depending on the published package.
const runtimeStub = 'export const create = value => value;\n';

function stylexSource(color: string): string {
  return `import './global.css';
import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({ root: { color: '${color}' } });
`;
}

/**
 * Builds a fixture the way a production webpack app is built, with a
 * content-hashed stylesheet name.
 *
 * The injection taps `processAssets` at the optimize-size stage, which is
 * before the real-content-hash step. Only a real build says that the two stay
 * in that order, and webpack is the host the rename leans on hardest: it does
 * all of it.
 */
async function buildPlaceholderFixture(color: string): Promise<BuiltCssFile[]> {
  return buildFixture(await writePlaceholderFixture(color));
}

async function writePlaceholderFixture(color: string): Promise<string> {
  const root = await mkdtemp(path.join(process.cwd(), '.stylex-webpack-'));
  roots.push(root);

  const files: Record<string, string> = {
    'global.css': `body { margin: 0; }\n${placeholder}\n`,
    'main.js': stylexSource(color),
    'node_modules/@stylexjs/stylex/index.js': runtimeStub,
    'node_modules/@stylexjs/stylex/package.json': JSON.stringify({
      main: 'index.js',
      name: '@stylexjs/stylex',
      version: '0.0.0',
    }),
  };

  await Promise.all(
    Object.entries(files).map(async ([file, source]) => {
      const filePath = path.join(root, file);

      await mkdir(path.dirname(filePath), { recursive: true });

      return writeFile(filePath, source);
    })
  );

  return root;
}

/** Builds one more entry in a child compiler, as plugins for HTML or workers do. */
const buildInChild = (entry: string): WebpackPluginInstance => ({
  apply(compiler) {
    compiler.hooks.make.tapAsync('child-build', (compilation, done) => {
      const child = compilation.createChildCompiler('child-build', { filename: 'child.js' });

      new compiler.webpack.EntryPlugin(compiler.context, entry, { name: 'child' }).apply(child);
      child.runAsChild(error => done(error));
    });
  },
});

function createCompiler(
  root: string,
  { childEntry, configFile, keepsCache = false, options }: BuildSettings = {}
) {
  const config: Configuration = {
    context: root,
    cache: keepsCache
      ? {
          type: 'filesystem',
          cacheDirectory: path.join(root, 'cache'),
          buildDependencies: configFile ? { config: [configFile] } : {},
        }
      : false,
    entry: { main: path.join(root, 'main.js') },
    // Native CSS output, which is what emits a stylesheet asset for the
    // injection to find without a separate extraction plugin.
    experiments: { css: true },
    // `realContentHash` is on by default here, which is the whole point: the
    // README tells users to keep the production default, not to set a flag.
    mode: 'production',
    // A plain stylesheet, which is the only shape the marker is supported in.
    module: { rules: [{ test: /\.css$/, type: 'css/auto' }] },
    // The fixture has no package.json, so webpack cannot tell that the bare
    // stylesheet import has an effect, and would drop it. A real app declares
    // `sideEffects` and keeps it.
    optimization: { minimize: false, sideEffects: false },
    output: { clean: true, cssFilename: '[name].[contenthash].css', path: path.join(root, 'dist') },
    plugins: [
      stylexWebpack({
        useCssPlaceholder: placeholder,
        rsOptions: { dev: false, unstable_moduleResolution: { type: 'commonJS' } },
        ...options,
      }),
      ...(childEntry ? [buildInChild(childEntry)] : []),
    ],
    target: 'web',
  };

  return webpack(config);
}

async function buildFixture(root: string, settings?: BuildSettings): Promise<BuiltCssFile[]> {
  const compiler = createCompiler(root, settings);

  await new Promise<void>((resolve, reject) => {
    compiler.run((error, stats) => {
      // The compiler writes its cache to the disk when it closes.
      compiler.close(closeError => {
        const failure = error ?? closeError;

        if (failure) return reject(failure);
        if (stats?.hasErrors()) return reject(new Error(stats.toString({ errors: true })));

        return resolve();
      });
    });
  });

  return readBuiltCss(root);
}

describe('@stylexswc/unplugin/webpack', () => {
  test('replaces the placeholder marker in the emitted stylesheet', async () => {
    const [stylesheet] = await buildPlaceholderFixture('red');

    expect(stylesheet?.source).toContain('body');
    expect(stylesheet?.source).toContain('color');
    expect(stylesheet?.source).not.toContain(placeholder);
  });

  // The plugin adds no renaming for webpack. This says why that is enough: the
  // real-content-hash step runs after the injection and renames the asset
  // itself. Were the injection ever to move past it, this test is what notices.
  test('gives the stylesheet a new name after a StyleX-only edit', async () => {
    const [before] = await buildPlaceholderFixture('red');
    const [after] = await buildPlaceholderFixture('rebeccapurple');

    expect(before?.source).not.toBe(after?.source);
    expect(before?.name).not.toBe(after?.name);
  });

  test('gives the same input the same stylesheet name', async () => {
    const [first] = await buildPlaceholderFixture('red');
    const [second] = await buildPlaceholderFixture('red');

    expect(first?.name).toBe(second?.name);
  });

  testWarmDiskCache({
    build: buildFixture,
    createCompiler,
    writeFixture: writePlaceholderFixture,
  });
});
