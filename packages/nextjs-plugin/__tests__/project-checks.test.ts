import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import StyleXWebpackPlugin from '@stylexswc/webpack-plugin';
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants';
import type { NextConfig, WebpackConfigContext } from 'next/dist/server/config-shared';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import webpackCompiler from 'webpack';
import type { Configuration } from 'webpack';

import withStyleXWebpack from '../src/index';
import withStyleX from '../src/turbopack';

let projectDir: string;

beforeEach(() => {
  projectDir = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-checks-')));
  vi.spyOn(process, 'cwd').mockReturnValue(projectDir);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  rmSync(projectDir, { recursive: true, force: true });
});

const carrierSetup = (nextConfig: NextConfig, phase: string = PHASE_PRODUCTION_BUILD): NextConfig =>
  withStyleX({ cssExtraction: 'carrier' })(nextConfig)(phase);

const setups: Array<[string, (nextConfig: NextConfig) => NextConfig]> = [
  ['the PostCSS setup', withStyleX()],
  ['the carrier setup', nextConfig => carrierSetup(nextConfig)],
];

// Next.js stops if it selected Turbopack itself and the config has only `webpack`. The plugin always
// adds `turbopack`, so Next.js does not stop.
describe('the warning for a webpack function that Turbopack ignores', () => {
  const webpack = (config: unknown): unknown => config;

  test.each(setups)('is in %s', (_name, apply) => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();

    vi.stubEnv('TURBOPACK', 'auto');
    apply({ webpack });
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/ignores the webpack function.*turbopack\.rules.*--webpack/)
    );
  });

  describe.each(setups)('is not in %s', (_name, apply) => {
    test('if the entry for webpack made the function, and not the user', () => {
      const warn = vi.spyOn(console, 'warn').mockReturnValue();

      vi.stubEnv('TURBOPACK', 'auto');
      apply(withStyleXWebpack()({}));
      expect(warn).not.toHaveBeenCalled();

      // The entry calls the function of the user, which Turbopack ignores too.
      apply(withStyleXWebpack()({ webpack }));
      expect(warn).toHaveBeenCalledOnce();
    });

    // Next.js first selects Turbopack, and then reads this variable, which the adapter sets.
    test('if the config selects Rspack', () => {
      const warn = vi.spyOn(console, 'warn').mockReturnValue();

      vi.stubEnv('TURBOPACK', 'auto');
      vi.stubEnv('NEXT_RSPACK', 'true');
      apply({ webpack });
      expect(warn).not.toHaveBeenCalled();
    });

    test.each<[string, string | undefined, NextConfig]>([
      ['the config has no webpack function', 'auto', {}],
      ['the config has a turbopack field', 'auto', { webpack, turbopack: {} }],
      ['the user selected Turbopack', '1', { webpack }],
      ['Next.js does not use Turbopack', undefined, { webpack }],
    ])('if %s', (_reason, bundler, nextConfig) => {
      const warn = vi.spyOn(console, 'warn').mockReturnValue();

      vi.stubEnv('TURBOPACK', bundler);
      apply(nextConfig);
      expect(warn).not.toHaveBeenCalled();
    });
  });
});

