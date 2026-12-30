import { EMPTY_ON_PURPOSE_REGEXP } from '@stylexswc/plugin-shared/compile';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import { runLoader } from '@stylexswc/plugin-shared/run-loader';
import type { LoaderOutput } from '@stylexswc/plugin-shared/run-loader';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import { PLUGIN_NAME } from './constants';
import { hashOf } from './generated-files';
import { recordEntry, watchedIdFileOf } from './rule-ledger';
import type { InputCode, SourceMap, StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

export type { StyleXTurbopackLoaderOptions } from './types';

/** The compiled files of Next.js, on each system. None of them uses StyleX. */
const NEXT_FILE = /[\\/]node_modules[\\/]next[\\/]dist[\\/]/;

async function transform(
  loader: LoaderContext<StyleXTurbopackLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
): Promise<LoaderOutput> {
  const options = loader.getOptions();

  if (!inputCode) {
    // The PostCSS setup writes no message, so the output of its builds stays the same.
    if (options.transport !== undefined && !EMPTY_ON_PURPOSE_REGEXP.test(loader.resourcePath)) {
      loader.getLogger(PLUGIN_NAME).warn(`StyleX got no source text for ${loader.resourcePath}.`);
    }

    return [inputCode, inputSourceMap];
  }

  const source = inputCode.toString();

  // Many modules mention neither a StyleX import nor the `sx` prop. Some files of Next.js have
  // a similar text.
  if (
    NEXT_FILE.test(loader.resourcePath) ||
    !shouldProcessSource(source, compilerOptionsOf(options))
  ) {
    return [source, inputSourceMap];
  }

  const { code, map, metadata, tokenFiles } = await compileModule(
    loader,
    options,
    source,
    inputSourceMap
  );

  if (options.transport === 'ledger') {
    // This is first, so that a new id also runs this loader again if the write fails.
    loader.addDependency(watchedIdFileOf(options));
    recordEntry(options, {
      file: loader.resourcePath,
      rules: metadata.stylex,
      tokenFiles,
      source: hashOf(source),
    });
  }

  // This loader does not write the CSS. In the PostCSS setup, PostCSS makes the
  // stylesheet. In the carrier setup, the loader of the carrier stylesheet does.
  return [code, map];
}

export default function stylexTurbopackLoader(
  this: LoaderContext<StyleXTurbopackLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
): Promise<void> {
  return runLoader(this, () => transform(this, inputCode, inputSourceMap));
}
