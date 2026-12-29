import { shouldTransformFile } from '@stylexswc/rs-compiler';
import { beforeEach, expect, test, vi } from 'vitest';

import { shouldProcessFile } from '../src/utils';

vi.mock('@stylexswc/rs-compiler', async importOriginal => {
  const actual = await importOriginal<typeof import('@stylexswc/rs-compiler')>();

  return { ...actual, shouldTransformFile: vi.fn(actual.shouldTransformFile) };
});

beforeEach(() => {
  vi.mocked(shouldTransformFile).mockClear();
});

// A bundler asks for each module of the project.
test.each([
  ['no filters', {}],
  ['empty filters', { include: [], exclude: [] }],
])('does not call the filter of the compiler with %s', (_name, filters) => {
  expect(shouldProcessFile('/project/a.tsx', { stylexPackages: [], ...filters })).toBe(true);
  expect(shouldTransformFile).not.toHaveBeenCalled();
});

test.each([
  ['include', { include: [/b\.tsx$/] }],
  ['exclude', { exclude: [/a\.tsx$/] }],
])('calls it with only %s', (_name, filters) => {
  expect(shouldProcessFile('/project/a.tsx', { stylexPackages: [], ...filters })).toBe(false);
  expect(shouldTransformFile).toHaveBeenCalledOnce();
});
