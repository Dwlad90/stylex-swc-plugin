import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { writeProject } from './project-files.mjs';

void describe('writeProject', () => {
  let root;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'project-files-'));
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  void it('makes the directory and the directories of the files', () => {
    const dir = path.join(root, 'new', 'project');

    writeProject(dir, { 'app/deep/page.js': 'page', 'empty.js': '' });

    assert.equal(readFileSync(path.join(dir, 'app', 'deep', 'page.js'), 'utf8'), 'page');
    assert.equal(readFileSync(path.join(dir, 'empty.js'), 'utf8'), '');
  });

  void it('leaves no file of the project before it', () => {
    const dir = path.join(root, 'project');

    writeProject(dir, { 'old/page.js': 'old', 'kept.js': 'old' });
    writeProject(dir, { 'kept.js': 'new' });

    assert.equal(existsSync(path.join(dir, 'old')), false);
    assert.equal(readFileSync(path.join(dir, 'kept.js'), 'utf8'), 'new');
  });
});
