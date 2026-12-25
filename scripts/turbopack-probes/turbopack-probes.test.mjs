/**
 * Tests the parts of the probes that need no Next.js: the command line, the
 * report, the processes and the loaders. `pnpm probe:turbopack` runs the probes themselves.
 */

import assert from 'node:assert/strict';
import fs, { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, beforeEach, describe, it } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';

import { describeDifference } from './lib/checks.mjs';
import { mapWithLimit } from './lib/concurrency.mjs';
import { parseOptions } from './lib/options.mjs';
import { hasEnded, run, runPnpm, start } from './lib/process.mjs';
import { buildFailure, firstLine, formatMarkdown, formatText } from './lib/report.mjs';
import graphCarrier from './loaders/graph-carrier.mjs';
import ledgerCarrier from './loaders/ledger-carrier.mjs';
import { ledgerConfig } from './loaders/ledger-config.mjs';
import ledgerSource from './loaders/ledger-source.mjs';

const idOf = config => config.turbopack.rules['*.js'].loaders[0].options.ledgerId;

const causeOf = output => firstLine(buildFailure({ code: 1, output }));

/** Signal 0 sends nothing. It only asks if the process exists. */
const isAlive = pid => {
  try {
    return process.kill(pid, 0);
  } catch (error) {
    if (error.code === 'ESRCH') return false;
    throw error;
  }
};

const parse = args => parseOptions(args, ['graph', 'ledger']);

void describe('parseOptions', () => {
  void it('runs each probe in each runtime by default', () => {
    assert.deepEqual(parse(['--next', '16.4.6']), {
      version: '16.4.6',
      probes: ['graph', 'ledger'],
      runtimes: ['childProcesses', 'workerThreads'],
      summary: undefined,
      keep: false,
    });
  });

  void it('selects one probe and one runtime', () => {
    const { probes, runtimes } = parse(
      '--next canary --probe ledger --runtime workerThreads'.split(' ')
    );

    assert.deepEqual([probes, runtimes], [['ledger'], ['workerThreads']]);
  });

  for (const version of ['16.6.0-canary.30', 'latest', '16']) {
    void it(`accepts the version ${version}`, () => {
      assert.equal(parse(['--next', version]).version, version);
    });
  }

  // On Windows the version becomes a part of a shell command.
  for (const version of ['', '../16', '16 && whoami', '^16.4.6', '$(id)', 'a/b', '-x', '16\n']) {
    void it(`refuses the version ${JSON.stringify(version)}`, () => {
      assert.throws(() => parse([`--next=${version}`]), /must be a version or a dist-tag/);
    });
  }

  void it('refuses a missing version, an unknown probe and an unknown runtime', () => {
    assert.throws(() => parse([]), /--next is missing/);
    assert.throws(() => parse(['--next', '16', '--probe', 'x']), /graph, ledger. Got "x"/);
    assert.throws(() => parse(['--next', '16', '--runtime', 'x']), /--runtime must be one/);
  });
});

void describe('report', () => {
  const group = {
    version: '16.4.6',
    probe: 'graph',
    runtime: 'childProcesses',
    results: [
      { title: 'good', passed: true, detail: '' },
      { title: 'seen', passed: undefined, detail: 'a | b' },
      { title: 'bad', passed: false, detail: 'first line\nsecond line' },
    ],
  };

  void it('writes one line for each check, and the full detail in the terminal', () => {
    assert.equal(
      formatText(group),
      'next@16.4.6, graph probe, childProcesses\n  pass  good\n  info  seen (a | b)\n  FAIL  bad (first line\nsecond line)'
    );
  });

  void it('keeps each Markdown row on one line, with its three cells', () => {
    const rows = formatMarkdown(group)
      .split('\n')
      .filter(line => line.startsWith('|'));

    assert.deepEqual(rows.slice(2), [
      '| pass | good |  |',
      '| info | seen | a \\| b |',
      '| FAIL | bad | first line |',
    ]);
  });
});

