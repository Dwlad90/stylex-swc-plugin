/** Writes the rules of the whole application into the carrier stylesheet. */

import { realpathSync } from 'node:fs';
import path from 'node:path';

import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import type { StylesheetOptions } from '@stylexswc/plugin-shared/stylesheet';
import type { StyleXRule } from '@stylexswc/rs-compiler';
import type { LoaderContext } from 'webpack';

import { rulesOfLedger } from './ledger-rules';
import type { LedgerLoaderOptions } from './ledger-rules';
import { collectRules } from './rules-variant';
import type { LoaderVersions } from './types';
import { toRequest } from './utils';

export type CarrierLoaderOptions = LoaderVersions & {
  /** The real path of the carrier stylesheet. */
  carrierPath: string;
  sheetOptions: StylesheetOptions;
} & (
    | {
        /** The absolute path of the gather module. Present in a build. */
        gatherModule: string;
      }
    | {
        gatherModule?: undefined;
        /** The options of the JavaScript loader. Present in dev. */
        moduleLoader: LedgerLoaderOptions;
      }
  );

type Context = Pick<
  LoaderContext<CarrierLoaderOptions>,
  | 'addDependency'
  | 'context'
  | 'emitWarning'
  | 'fs'
  | 'getOptions'
  | 'getResolve'
  | 'importModule'
  | 'resourcePath'
  | 'sourceMap'
>;

/** Gets the rules of each module that a route file reaches. */
async function rulesOfGraph(
  context: Context,
  gatherModule: string
): Promise<Array<readonly StyleXRule[]>> {
  const { rulesPerModule, warnings } = collectRules(
    await context.importModule(toRequest(context.context, gatherModule))
  );

  // The gather module is always there. If it is alone, no route file was found.
  if (rulesPerModule.length === 1) {
    throw new Error(
      `StyleX found no route file, such as app/page.tsx or pages/index.tsx, in ${path.dirname(path.dirname(gatherModule))}. Run Next.js in the directory of your project.`
    );
  }

  for (const warning of warnings) {
    context.emitWarning(new Error(warning));
  }

  return rulesPerModule;
}

export default async function carrierLoader(this: Context, source: string): Promise<string> {
  const options = this.getOptions();

  // The rule selects by file name, so a different file with this name gets here.
  // The path of the project can have a link in it, so the real paths are compared.
  if (realpathSync(this.resourcePath) !== options.carrierPath) {
    return source;
  }

  const rulesPerModule =
    options.gatherModule === undefined
      ? await rulesOfLedger(this, options.moduleLoader)
      : await rulesOfGraph(this, options.gatherModule);

  return `${source}\n${buildStylesheet(rulesPerModule, options.sheetOptions)}`;
}
