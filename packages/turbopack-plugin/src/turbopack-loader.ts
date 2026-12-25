import { EMPTY_ON_PURPOSE_REGEXP } from '@stylexswc/plugin-shared/compile';
import { shouldProcessSource } from '@stylexswc/plugin-shared/module-selection';
import type { LoaderContext } from 'webpack';

import { compileModule } from './compile-module';
import { PLUGIN_NAME } from './constants';
import { recordEntry, watchedIdFileOf } from './rule-ledger';
import type { InputCode, SourceMap, StyleXTurbopackLoaderOptions } from './types';
import { compilerOptionsOf } from './utils';

export type { StyleXTurbopackLoaderOptions } from './types';

/** What the loader gives to the next one: the code and its source map. */
type Output = [code: InputCode, map: SourceMap];

async function transform(
  loader: LoaderContext<StyleXTurbopackLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
): Promise<Output> {
  const options = loader.getOptions();

  if (!inputCode) {
    // The PostCSS setup writes no message, so the output of its builds stays the same.
    if (options.transport !== undefined && !EMPTY_ON_PURPOSE_REGEXP.test(loader.resourcePath)) {
      loader.getLogger(PLUGIN_NAME).warn(`StyleX got no source text for ${loader.resourcePath}.`);
    }

    return [inputCode, inputSourceMap];
  }

  const source = inputCode.toString();

  // bail out early when the module mentions neither a StyleX import nor the
  // sx prop
  if (!shouldProcessSource(source, compilerOptionsOf(options))) {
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
    recordEntry(options, { file: loader.resourcePath, rules: metadata.stylex, tokenFiles });
  }

  // This loader does not write the CSS. In the PostCSS setup, PostCSS makes the
  // stylesheet. In the carrier setup, the loader of the carrier stylesheet does.
  return [code, map];
}

export default async function stylexTurbopackLoader(
  this: LoaderContext<StyleXTurbopackLoaderOptions>,
  inputCode: InputCode,
  inputSourceMap: SourceMap
): Promise<void> {
  const callback = this.async();

  let output: Output;

  try {
    output = await transform(this, inputCode, inputSourceMap);
  } catch (error) {
    return callback(error as Error);
  }

  // Not in the `try`: an error of the callback would call it a second time.
  return callback(null, ...output);
}