describe.each(setups)('webpack or Rspack with %s', (_name, apply) => {
  /**
   * Starts webpack as Next.js does: it gives its config to the `webpack` function, one time for
   * each of its three compilers. Gives the warnings.
   */
  const start = ({ webpack }: NextConfig, options: Configuration = {}): unknown[] => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();

    for (const name of ['server', 'edge-server', 'client']) {
      webpackCompiler(
        webpack?.(
          { context: projectDir, plugins: [], ...options, name },
          {} as WebpackConfigContext
        ) as Configuration
      );
    }

    return warn.mock.calls.flat();
  };

  test('gives one warning that names the flag and the correct import', () => {
    expect(start(apply({}))).toEqual([
      expect.stringMatching(
        /uses webpack, .*--turbopack.*import @stylexswc\/nextjs-plugin in/
      ) as string,
    ]);
  });

  test('names the import for Rspack', () => {
    vi.stubEnv('NEXT_RSPACK', 'true');

    expect(start(apply({}))).toEqual([
      expect.stringMatching(/uses Rspack.*@stylexswc\/nextjs-plugin\/rspack in/) as string,
    ]);
  });

  // One config can support two bundlers. The plugin for webpack can be on each side of this one.
  test('gives no warning if a plugin of ours compiles StyleX', () => {
    const withWebpackPlugin = (config: Configuration): Configuration => ({
      ...config,
      plugins: [...(config.plugins ?? []), new StyleXWebpackPlugin()],
    });
    const inner = apply({}).webpack;

    expect(start(apply({}), { plugins: [new StyleXWebpackPlugin()] })).toEqual([]);
    expect(start(apply({ webpack: withWebpackPlugin }))).toEqual([]);
    expect(
      start({ webpack: (config, context) => withWebpackPlugin(inner?.(config, context)) })
    ).toEqual([]);
  });

  // The check cannot see each tool that compiles StyleX, so it must not stop the build.
  test.each<[string, Configuration]>([
    ['a plugin of unplugin, which is an object with no class', { plugins: [{ apply() {} }] }],
    [
      'the official Babel plugin',
      { module: { rules: [{ loader: 'babel-loader', options: { plugins: ['@stylexjs'] } }] } },
    ],
    [
      'each form of a plugin',
      { plugins: [null, false, () => {}, Object.assign(Object.create(null), { apply() {} })] },
    ],
  ])('starts with %s', (_tool, options) => {
    expect(start(apply({}), options)).toHaveLength(1);
  });

  test('keeps the function of the user, and adds one check in many passes', () => {
    const webpack = vi.fn((config: Configuration) => ({ ...config, name: 'user' }));
    let config = apply({ webpack });

    for (let pass = 0; pass < 20; pass += 1) {
      config = apply(config);
    }

    const result = config.webpack?.({}, {} as WebpackConfigContext) as Configuration;

    expect(webpack).toHaveBeenCalledOnce();
    expect(result).toMatchObject({ name: 'user' });
    expect(result.plugins).toHaveLength(1);
  });

  // Next.js has a message of its own for this mistake.
  test('gives the result of a function that forgets to return the config', () => {
    const { webpack } = apply({ webpack: () => undefined });

    expect(webpack?.({}, {} as WebpackConfigContext)).toBeUndefined();
  });
});

describe('the PostCSS plugin next to the carrier setup', () => {
  const PLUGIN = "'@stylexswc/postcss-plugin': {},";
  const warningsWith = (file: string, text: string, phase?: string): unknown[] => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue();

    writeFileSync(path.join(projectDir, file), text);
    carrierSetup({}, phase);

    return warn.mock.calls.flat();
  };

  test.each([
    ['postcss.config.js', `module.exports = { plugins: {\n${PLUGIN}\n} };`],
    ['postcss.config.mjs', "export default { plugins: ['@stylexswc/postcss-plugin'] };"],
    ['.postcssrc', '{ "plugins": { "@stylexswc/postcss-plugin": {} } }'],
    ['.postcssrc.json', '{ "plugins": { "@stylexswc/postcss-plugin": {} } }'],
    ['package.json', '{ "postcss": { "plugins": { "@stylexswc/postcss-plugin": {} } } }'],
  ])('gives a warning that names %s', (file, text) => {
    const expected = [expect.stringMatching(/ has @stylexswc\/postcss-plugin.*@stylex; directive/)];

    expect(warningsWith(file, text)).toEqual(expected);
    expect(warningsWith(file, text, PHASE_DEVELOPMENT_SERVER)).toEqual([expected, expected].flat());
  });

  test.each([
    ['postcss.config.js', 'module.exports = { plugins: { autoprefixer: {} } };'],
    ['postcss.config.js', `module.exports = { plugins: {\n  // ${PLUGIN}\n} };`],
    ['postcss.config.js', ''],
    ['my-postcss.config.js', PLUGIN],
    ['package.json', '{ "devDependencies": { "@stylexswc/postcss-plugin": "1.0.0" } }'],
    ['package.json', '{ "postcss": {'],
    ['package.json', 'null'],
  ])('gives no warning for %s with the text %j', (file, text) => {
    expect(warningsWith(file, text)).toEqual([]);
  });

  // This check only warns, so a file that it cannot read must not stop the config.
  test('ignores a config that it cannot read', () => {
    mkdirSync(path.join(projectDir, 'postcss.config.js'));
    symlinkSync('absent.js', path.join(projectDir, 'postcss.config.mjs'));
    symlinkSync('postcss.config.js', path.join(projectDir, 'postcss.config.cjs'));

    expect(warningsWith('other.js', '')).toEqual([]);
    expect(warningsWith('.postcssrc', PLUGIN)).toHaveLength(1);
  });
});
