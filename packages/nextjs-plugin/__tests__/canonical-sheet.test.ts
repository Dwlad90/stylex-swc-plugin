import { describe, expect, test } from 'vitest';

import { layersOf, rulesOf } from './canonical-sheet';

describe('rulesOf', () => {
  test('gives the same rules for two forms of one sheet', () => {
    expect(rulesOf('.b, .a { color: blue }\n::view-transition-group(*.x) { top: 0.50px }')).toEqual(
      rulesOf('.a,.b{color:#00f}::view-transition-group(.x){top:.5px}')
    );
  });

  test('gives the conditions of a nested rule', () => {
    expect(rulesOf('@layer a{@media print{.x{top:0}}}')).toEqual([
      '@layer a > @media print > .x { top:0 }',
    ]);
  });

  test.each([
    ['the order of two rules', '.a:active{top:0}.a:hover{top:1px}'],
    ['an absent rule', '.a:hover{top:1px}'],
    ['a different value', '.a:hover{top:2px}.a:active{top:0}'],
    ['a different specificity', '.a:hover:not(#\\#){top:1px}.a:active{top:0}'],
    ['an important value', '.a:hover{top:1px!important}.a:active{top:0}'],
    ['a layer', '@layer a{.a:hover{top:1px}.a:active{top:0}}'],
  ])('shows a difference in %s', (_name, css) => {
    expect(rulesOf(css)).not.toEqual(rulesOf('.a:hover{top:1px}.a:active{top:0}'));
  });

  test('gives no rules for an empty sheet', () => {
    expect(rulesOf('')).toEqual([]);
  });
});

test('layersOf gives each layer one time, in the order of its first use', () => {
  expect(layersOf('@layer b, a;@layer a{.x{top:0}}@layer c{.x{top:0}}@layer b{}')).toEqual([
    'b',
    'a',
    'c',
  ]);
});
