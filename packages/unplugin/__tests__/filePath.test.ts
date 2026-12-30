import { describe, expect, test } from 'vitest';

import { extensionOf, markerFileOf } from '../src/utils/filePath';

describe('the extension of a module', () => {
  test.each([
    ['/a/b.tsx', 'tsx'],
    ['/a/b.tsx?v=1.2-3', 'tsx'],
    ['/a/b.tsx?v=1', 'tsx'],
    ['/a/b.tsx?v=1.2', 'tsx'],
    ['/a/b.tsx?from=/c/d', 'tsx'],
    ['/a/b.tsx?', 'tsx'],
    ['/a b/日本語 🎨.jsx?v=0.1', 'jsx'],
    ['/a/.js', ''],
    ['', ''],
    ['?', ''],
  ])('extensionOf ignores a version in the query of %s', (id, extension) => {
    expect(extensionOf(id)).toBe(extension);
  });

  // A part of a file is a module, and its query ends with the language of the code.
  test.each([
    ['/a/App.vue', 'vue'],
    ['/a/App.vue?vue&type=script&lang.js', 'js'],
    ['/a/App.vue?vue&type=script&setup=true&lang.tsx', 'tsx'],
    ['/a/App.vue?vue&type=script&setup=true&lang.ts', 'ts'],
    ['/a/App.vue?vue&type=style&index=0&lang.module.scss', 'scss'],
    ['/a/index.html?html-proxy&index=0.js', 'js'],
    ['/a/index.html?html-proxy&inline-css&index=1.css', 'css'],
    ['/a/icon.svg?component.tsx', 'tsx'],
    ['/a/App.vue?vue&type=template&id=1.2', 'vue'],
    ['/a/App.svelte?svelte&type=style&lang.css', 'css'],
  ])('extensionOf gives the language of the part in %s', (id, extension) => {
    expect(extensionOf(id)).toBe(extension);
  });

  test('extensionOf reads a very long query', () => {
    const query = 'x=1.2&'.repeat(200_000);

    expect(extensionOf(`/a/b.tsx?${query}`)).toBe('tsx');
    expect(extensionOf(`/a/App.vue?${query}lang.ts`)).toBe('ts');
  });
});

describe('the file of a stylesheet that can have the marker', () => {
  test.each([
    ['/a/b.css', '/a/b.css'],
    ['/a/b.css?direct', '/a/b.css'],
    ['/a/b.css?v=1&direct', '/a/b.css'],
    ['/a/b.css?v=1', null],
    ['/a/b.css?inline', null],
    ['/a/b.css?direct&raw', null],
    ['/a/b.css?url', null],
    ['/a/b.js', null],
    ['/a/b.js?x=.css', null],
    ['', null],
  ])('markerFileOf gives for %s the file %s', (id, file) => {
    expect(markerFileOf(id)).toBe(file);
  });
});
