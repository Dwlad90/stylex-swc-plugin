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
  devMemory: { title: 'Peak memory of the dev server', unit: 'GiB', format: gibibytes },
  allRoutesEditMs: { title: 'Style edit, all routes compiled', unit: 'ms', format: milliseconds },
  allRoutesUnstyledMs: {
    title: 'New JavaScript without its CSS, all routes compiled',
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

/** The measures of the gate, and the legs that the gated leg must be faster than. */
const GATED_MEASURES = Object.entries({
  coldBuildMs: OTHER_LEGS,
  warmBuildMs: OTHER_LEGS,
  styleEditMs: OTHER_LEGS,
  allRoutesEditMs: OTHER_LEGS.filter(canCompileAllRoutes),
});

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

/**
 * The verdict of the speed gate. A leg is faster only if its slowest run is faster than
 * the fastest run of the other leg.
 *
 * @returns {string | undefined} Nothing if a leg or a measure of the gate is absent.
 */
export function formatGate(runs) {
  const isComplete = GATED_MEASURES.every(([name, others]) =>
    [GATED_LEG, ...others].every(leg => valuesOf(runs, leg, name).length > 0)
  );

  if (!isComplete) return undefined;

  const isFaster = (name, other) =>
    summarize(valuesOf(runs, GATED_LEG, name)).max < summarize(valuesOf(runs, other, name)).min;
  const isGreen = GATED_MEASURES.every(([name, others]) =>
    others.every(other => isFaster(name, other))
  );

  return [
    `Speed gate: ${isGreen ? 'green' : 'red'}`,
    ...GATED_MEASURES.map(([name, others]) => {
      const verdicts = others.map(
        other => `${isFaster(name, other) ? 'faster' : 'not faster'} than ${other}`
      );

      return `- ${MEASURES[name].title}: ${verdicts.join(', ')}`;
    }),
  ].join('\n');
}
