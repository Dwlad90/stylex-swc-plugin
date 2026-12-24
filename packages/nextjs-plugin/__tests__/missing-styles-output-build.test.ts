import { expect, test } from 'vitest';

import type { Settings } from './__fixtures__/carrier/next.config';
import { BUILD_TEST_TIMEOUT, assertBuilt, buildProject } from './build-project';
import { PAGES_APP, emittedCss, styled, marksIn } from './carrier-project';
import {
  CARRIER_LAYOUT,
  COMPUTED_ROUTE,
  FILES,
  NOT_IN_SHEET,
  NO_SHEET,
  PLAIN_LAYOUT,
  WIDGETS,
  change,
  expectMissing,
  settings,
} from './missing-styles-project';

const NO_SHEET_ON_PAGES = 'use StyleX and do not have the stylesheet';

/** The names in the lists of the output. */
const listed = (output: string): Set<string | undefined> =>
  new Set(Array.from(output.matchAll(/^ {2}- (.+)$/gm), ([, name]) => name));

test(
  'a page that uses styles and does not have the stylesheet gives a warning',
  async () => {
    const files = {
      'app/(good)/layout.js': CARRIER_LAYOUT,
      'app/(good)/page.js': styled(1),
      'app/(bad)/layout.js': PLAIN_LAYOUT,
      'app/(bad)/server/page.js': styled(2),
      'app/(bad)/client/page.js': styled(3, [], "'use client';"),
      'app/(bad)/edge/page.js': `export const runtime = 'edge';\n${styled(4)}`,
      'app/(bad)/lazy/page.js': [
        "'use client';",
        "import dynamic from 'next/dynamic';",
        "const Lazy = dynamic(() => import('../../../modules/lazy'));",
        'export default function P() { return <Lazy />; }',
      ].join('\n'),
      // These pages have no styles, so they do not need the stylesheet.
      'app/(bad)/plain/page.js': 'export default () => <p>text</p>;',
      'app/api/route.js': "export const GET = () => new Response('');",
      'modules/lazy.js': styled(5),
      'pages/legacy/[id].js': styled(6),
    };
    const BAD_PAGES = [
      'app/(bad)/client/page',
      'app/(bad)/edge/page',
      'app/(bad)/lazy/page',
      'app/(bad)/server/page',
      'pages/legacy/[id]',
    ];

    await buildProject('carrier', files, async cold => {
      for (const result of [cold, await cold.rebuild()]) {
        assertBuilt(result);
        expect(result.output).toContain(NO_SHEET_ON_PAGES);
        expect(listed(result.output)).toEqual(new Set(BAD_PAGES));
      }

      const corrected = await change(cold, {
        'app/(bad)/layout.js': CARRIER_LAYOUT,
        'pages/_app.js': PAGES_APP,
      });

      assertBuilt(corrected);
      expect(corrected.output).not.toContain(NO_SHEET_ON_PAGES);
    });
  },
  3 * BUILD_TEST_TIMEOUT
);

test(
  'an output that Next.js does not clean gives no error for a removed module',
  async () => {
    const kept = { cleanDistDir: false };

    await buildProject('carrier', { ...FILES, ...settings(kept) }, async first => {
      expectMissing(first, WIDGETS);

      // The scripts of the first build stay in the output.
      const second = await change(first, { 'app/page.js': styled(4) });

      assertBuilt(second);
      expect(second.output).not.toContain(NOT_IN_SHEET);
      // The stylesheet of the second build stays too, and must not hide the module.
      expectMissing(await change(first, { 'app/page.js': COMPUTED_ROUTE }), WIDGETS);
    });
  },
  3 * BUILD_TEST_TIMEOUT
);

test.each<[string, Settings, string]>([
  ['the standalone output', { output: 'standalone' }, ''],
  ['a page with the edge runtime', {}, "export const runtime = 'edge';\n"],
])(
  'the check finds a module in %s',
  async (_name, options, head) => {
    const files = { ...FILES, 'app/page.js': `${head}${COMPUTED_ROUTE}`, ...settings(options) };

    await buildProject('carrier', files, async first => {
      expectMissing(first, WIDGETS);

      const corrected = await change(
        first,
        settings({ ...options, extractionRoots: ['modules/widgets/*'] })
      );

      assertBuilt(corrected);
      expect(marksIn(emittedCss(corrected))).toEqual([1, 2, 3]);
    });
  },
  2 * BUILD_TEST_TIMEOUT
);

test(
  'an older build with an empty sheet does not hide that no module imports the carrier',
  async () => {
    // Without `app/carrier.css`, the fixture has the carrier of the package, which is empty.
    const { 'app/styled/page.js': _styledPage, 'app/carrier.css': _carrier, ...others } = FILES;
    const files = { ...others, 'app/layout.js': CARRIER_LAYOUT };

    await buildProject('carrier', files, async first => {
      // The carrier has no rule, but a layout imports it.
      expectMissing(first, WIDGETS);

      const second = await change(first, { 'app/layout.js': PLAIN_LAYOUT });

      expect(second.output).toContain(NO_SHEET);
      expect(second.succeeded).toBe(false);
    });
  },
  2 * BUILD_TEST_TIMEOUT
);
