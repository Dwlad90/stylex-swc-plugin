import type { StyleXRule } from '@stylexswc/rs-compiler';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import createReplacedRules, { KEEP_REPLACED_RULES_MS } from '../src/utils/replacedRules';

const rule = (name: string, ltr = `.${name}{color:red}`): StyleXRule => [name, { ltr }, 3000];

const namesIn = (rules: Record<string, StyleXRule[]> | null): string[] =>
  Object.values(rules ?? {}).flatMap(own => own.map(([name]) => name));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the replaced rules', () => {
  test('gives nothing if there was no edit', () => {
    expect(createReplacedRules(() => {}).addTo({ a: [rule('x1')] })).toBeNull();
  });

  test('adds each old rule one time and does not change the current rules', () => {
    const replaced = createReplacedRules(() => {});
    const rules = { a: [rule('x2')] };

    replaced.keep('a', [rule('x1'), rule('x2')]);
    replaced.keep('a', [rule('x1')]);
    replaced.release('a');
    replaced.keep('b', [rule('x1')]);

    expect(namesIn(replaced.addTo(rules)).toSorted()).toEqual(['x1', 'x2']);
    expect(namesIn(rules)).toEqual(['x2']);
  });

  test.each([
    ['a class', rule('x1'), true],
    ['a class in a media query', rule('x1', '@media print{.x1.x1{color:red}}'), true],
    ['a theme in a media query', rule('x1-m', '@media print{.x1, .x1:root{--v:red;}}'), true],
    ['a theme', rule('x1', '.x1, .x1:root{--v:red;}'), true],
    ['a constant', ['x1', { constKey: 'x1', constVal: '9px', ltr: '' }, 0] as StyleXRule, true],
    ['variables of the page', rule('x1', ':root, .x1{--v:red;}'), false],
    ['variables in a media query', rule('x1-m', '@media print{:root, .x1{--v:red;}}'), false],
    [
      'the type of a variable',
      rule('--x1', '@property --x1 { syntax: "<color>"; inherits: true; initial-value: red }'),
      false,
    ],
    ['a keyframe', rule('x1-B', '@keyframes x1-B{from{opacity:0;}}'), true],
  ])('knows if it can keep the old rule of %s', (_name, old, isKept) => {
    const replaced = createReplacedRules(() => {});

    replaced.keep('a', [old]);

    expect(namesIn(replaced.addTo({}))).toEqual(isKept ? [old[0]] : []);
  });

  // The page can be closed, and each edit then adds rules that no browser needs.
  test('keeps the rules that the browser has and the ones before the last edit', () => {
    const replaced = createReplacedRules(() => {});

    for (let edit = 0; edit < 1000; edit += 1) replaced.keep('a', [rule(`x${edit}`)]);

    expect(namesIn(replaced.addTo({}))).toEqual(['x0', 'x999']);
  });

  test('keeps the old rules of all edits until their module is released', async () => {
    const onDrop = vi.fn<() => void>();
    const replaced = createReplacedRules(onDrop);

    replaced.keep('a', [rule('x1')]);
    replaced.keep('a', []);
    replaced.keep('a', [rule('x2')]);
    replaced.keep('b', [rule('x3')]);
    await vi.advanceTimersByTimeAsync(KEEP_REPLACED_RULES_MS * 10);

    expect(namesIn(replaced.addTo({}))).toEqual(['x1', 'x2', 'x3']);
    expect(onDrop).not.toHaveBeenCalled();

    replaced.release('a');
    replaced.release('unknown');
    await vi.advanceTimersByTimeAsync(KEEP_REPLACED_RULES_MS);

    expect(namesIn(replaced.addTo({}))).toEqual(['x3']);
    expect(onDrop).toHaveBeenCalledOnce();
  });

  test('drops all released rules one time, a full period after the last release', async () => {
    const onDrop = vi.fn<() => void>();
    const replaced = createReplacedRules(onDrop);

    replaced.keep('a', [rule('x1')]);
    replaced.release('a');
    await vi.advanceTimersByTimeAsync(KEEP_REPLACED_RULES_MS - 1);
    replaced.keep('b', [rule('x2')]);
    replaced.release('b');
    await vi.advanceTimersByTimeAsync(KEEP_REPLACED_RULES_MS - 1);

    expect(namesIn(replaced.addTo({}))).toEqual(['x1', 'x2']);
    expect(onDrop).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);

    expect(replaced.addTo({})).toBeNull();
    expect(onDrop).toHaveBeenCalledOnce();
  });

  // A call with this many arguments is more than the stack can hold.
  test('releases the rules of a very large module', () => {
    const replaced = createReplacedRules(() => {});
    const rules = Array.from({ length: 200_000 }, (_, index) => rule(`x${index}`));

    replaced.keep('a', rules);
    replaced.release('a');

    const names = namesIn(replaced.addTo({}));

    expect(names).toHaveLength(200_000);
    expect(names.at(-1)).toBe('x199999');
  });

  test('drops nothing later if all rules are cleared', async () => {
    const onDrop = vi.fn<() => void>();
    const replaced = createReplacedRules(onDrop);

    replaced.keep('a', [rule('x1')]);
    replaced.release('a');
    replaced.keep('b', [rule('x2')]);
    replaced.clear();
    await vi.advanceTimersByTimeAsync(KEEP_REPLACED_RULES_MS * 2);

    expect(replaced.addTo({})).toBeNull();
    expect(onDrop).not.toHaveBeenCalled();
  });
});
