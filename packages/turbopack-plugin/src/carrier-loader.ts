/** Writes the rules of the whole application into the carrier stylesheet. */

import { realpathSync } from 'node:fs';

import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import type { StylesheetOptions } from '@stylexswc/plugin-shared/stylesheet';
import type { LoaderContext } from 'webpack';

import { rulesOfLedger } from './ledger-rules';
import type { LedgerContext } from './ledger-rules';
import { rulesOfGraph } from './rules-graph';
import type { RulesGraphOptions } from './rules-graph';
import type { GraphLoaderOptions, LedgerLoaderOptions, LoaderVersions } from './types';

export type CarrierLoaderOptions = LoaderVersions & {
  /** The real path of the carrier stylesheet. */
  readonly carrierPath: string;
  readonly sheetOptions: StylesheetOptions;
} & (
    | {
        /** Where the rules graph starts, and where it stops. Present in a build. */
        readonly graph: RulesGraphOptions;
        /** The options of the JavaScript loader. */
        readonly moduleLoader: GraphLoaderOptions;
      }
    | { readonly graph?: undefined; readonly moduleLoader: LedgerLoaderOptions }
  );

type Context = Pick<
  LoaderContext<CarrierLoaderOptions>,
  | 'addDependency'
  | 'emitWarning'
  | 'getOptions'
  | 'getResolve'
  | 'mode'
  | 'resourcePath'
  | 'sourceMap'
> &
  LedgerContext;

export default async function carrierLoader(this: Context, source: string): Promise<string> {
  const options = this.getOptions();

  // The rule selects by file name, so a different file with this name gets here.
  // The path of the project can have a link in it, so the real paths are compared.
  if (realpathSync(this.resourcePath) !== options.carrierPath) {
    return source;
  }

  // The config does not stop here, because `next typegen` reads it in the phase of a build.
  if (options.graph !== undefined && process.platform === 'win32') {
    throw new Error(
      "StyleX does not support next build on Windows with cssExtraction: 'carrier' yet. Build on a different system, or remove the option and extract the CSS with @stylexswc/postcss-plugin."
    );
  }

  const rulesPerModule =
    options.graph === undefined
      ? await rulesOfLedger(this, options.moduleLoader)
      : await rulesOfGraph(this, options.moduleLoader, options.graph);

  return `${source}\n${buildStylesheet(rulesPerModule, options.sheetOptions)}`;
}
