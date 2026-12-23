/** Writes the rules of the whole application into the carrier stylesheet. */

import { realpathSync } from 'node:fs';

import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import type { StylesheetOptions } from '@stylexswc/plugin-shared/stylesheet';
import type { LoaderContext } from 'webpack';

import { rulesOfLedger } from './ledger-rules';
import type { LedgerLoaderOptions } from './ledger-rules';
import { rulesOfGraph } from './rules-graph';
import type { GraphLoaderOptions, RulesGraphOptions } from './rules-graph';
import type { LoaderVersions } from './types';

export type CarrierLoaderOptions = LoaderVersions & {
  /** The real path of the carrier stylesheet. */
  carrierPath: string;
  sheetOptions: StylesheetOptions;
} & (
    | {
        /** Where the rules graph starts, and where it stops. Present in a build. */
        graph: RulesGraphOptions;
        /** The options of the JavaScript loader. */
        moduleLoader: GraphLoaderOptions;
      }
    | { graph?: undefined; moduleLoader: LedgerLoaderOptions }
  );

type Context = Pick<
  LoaderContext<CarrierLoaderOptions>,
  | 'addDependency'
  | 'emitWarning'
  | 'fs'
  | 'getOptions'
  | 'getResolve'
  | 'mode'
  | 'resourcePath'
  | 'sourceMap'
>;

export default async function carrierLoader(this: Context, source: string): Promise<string> {
  const options = this.getOptions();

  // The rule selects by file name, so a different file with this name gets here.
  // The path of the project can have a link in it, so the real paths are compared.
  if (realpathSync(this.resourcePath) !== options.carrierPath) {
    return source;
  }

  const rulesPerModule =
    options.graph === undefined
      ? await rulesOfLedger(this, options.moduleLoader)
      : await rulesOfGraph(this, options.moduleLoader, options.graph);

  return `${source}\n${buildStylesheet(rulesPerModule, options.sheetOptions)}`;
}