void describe('buildFailure', () => {
  void it('puts the cause first, and not a heading of Next.js', () => {
    const output = [
      '> Build error occurred',
      'Error: Turbopack build failed with 2 errors:',
      './carrier.css',
      'Error: Error evaluating Node.js code',
      'Error: Could not read ./a.js',
      "Error: Module not found: Can't resolve './a.js'",
    ].join('\r\n');

    assert.equal(causeOf(output), 'Error: Could not read ./a.js');
    assert.ok(buildFailure({ code: 1, output }).includes('Module not found'));
  });

  void it('names a build that was stopped, and a build with no known error', () => {
    assert.match(causeOf('The command was stopped after 60 ms.\nError: late'), /was stopped/);
    assert.equal(causeOf('no such text'), 'exit code 1');
    assert.equal(causeOf('Error: Turbopack build failed with 1 error:'), 'exit code 1');
  });

  void it('says that a good build did not give the expected data', () => {
    assert.equal(
      buildFailure({ code: 0, output: '' }),
      'the build passed, but the CSS does not have the expected data'
    );
  });
});

void describe('describeDifference', () => {
  void it('names the missing, the extra and the repeated items, and is empty for equal lists', () => {
    assert.equal(describeDifference(['a', 'c'], ['a', 'b']), 'missing: b; not expected: c');
    assert.equal(describeDifference(['b', 'a'], ['a', 'b']), '');
    assert.equal(describeDifference(['a', 'a'], ['a']), 'repeated: a');
  });
});

void describe('mapWithLimit', () => {
  void it('keeps the order and does not go over the limit', async () => {
    let active = 0;
    let highest = 0;
    const results = await mapWithLimit([3, 1, 2, 0], 2, async item => {
      highest = Math.max(highest, (active += 1));
      await sleep(item);
      active -= 1;
      return item * 10;
    });

    assert.deepEqual([results, highest], [[30, 10, 20, 0], 2]);
  });

  void it('accepts no items', async () => {
    assert.deepEqual(await mapWithLimit([], 3, assert.fail), []);
  });
});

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
      assert.equal(fs.existsSync(file), false);
      rmSync(path.dirname(file), { recursive: true });
    });
  }

  void it('runs pnpm, which is a command file on Windows', async () => {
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

void describe('createWorkDir', () => {
  const module = JSON.stringify(path.join(import.meta.dirname, 'lib', 'work-dir.mjs'));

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
      assert.equal(fs.existsSync(dir), false);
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

    assert.equal(path.dirname(dir), fs.realpathSync.native(tmpdir()));
  });
});

void describe('graph carrier loader', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'graph-loader-'));

  after(() => rmSync(dir, { recursive: true, force: true }));

  /** Runs the loader from `a.js`, with a search that knows only relative files. */
  const runLoader = async files => {
    const dependencies = [];
    const warnings = [];
    const conditions = [];

    for (const [file, text] of Object.entries(files)) writeFileSync(path.join(dir, file), text);

    const context = {
      addDependency: file => dependencies.push(path.basename(file)),
      emitWarning: ({ message }) => warnings.push(message),
      getOptions: () => ({
        roots: [path.join(dir, 'a.js')],
        outsideFile: path.join(dir, 'outside.js'),
      }),
      mode: 'production',
      resourcePath: path.join(dir, 'carrier.css'),
      getResolve: options => {
        conditions.push(options.conditionNames.join(' '));

        return async (directory, specifier) => {
          const file = path.join(directory, specifier);

          if (!fs.existsSync(file)) throw new Error('not found');

          return file;
        };
      },
    };
    const css = await graphCarrier.call(context, '.own { color: red; }');

    return { css, dependencies, warnings, conditions };
  };

  void it('follows a cycle one time, and writes the data after the own rules', async () => {
    const { css, dependencies, warnings, conditions } = await runLoader({
      'a.js': "import { b } from './b.js';\n// probe-data: a\n",
      'b.js': "import './a.js';\n// probe-data: b\n",
    });

    assert.match(css, /^\.own \{ color: red; \}\n\.probe-graph \{/);
    assert.match(css, /--data: "a\|b";/);
    assert.deepEqual(dependencies, ['a.js', 'b.js']);
    assert.deepEqual(warnings, []);
    assert.match(css, /--files: "a\.js\|b\.js";/);
    assert.match(css, /--outside: "refused";/);
    assert.deepEqual(conditions, [
      'browser import module production',
      'node import module production',
      'react-server node import module production',
      'edge-light browser import module production',
      'react-server edge-light browser import module production',
    ]);
  });

  void it('gives a warning for an import with no file', async () => {
    const { css, warnings } = await runLoader({
      'a.js': "import './absent.js';\n// probe-data: a\n",
    });

    assert.match(css, /--data: "a";/);
    assert.deepEqual(warnings, ['probe: no file for ./absent.js']);
  });

  void it('fails for a module that asks for it', async () => {
    await assert.rejects(runLoader({ 'a.js': '// probe-throws\n' }), /carrier loader failed/);
  });
});

