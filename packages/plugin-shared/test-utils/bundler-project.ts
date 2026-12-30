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
  optimization: { concatenateModules: boolean; minimize: false; splitChunks: { chunks: 'all' } };
  resolve: { alias: Record<string, string> };
  module: { rules: ProjectRule[] };
  plugins: ProjectPlugin[];
}

/** A rule of a test. The rule for the stylesheets comes from the bundler. */
export interface ProjectRule {
  test: RegExp;
  enforce?: 'pre' | 'post' | undefined;
  use: string[];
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

interface StatsModule {
  built?: boolean;
  identifier?: string;
  /** The parts of a module that the bundler joined from more than one. */
  modules?: StatsModule[];
}

interface ProjectStats {
  hasErrors(): boolean;
  toString(options: { all: false; errors: true }): string;
  toJson(options: typeof STATS_OPTIONS): {
    assets?: Array<{ name: string }>;
    modules?: StatsModule[];
    warnings?: Array<{ message: string }>;
  };
}

const STATS_OPTIONS = {
  all: false,
  warnings: true,
  assets: true,
  cachedAssets: true,
  assetsSpace: Infinity,
  modules: true,
  nestedModules: true,
  cachedModules: true,
  ids: true,
  modulesSpace: Infinity,
  nestedModulesSpace: Infinity,
} as const;

interface ProjectWatching {
  close(callback: () => void): void;
}

/** The name of a stylesheet, with the same hash form as the name of a script. */
export const toCssName = ({ output }: ProjectConfig): string =>
  output.filename.replace(/\.js$/, '.css');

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
  /** The identifier of each module that this build compiled, and did not take from a cache. */
  builtModules: string[];
}

export interface BuildOptions<Plugin> {
  entry?: string;
  /** With `unset`, the config has no mode. The default is `production`. */
  mode?: 'development' | 'production' | 'unset';
  filename?: string;
  plugin: Plugin;
  cacheDirectory?: string;
  /** Rspack does not tell which parts of a joined module it compiled. */
  concatenateModules?: boolean;
  otherPlugins?: ProjectPlugin[];
  otherRules?: ProjectRule[];
}

function builtModulesOf(modules: StatsModule[]): string[] {
  return modules.flatMap(({ built, identifier = '', modules: parts }) =>
    parts ? builtModulesOf(parts) : built ? [identifier] : []
  );
}

/** Longer than a build of a test project on a busy system. */
const EDIT_REPEAT_MS = 5000;

/** A project in a temporary directory, which a test can write, build and watch. */
export class BundlerProject<Plugin> {
  readonly root: string;
  private outputs = 0;
  /** Ends the watch build that runs now, with the edit that waits in it. */
  private stopWatch: (() => Promise<void>) | undefined;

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

  /**
   * Watches the project while `use` runs. `edit` writes files, waits for a build that has the
   * condition, and gives all builds since the call before it. A bundler can build two times
   * after one edit, so a test must not count the builds.
   */
  async watch(
    options: BuildOptions<Plugin>,
    use: (
      edit: (
        files: Record<string, string>,
        condition: (result: BuildResult) => boolean
      ) => Promise<BuildResult[]>
    ) => Promise<void>
  ): Promise<void> {
    const { compiler, output } = this.createCompiler({ mode: 'development', ...options });
    let results: BuildResult[] = [];
    let check = (): void => undefined;
    let stop: (error: Error) => void;
    const failure = new Promise<never>((_resolve, reject) => {
      stop = reject;
    });

    // The error can come when no call of `edit` waits for it.
    failure.catch(() => undefined);

    const watching = compiler.watch(
      { aggregateTimeout: 20 },
      this.toCallback(
        output,
        result => {
          results.push(result);
          check();
        },
        error => stop(error)
      )
    );

    const edit = async (
      files: Record<string, string>,
      condition: (result: BuildResult) => boolean
    ): Promise<BuildResult[]> => {
      const found = new Promise<BuildResult[]>(resolve => {
        check = () => {
          const last = results.at(-1);

          if (last && condition(last)) {
            resolve(results);
            results = [];
          }
        };
      });

      this.write(files);
      check();

      // webpack can miss a change that comes before it watches the files again.
      const repeat = setInterval(() => this.write(files), EDIT_REPEAT_MS);

      try {
        return await Promise.race([found, failure]);
      } finally {
        clearInterval(repeat);
      }
    };

    let closed: Promise<void> | undefined;
    const close = (): Promise<void> => {
      closed ??= new Promise(resolve => {
        if (watching) {
          watching.close(resolve);
        } else {
          resolve();
        }
      });

      return closed;
    };

    this.stopWatch = () => {
      stop(new Error('The project was removed.'));

      return close();
    };

    try {
      await use(edit);
    } finally {
      await close();
    }
  }

  deleteFile(name: string): void {
    fs.rmSync(path.join(this.root, name));
  }

  /**
   * Deletes the project. After a timeout, the watch build of the test still runs, and would
   * write into the deleted directory.
   */
  async remove(): Promise<void> {
    await this.stopWatch?.();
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

      const { assets = [], modules = [], warnings = [] } = stats.toJson(STATS_OPTIONS);
      // A watch build leaves the files that it does not emit any more on the disk.
      const files = Object.fromEntries(
        assets.map(({ name }) => [name, fs.readFileSync(path.join(output, name), 'utf8')])
      );

      resolve({
        files,
        css: findStylexCss(files, this.bundler.chunkName),
        warnings: warnings.map(warning => warning.message),
        builtModules: builtModulesOf(modules),
      });
    };
  }

  private createCompiler({
    entry = './entry.js',
    mode = 'production',
    filename = '[name].js',
    plugin,
    cacheDirectory,
    concatenateModules = mode !== 'development',
    otherPlugins = [],
    otherRules = [],
  }: BuildOptions<Plugin>): { compiler: ProjectCompiler; output: string } {
    this.outputs += 1;

    const output = path.join(this.root, `output-${this.outputs}`);
    const compiler = this.bundler.createCompiler(
      {
        context: this.root,
        entry,
        mode: mode === 'unset' ? undefined : mode,
        devtool: false,
        output: { path: output, filename },
        optimization: { concatenateModules, minimize: false, splitChunks: { chunks: 'all' } },
        resolve: {
          alias: {
            [CARRIER_ALIAS]: this.bundler.carrierPath,
            // The project has no `node_modules` directory.
            '@stylexjs/stylex': this.bundler.stylexPath,
          },
        },
        module: { rules: otherRules },
        plugins: otherPlugins,
      },
      plugin,
      cacheDirectory
    );

    return { compiler, output };
  }
}
