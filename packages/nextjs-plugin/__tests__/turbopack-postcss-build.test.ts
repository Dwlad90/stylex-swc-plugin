import { beforeAll, describe, expect, test } from 'vitest';

import { BUILD_TEST_TIMEOUT, buildAndCountRuns, loadersOf } from './build-project';
import type { LoaderRun } from './build-project';

const ESM = "import * as stylex from '@stylexjs/stylex';\nexport const v = stylex;";
const TOKENS =
  "import * as stylex from '@stylexjs/stylex';\nexport const v = stylex.defineVars({ ink: 'red' });";
const COMMON_JS = "exports.v = 'stylex';";

/** Each module has a user rule of a different form. See `postcss.config.ts`. */
const MODULES = {
  'only-rule.cts': COMMON_JS,
  'no-user-rule.tsx': ESM,
  'before.js': ESM,
  'after.js': ESM,
  'typed.tsx': ESM,
  'one-rule.js': ESM,
  'failed-condition.jsx': ESM,
  'conditions-match.mjs': ESM,
  'conditions-fail.cjs': COMMON_JS,
  'short-forms.ts': ESM,
  'with-type.mts': ESM,
};

/** The loaders of the user that run on each module, in order. */
const USER_LOADERS: Record<keyof typeof MODULES, string[]> = {
  'only-rule.cts': ['user'],
  'no-user-rule.tsx': [],
  'before.js': ['user-a', 'user'],
  'after.js': ['user', 'user-b'],
  'typed.tsx': ['user'],
  'one-rule.js': ['user'],
  'failed-condition.jsx': [],
  'conditions-match.mjs': ['user-a', 'user-b'],
  'conditions-fail.cjs': [],
  'short-forms.ts': ['user-a', 'user-b'],
  'with-type.mts': ['user-a'],
};

// Turbopack applies every rule that matches. Only a build shows the result.
describe.concurrent.each([
  { loaderOrder: 'first', withStyleX: (user: string[]) => ['stylex', ...user] },
  { loaderOrder: 'last', withStyleX: (user: string[]) => [...user, 'stylex'] },
])('a build with loaderOrder $loaderOrder', ({ loaderOrder, withStyleX }) => {
  let runs: LoaderRun[];

  beforeAll(async () => {
    runs = await buildAndCountRuns(
      `import config from './postcss.config';\nexport default config('${loaderOrder}');`,
      {
        ...MODULES,
        'renamed.tsx': ESM,
        'renamed.txt': ESM,
        'tokens.stylex.tsx': TOKENS,
      }
    );
  }, BUILD_TEST_TIMEOUT);

  test.each(Object.entries(USER_LOADERS))('runs StyleX one time on %s', (name, userLoaders) => {
    expect(loadersOf(runs, name)).toEqual(withStyleX(userLoaders));
  });

  // `as` makes a new module, `renamed.tsx.js`, which the rules for `.js` match. The loader of
  // the user must not run again on it.
  test.each(['renamed.tsx', 'renamed.txt'])('runs StyleX on the new module of %s', name => {
    const readsSource = loaderOrder === 'first' && name === 'renamed.tsx';

    expect(loadersOf(runs, name)).toEqual(readsSource ? ['stylex', 'user-a'] : ['user-a']);
    expect(loadersOf(runs, `${name}.js`)).toEqual(withStyleX(['user']));
  });

  // The names of the variables come from the path. StyleX refuses `tokens.stylex.tsx.js`.
  test('runs StyleX on a token file before the file gets a new name', () => {
    expect(loadersOf(runs, 'tokens.stylex.tsx')).toEqual(withStyleX(['user-a']));
    expect(loadersOf(runs, 'tokens.stylex.tsx.js')).toEqual(withStyleX(['user']));
  });
});
