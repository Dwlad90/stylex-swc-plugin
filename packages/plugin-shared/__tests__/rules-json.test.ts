import { describe, expect, test } from 'vitest';

import { writeConstantAsText } from '../src/rules-json';

const written = (value: unknown): unknown =>
  JSON.parse(JSON.stringify({ constKey: 'max', constVal: value }, writeConstantAsText));

describe('a constant in JSON', () => {
  test.each([
    [Infinity, 'Infinity'],
    [-Infinity, '-Infinity'],
    [Number.NaN, 'NaN'],
  ])('keeps %s as its text', (value, text) => {
    expect(written(value)).toEqual({ constKey: 'max', constVal: text });
  });

  test.each([0, 1.5, 1e21, 'red', 'Infinity', ''])('does not change %j', value => {
    expect(written(value)).toEqual({ constKey: 'max', constVal: value });
  });

  test('does not change a different field', () => {
    expect(JSON.stringify({ priority: Infinity }, writeConstantAsText)).toBe('{"priority":null}');
  });
});
