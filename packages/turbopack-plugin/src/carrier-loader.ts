/** Writes the rules of the whole application into the carrier stylesheet. */

import { realpathSync } from 'node:fs';
import path from 'node:path';

import { buildStylesheet } from '@stylexswc/plugin-shared/stylesheet';
import type { StylesheetOptions } from '@stylexswc/plugin-shared/stylesheet';
import type { LoaderContext } from 'webpack';

import { collectRules } from './rules-variant';
import type { LoaderVersions } from './types';
import { toRequest } from './utils';

export interface CarrierLoaderOptions extends LoaderVersions {
  /** The real path of the carrier stylesheet. */
  carrierPath: string;
  /** The absolute path of the gather module. */
  gatherModule: string;
  sheetOptions: StylesheetOptions;
}

type Context = Pick<
  LoaderContext<CarrierLoaderOptions>,
  'context' | 'emitWarning' | 'getOptions' | 'importModule' | 'resourcePath'
>;

export default async function carrierLoader(this: Context, source: string): Promise<string> {
  const { carrierPath, gatherModule, sheetOptions } = this.getOptions();

  // The rule selects by file name, so a different file with this name gets here.
  // The path of the project can have a link in it, so the real paths are compared.
  if (realpathSync(this.resourcePath) !== carrierPath) {
    return source;
  }

  const { rulesPerModule, warnings } = collectRules(
    await this.importModule(toRequest(this.context, gatherModule))
  );

  // The gather module is always there. If it is alone, no route file was found.
  if (rulesPerModule.length === 1) {
    throw new Error(
      `StyleX found no route file, such as app/page.tsx or pages/index.tsx, in ${path.dirname(path.dirname(gatherModule))}. Run Next.js in the directory of your project.`
    );
  }

  for (const warning of warnings) {
    this.emitWarning(new Error(warning));
  }

  return `${source}\n${buildStylesheet(rulesPerModule, sheetOptions)}`;
}
