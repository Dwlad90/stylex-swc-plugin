/** A project with modules that the rules graph does not reach, and what its build must say. */

import { rmSync } from 'node:fs';
import path from 'node:path';

import { expect } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { writeFiles } from './build-project';
import type { BuildResult, ProjectFiles } from './build-project';
import { BASE, styled } from './carrier-project';

export const NOT_IN_SHEET = 'have styles that are not in the stylesheet';
export const NO_SHEET = 'No page has the StyleX stylesheet';

export const settings = (value: Settings): ProjectFiles => ({
  'settings.json': JSON.stringify(value),
});

/** A layout that does not import the carrier stylesheet. */
export const PLAIN_LAYOUT =
  'export default function L({ children }) { return <html><body>{children}</body></html>; }';

/** A route that shows a module of which only a part of the path is constant. */
export const COMPUTED_ROUTE = [
  "export const dynamic = 'force-dynamic';",
  'export default async function P({ searchParams }) {',
  "  const { name = 'one' } = await searchParams;",
  '  const { default: Widget } = await import(`../modules/widgets/${name}.js`);',
  '  return <Widget />;',
  '}',
].join('\n');

export const FILES: ProjectFiles = {
  ...BASE,
  'app/page.js': COMPUTED_ROUTE,
  'app/styled/page.js': styled(1),
  'modules/widgets/one.js': styled(2),
  'modules/widgets/two.js': styled(3, [], "'use client';"),
};

export const change = (result: BuildResult, files: ProjectFiles): Promise<BuildResult> => {
  writeFiles(result.projectDir, files);

  return result.rebuild();
};

/** Deletes a part of the output, for example a cache. */
export const remove = ({ projectDir }: BuildResult, name: string): void => {
  rmSync(path.join(projectDir, name), { recursive: true });
};

/** The build failed, and it named each of the modules and no other one. */
export const expectMissing = ({ succeeded, output }: BuildResult, modules: string[]): void => {
  expect(output).toContain(NOT_IN_SHEET);
  expect(output).toContain('extractionRoots');
  expect(output).toContain('extractionPackages');
  // Next.js writes the message two times.
  expect(new Set(Array.from(output.matchAll(/^ {2}- (.+\.js)$/gm), ([, file]) => file))).toEqual(
    new Set(modules)
  );
  expect(succeeded).toBe(false);
};

export const WIDGETS = ['modules/widgets/one.js', 'modules/widgets/two.js'];

export const CARRIER_LAYOUT = `import '@stylexswc/turbopack-plugin/stylex.css';\n${PLAIN_LAYOUT}`;
