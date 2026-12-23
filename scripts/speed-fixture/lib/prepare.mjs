/** Puts the application in the state that a leg starts from. */

import { rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { GENERATED_DIR, POSTCSS_CONFIG, distDirOf, postcssConfig } from '../setup.mjs';

/**
 * Makes the next build or dev server of the leg start with no cache.
 *
 * The carrier leg has no PostCSS config, because its setup does not need one, and
 * Turbopack can start one more process when it finds the file.
 */
export function prepareLeg({ appDir }, leg) {
  // The output directory also has the disk cache of the bundler.
  for (const dir of [distDirOf(leg), GENERATED_DIR]) {
    rmSync(path.join(appDir, dir), { recursive: true, force: true, maxRetries: 5 });
  }

  const config = path.join(appDir, POSTCSS_CONFIG);

  if (leg === 'carrier') rmSync(config, { force: true });
  else writeFileSync(config, postcssConfig);
}
