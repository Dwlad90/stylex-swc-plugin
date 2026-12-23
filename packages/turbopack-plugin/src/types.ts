import type { RegExpJson } from '@stylexswc/plugin-shared/regexp';
import type { StyleXOptions } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

type AsyncFnParams = Parameters<ReturnType<LoaderContext<unknown>['async']>>;

export type InputCode = AsyncFnParams['1'];
export type SourceMap = AsyncFnParams['2'];

/**
 * How the rules of a module reach the loader of the carrier stylesheet:
 * through the module graph in a build, or through files on disk in dev.
 */
export type RuleTransport = 'graph' | 'ledger';

/**
 * A new version changes the options, so Turbopack runs each loader again, and the
 * compile memo does not use an old entry.
 */
export interface LoaderVersions {
  pluginVersion?: string;
  compilerVersion?: string;
}

/** A glob or a regular expression. Next.js accepts only the JSON form of the second one. */
export type PathPattern = string | RegExp | RegExpJson;

/** The compiler options in the form that a loader gets. */
export type LoaderCompilerOptions = Omit<Partial<StyleXOptions>, 'include' | 'exclude'> & {
  include?: PathPattern[];
  exclude?: PathPattern[];
};

export type StyleXTurbopackLoaderOptions = LoaderVersions & {
  stylexImports: StyleXOptions['importSources'];
  rsOptions: LoaderCompilerOptions;
  /** Absent if PostCSS extracts the CSS. */
  transport?: RuleTransport;
  /**
   * The absolute `distDir` of the Next.js config, which holds the generated
   * state. In dev, Next.js writes its own output to `dev` inside this directory.
   */
  distDir?: string;
};
