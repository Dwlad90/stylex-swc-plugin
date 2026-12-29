import { runInNewContext } from 'node:vm';

import { describe, expect, test } from 'vitest';

import { writeOptionsAsText } from '../src/options-text';

const SHARED = { size: 1 };
const OTHER = { size: 1 };

describe('writeOptionsAsText', () => {
  test.each<[name: string, first: unknown, second: unknown]>([
    ['a function', { env: { wrap: () => 1 } }, { env: { wrap: () => 2 } }],
    ['a regular expression', { include: [/a/] }, { include: [/a/i] }],
    [
      'a regular expression of another realm',
      { include: [runInNewContext('/a/')] },
      { include: [runInNewContext('/b/')] },
    ],
    ['a BigInt', { size: 1n }, { size: 2n }],
    ['a value that occurs two times', { a: [1], b: [1] }, { a: [1], b: [2] }],
    ['an expression to its text', { include: [/x/] }, { include: ['/x/'] }],
    ['a function to its text', { wrap: () => 1 }, { wrap: '() => 1' }],
    ['a BigInt to a number', { size: 1n }, { size: 1 }],
    ['NaN to Infinity', { size: Number.NaN }, { size: Infinity }],
    ['Infinity to null', { size: Infinity }, { size: null }],
    ['a Map', { env: new Map([['a', 1]]) }, { env: new Map([['a', 2]]) }],
    ['a Map to an object', { env: new Map() }, { env: {} }],
    ['a Set', { env: new Set(['a']) }, { env: new Set(['b']) }],
    ['the shared object', { a: SHARED, b: OTHER, c: SHARED }, { a: SHARED, b: OTHER, c: OTHER }],
  ])('gives a different text for a change of %s', (_name, first, second) => {
    expect(writeOptionsAsText(first)).not.toBe(writeOptionsAsText(second));
  });

  test('gives the same text for equal options', () => {
    const options = () => ({ include: [/a/g], env: { wrap: (value: string) => `${value}!` } });

    expect(writeOptionsAsText(options())).toBe(writeOptionsAsText(options()));
  });

  test('ends at a cycle, also in a Map', () => {
    const cycle: Record<string, unknown> = {};

    cycle.self = { cycle, map: new Map([['cycle', cycle]]) };

    expect(writeOptionsAsText(cycle)).toBe(writeOptionsAsText(cycle));
  });

  // Written one time for each path to it, the last object would occur 2 ** 60 times.
  test('writes an object with many paths to it one time', () => {
    let node: Record<string, unknown> = { size: 1 };

    for (let depth = 0; depth < 60; depth += 1) {
      node = { left: node, right: node };
    }

    expect(writeOptionsAsText(node).length).toBeLessThan(10_000);
  });

  test('writes a very large option', () => {
    const variables = Object.fromEntries(
      Array.from({ length: 50_000 }, (_value, index) => [`--x${index}`, String(index)])
    );

    expect(JSON.parse(writeOptionsAsText({ variables }))).toEqual({ variables });
  });
});
