import { appendFileSync } from 'node:fs';
import path from 'node:path';

import stylexLoader from '@stylexswc/turbopack-plugin/loader';

/** Writes one line for each run. The StyleX loader then does its usual work. */
export default function countingLoader(source, sourceMap) {
  const { count, logFile } = this.getOptions();

  appendFileSync(logFile, `${count} ${path.basename(this.resourcePath)}\n`);

  // The loader is a CommonJS file, so its default export is one level down.
  return count === 'stylex' ? stylexLoader.default.call(this, source, sourceMap) : source;
}
