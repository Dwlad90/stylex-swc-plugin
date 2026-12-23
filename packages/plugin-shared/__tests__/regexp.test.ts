import { runInNewContext } from 'node:vm';

import { describe, expect, test } from 'vitest';

import { restoreRegExp, writeRegExpAsJson } from '../src/regexp';

/** What a loader gets after its options were JSON text. */
const throughJson = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(value, writeRegExpAsJson));

describe('a pattern that goes through JSON', () => {
  test.each([
    /app\/.*\.tsx$/,
    /\.TEST\./i,
    /node_modules(?!\/@acme\/ui)/,
    /["'\\\n\u2028]/gimsuy,
    // The TypeScript target of this package has no `v` flag in a literal.
    new RegExp('[\\p{L}--[a-z]]', 'v'),
    // An empty pattern has the source `(?:)`.
    new RegExp(''),
  ])('is the same regular expression: %s', pattern => {
    expect(restoreRegExp(throughJson(pattern))).toEqual(pattern);
  });

  test('is found when a different realm made the regular expression', () => {
    const pattern = runInNewContext('/a/i') as RegExp;

    expect(restoreRegExp(throughJson(pattern))).toEqual(/a/i);
  });

  test('keeps a glob, also one that looks like a regular expression', () => {
    expect(restoreRegExp(throughJson('/a/i'))).toBe('/a/i');
  });

  test('does not change other values', () => {
    const value = { list: [1, 'a', null, { b: true }] };

    expect(throughJson(value)).toEqual(value);
  });

  test('needs no flags', () => {
    expect(restoreRegExp({ source: 'a' })).toEqual(/a/);
  });

  // The compiler ignores a pattern that is not a string and not a RegExp.
  test.each([[null], [undefined], [1], [{}], [{ source: 1 }]])('leaves %j as it is', value => {
    expect(restoreRegExp(value)).toBe(value);
  });

  test('gives the error of the engine for a bad pattern', () => {
    expect(() => restoreRegExp({ source: '(' })).toThrow(/Invalid regular expression/);
  });
});
