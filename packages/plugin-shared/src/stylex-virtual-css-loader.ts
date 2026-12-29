import { getHashDigest } from 'loader-utils';
import type { LoaderContext } from 'webpack';

import { isProductionMode } from './constants';
import { runLoader } from './run-loader';
import type { InputCode, LoaderOutput, SourceMap } from './types';

function transform(
  loader: LoaderContext<unknown>,
  inputCode: InputCode,
  inputSourceMap?: SourceMap
): LoaderOutput {
  if (isProductionMode(loader._compiler?.options.mode)) {
    // In production the real CSS replaces the chunk asset during
    // processAssets; the pass-through content is stable and cacheable.
    return [inputCode, inputSourceMap];
  }

  // Development only: the dummy content depends on the rules of the importing
  // module, which change without this module's resource changing — never
  // cache it, so HMR and Next.js navigation pick up style edits.
  loader.cacheable(false);

  const stylex = new URLSearchParams(loader.resourceQuery.slice(1)).get('stylex');

  if (stylex == null) {
    return [inputCode, inputSourceMap];
  }

  const hash = getHashDigest(Buffer.from(stylex), 'xxhash64', 'base62', 32);

  // A content-hashed dummy rule: any change to the module's StyleX rules
  // changes the hash, which invalidates HMR for the stylex chunk.
  const css = `/* StyleX HMR bundle: ${hash} */\n.stylex-hashed-${hash} {}\n`;

  return [`${inputCode?.toString() ?? ''}\n${css}`];
}

export default function (
  this: LoaderContext<unknown>,
  inputCode: InputCode,
  inputSourceMap?: SourceMap
): Promise<void> {
  return runLoader(this, () => transform(this, inputCode, inputSourceMap));
}
