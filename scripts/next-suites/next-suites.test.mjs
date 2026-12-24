/**
 * Tests the parts that need no install: the command line, the catalog and the
 * copy. `pnpm test:next-version` runs the suites themselves.
 */

import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';

import { parseOptions } from './options.mjs';
import { copyFiles, copyWorkspace, withNextVersion } from './workspace-copy.mjs';

const REPOSITORY = path.join(import.meta.dirname, '..', '..');

void describe('parseOptions', () => {
  void it('runs each suite by default', () => {
    assert.deepEqual(parseOptions(['--next', 'latest']), {
      version: 'latest',
      suites: ['test', 'test:browser'],
      keep: false,
    });
  });

  void it('selects one suite and keeps the copy', () => {
    const { suites, keep } = parseOptions(['--next=16.4.6', '--suite=test:browser', '--keep']);

    assert.deepEqual([suites, keep], [['test:browser'], true]);
  });

  void it('refuses a missing version, a range and an unknown suite', () => {
    assert.throws(() => parseOptions([]), /--next is missing/);
    assert.throws(() => parseOptions(['--next', '^16.4.6']), /must be a version or a dist-tag/);
    assert.throws(() => parseOptions(['--next', '16', '--suite', 'x']), /test, test:browser/);
  });
});

const settings = (next = "    'next': '^16.4.5'\n") =>
  `catalogs:\n  frameworks:\n    '@nuxt/kit': '^4.6.3'\n${next}    'next-rspack': '^16.4.3'\n` +
  "    'react': '^19.3.1'\n\n  peers:\n    'next': '>=15.0.0'\n";

void describe('withNextVersion', () => {
  void it('changes Next.js and its Rspack package, and not the peer range', () => {
    assert.equal(
      withNextVersion(settings(), '16.4.6'),
      settings()
        .replace("'next': '^16.4.5'", "'next': '16.4.6'")
        .replace("'next-rspack': '^16.4.3'", "'next-rspack': '16.4.6'")
    );
  });

  void it('stops if the catalog has no entry to change', () => {
    assert.throws(() => withNextVersion(settings(''), 'latest'), /no entry for next\b/);
    assert.throws(() => withNextVersion('catalogs:\n', 'latest'), /no entry for next\b/);
  });

  void it('finds the entries in the catalog of this repository', () => {
    const text = readFileSync(path.join(REPOSITORY, 'pnpm-workspace.yaml'), 'utf8');
    const changed = withNextVersion(text, 'latest').split('\n');

    assert.deepEqual(
      changed.filter((line, index) => line !== text.split('\n')[index]),
      ["    'next': 'latest'", "    'next-rspack': 'latest'"]
    );
  });
});

void describe('the copy', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'next-suites-'));

  after(() => rmSync(root, { recursive: true, force: true }));

  void it('keeps a link as a link, and ignores a file that is deleted on the disk', () => {
    const source = path.join(root, 'source');
    const target = path.join(root, 'target');

    mkdirSync(path.join(source, 'a b'), { recursive: true });
    writeFileSync(path.join(source, 'a b', 'é.txt'), 'text');
    symlinkSync('a b/é.txt', path.join(source, 'link'));

    copyFiles(source, target, ['a b/é.txt', 'link', 'deleted.txt']);

    assert.equal(readFileSync(path.join(target, 'a b', 'é.txt'), 'utf8'), 'text');
    assert.equal(readlinkSync(path.join(target, 'link')), 'a b/é.txt');
    assert.equal(existsSync(path.join(target, 'deleted.txt')), false);
  });

  void it('has the source files and the settings, and no installed package', () => {
    const target = path.join(root, 'workspace');

    copyWorkspace(REPOSITORY, target, 'latest');

    assert.match(
      readFileSync(path.join(target, 'pnpm-workspace.yaml'), 'utf8'),
      /'next': 'latest'/
    );
    assert.ok(existsSync(path.join(target, 'packages/nextjs-plugin/__tests__/build-project.ts')));
    assert.equal(existsSync(path.join(target, 'node_modules')), false);
    assert.equal(existsSync(path.join(target, '.scratch')), false);
  });
});