void describe('ledger loaders', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ledger-loaders-'));
  const options = {
    root: dir,
    strategy: 'childProcesses',
    ledgerDir: path.join(dir, 'ledger'),
    stampFile: path.join(dir, 'probe', 'stamp'),
    logFile: path.join(dir, 'log'),
  };

  after(() => rmSync(dir, { recursive: true, force: true }));
  beforeEach(() => {
    rmSync(options.ledgerDir, { recursive: true, force: true });
    rmSync(options.logFile, { force: true });
    ledgerConfig(options);
  });

  const compile = (source, resourcePath = '/app/a.js') =>
    ledgerSource.call({ resourcePath, getOptions: () => options }, source);
  const stamp = () => readFileSync(options.stampFile, 'utf8');
  const entries = () => readdirSync(options.ledgerDir).filter(file => file.endsWith('.json'));

  /** Runs the carrier loader, and resolves with the CSS that it returns. */
  const carrier = promisify(callback => {
    const context = {
      async: () => callback,
      fs: { readFile: fs.readFile },
      getOptions: () => options,
    };

    void ledgerCarrier.call(context, '.own { color: red; }');
  });

  void it('gives each evaluation of the config the same id, and a new id to a new ledger', () => {
    const first = idOf(ledgerConfig(options));

    assert.equal(idOf(ledgerConfig(options)), first);

    rmSync(options.ledgerDir, { recursive: true });
    assert.notEqual(idOf(ledgerConfig(options)), first);
  });

  void it('writes the stamp only if the data changed', () => {
    compile('// probe-data: one\n');
    const first = stamp();

    compile('// probe-data: one\nexport const label = 2;\n');
    assert.equal(stamp(), first);

    compile('// probe-data: two\n');
    assert.notEqual(stamp(), first);
    assert.equal(entries().length, 1);
  });

  void it('returns the source, and writes nothing for a module with no data', () => {
    assert.equal(compile('plain();'), 'plain();');
    assert.deepEqual(entries(), []);
  });

  void it('puts each entry and the stamp in the sheet, after the own rules', async () => {
    compile('// probe-data: b\n', '/app/b.js');
    compile('// probe-data: a\n', '/app/a.js');
    // A reader must ignore a write that has not been renamed yet.
    writeFileSync(path.join(options.ledgerDir, 'x.json.123.tmp'), '{');

    const css = await carrier();

    assert.ok(css.startsWith('.own { color: red; }\n'));
    assert.match(css, /--data: "a\|b"/);
    assert.ok(css.includes(`--stamp: "${stamp()}"`));
  });

  void it('reports a stamp that does not exist', async () => {
    rmSync(options.stampFile);
    await assert.rejects(carrier(), /ENOENT/);
  });
});
