// The import list as a caller of the built addon reads it. Which specifiers
// are in the list is pinned in Rust, in `src/utils/tests/imports_tests.rs`. These
// tests hold only what the boundary decides: that the field reaches
// JavaScript, that it describes the source and not the emitted code, and what
// the wrapper answers for a file that it does not compile.
import { describe, expect, test } from 'vitest';

import { transform } from '../dist/index.js';
import type { StyleXOptions } from '../dist/index.js';

function importsOf(code: string, options: StyleXOptions = {}, filename = '/abs/path/page.tsx') {
  return transform(filename, code, {
    unstable_moduleResolution: { type: 'commonJS' },
    ...options,
  }).imports;
}

describe('the import list of a transform result', () => {
  test('has the static, re-exported and dynamic imports in source order', () => {
    const code = `
      import * as stylex from '@stylexjs/stylex';
      import type { Props } from './types';
      import { Unused } from './only-a-type';
      import './side-effect';
      export { Button } from './button';
      export const styles = stylex.create({ root: { color: 'red' } });
      export const load = (name: string) => [import('./lazy'), import(name)];
      export const read = (value: Unused): Props => value;
    `;

    expect(importsOf(code)).toStrictEqual([
      '@stylexjs/stylex',
      './side-effect',
      './button',
      './lazy',
    ]);
  });

  test('is there for a module that does not use StyleX', () => {
    expect(importsOf(`export * from './theme';`)).toStrictEqual(['./theme']);
  });

  test('is empty for a module that imports nothing', () => {
    expect(importsOf('export const x = 1;')).toStrictEqual([]);
  });

  test('does not have an import that the StyleX transform adds', () => {
    const code = `
      import * as stylex from '@stylexjs/stylex';
      export const styles = stylex.create({ root: { color: 'red' } });
    `;
    const options = {
      runtimeInjection: '@acme/inject',
      unstable_moduleResolution: { type: 'commonJS' },
    } as const;
    const result = transform('/abs/path/page.tsx', code, options);

    expect(result.code).toContain('@acme/inject');
    expect(result.imports).toStrictEqual(['@stylexjs/stylex']);
  });

  // The compiler does not parse such a file, so an empty list would tell the
  // caller that the file imports nothing.
  test('is absent for a file that `include` or `exclude` skips', () => {
    const result = transform('/abs/path/page.tsx', `import './theme';`, { exclude: [/page/] });

    expect(result.imports).toBeUndefined();
    expect(result).not.toHaveProperty('imports');
  });
});
