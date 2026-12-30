import fs from 'fs';
import os from 'os';
import path from 'path';

import { createFsFromVolume, Volume } from 'memfs';
import MiniCssExtractPlugin from 'mini-css-extract-plugin';
import { afterAll, describe, expect, test } from 'vitest';
import webpack from 'webpack';
import type { Configuration, Stats } from 'webpack';

import {
  BASIC_FIXTURE_ENTRY,
  BASIC_FIXTURE_EXPECTED_CSS,
  BASIC_FIXTURE_ROOT,
  CARRIER_ALIAS,
  PLAIN_CSS_DECLARATION,
  PLAIN_CSS_FIXTURE_ENTRY,
  findStylexCss,
} from '../../plugin-shared/test-utils/fixtures';
import StyleXPlugin, { STYLEX_CHUNK_NAME } from '../src';

const CARRIER_PATH = path.join(__dirname, '..', 'src', 'stylex.css');

const tempDirs: string[] = [];

afterAll(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function createConfig(mode: 'development' | 'production'): Configuration {
  return {
    context: BASIC_FIXTURE_ROOT,
    entry: BASIC_FIXTURE_ENTRY,
    mode,
    devtool: false,
    output: {
      path: path.join(BASIC_FIXTURE_ROOT, 'dist'),
      filename: '[name].js',
    },
    optimization: {
      // keep assertions minifier-independent; minification runs after the
      // plugin's PRE_PROCESS asset replacement either way
      minimize: false,
      splitChunks: {
        chunks: 'all',
      },
    },
    resolve: {
      alias: {
        [CARRIER_ALIAS]: CARRIER_PATH,
        // the fixture lives in plugin-shared; resolve its imports from this
        // package's node_modules (pnpm's strict layout hides them otherwise)
        '@stylexjs/stylex': require.resolve('@stylexjs/stylex'),
      },
    },
    module: {
      rules: [
        {
          test: /\.css$/i,
          use: [MiniCssExtractPlugin.loader, require.resolve('css-loader')],
        },
      ],
    },
    plugins: [new StyleXPlugin({ rsOptions: { dev: false } }), new MiniCssExtractPlugin()],
  };
}

type CompileResult = {
  stats: Stats;
  /** output file name -> content, snapshotted from the in-memory output fs */
  files: Record<string, string>;
};

async function compile(config: Configuration): Promise<CompileResult> {
  const volume = new Volume();
  const compiler = webpack(config);

  compiler.outputFileSystem = createFsFromVolume(volume) as never;

  const stats = await new Promise<Stats>((resolve, reject) => {
    compiler.run((error, result) => {
      if (error || !result) {
        return reject(error ?? new Error('No stats returned'));
      }

      resolve(result);
    });
  });

  await new Promise<void>((resolve, reject) => {
    compiler.close(closeError => (closeError ? reject(closeError) : resolve()));
  });

  if (stats.hasErrors()) {
    throw new Error(stats.toString({ errors: true }));
  }

  const files: Record<string, string> = {};

  for (const [filePath, content] of Object.entries(volume.toJSON())) {
    files[path.basename(filePath)] = content ?? '';
  }

  return { stats, files };
}

function getStylexCss({ files }: CompileResult): string | null {
  return findStylexCss(files, STYLEX_CHUNK_NAME);
}

describe('@stylexswc/webpack-plugin integration', () => {
  test('production build appends aggregated StyleX CSS to the carrier asset', async () => {
    const result = await compile(createConfig('production'));
    const css = getStylexCss(result);

    expect(css).not.toBeNull();

    for (const declaration of BASIC_FIXTURE_EXPECTED_CSS) {
      expect(css).toContain(declaration);
    }

    // the carrier header comment is preserved (append semantics — foreign CSS
    // funneled into the chunk must survive; minifiers strip comments in real
    // production builds, this harness runs with minimize: false)
    expect(css).toContain('StyleX carrier stylesheet');
    expect(css!.indexOf(BASIC_FIXTURE_EXPECTED_CSS[0]!)).toBeGreaterThan(
      css!.indexOf('StyleX carrier stylesheet')
    );
    // dev-only HMR dummy rules never reach production output
    expect(css).not.toContain('.stylex-hashed-');
  });

  test('development build emits the CSS and content-hashed HMR dummy rules', async () => {
    const result = await compile(createConfig('development'));
    const css = getStylexCss(result);

    expect(css).not.toBeNull();

    for (const declaration of BASIC_FIXTURE_EXPECTED_CSS) {
      expect(css).toContain(declaration);
    }

    expect(css).toContain('.stylex-hashed-');
  });

  test('module identifiers contain no absolute fixture paths', async () => {
    const { stats } = await compile(createConfig('production'));
    const { modules = [] } = stats.toJson({ modules: true, ids: true });

    const dummyModules = modules.filter(mod => mod.identifier?.includes('stylex-virtual.css'));

    expect(dummyModules.length).toBeGreaterThan(0);

    for (const mod of dummyModules) {
      const query = mod.identifier!.split('stylex-virtual.css?')[1] ?? '';
      const from = new URLSearchParams(query.split('|')[0]).get('from');

      expect(from).not.toBeNull();
      expect(path.isAbsolute(from!)).toBe(false);
    }
  });

  test('a custom carrierCss stylesheet receives the extracted CSS', async () => {
    const customCarrier = path.join(BASIC_FIXTURE_ROOT, 'custom-carrier.css');
    const config = createConfig('production');

    (config.resolve!.alias as Record<string, string>)[CARRIER_ALIAS] = customCarrier;
    config.plugins = [
      // relative path: exercises resolution against compiler.context
      new StyleXPlugin({ rsOptions: { dev: false }, carrierCss: 'custom-carrier.css' }),
      new MiniCssExtractPlugin(),
    ];

    const result = await compile(config);
    const css = getStylexCss(result);

    expect(css).not.toBeNull();

    for (const declaration of BASIC_FIXTURE_EXPECTED_CSS) {
      expect(css).toContain(declaration);
    }

    expect(result.stats.toJson({ warnings: true }).warnings ?? []).toHaveLength(0);
  });

  test('a replacement cache group without test funnels foreign CSS and preserves it', async () => {
    const config = createConfig('production');

    // foreign (non-StyleX) stylesheet rides through the same CSS pipeline
    config.entry = PLAIN_CSS_FIXTURE_ENTRY;
    config.plugins = [
      new StyleXPlugin({
        rsOptions: { dev: false },
        cacheGroup: { type: 'css/mini-extract', chunks: 'all', enforce: true },
      }),
      new MiniCssExtractPlugin(),
    ];

    const result = await compile(config);
    const css = getStylexCss(result);

    expect(css).not.toBeNull();

    // the single-chunk invariant: no other css asset may be emitted
    const cssAssets = Object.keys(result.files).filter(name => name.endsWith('.css'));
    expect(cssAssets).toHaveLength(1);

    // foreign CSS funneled into the stylex chunk must survive finalization,
    // with the StyleX rules appended after it (highest cascade precedence)
    expect(css).toContain(PLAIN_CSS_DECLARATION);

    for (const declaration of BASIC_FIXTURE_EXPECTED_CSS) {
      expect(css).toContain(declaration);
      expect(css!.indexOf(declaration)).toBeGreaterThan(css!.indexOf(PLAIN_CSS_DECLARATION));
    }

    expect(result.stats.toJson({ warnings: true }).warnings ?? []).toHaveLength(0);
  });

  test('second build from a cold filesystem cache still emits the full CSS', async () => {
    const cacheDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'stylex-webpack-cache-'));
    tempDirs.push(cacheDirectory);

    const withCache = (): Configuration => ({
      ...createConfig('production'),
      cache: {
        type: 'filesystem',
        cacheDirectory,
        // keep the cache self-contained for the test
        buildDependencies: {},
      },
    });

    const firstCss = getStylexCss(await compile(withCache()));

    expect(firstCss).not.toBeNull();

    // A fresh compiler restores modules (and their buildInfo) from the
    // filesystem cache without re-running loaders — the rules must survive.
    const secondCss = getStylexCss(await compile(withCache()));

    expect(secondCss).not.toBeNull();

    for (const declaration of BASIC_FIXTURE_EXPECTED_CSS) {
      expect(secondCss).toContain(declaration);
    }
  });
});
