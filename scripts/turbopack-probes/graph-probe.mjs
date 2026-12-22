/** Graph transport probe: `this.importModule` on a gather module, in a build. */

import { existsSync, globSync, readFileSync } from 'node:fs';
import path from 'node:path';

import {
  CONTROL_FIXTURE,
  FAILURE_FIXTURES,
  GATHER,
  ROUTER_FIXTURES,
  SPECIFIER_FORMS,
  UNUSED_BINDING_FIXTURE,
  graphConfig,
} from './graph-fixtures.mjs';
import { check, describeDifference, observe } from './lib/checks.mjs';
import { mapWithLimit } from './lib/concurrency.mjs';
import { buildProject } from './lib/next.mjs';
import { buildFailure, firstLine } from './lib/report.mjs';
import { RUNTIMES } from './lib/runtimes.mjs';
import { projectDir, writeProject } from './lib/workspace.mjs';

/** Turbopack uses many threads for one build, so only a few run together. */
const BUILDS_AT_ONCE = 3;

/** Builds one fixture and reads the carrier rules from the CSS that it emitted. */
async function build(install, runtime, fixture) {
  const dir = projectDir(install, `${fixture.name}-${runtime}`);

  writeProject(dir, {
    ...fixture.files,
    ...(fixture.gather && { [GATHER]: fixture.gather(dir, install.root) }),
    'next.config.mjs': graphConfig({
      root: install.root,
      strategy: RUNTIMES[runtime].strategy,
      entry: fixture.entry?.(dir) ?? path.join(dir, GATHER),
    }),
  });

  const { code, timedOut, output } = await buildProject(install, dir);

  return { code, timedOut, output, carriers: code === 0 ? readCarriers(dir) : [] };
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

      return { data: list('data'), evaluated: list('evaluated'), runtime: value('runtime') };
    });
  });
}

function checkRouters(fixture, runtime, built) {
  const { carriers } = built;
  const title = name => `${fixture.title}: ${name}`;

  if (carriers.length === 0) {
    return [check(title('the CSS has the data of each route'), false, buildFailure(built))];
  }

  const differences = carriers
    .map(({ data }) => describeDifference(data, fixture.expected))
    .filter(Boolean);
  const evaluated = carriers.flatMap(carrier => carrier.evaluated);
  const runtimes = [...new Set(carriers.map(carrier => carrier.runtime))];

  return [
    // The expected data includes two modules that import each other.
    check(
      title('the CSS has the data of each route'),
      differences.length === 0,
      differences.join('; ') || `sheets: ${carriers.length}`
    ),
    check(
      title('no user module runs in the loader process'),
      evaluated.length === 0,
      evaluated.join(', ')
    ),
    check(
      title('the carrier runs in the runtime that the config asks for'),
      runtimes.length === 1 && runtimes[0] === RUNTIMES[runtime].observed,
      `observed: ${runtimes.join(', ')}`
    ),
  ];
}

function checkFailure({ place }, built) {
  // A build that hangs until its limit did not stop because of the error.
  const isStopped = built.code !== 0 && !built.timedOut;
  const namesFile = built.output.includes('modules/broken.js');

  if (place === 'loader') {
    const passed = isStopped && namesFile;

    return [
      check(
        'a data module whose loader fails stops the build and is named',
        passed,
        passed ? '' : buildFailure(built)
      ),
    ];
  }

  // The message shows that the build stopped for this reason and no other.
  const passed = isStopped && built.output.includes('probe: a data module failed');

  const title = 'a data module that throws stops the build';

  // A build that stopped for a different reason says nothing about this error.
  if (!passed) return [check(title, false, buildFailure(built))];

  return [
    check(title, true),
    // Not a check: the loader makes the whole data module, so it can fail itself
    // or put the path in its own message.
    observe(
      'the error of a data module that throws',
      namesFile ? 'names the source file' : 'does not name the source file'
    ),
  ];
}

function checkControl(built) {
  const passed = built.carriers.some(({ evaluated }) => evaluated.includes('side-effect'));

  return [
    check(
      'control: a user module that runs in the loader process is seen',
      passed,
      passed ? '' : buildFailure(built)
    ),
  ];
}

function checkUnusedBinding(fixture, built) {
  const [carrier] = built.carriers;
  const title = 'an import with a used binding is kept in a package with no side effects';

  // With no such data, a module that is not there was not necessarily removed.
  if (!carrier?.data.includes('flagged-used')) return [check(title, false, buildFailure(built))];

  return [
    check(title, true),
    ...fixture.modules.map(name =>
      observe(
        `an import with no used binding, module "${name}"`,
        carrier.evaluated.includes(name) ? 'kept' : 'removed'
      )
    ),
  ];
}

function checkSpecifier({ form, required }, built) {
  const works = built.carriers.some(({ data }) => data.includes('target'));

  if (required) return [check(form, works, works ? '' : buildFailure(built))];

  return [observe(form, works ? 'works' : `does not work: ${firstLine(buildFailure(built))}`)];
}

/** Runs the graph checks for one Next.js install and one loader runtime. */
export async function probeGraph({ install, runtime }, results) {
  const cases = [
    ...ROUTER_FIXTURES.map(fixture => [fixture, built => checkRouters(fixture, runtime, built)]),
    ...FAILURE_FIXTURES.map(fixture => [fixture, built => checkFailure(fixture, built)]),
    [CONTROL_FIXTURE, checkControl],
    [UNUSED_BINDING_FIXTURE, built => checkUnusedBinding(UNUSED_BINDING_FIXTURE, built)],
    // The loader runtime does not resolve modules, so one runtime is enough.
    ...(runtime === 'childProcesses'
      ? SPECIFIER_FORMS.map(fixture => [fixture, built => checkSpecifier(fixture, built)])
      : []),
  ];

  const checked = await mapWithLimit(cases, BUILDS_AT_ONCE, async ([fixture, inspect]) => {
    try {
      return inspect(await build(install, runtime, fixture));
    } catch (error) {
      // One broken case must not remove the results of the others.
      return [check(`the case "${fixture.name}" finishes`, false, error.stack)];
    }
  });

  results.push(...checked.flat());
}
