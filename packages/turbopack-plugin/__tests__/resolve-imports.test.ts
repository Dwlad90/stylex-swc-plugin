import { readFileSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from 'vitest';

import { COMPILER_RESOLVE_OPTIONS } from '../src/resolve-imports';

const RESOLVER_SOURCE = path.join(
  __dirname,
  '../../../crates/stylex-path-resolver/src/resolvers/mod.rs'
);

// The compiler does not export its options, so the copy in this package is checked with the
// source. If they differ, the sheet and the code can use different token files.
test('the search for a token file has the options of the compiler', () => {
  const [, options = ''] =
    /static RESOLVER\b.*?ResolveOptions \{(.*?)\n {2}\};/s.exec(
      readFileSync(RESOLVER_SOURCE, 'utf8')
    ) ?? [];
  const fields = Array.from(options.matchAll(/^ {4}(\w+):/gm), ([, name]) => name);
  const [, conditions = ''] = /condition_names: vec!\[(.*?)\]/s.exec(options) ?? [];

  // A field that is not here has its default: `main` only, and no `browser` map.
  expect(fields).toEqual(['extensions', 'condition_names', 'symlinks']);
  // `default` always matches in Turbopack.
  expect(Array.from(conditions.matchAll(/"(\w+)"/g), ([, name]) => name)).toEqual([
    ...(COMPILER_RESOLVE_OPTIONS?.conditionNames ?? []),
    'default',
  ]);
  expect(COMPILER_RESOLVE_OPTIONS).toMatchObject({ mainFields: ['main'], aliasFields: [] });
});
