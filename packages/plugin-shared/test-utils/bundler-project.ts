import fs from 'fs';
import os from 'os';
import path from 'path';

import type { StyleXPluginOption } from '../src/types';
import { CARRIER_ALIAS, findStylexCss } from './fixtures';

/** The part of a config that webpack and Rspack read in the same way. */
export interface ProjectConfig {
  context: string;
  entry: string;
  mode: 'development' | 'production' | undefined;
  devtool: false;
  output: { path: string; filename: string };
  optimization: { minimize: false; splitChunks: { chunks: 'all' } };
  resolve: { alias: Record<string, string> };
  plugins: ProjectPlugin[];
}

/** A small plugin of a test, which works on both bundlers. */
export interface ProjectPlugin {
  apply(compiler: {
    hooks: {
      thisCompilation: {
        tap(name: string, callback: (compilation: ProjectCompilation) => void): void;
      };
    };
  }): void;
}

interface ProjectCompilation {
  hooks: {
    finishModules: {
      tapPromise(options: { name: string; stage: number }, callback: () => Promise<void>): void;
    };
  };
}

interface ProjectStats {
  hasErrors(): boolean;
  toString(options: { all: false; errors: true }): string;
  toJson(options: { all: false; warnings: true }): { warnings?: Array<{ message: string }> };
}

interface ProjectWatching {
  close(callback: () => void): void;
}

type BuildCallback = (error: Error | null, stats?: ProjectStats) => void;

/** The part of a compiler that the tests use. */
export interface ProjectCompiler {
  run(callback: BuildCallback): void;
  watch(
    options: { aggregateTimeout: number },
    callback: BuildCallback
  ): ProjectWatching | undefined;
  close(callback: (error?: Error | null) => void): void;
}

/** One bundler with its StyleX plugin. Each plugin package gives its own. */
export interface Bundler<Plugin> {
  chunkName: string;
  carrierPath: string;
  stylexPath: string;
  createPlugin(options: StyleXPluginOption): Plugin;
  createCompiler(config: ProjectConfig, plugin: Plugin, cacheDirectory?: string): ProjectCompiler;
}

export interface BuildResult {
  /** The text of the StyleX sheet, or `null` if the build has none. */
  css: string | null;
  /** The text of each file of the output, by its path in the output directory. */
  files: Record<string, string>;
  warnings: string[];
}

export interface BuildOptions<Plugin> {
  entry?: string;
  mode?: ProjectConfig['mode'];
  filename?: string;
  plugin: Plugin;
  cacheDirectory?: string;
  otherPlugins?: ProjectPlugin[];
}

function readFiles(directory: string): Record<string, string> {
  if (!fs.existsSync(directory)) {
    return {};
  }

  return Object.fromEntries(
    fs
      .readdirSync(directory, { recursive: true, encoding: 'utf8' })
      .filter(name => fs.statSync(path.join(directory, name)).isFile())
      .map(name => [name, fs.readFileSync(path.join(directory, name), 'utf8')])
  );
}

/** A project in a temporary directory, which a test can write, build and watch. */
export class BundlerProject<Plugin> {
  readonly root: string;
  private outputs = 0;

  constructor(
    private readonly bundler: Bundler<Plugin>,
    files: Record<string, string>
  ) {
    // The bundlers give real paths, and the temporary directory of macOS is a link.
    this.root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'stylex-bundler-'));
    // The compiler names a variable after the package that holds it.
    this.write({ 'package.json': JSON.stringify({ name: 'project' }), ...files });
  }

  write(files: Record<string, string>): void {
    for (const [name, content] of Object.entries(files)) {
      const file = path.join(this.root, name);

      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
    }
  }

  /** Builds the project one time, each time to a new output directory. */
  async build(options: BuildOptions<Plugin>): Promise<BuildResult> {
    const { compiler, output } = this.createCompiler(options);

    try {
      return await new Promise<BuildResult>((resolve, reject) => {
        compiler.run(this.toCallback(output, resolve, reject));
      });
    } finally {
      await new Promise<void>((resolve, reject) => {
        compiler.close(error => (error ? reject(error) : resolve()));
      });
    }
  }

  remove(): void {
    fs.rmSync(this.root, { recursive: true, force: true });
  }

  private toCallback(
    output: string,
    resolve: (result: BuildResult) => void,
    reject: (error: Error) => void
  ): BuildCallback {
    return (error, stats) => {
      if (error || !stats) {
        return reject(error ?? new Error('The build gave no stats.'));
      }

      if (stats.hasErrors()) {
        return reject(new Error(stats.toString({ all: false, errors: true })));
      }

      const files = readFiles(output);
      const { warnings = [] } = stats.toJson({ all: false, warnings: true });

      resolve({
        files,
        css: findStylexCss(files, this.bundler.chunkName),
        warnings: warnings.map(warning => warning.message),
      });
    };
  }

  private createCompiler({
    entry = './entry.js',
    mode = 'production',
    filename = '[name].js',
    plugin,
    cacheDirectory,
    otherPlugins = [],
  }: BuildOptions<Plugin>): { compiler: ProjectCompiler; output: string } {
    this.outputs += 1;

    const output = path.join(this.root, `output-${this.outputs}`);
    const compiler = this.bundler.createCompiler(
      {
        context: this.root,
        entry,
        mode,
        devtool: false,
        output: { path: output, filename },
        optimization: { minimize: false, splitChunks: { chunks: 'all' } },
        resolve: {
          alias: {
            [CARRIER_ALIAS]: this.bundler.carrierPath,
            // The project has no `node_modules` directory.
            '@stylexjs/stylex': this.bundler.stylexPath,
          },
        },
        plugins: otherPlugins,
      },
      plugin,
      cacheDirectory
    );

    return { compiler, output };
  }
}
