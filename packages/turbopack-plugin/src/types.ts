import type { RegExpJson } from '@stylexswc/plugin-shared/regexp';
import type { StyleXOptions } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

type AsyncFnParams = Parameters<ReturnType<LoaderContext<unknown>['async']>>;

export type InputCode = AsyncFnParams['1'];
export type SourceMap = AsyncFnParams['2'];

/**
 * A new version changes the options, so Turbopack runs each loader again, and the
 * compile memo does not use an old entry.
 */
export interface LoaderVersions {
  readonly pluginVersion?: string;
  readonly compilerVersion?: string;
}

/** A glob or a regular expression. Next.js accepts only the JSON form of the second one. */
export type PathPattern = string | RegExp | RegExpJson;

/** The compiler options in the form that a loader gets. */
export type LoaderCompilerOptions = Omit<Partial<StyleXOptions>, 'include' | 'exclude'> & {
  readonly include?: readonly PathPattern[];
  readonly exclude?: readonly PathPattern[];
};

/** What each setup gives to the loader that compiles a module. */
export interface CompileOptions extends LoaderVersions {
  readonly stylexImports?: StyleXOptions['importSources'];
  readonly rsOptions?: LoaderCompilerOptions;
  /**
   * A hash of the file of each SWC plugin in `rsOptions`, and of the version of SWC. The file
   * can change and keep its path, and the results of the old one are then not correct. Absent if a file was not found.
   */
  readonly swcPluginHashes?: readonly string[];
}

/** The PostCSS setup: PostCSS extracts the CSS, and this loader only compiles. */
export interface PostcssSetupLoaderOptions extends CompileOptions {
  readonly transport?: undefined;
}

/** The rules reach the loader of the carrier stylesheet through the rules graph, in a build. */
export interface GraphLoaderOptions extends CompileOptions {
  readonly transport: 'graph';
  /**
   * The absolute path of the directory where Next.js writes its output, which also
   * holds the saved state of this plugin.
   */
  readonly stateDir: string;
  /** The id of the compile memo. */
  readonly memoId: string;
}

/** The rules reach the loader of the carrier stylesheet through files on disk, in dev. */
export interface LedgerLoaderOptions extends CompileOptions {
  readonly transport: 'ledger';
  /** As with the `graph` transport. In dev, it is `dev` in the `distDir` of the Next.js config. */
  readonly stateDir: string;
  /** The absolute path of the change stamp. */
  readonly changeStamp: string;
  /** The hash of the options that made the rules in the ledger. */
  readonly optionsHash: string;
}

/** The options of a loader in the carrier setup. */
export type CarrierSetupLoaderOptions = GraphLoaderOptions | LedgerLoaderOptions;

export type StyleXTurbopackLoaderOptions = PostcssSetupLoaderOptions | CarrierSetupLoaderOptions;
