import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';

import { quoteArguments } from './pnpm.mjs';
import { hasEnded, run, runPnpm, start, stop } from './process.mjs';

/** Signal 0 sends nothing. It only asks if the process exists. */
const isAlive = pid => {
  try {
    return process.kill(pid, 0);
  } catch (error) {
    if (error.code === 'ESRCH') return false;
    throw error;
  }
};

void describe('run', () => {
  void it('returns the exit code and both output streams', async () => {
    const script = 'console.log("out"); console.error("err"); process.exitCode = 3';
    const { code, output } = await run(process.execPath, ['-e', script], { timeoutMs: 30_000 });

    assert.equal(code, 3);
    assert.match(output, /out/);
    assert.match(output, /err/);
  });

  void it('stops a command that does not end, and says so', async () => {
    const script = 'setInterval(() => {}, 1000)';
    const { code, timedOut, output } = await run(process.execPath, ['-e', script], {
      timeoutMs: 200,
    });

    assert.notEqual(code, 0);
    assert.equal(timedOut, true);
    assert.match(output, /was stopped after 200 ms/);
  });

  void it('stops the processes that the command started', async () => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), 'probe-run-')), 'pid');
    const child = `require('node:fs').writeFileSync(${JSON.stringify(file)}, String(process.pid)); setInterval(() => {}, 1000)`;
    const script = `require('node:child_process').spawn(process.execPath, ['-e', ${JSON.stringify(child)}], { stdio: 'inherit' }); setInterval(() => {}, 1000)`;

    await run(process.execPath, ['-e', script], { timeoutMs: 1_500 });

    const pid = Number(readFileSync(file, 'utf8'));

    rmSync(path.dirname(file), { recursive: true });

    // The system can need a moment to remove a process that was killed.
    const deadline = Date.now() + 5_000;

    while (isAlive(pid) && Date.now() < deadline) await sleep(20);
    assert.equal(isAlive(pid), false);
  });

  // A timer with no time ends after 1 ms.
  for (const timeoutMs of [undefined, 0, -1, Number.NaN, Infinity, '100']) {
    void it(`refuses the time limit ${String(timeoutMs)}, and starts no command`, async () => {
      const file = path.join(mkdtempSync(path.join(tmpdir(), 'probe-run-')), 'started');
      const script = `require('node:fs').writeFileSync(${JSON.stringify(file)}, '')`;

      await assert.rejects(
        run(process.execPath, ['-e', script], { timeoutMs }),
        /timeoutMs must be a positive number/
      );
      await sleep(100);
      assert.equal(existsSync(file), false);
      rmSync(path.dirname(file), { recursive: true });
    });
  }

  void it('puts quotes around an argument that a shell would split', () => {
    assert.deepEqual(quoteArguments(['pack', '--out', 'C:\\My Files\\a&b\\x.tgz', 'next@16']), [
      'pack',
      '--out',
      '"C:\\My Files\\a&b\\x.tgz"',
      'next@16',
    ]);
  });

  void it('puts quotes around each argument with a character that cmd reads', () => {
    const special = ['a|b', 'a<b', 'a>b', 'a^b', '(a)', 'a,b', 'a;b', 'a!b', 'ü 😀', ''];
    const plain = ['--filter=@stylexswc/a', 'C:\\a_b\\c-1.tgz', './a.js'];

    assert.deepEqual(quoteArguments([...special, ...plain]), [
      ...special.map(arg => `"${arg}"`),
      ...plain,
    ]);
  });

  void it('doubles the last backslashes, which would else keep the quote open', () => {
    assert.deepEqual(quoteArguments(['C:\\My Files\\', 'a b\\\\', 'C:\\My Files\\a', 'C:\\a\\']), [
      '"C:\\My Files\\\\"',
      '"a b\\\\\\\\"',
      '"C:\\My Files\\a"',
      'C:\\a\\',
    ]);
  });

  for (const arg of ['%A%', 'a%b', 'a"b', '" & calc & "', 'a\nb', 'a\rb']) {
    void it(`refuses ${JSON.stringify(arg)}, which quotes do not protect`, () => {
      assert.throws(() => quoteArguments(['pack', arg]), {
        name: 'TypeError',
        message: `Windows cannot get this argument safely: ${JSON.stringify(arg)}. Remove each %, double quote and line break.`,
      });
    });
  }

  void it('runs pnpm with its arguments', async () => {
    const { code, output } = await runPnpm(['--version'], { timeoutMs: 60_000 });

    assert.equal(code, 0);
    assert.match(output, /^\d+\.\d+\.\d+/);
  });

  void it('rejects if the command does not exist', async () => {
    await assert.rejects(run('no-such-command-here', [], { timeoutMs: 5_000 }), /ENOENT/);
  });
});

void describe('hasEnded', () => {
  void it('is false while the process runs, and true after an exit code', async () => {
    const { child, exited } = start(process.execPath, ['-e', 'setTimeout(() => {}, 300)']);

    assert.equal(hasEnded(child), false);
    await exited;
    assert.equal(hasEnded(child), true);
  });

  // Such a process has no exit code, and a server that waits for one would wait to its limit.
  void it('is true after a signal', async () => {
    const { child, exited } = start(process.execPath, ['-e', 'setInterval(() => {}, 1000)']);

    child.kill('SIGKILL');
    await exited;

    assert.equal(child.exitCode, null);
    assert.equal(hasEnded(child), true);
  });
});

void describe('stop', () => {
  void it('lets a server end itself', { skip: process.platform === 'win32' }, async () => {
    const script =
      'process.once("SIGINT", () => { console.log("closed"); process.exit(0); }); setInterval(() => {}, 1000); console.log("ready")';
    const server = start(process.execPath, ['-e', script]);

    while (!server.output().includes('ready')) await sleep(20);
    await stop(server);

    assert.equal(hasEnded(server.child), true);
    assert.match(server.output(), /closed/);
  });

  void it('returns for a server that has ended', async () => {
    const server = start(process.execPath, ['-e', '']);

    await server.exited;
    await stop(server);

    assert.equal(server.child.exitCode, 0);
  });

  void it('returns for a command that did not start', async () => {
    const server = start('no-such-command-here', []);

    await stop(server);
    await assert.rejects(server.exited, /ENOENT/);
  });
});
