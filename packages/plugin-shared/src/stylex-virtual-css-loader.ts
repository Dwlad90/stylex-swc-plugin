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
    // The mark is only for hot updates. The plugin adds the real CSS to the
    // asset during processAssets.
    return [inputCode, inputSourceMap];
  }

  // The rules are in the query, so an edit of a style makes a new module, and the
  // old ones can stay in the cache. With hot updates they cannot: all rules are in
  // one stylesheet, and the browser loads it again only if a module that it has
  // changes. The extract loader writes the time into each module that it builds, so
  // this build is the change. Without it, a page that opens later has no styles.
  if (loader.hot) {
    loader.cacheable(false);
  }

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
