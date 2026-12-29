/** Writes the rules of the whole application into the carrier stylesheet. */

import { realpathSync } from 'node:fs';

import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import type { StylesheetOptions } from '@stylexswc/plugin-shared/stylesheet';
import type { LoaderContext } from 'webpack';

import { rulesOfLedger } from './ledger-rules';
import type { LedgerContext } from './ledger-rules';
import { rulesOfGraph } from './rules-graph';
import type { RulesGraphOptions } from './rules-graph';
import { transformRules } from './transform-css';
import type { TransformModule } from './transform-css';
import type { GraphLoaderOptions, LedgerLoaderOptions, LoaderVersions } from './types';

export type CarrierLoaderOptions = LoaderVersions & {
  /** The real path of each file that can be the carrier stylesheet. */
  readonly carrierPaths: readonly string[];
  readonly sheetOptions: StylesheetOptions;
  /** The text of the user between the content of the carrier and the rules. */
  readonly carrierContent?: string;
  /** The module of the user that changes the rules. */
  readonly transformCss?: TransformModule;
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
  | 'addMissingDependency'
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
  if (!options.carrierPaths.includes(realpathSync(this.resourcePath))) {
    return source;
  }

  const rulesPerModule =
    options.graph === undefined
      ? await rulesOfLedger(this, options.moduleLoader)
      : await rulesOfGraph(this, options.moduleLoader, options.graph);

  const rules = buildStylesheet(rulesPerModule, options.sheetOptions);
  const { carrierContent, transformCss } = options;

  return [
    source,
    ...(carrierContent === undefined ? [] : [carrierContent]),
    transformCss === undefined ? rules : await transformRules(this, transformCss, rules),
  ].join('\n');
}
