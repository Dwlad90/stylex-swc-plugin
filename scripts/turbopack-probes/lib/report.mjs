/** Turns check results into text for a terminal and for a CI summary. */

const label = ({ passed }) => {
  if (passed === undefined) return 'info';
  return passed ? 'pass' : 'FAIL';
};

/** One line for each check, with the full detail. */
export function formatText({ version, probe, runtime, results }) {
  const lines = results.map(result => {
    const detail = result.detail ? ` (${result.detail})` : '';

    return `  ${label(result)}  ${result.title}${detail}`;
  });

  return [`next@${version}, ${probe} probe, ${runtime}`, ...lines].join('\n');
}

export const firstLine = text => text.split('\n')[0];

/** Next.js prints these headings above the errors. They do not name a cause. */
const HEADING = /Turbopack build failed with|Error evaluating Node\.js code/;

/**
 * Says why a build did not give the expected result. The cause is on the first line, because
 * a table cell shows only that line.
 */
export function buildFailure({ code, output }) {
  if (code === 0) return 'the build passed, but the CSS does not have the expected data';

  const cause = output
    .split('\n')
    .find(line => /error:|was stopped after/i.test(line) && !HEADING.test(line));

  return `${cause?.trim() ?? `exit code ${code}`}\n${output.trim()}`;
}

const cell = text => firstLine(text).replaceAll('|', '\\|');

/** A Markdown table. A cell holds one line, so long output is cut there. */
export const formatMarkdown = ({ version, probe, runtime, results }) =>
  [
    `### next@${version}, ${probe} probe, ${runtime}`,
    '',
    '| Result | Check | Detail |',
    '| --- | --- | --- |',
    ...results.map(
      result => `| ${label(result)} | ${cell(result.title)} | ${cell(result.detail)} |`
    ),
    '',
    '',
  ].join('\n');
