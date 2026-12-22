/** Turns the values of all runs into one Markdown table. */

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
};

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
  const legs = [...new Set(runs.map(({ leg }) => leg))];
  const measured = Object.entries(MEASURES).filter(([name]) =>
    runs.some(({ values }) => name in values)
  );

  return [
    `| Measure | ${legs.join(' | ')} |`,
    `| --- |${' --- |'.repeat(legs.length)}`,
    ...measured.map(([name, { title, unit, format }]) => {
      const cells = legs.map(leg => {
        const values = runs
          .filter(run => run.leg === leg && name in run.values)
          .map(run => run.values[name]);

        return cell(values, unit, format);
      });

      return `| ${title} | ${cells.join(' | ')} |`;
    }),
  ].join('\n');
}
