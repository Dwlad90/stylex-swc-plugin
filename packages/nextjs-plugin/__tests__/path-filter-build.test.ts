import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, test } from 'vitest';

import { BUILD_TEST_TIMEOUT, buildProject } from './build-project';
import type { ProjectFiles } from './build-project';
import { BASE, emittedCss, marksIn, styled } from './carrier-project';

const FILES: ProjectFiles = {
  ...BASE,
  'app/page.js': [
    "import Kept from '../modules/kept';",
    "import Excluded from '../modules/excluded';",
    "import Outside from '../other/outside';",
    'export default function P() { return <><Kept /><Excluded /><Outside /></>; }',
  ].join('\n'),
  'modules/kept.js': styled(1),
  'modules/excluded.js': styled(2),
  'other/outside.js': styled(3),
  // A module that StyleX did not compile calls `create`, and the page shows that.
  'stylex-runtime.js': [
    'export const create = ({ root }) => ({ root: { zIndex: `not-compiled-${root.zIndex}` } });',
    'export const props = ({ zIndex }) => ({ className: zIndex });',
  ].join('\n'),
};

const configOf = (cssExtraction: string): string => `
  import path from 'node:path';
  import withStyleX from '../../../src/turbopack';

  const config = withStyleX({
    cssExtraction: '${cssExtraction}',
    carrierCss: './app/carrier.css',
    // The flags have an effect here: the names of the files are in lower case.
    rsOptions: {
      dev: false,
      runtimeInjection: false,
      include: [/^MODULES\\//i],
      exclude: ['no-such-file', /EXCLUDED/i],
    },
  });

  export default config({
    typescript: { ignoreBuildErrors: true },
    turbopack: {
      root: path.join(__dirname, '../../../../..'),
      resolveAlias: { '@stylexjs/stylex': './stylex-runtime.js' },
    },
  });
`;

// Next.js gives the options to the loader as JSON. Only a build shows both sides.
describe.concurrent.each([
  { cssExtraction: 'postcss', marks: [] },
  // The sheet has the rules of the same modules.
  { cssExtraction: 'carrier', marks: [1] },
])('a build with the $cssExtraction setup', ({ cssExtraction, marks }) => {
  test(
    'selects modules with the regular expressions of the user',
    async () => {
      await buildProject(
        'carrier',
        { ...FILES, 'next.config.ts': configOf(cssExtraction) },
        result => {
          if (!result.succeeded) {
            throw new Error(result.output);
          }

          const page = path.join(result.projectDir, '.next', 'server', 'app', 'index.html');
          const skipped = readFileSync(page, 'utf8').match(/class="not-compiled-\d/g);

          expect(skipped).toEqual(['class="not-compiled-2', 'class="not-compiled-3']);
          expect(marksIn(emittedCss(result))).toEqual(marks);
        }
      );
    },
    BUILD_TEST_TIMEOUT
  );
});
