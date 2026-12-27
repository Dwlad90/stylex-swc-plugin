import assert from 'node:assert/strict';
import { existsSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { run } from './process.mjs';

void describe('createWorkDir', () => {
  const module = JSON.stringify(path.join(import.meta.dirname, 'work-dir.mjs'));

  /** Makes a directory in a different process, which then ends in the way of `ending`. */
  async function makeIn(options, ending = '') {
    const script = [
      "const { pathToFileURL } = require('node:url');",
      `import(pathToFileURL(${module})).then(({ createWorkDir }) => {`,
      `  const dir = createWorkDir('work-dir-test-', ${JSON.stringify(options)});`,
      "  require('node:fs').writeFileSync(require('node:path').join(dir, 'file'), 'x');",
      '  console.log(`DIR=${dir}`);',
      `  ${ending}`,
      '});',
    ].join('\n');
    const { code, output } = await run(process.execPath, ['-e', script], { timeoutMs: 30_000 });
    const dir = /^DIR=(.+)$/m.exec(output)?.[1] ?? '';

    assert.notEqual(dir, '', output);

    return { code, output, dir };
  }

  for (const [name, ending, expected] of [
    ['a usual end', '', 0],
    ['an error', "throw new Error('failed');", 1],
    ['process.exit', 'process.exit(7);', 7],
  ]) {
    void it(`removes the directory after ${name}, and keeps the exit code`, async () => {
      const { code, dir } = await makeIn({ kept: 'Kept in' }, ending);

      assert.equal(code, expected);
      assert.equal(existsSync(dir), false);
    });
  }

  void it('keeps the directory and gives its path when asked', async () => {
    const { code, output, dir } = await makeIn({ keep: true, kept: 'The files are in' });

    assert.equal(code, 0);
    assert.ok(output.includes(`The files are in ${dir}`));
    assert.equal(readFileSync(path.join(dir, 'file'), 'utf8'), 'x');
    rmSync(dir, { recursive: true });
  });

  void it('gives a path that has no link', async () => {
    const { dir } = await makeIn({ kept: 'Kept in' });

    assert.equal(path.dirname(dir), realpathSync.native(tmpdir()));
  });
});
