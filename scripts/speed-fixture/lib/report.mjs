/** Turns the values of all runs into one Markdown table. */

import { LEGS, canCompileAllRoutes } from '../setup.mjs';
import { summarize } from './statistics.mjs';

const seconds = value => (value / 1000).toFixed(2);
const milliseconds = value => value.toFixed(0);
const gibibytes = value => (value / 2 ** 30).toFixed(2);

/** The title, the unit and the text of each value, in the order of the table. */
const MEASURES = {
  coldBuildMs: { title: 'Cold build', unit: 's', format: seconds },
  warmBuildMs: { title: 'Warm build after one style edit', unit: 's', format: seconds },
  buildMemory: { title: 'Peak memory of a build', unit: 'GiB', format: gibibytes },
  devStartMs: { title: 'Dev start', unit: 's', format: seconds },
  firstLoadMs: { title: 'First load of a route', unit: 's', format: seconds },
  styleEditMs: { title: 'Style edit to the browser', unit: 'ms', format: milliseconds },
  unstyledMs: { title: 'New JavaScript without its CSS', unit: 'ms', format: milliseconds },
  logicEditMs: { title: 'Edit of code to the browser', unit: 'ms', format: milliseconds },
  devMemory: { title: 'Peak memory of the dev server', unit: 'GiB', format: gibibytes },
  allRoutesEditMs: { title: 'Style edit, all routes compiled', unit: 'ms', format: milliseconds },
  allRoutesUnstyledMs: {
    title: 'New JavaScript without its CSS, all routes compiled',
    unit: 'ms',
    format: milliseconds,
  },
  allRoutesLogicEditMs: {
    title: 'Edit of code, all routes compiled',
    unit: 'ms',
    format: milliseconds,
  },
  allRoutesMemory: {
    title: 'Peak memory of the dev server, all routes compiled',
    unit: 'GiB',
    format: gibibytes,
  },
};

/** The leg that the speed gate is for. */
const GATED_LEG = 'carrier';

const OTHER_LEGS = Object.keys(LEGS).filter(leg => leg !== GATED_LEG);

/** The measures of the gate, and the legs that the gated leg is compared with. */
const GATED_MEASURES = Object.entries({
  coldBuildMs: OTHER_LEGS,
  warmBuildMs: OTHER_LEGS,
  styleEditMs: OTHER_LEGS,
  allRoutesEditMs: OTHER_LEGS.filter(canCompileAllRoutes),
});

/**
 * How much slower the median of the gated leg can be than the median of another leg, in
 * percent. The `carrier` and `postcss` legs compile each module of the fixture in a cold
 * build, so a clear difference is not expected there. Without a limit here, the gated leg must be faster.
 */
const ALLOWED_PERCENT = { coldBuildMs: { postcss: 10 } };

/** The values of one measure in all runs of a leg. */
const valuesOf = (runs, leg, name) =>
  runs.filter(run => run.leg === leg && name in run.values).map(run => run.values[name]);

function cell(values, unit, format) {
  if (values.length === 0) return '-';

  const { median, min, max } = summarize(values);

  return `${format(median)} ${unit} (${format(min)} to ${format(max)})`;
}

/**
 * @param {{ leg: string, values: Record<string, number> }[]} runs
 * @returns {string} The median, and the smallest and the largest value.
 */
export function formatReport(runs) {
  // The order of the runs changes, so it cannot give the order of the columns.
  const legs = Object.keys(LEGS).filter(name => runs.some(({ leg }) => leg === name));
  const measured = Object.entries(MEASURES).filter(([name]) =>
    runs.some(({ values }) => name in values)
  );

  return [
    `| Measure | ${legs.join(' | ')} |`,
    `| --- |${' --- |'.repeat(legs.length)}`,
    ...measured.map(([name, { title, unit, format }]) => {
      const cells = legs.map(leg => cell(valuesOf(runs, leg, name), unit, format));

      return `| ${title} | ${cells.join(' | ')} |`;
    }),
  ].join('\n');
}

/** Compares one measure of the gated leg with another leg. */
function compare(runs, name, other) {
  const gated = summarize(valuesOf(runs, GATED_LEG, name));
  const reference = summarize(valuesOf(runs, other, name));
  const allowed = ALLOWED_PERCENT[name]?.[other];

  if (gated.max < reference.min) return { passed: true, text: `faster than ${other}` };
  if (allowed === undefined) return { passed: false, text: `not faster than ${other}` };

  const passed = gated.median * 100 <= reference.median * (100 + allowed);

  return { passed, text: `${passed ? 'at most' : 'more than'} ${allowed}% slower than ${other}` };
}

/**
 * The verdict of the speed gate. A leg is faster only if its slowest run is faster than
 * the fastest run of the other leg. `ALLOWED_PERCENT` has the exceptions.
 *
 * @returns {string | undefined} Nothing if a leg or a measure of the gate is absent.
 */
export function formatGate(runs) {
  const isComplete = GATED_MEASURES.every(([name, others]) =>
    [GATED_LEG, ...others].every(leg => valuesOf(runs, leg, name).length > 0)
  );

  if (!isComplete) return undefined;

  const measures = GATED_MEASURES.map(([name, others]) => ({
    title: MEASURES[name].title,
    verdicts: others.map(other => compare(runs, name, other)),
  }));
  const isGreen = measures.every(({ verdicts }) => verdicts.every(({ passed }) => passed));

  return [
    `Speed gate: ${isGreen ? 'green' : 'red'}`,
    ...measures.map(
      ({ title, verdicts }) => `- ${title}: ${verdicts.map(({ text }) => text).join(', ')}`
    ),
  ].join('\n');
}
