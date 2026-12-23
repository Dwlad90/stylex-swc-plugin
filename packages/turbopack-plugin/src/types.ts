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

export type StyleXTurbopackLoaderOptions = LoaderVersions & {
  stylexImports: StyleXOptions['importSources'];
  rsOptions: Partial<StyleXOptions>;
  /** Absent if PostCSS extracts the CSS. */
  transport?: RuleTransport;
  /**
   * The absolute `distDir` of the Next.js config, which holds the generated
   * state. In dev, Next.js writes its own output to `dev` inside this directory.
   */
  distDir?: string;
};
