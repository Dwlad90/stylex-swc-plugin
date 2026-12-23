/** Times `next build`, and checks that the sheet has the rules of each module. */

import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { buildProject } from '../../turbopack-probes/lib/next.mjs';
import { missingMarkers } from '../application.mjs';
import { commandOf, distDirOf } from '../setup.mjs';
import { prepareLeg } from './prepare.mjs';

/** Only for a build that never ends. A slow build is a result, and not an error. */
const BUILD_TIMEOUT_MS = 1_800_000;

function readCss(distDir) {
  const files = globSync('static/**/*.css', { cwd: distDir });

  return files.map(file => readFileSync(path.join(distDir, file), 'utf8')).join('\n');
}

async function timeBuild(application, leg, name) {
  const { install, appDir, markers } = application;
  const startedAt = performance.now();
  const { code, output, pid } = await buildProject(install, appDir, {
    ...commandOf(leg),
    timeoutMs: BUILD_TIMEOUT_MS,
  });
  const elapsedMs = performance.now() - startedAt;

  if (code !== 0) throw new Error(`The ${name} build of ${leg} failed.\n${output}`);

  // A build that drops rules is fast, and its time says nothing.
  const missing = missingMarkers(readCss(path.join(appDir, distDirOf(leg))), markers());

  if (missing.length > 0) {
    throw new Error(
      `The ${name} build of ${leg} has no rule for ${missing.length} modules, for example ${missing[0]}.`
    );
  }

  return { elapsedMs, pid };
}

/** A build with no cache, one style edit, and a build with the cache. */
export async function measureBuild(application, leg, monitor) {
  prepareLeg(application, leg);

  const cold = await timeBuild(application, leg, 'cold');

  monitor.endPhase();
  application.edit();

  const warm = await timeBuild(application, leg, 'warm');

  return {
    coldBuildMs: cold.elapsedMs,
    warmBuildMs: warm.elapsedMs,
    buildMemory: monitor.peakMemory(cold.pid),
  };
}
