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

const cell = text => text.split('\n')[0].replaceAll('|', '\\|');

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
