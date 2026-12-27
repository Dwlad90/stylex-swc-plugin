/** The text of modules for the `carrier` fixture, and what a build makes of them. */

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import type { Settings } from './__fixtures__/carrier/next.config';
import { assertBuilt, buildProject } from './build-project';
import type { BuildOptions, BuildResult, Bundler, ProjectFiles } from './build-project';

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

/** The text of `pages/_app`, with the default carrier stylesheet. */
export const PAGES_APP = [
  "import '@stylexswc/turbopack-plugin/stylex.css';",
  'export default function A({ Component }) { return <Component />; }',
].join('\n');

export const BASE: ProjectFiles = {
  'app/carrier.css': '.own-content { color: red; }\n',
  'app/layout.js': LAYOUT,
};

/** The text of each stylesheet that the build gives to the browser. */
function stylesheetsOf({ projectDir }: BuildResult, distDir = '.next'): string[] {
  const directory = path.join(projectDir, distDir, 'static');

  return readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.css'))
    .map(file => readFileSync(path.join(directory, file), 'utf8'));
}

/** All CSS that the build gives to the browser. */
export const emittedCss = (result: BuildResult, distDir?: string): string =>
  stylesheetsOf(result, distDir).join('\n');

/**
 * The one stylesheet of a good build. A project that imports only the carrier has no
 * second one, which could hide a rule that is absent from the first one.
 */
export function onlySheetOf(result: BuildResult): string {
  // If a build fails, the stylesheet of the build before it stays.
  assertBuilt(result);

  const [sheet, ...others] = stylesheetsOf(result);

  if (sheet === undefined || others.length > 0) {
    throw new Error(`The build made ${others.length + Number(sheet !== undefined)} stylesheets.`);
  }

  return sheet;
}

/** Builds a project with the plugin for the bundler. */
export const buildWith = <T>(
  bundler: Bundler,
  files: ProjectFiles,
  settings: Settings,
  inspect: (result: BuildResult) => T | Promise<T>,
  options?: BuildOptions
): Promise<T> =>
  buildProject(
    'carrier',
    { ...files, 'settings.json': JSON.stringify({ ...settings, bundler } satisfies Settings) },
    inspect,
    { ...options, bundler }
  );

/** The marks of `styled` that the sheet has, sorted. A rule that occurs two times gives two marks. */
export const marksIn = (css: string): number[] =>
  Array.from(css.matchAll(/z-index:\s*(\d+)/g), match => Number(match[1])).sort((a, b) => a - b);
