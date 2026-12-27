/** Graph transport probe: a loader on a CSS file that follows the imports, in a build. */

import { existsSync, globSync, readFileSync, symlinkSync } from 'node:fs';
import path from 'node:path';

import { buildProject } from '../lib/next.mjs';
import { writeFiles, writeProject } from '../lib/project-files.mjs';
import {
  FAILURE_FIXTURE,
  MISSING_FILE_FIXTURE,
  RESOLVE_FIXTURE,
  ROUTER_FIXTURES,
  WARM_FIXTURE,
  graphConfig,
} from './graph-fixtures.mjs';
import { check, describeDifference } from './lib/checks.mjs';
import { mapWithLimit } from './lib/concurrency.mjs';
import { buildFailure } from './lib/report.mjs';
import { RUNTIMES } from './lib/runtimes.mjs';
import { projectDir } from './lib/workspace.mjs';

/** Turbopack uses many threads for one build, so only a few run together. */
const BUILDS_AT_ONCE = 3;

/** Makes the project of a fixture, and returns the functions that build and change it. */
function openProject({ install, runtime }, { name, files, links = {}, roots }) {
  const dir = projectDir(install, `${name}-${runtime}`);
  const { strategy } = RUNTIMES[runtime];
  const configFile = allRoots => ({
    'next.config.mjs': graphConfig({ root: install.root, dir, strategy, roots: allRoots }),
  });

  writeProject(dir, { ...files, ...configFile(roots) });

  for (const [link, target] of Object.entries(links)) {
    // A junction needs no special right on Windows. Other systems ignore the type.
    symlinkSync(path.join(dir, target), path.join(dir, link), 'junction');
  }

  return {
    async build() {
      const { code, timedOut, output } = await buildProject(install, dir);

      return { code, timedOut, output, carriers: code === 0 ? readCarriers(dir) : [] };
    },
    change(changed, allRoots) {
      writeFiles(dir, { ...changed, ...configFile(allRoots) });
    },
  };
}

/**
 * Reads the values that `graph-carrier.mjs` wrote, from each CSS file that has
 * them. A project with two routers can have one file for each router.
 */
function readCarriers(dir) {
  const staticDir = path.join(dir, '.next', 'static');

  if (!existsSync(staticDir)) return [];

  return globSync('**/*.css', { cwd: staticDir }).flatMap(file => {
    const css = readFileSync(path.join(staticDir, file), 'utf8');

    return Array.from(css.matchAll(/\.probe-graph\s*\{([^}]*)\}/g), ([, rule]) => {
      const value = name => new RegExp(`--${name}:\\s*"([^"]*)"`).exec(rule)?.[1];
      const list = name => value(name)?.split('|').filter(Boolean) ?? [];

      return {
        data: list('data'),
        files: list('files'),
        outside: value('outside'),
        run: value('run'),
        runtime: value('runtime'),
      };
    });
  });
}

/** Checks that each sheet has the expected data and no other data. */
function checkData(title, built, expected) {
  const { carriers } = built;

  if (carriers.length === 0) return check(title, false, buildFailure(built));

  const differences = carriers
    .map(({ data }) => describeDifference(data, expected))
    .filter(Boolean);

  return check(title, differences.length === 0, differences.join('; '));
}

async function probeRouters(context, fixture) {
  const built = await openProject(context, fixture).build();
  const runtimes = [...new Set(built.carriers.map(carrier => carrier.runtime))];

  return [
    // The expected data includes two modules that import each other.
    checkData(`${fixture.title}: the CSS has the data of each route`, built, fixture.expected),
    check(
      `${fixture.title}: the carrier runs in the runtime that the config asks for`,
      runtimes.length === 1 && runtimes[0] === RUNTIMES[context.runtime].observed,
      `observed: ${runtimes.join(', ')}`
    ),
  ];
}

async function probeResolve(context, fixture) {
  const built = await openProject(context, fixture).build();
  const [carrier] = built.carriers;
  const data = carrier?.data ?? [];
  const known = ['app-layout', 'app-page', ...fixture.checks.flatMap(({ expected }) => expected)];

  return [
    ...fixture.checks.map(({ title, expected }) => {
      const missing = expected.filter(name => !data.includes(name));

      return check(
        title,
        missing.length === 0,
        carrier === undefined
          ? buildFailure(built)
          : missing.map(name => `missing: ${name}`).join(', ')
      );
    }),
    checkData('getResolve gives no other file, and each file one time', built, known),
    check(
      'getResolve gives the real path of a linked package',
      carrier?.files.includes(fixture.linkedFile),
      carrier === undefined ? buildFailure(built) : carrier.files.join(', ')
    ),
    check(
      'a search for a file outside the Turbopack root fails, and the loader continues',
      carrier?.outside === 'refused',
      carrier === undefined ? buildFailure(built) : `the file was ${carrier.outside}`
    ),
  ];
}

async function probeMissingFile(context, fixture) {
  const built = await openProject(context, fixture).build();

  return [
    checkData('a search that finds no file does not stop the build', built, [
      'app-layout',
      'app-page',
      'extra',
    ]),
    check(
      'a build shows the warning of a loader',
      built.output.includes(fixture.warning),
      built.code === 0 ? `expected in the output: ${fixture.warning}` : buildFailure(built)
    ),
  ];
}

async function probeFailure(context, fixture) {
  const built = await openProject(context, fixture).build();
  // A build that hangs until its limit did not stop because of the error.
  const passed =
    built.code !== 0 &&
    !built.timedOut &&
    built.output.includes('probe: the carrier loader failed');

  return [
    check(
      'an error of the carrier loader stops the build, with its message',
      passed,
      passed ? '' : buildFailure(built)
    ),
  ];
}

async function probeWarmBuilds(context, { data, changes, ...fixture }) {
  const project = openProject(context, fixture);
  const runOf = ({ carriers }) => carriers[0]?.run;
  const cold = await project.build();
  const results = [checkData('the first build with a disk cache has all data', cold, data)];

  // The other builds then prove nothing, and each one can take the full time limit.
  if (cold.carriers.length === 0) return results;

  const unchanged = await project.build();

  results.push(
    // Without this, the loader could run in each build, and the checks after it prove nothing.
    check(
      'a second build with no change does not run the loader again',
      runOf(cold) === runOf(unchanged),
      unchanged.code === 0 ? `runs: ${runOf(cold)}, ${runOf(unchanged)}` : buildFailure(unchanged)
    )
  );

  const roots = [...fixture.roots];

  for (const change of changes) {
    roots.push(...(change.roots ?? []));
    project.change(change.files, roots);
    results.push(checkData(change.title, await project.build(), change.data));
  }

  return results;
}

/** Runs the graph checks for one Next.js install and one loader runtime. */
export async function probeGraph(context, results) {
  const cases = [
    // The longest case is first, so that the others fill the time.
    [probeWarmBuilds, WARM_FIXTURE],
    ...ROUTER_FIXTURES.map(fixture => [probeRouters, fixture]),
    [probeResolve, RESOLVE_FIXTURE],
    [probeMissingFile, MISSING_FILE_FIXTURE],
    [probeFailure, FAILURE_FIXTURE],
  ];

  const checked = await mapWithLimit(cases, BUILDS_AT_ONCE, async ([probe, fixture]) => {
    try {
      return await probe(context, fixture);
    } catch (error) {
      // One broken case must not remove the results of the others.
      return [check(`the case "${fixture.name}" finishes`, false, error.stack)];
    }
  });

  results.push(...checked.flat());
}
