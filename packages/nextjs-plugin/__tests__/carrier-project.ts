/** The text of modules for the `carrier` fixture, and what a build makes of them. */

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import type { BuildResult, ProjectFiles } from './build-project';

/**
 * A module whose one style is `z-index: <mark>`. The mark finds its rule in the
 * sheet.
 */
export const styled = (mark: number, imports: string[] = [], head = ''): string =>
  [
    head,
    "import * as stylex from '@stylexjs/stylex';",
    ...imports.map(specifier => `import ${JSON.stringify(specifier)};`),
    `const styles = stylex.create({ root: { zIndex: ${mark} } });`,
    'export default function C({ children }) { return <div {...stylex.props(styles.root)}>{children}</div>; }',
  ].join('\n');

export const LAYOUT = [
  "import './carrier.css';",
  'export default function L({ children }) { return <html><body>{children}</body></html>; }',
].join('\n');

export const BASE: ProjectFiles = {
  'app/carrier.css': '.own-content { color: red; }\n',
  'app/layout.js': LAYOUT,
};

/** All CSS that the build gives to the browser. */
export function emittedCss({ projectDir }: BuildResult): string {
  const directory = path.join(projectDir, '.next', 'static');

  return readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.css'))
    .map(file => readFileSync(path.join(directory, file), 'utf8'))
    .join('\n');
}

/** The marks of `styled` that the sheet has, sorted. A rule that occurs two times gives two marks. */
export const marksIn = (css: string): number[] =>
  Array.from(css.matchAll(/z-index:\s*(\d+)/g), match => Number(match[1])).sort((a, b) => a - b);
