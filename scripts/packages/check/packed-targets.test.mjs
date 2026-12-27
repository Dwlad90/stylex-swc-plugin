/** Tests the check that a package ships each file that its `package.json` names. */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';

import { absentTargets } from './packed-targets.mjs';

const CHECK = path.join(import.meta.dirname, 'packed-targets.mjs');

const conditions = name => ({ types: `./dist/${name}.d.ts`, import: `./dist/${name}.js` });

void describe('absentTargets', () => {
  void it('accepts a manifest whose targets are all in the package', () => {
    const manifest = {
      main: 'dist/index.js',
      types: './dist/index.d.ts',
      bin: { tool: 'dist/index.js' },
      exports: {
        '.': conditions('index'),
        './stylex.css': './dist/stylex.css',
        './package.json': './package.json',
      },
    };

    assert.deepEqual(
      absentTargets(manifest, [
        'package.json',
        'dist/index.js',
        'dist/index.d.ts',
        'dist/stylex.css',
      ]),
      []
    );
  });

  void it('names each absent file with its place in the manifest', () => {
    const manifest = {
      main: 'dist/index.js',
      module: './dist/index.mjs',
      types: './dist/index.d.ts',
      typings: './dist/old.d.ts',
      bin: { tool: './bin/tool.js' },
      exports: {
        '.': { import: conditions('index'), require: { default: './dist/index.cjs' } },
        './stylex.css': './dist/stylex.css',
      },
    };

    assert.deepEqual(absentTargets(manifest, ['package.json', 'dist/index.js']), [
      'module: ./dist/index.mjs',
      'types: ./dist/index.d.ts',
      'typings: ./dist/old.d.ts',
      'bin > tool: ./bin/tool.js',
      'exports > . > import > types: ./dist/index.d.ts',
      'exports > . > require > default: ./dist/index.cjs',
      'exports > ./stylex.css: ./dist/stylex.css',
    ]);
  });

  void it('reads the short forms of `exports` and `bin`', () => {
    assert.deepEqual(absentTargets({ exports: './a.js', bin: 'b.js' }, []), [
      'bin: b.js',
      'exports: ./a.js',
    ]);
    assert.deepEqual(absentTargets({ exports: ['./a.js', './b.js'] }, ['a.js']), [
      'exports > 1: ./b.js',
    ]);
  });

  void it('needs one file or more for a pattern', () => {
    const manifest = { exports: { './locale/*': './dist/locale/*.js', './x/*': './x+y/*.js' } };

    assert.deepEqual(absentTargets(manifest, ['dist/locale/deep/en.js', 'xxy/a.js']), [
      'exports > ./x/*: ./x+y/*.js',
    ]);
  });

  void it('ignores a closed subpath and a manifest with no entries', () => {
    assert.deepEqual(absentTargets({ exports: { './internal/*': null } }, []), []);
    assert.deepEqual(absentTargets({}, []), []);
  });
});

void describe('the check of a package', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'packed-targets-'));
  let count = 0;

  after(() => rmSync(root, { recursive: true, force: true }));

  /** Writes a package with the given files, and runs the check in it. */
  const checkPackage = (manifest, files) => {
    const cwd = path.join(root, `package-${count++}`);

    mkdirSync(path.join(cwd, 'dist'), { recursive: true });
    for (const file of files) writeFileSync(path.join(cwd, file), '');
    writeFileSync(
      path.join(cwd, 'package.json'),
      JSON.stringify({ name: '@scope/ui', version: '1.0.0', files: ['dist'], ...manifest })
    );

    return { cwd, ...spawnSync(process.execPath, [CHECK], { cwd, encoding: 'utf8' }) };
  };

  const manifest = { exports: { '.': './dist/index.js', './stylex.css': './dist/stylex.css' } };

  void it('passes a complete package, and starts no script of the package', () => {
    const { cwd, status, stderr } = checkPackage(
      { ...manifest, scripts: { prepack: "node -e \"fs.writeFileSync('ran', '')\"" } },
      ['dist/index.js', 'dist/stylex.css']
    );

    assert.equal(status, 0, stderr);
    assert.equal(existsSync(path.join(cwd, 'ran')), false);
  });

  void it('fails if the stylesheet is absent', () => {
    const { status, stderr } = checkPackage(manifest, ['dist/index.js']);

    assert.equal(status, 1);
    assert.equal(
      stderr,
      '@scope/ui does not ship these files that its package.json names:\n' +
        '  - exports > ./stylex.css: ./dist/stylex.css\n'
    );
  });

  void it('fails if `files` leaves out a file that is on the disk', () => {
    const { status, stderr } = checkPackage({ ...manifest, files: ['dist/*.js'] }, [
      'dist/index.js',
      'dist/stylex.css',
    ]);

    assert.equal(status, 1);
    assert.match(stderr, /dist\/stylex\.css/);
  });

  void it('does not check a private package', () => {
    assert.equal(checkPackage({ ...manifest, private: true }, []).status, 0);
  });
});
