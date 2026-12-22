/** The output directory of a leg, which also has the disk cache of the bundler. */

import { rmSync } from 'node:fs';
import path from 'node:path';

import { distDirOf } from '../setup.mjs';

/** Makes the next build or dev server of the leg start with no cache. */
export const clearOutput = ({ appDir }, leg) =>
  rmSync(path.join(appDir, distDirOf(leg)), { recursive: true, force: true, maxRetries: 5 });
