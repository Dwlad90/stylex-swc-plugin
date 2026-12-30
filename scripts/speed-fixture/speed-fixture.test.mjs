/**
 * Tests the parts of the speed fixture that need no Next.js. The command
 * `pnpm speed:fixture measure` builds and serves the application itself.
 */

import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after as afterAll, describe, it } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';

import { parseAsync } from '@babel/core';

import {
  MAX_MODULES,
  MIN_MODULES,
  createApplication,
  editLogic,
  editMarkerOf,
  editModule,
  missingMarkers,
} from './application.mjs';
import { compareProcesses, parseProcesses, worstLoad } from './lib/monitor.mjs';
import { parseCommand } from './lib/options.mjs';
import { prepareLeg } from './lib/prepare.mjs';
import { formatGate, formatReport } from './lib/report.mjs';
import { summarize } from './lib/statistics.mjs';
import { LEGS, distDirOf } from './setup.mjs';

const stylexModules = files =>
  Object.entries(files).filter(([, text]) => text.includes("from '@stylexjs/stylex'"));

/** The path of each module that `file` imports by a relative path or from the UI package. */
const importsOf = (files, file) =>
  [...files[file].matchAll(/from '(\.[^']+|@speed\/ui\/[^']+)'/g)].map(([, specifier]) => {
    const target = specifier.startsWith('.')
      ? new URL(specifier, `file:///${file}`).pathname.slice(1)
      : specifier.replace('@speed/ui/', 'packages/ui/src/');

    return [`${target}.ts`, `${target}.tsx`].find(candidate => candidate in files) ?? target;
  });

const isClient = ([, text]) => text.startsWith("'use client';");

const parse = text => parseCommand(text.split(' ').filter(Boolean));

const row = (pid, parent, group, cpu) => ({ pid, parent, group, cpu, memory: 0 });

const buildRun = (leg, coldBuildMs, buildMemory) => ({ leg, values: { coldBuildMs, buildMemory } });

/** A run in which each measure of the speed gate has the same value. */
const gateRun = (leg, time) => ({
  leg,
  values: {
    coldBuildMs: time,
    warmBuildMs: time,
    styleEditMs: time,
    // The webpack leg does not have this measure.
    ...(leg !== 'webpack' && { allRoutesEditMs: time }),
  },
});

void describe('createApplication', () => {
  void it('gives the same files for the same seed, and other files for another seed', () => {
    const { files } = createApplication({ modules: 500, seed: 7 });

    assert.deepEqual(createApplication({ modules: 500, seed: 7 }).files, files);
    assert.notDeepEqual(createApplication({ modules: 500, seed: 8 }).files, files);
  });

  // The first and the last number are the limits. The others are on both sides
  // of a change in the number of routes.
  for (const modules of [MIN_MODULES, 104, 105, 205, 206, 5_000, MAX_MODULES]) {
    void it(`has exactly ${modules} StyleX modules, and each has its own rule`, () => {
      const { files, routes } = createApplication({ modules, seed: 1 });
      const markers = routes.flatMap(route => route.markers);

      assert.equal(stylexModules(files).length, modules);
      assert.equal(new Set(markers).size, markers.length);
      // An edit must not write the marker of another module.
      assert.ok(markers.at(-1) < editMarkerOf(0));
      // The two token modules and the root layout have no marker.
      assert.equal(markers.length, modules - 3);
    });
  }

  for (const [modules, tokenFiles] of [
    [500, 2],
    [500, 3],
    [500, 100],
    [5_000, 500],
    [2_022, 1_000],
  ]) {
    void it(`has ${tokenFiles} token files in ${modules} modules, and uses each one`, () => {
      const { files, routes } = createApplication({ modules, seed: 1, tokenFiles });
      const isTokenFile = file => file.endsWith('.stylex.ts');
      const used = new Set(
        Object.keys(files)
          .filter(file => file.endsWith('.tsx'))
          .flatMap(file => importsOf(files, file).filter(isTokenFile))
      );

      assert.equal(stylexModules(files).length, modules);
      assert.equal(used.size, tokenFiles);
      assert.deepEqual(used, new Set(Object.keys(files).filter(isTokenFile)));
      assert.equal(routes.flatMap(route => route.markers).length, modules - 1 - tokenFiles);
    });
  }

  void it('refuses more token files than components', () => {
    for (const [modules, tokenFiles] of [
      [MIN_MODULES, 9],
      [500, 500],
      [1_000, 502],
    ]) {
      assert.throws(
        () => createApplication({ modules, seed: 1, tokenFiles }),
        new RegExp(`${modules} modules are not enough for ${tokenFiles} token files`)
      );
    }
  });

  for (const modules of [MIN_MODULES - 1, MAX_MODULES + 1, 0, -5, 10.5, Number.NaN, Infinity]) {
    void it(`refuses ${modules} modules`, () => {
      assert.throws(() => createApplication({ modules, seed: 1 }), /number of modules must be/);
    });
  }

  void it('reaches each StyleX module from the layout and the route files', () => {
    const { files } = createApplication({ modules: 1_000, seed: 3 });
    const reached = new Set();
    const queue = Object.keys(files).filter(file => /\/(layout|page)\.tsx$/.test(file));

    for (const file of queue) {
      if (reached.has(file) || !(file in files)) continue;
      reached.add(file);
      queue.push(...importsOf(files, file));
    }

    assert.deepEqual(
      stylexModules(files)
        .map(([file]) => file)
        .filter(file => !reached.has(file)),
      []
    );
  });

  void it('has each form of style and of module that the measurement needs', () => {
    const { files } = createApplication({ modules: 1_000, seed: 1 });
    const texts = Object.values(files);
    const components = Object.entries(files).filter(([file]) => /\/c-\d+\.tsx$/.test(file));
    const count = pattern => texts.filter(text => pattern.test(text)).length;

    for (const pattern of [
      /'@media \(prefers-/,
      /':hover'/,
      /':active'/,
      /':focus-visible'/,
      /\[breakpoints\.\w+\]/,
    ]) {
      assert.ok(count(pattern) > 100, `${pattern} is in ${count(pattern)} modules`);
    }

    assert.equal(count(/stylex\.defineVars\(/), 1);
    assert.equal(count(/stylex\.defineConsts\([^)]*'@media \(/), 1);
    // Modules with no StyleX, whose imports the plugin must follow.
    assert.equal(count(/^import .* from '\.\/format';\n\nexport const text = /), components.length);
    assert.ok(components.filter(isClient).length > 100);
    assert.ok(components.filter(entry => !isClient(entry)).length > 100);
    assert.ok(components.filter(([file]) => file.startsWith('packages/ui/')).length > 50);
  });

  void it('gives source text that parses', async () => {
    const { files } = createApplication({
      modules: MIN_MODULES + 200,
      seed: 11,
      tokenFiles: 20,
    });
    const sources = Object.entries(files).filter(([file]) => /\.tsx?$/.test(file));

    for (const [file, text] of sources) {
      await assert.doesNotReject(
        parseAsync(text, {
          filename: file,
          configFile: false,
          parserOpts: { plugins: ['jsx', 'typescript'] },
        }),
        file
      );
    }
  });
});

void describe('editModule', () => {
  for (const modules of [MIN_MODULES, 5_000]) {
    void it(`changes one client component of the first route, with ${modules} modules`, () => {
      const { files, routes, edited } = createApplication({ modules, seed: 1 });
      const text = files[edited.file];
      const next = editModule(text, edited.marker, 2_000_001);

      assert.ok(edited.file.startsWith('app/'));
      assert.ok(text.startsWith("'use client';"));
      assert.ok(routes[0].markers.includes(edited.marker));
      assert.ok(!next.includes(String(edited.marker)));
      assert.equal(editModule(next, 2_000_001, edited.marker), text);
    });
  }

  void it('refuses a text that does not have the old marker', () => {
    assert.throws(() => editModule('order: 1000011', 1_000_021, 1_000_031), /1000021/);
  });
});

void describe('editLogic', () => {
  void it('changes the code of the edited component, and no style', () => {
    const { files, edited } = createApplication({ modules: 500, seed: 1 });
    const text = files[edited.file];
    const next = editLogic(text, 12);
    const stylesOf = source =>
      source.slice(source.indexOf('stylex.create('), source.indexOf('});'));

    assert.ok(next.includes('data-logic="12"'));
    assert.equal(stylesOf(next), stylesOf(text));
    assert.equal(editLogic(next, 0), text);
    // Only the component of the edits has the attribute.
    assert.equal(Object.values(files).filter(source => source.includes('data-logic')).length, 1);
  });

  void it('refuses a text with no attribute for it', () => {
    assert.throws(() => editLogic('<div />', 1), /data-logic/);
  });
});

void describe('parseCommand', () => {
  void it('generates 5,000 modules from a fixed seed by default', () => {
    assert.deepEqual(parse('generate --out /tmp/app'), {
      command: 'generate',
      out: '/tmp/app',
      modules: 5_000,
      seed: 1,
      tokenFiles: 2,
    });
  });

  void it('measures each leg five times by default', () => {
    assert.deepEqual(parse('measure --next 16.5.3'), {
      command: 'measure',
      version: '16.5.3',
      legs: ['webpack', 'postcss', 'carrier'],
      runs: 5,
      modules: 5_000,
      seed: 1,
      tokenFiles: 2,
      output: undefined,
      keep: false,
      allowLoad: false,
    });
  });

  void it('selects one leg, a size, a seed and a number of runs', () => {
    const { legs, modules, seed, runs } = parse(
      'measure --next canary --leg postcss --modules 200 --seed 0 --runs 2'
    );

    assert.deepEqual([legs, modules, seed, runs], [['postcss'], 200, 0, 2]);
  });

  for (const [text, message] of [
    ['', /generate or measure/],
    ['build', /generate or measure/],
    ['generate', /--out is missing/],
    ['measure', /--next is missing/],
    ['measure --next ^16', /version or a dist-tag/],
    ['measure --next 16 --leg rspack', /webpack, postcss, carrier. Got "rspack"/],
    ['measure --next 16 --runs 1', /--runs must be an integer from 2 to/],
    ['measure --next 16 --runs x', /--runs must be an integer from 2 to/],
    ['generate --out /tmp/app --modules 1e3', /--modules must be an integer/],
    // The limits of the application, before a directory or an install exists.
    ['generate --out /tmp/app --modules 0', /--modules must be an integer from 10 to 90000/],
    ['generate --out /tmp/app --modules 9', /--modules must be an integer from 10 to 90000/],
    ['measure --next 16 --modules 90001', /--modules must be an integer from 10 to 90000/],
    ['measure --next 16 --modules 4294967295', /--modules must be an integer from 10 to 90000/],
    ['measure --next 16 --modules=-10', /--modules must be an integer from 10 to 90000/],
    ['generate --out /tmp/app --seed 1.5', /--seed must be an integer/],
    // The generator has 32 bits of state, so a larger seed is the same as a smaller one.
    ['generate --out /tmp/app --seed 4294967296', /--seed must be an integer from 0 to 4294967295/],
    ['generate --out /tmp/app --token-files 1', /--token-files must be an integer from 2 to 1000/],
    ['measure --next 16 --token-files 1001', /--token-files must be an integer from 2 to 1000/],
    ['generate --out /tmp/app --runs 2', /Unknown option '--runs'/],
  ]) {
    void it(`refuses "${text}"`, () => {
      assert.throws(() => parse(text), message);
    });
  }
});

void describe('monitor', () => {
  void it('reads the CPU time in each form that ps writes, and the memory in bytes', () => {
    const table = [
      '    1     0     1  20000 201:02.50',
      '  400     1   400   1024   0:01.25',
      '  401   400   400      0 1-02:03:04',
      '',
    ].join('\n');

    assert.deepEqual(parseProcesses(table), [
      { pid: 1, parent: 0, group: 1, memory: 20_480_000, cpu: 12_062.5 },
      { pid: 400, parent: 1, group: 400, memory: 1_048_576, cpu: 1.25 },
      { pid: 401, parent: 400, group: 400, memory: 0, cpu: 93_784 },
    ]);
  });

  void it('refuses a line that it cannot read', () => {
    assert.throws(() => parseProcesses('PID PPID PGID RSS TIME'), /ps/);
  });

  void it('counts the time of other programs, and not the time of this one', () => {
    const before = [row(10, 1, 10, 5), row(20, 10, 20, 5), row(30, 1, 30, 100)];
    const after = [
      row(0, 0, 0, 500), // the kernel, which also works for this program
      row(10, 1, 10, 9), // this program
      row(20, 10, 20, 50), // its child
      row(21, 20, 20, 50), // the child of its child
      row(22, 1, 20, 50), // lost its parent, but is in the group of the child
      row(30, 1, 30, 103), // another program, 3 seconds
      row(31, 30, 30, 2), // started after the first sample, 2 seconds
    ];

    assert.equal(compareProcesses(before, after, 10), 5);
  });

  void it('counts no negative time when the system uses a process id again', () => {
    assert.equal(compareProcesses([row(30, 1, 30, 100)], [row(30, 1, 30, 1)], 10), 1);
  });
});

void describe('worstLoad', () => {
  // Quiet for 100 seconds, and then 10 seconds in which one core is busy.
  const samples = [
    { at: 0, seconds: 0 },
    { at: 50_000, seconds: 0 },
    { at: 100_000, seconds: 0 },
    { at: 110_000, seconds: 10 },
  ];

  void it('finds a short busy phase that the average of the run hides', () => {
    assert.equal(worstLoad(samples, [], 1), 10 / 110);
    assert.equal(worstLoad(samples, [100_000], 1), 1);
    assert.equal(worstLoad(samples, [100_000], 10), 0.1);
  });

  void it('puts the end of a phase at the next sample', () => {
    assert.equal(worstLoad(samples, [99_000], 1), 1);
  });

  void it('ignores a phase that has no sample of its own', () => {
    assert.equal(worstLoad(samples, [110_000, 110_100], 1), 10 / 110);
    assert.equal(worstLoad([{ at: 0, seconds: 0 }], [], 1), 0);
  });
});

void describe('report', () => {
  void it('gives the median and the range', () => {
    assert.deepEqual(summarize([5, 1, 3]), { median: 3, min: 1, max: 5 });
    assert.deepEqual(summarize([4, 1, 3, 10]), { median: 3.5, min: 1, max: 10 });
    assert.deepEqual(summarize([10, 9, 100]), { median: 10, min: 9, max: 100 });
  });

  void it('writes one row for each measure and one column for each leg, in a fixed order', () => {
    const report = formatReport([
      buildRun('postcss', 12_340, 2 ** 30),
      buildRun('webpack', 90_000, 3 * 2 ** 30),
      buildRun('webpack', 80_000, 2 ** 30),
    ]);

    assert.deepEqual(report.split('\n').slice(2), [
      '| Cold build | 85.00 s (80.00 to 90.00) | 12.34 s (12.34 to 12.34) |',
      '| Peak memory of a build | 2.00 GiB (1.00 to 3.00) | 1.00 GiB (1.00 to 1.00) |',
    ]);
  });
});

void describe('formatGate', () => {
  const others = [
    gateRun('webpack', 90),
    gateRun('webpack', 80),
    gateRun('postcss', 50),
    gateRun('postcss', 40),
  ];

  void it('is green if each range is below the ranges of the other legs', () => {
    const gate = formatGate([...others, gateRun('carrier', 30), gateRun('carrier', 39)]);

    assert.match(gate, /^Speed gate: green$/m);
    assert.doesNotMatch(gate, /not faster/);
  });

  void it('is red if two ranges overlap or touch, and names the measure and the leg', () => {
    for (const slowest of [40, 45, 60]) {
      const gate = formatGate([...others, gateRun('carrier', 30), gateRun('carrier', slowest)]);

      assert.match(gate, /^Speed gate: red$/m);
      assert.match(
        gate,
        /^- Warm build after one style edit: faster than webpack, not faster than postcss$/m
      );
    }
  });

  void it('lets a cold build be at most 10% slower than PostCSS, by the medians', () => {
    // The median of the PostCSS leg is 45.
    for (const [slowest, color, verdict] of [
      [39.5, 'green', 'faster than postcss'],
      [60, 'green', 'at most 10% slower than postcss'],
      [60.2, 'red', 'more than 10% slower than postcss'],
    ]) {
      const runs = [39, slowest].map(time => {
        const run = gateRun('carrier', 10);

        run.values.coldBuildMs = time;

        return run;
      });
      const gate = formatGate([...others, ...runs]);

      assert.ok(gate.startsWith(`Speed gate: ${color}\n`), gate);
      assert.ok(gate.includes(`\n- Cold build: faster than webpack, ${verdict}\n`), gate);
    }
  });

  void it('is red if a cold build is not faster than with webpack', () => {
    const run = gateRun('carrier', 10);

    run.values.coldBuildMs = 80;

    assert.match(formatGate([...others, run]), /^- Cold build: not faster than webpack, more/m);
  });

  void it('is red if one measure of four is slow', () => {
    const slowEdit = gateRun('carrier', 10);

    slowEdit.values.styleEditMs = 1_000;

    const gate = formatGate([...others, slowEdit]);

    assert.match(gate, /^Speed gate: red$/m);
    assert.equal(gate.match(/not faster/g).length, 2);
  });

  void it('compares the edit with all routes only with the PostCSS leg', () => {
    const gate = formatGate([...others, gateRun('carrier', 30)]);

    assert.match(gate, /^- Style edit, all routes compiled: faster than postcss$/m);
  });

  void it('gives no verdict if a leg or a measure is absent', () => {
    assert.equal(formatGate([]), undefined);
    assert.equal(formatGate(others), undefined);
    assert.equal(formatGate([gateRun('webpack', 90), gateRun('carrier', 1)]), undefined);
    assert.equal(formatGate([...others, buildRun('carrier', 1, 1)]), undefined);
  });
});

void describe('prepareLeg', () => {
  const appDir = mkdtempSync(path.join(tmpdir(), 'prepare-leg-'));
  const postcssConfig = path.join(appDir, 'postcss.config.mjs');

  afterAll(() => rmSync(appDir, { recursive: true, force: true }));

  void it('removes the PostCSS config only for the carrier leg, in each order of the legs', () => {
    for (const leg of ['carrier', 'postcss', 'webpack', 'postcss', 'carrier', 'carrier']) {
      prepareLeg({ appDir }, leg);
      assert.equal(existsSync(postcssConfig), leg !== 'carrier', leg);
    }
  });

  void it('removes the output and the generated files, and keeps the output of other legs', () => {
    const legs = Object.keys(LEGS);

    for (const dir of [...legs.map(distDirOf), '.stylexswc']) {
      mkdirSync(path.join(appDir, dir, 'cache'), { recursive: true });
    }

    prepareLeg({ appDir }, 'carrier');

    assert.ok(!existsSync(path.join(appDir, '.stylexswc')));
    assert.deepEqual(
      legs.filter(leg => existsSync(path.join(appDir, distDirOf(leg)))),
      ['webpack', 'postcss']
    );
  });
});

void describe('missingMarkers', () => {
  void it('finds a marker in minified CSS and in formatted CSS', () => {
    const css = '.a{order:1000001}.b { order: 1000011; }.c{order:1000021;color:red}';

    assert.deepEqual(missingMarkers(css, [1_000_001, 1_000_011, 1_000_021]), []);
  });

  void it('does not accept a longer number, another property or an empty sheet', () => {
    const css = '.a{order:10000011}.b{z-index:1000001}.c{--order:1000001}';

    assert.deepEqual(missingMarkers(css, [1_000_001]), [1_000_001]);
    assert.deepEqual(missingMarkers('', [1_000_001]), [1_000_001]);
  });
});

void describe('measure-all.sh', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'measure-all-'));

  /** Each one stops the processes of a test. */
  const afterStop = [];

  afterAll(() => {
    for (const stopProcesses of afterStop) stopProcesses();
    rmSync(dir, { recursive: true, force: true });
  });

  // Takes the place of Node.js, so that the test measures nothing. It prints its
  // arguments, and it fails for the version in FAIL.
  writeFileSync(
    path.join(dir, 'node'),
    [
      '#!/bin/sh',
      'shift',
      'echo "$@"',
      'case "$*" in *"--next $FAIL "*) exit 1 ;; esac',
      // With SLOW, the stand-in writes its number there and does not end by itself.
      'if [ -n "${SLOW:-}" ]; then',
      "  trap 'echo the last message; exit 143' TERM",
      '  echo $$ > "$SLOW"',
      '  while :; do sleep 0.05; done',
      'fi',
      '',
    ].join('\n')
  );
  chmodSync(path.join(dir, 'node'), 0o755);

  const measureAll = (args, fail = 'none') =>
    spawnSync('bash', [path.join(import.meta.dirname, 'measure-all.sh'), ...args], {
      encoding: 'utf8',
      // Not a Turbo input: Turbo does not run this file.
      // oxlint-disable-next-line turbo/no-undeclared-env-vars
      env: { ...process.env, FAIL: fail, PATH: `${dir}${path.delimiter}${process.env.PATH}` },
    });

  void it('measures the floor and the current release, and passes the other options', () => {
    const results = path.join(dir, 'with space');
    const { status, stdout } = measureAll([results, '--runs', '3']);

    assert.equal(status, 0);
    assert.deepEqual(
      stdout.split('\n').filter(line => line.startsWith('measure')),
      ['16.4.6', '16.5.3'].map(
        version => `measure --next ${version} --output ${results}/next-${version}.json --runs 3`
      )
    );
    assert.match(readFileSync(path.join(results, 'next-16.5.3.log'), 'utf8'), /--next 16\.5\.3/);
  });

  void it('measures the second version after the first one fails, and then fails', () => {
    const { status, stdout } = measureAll([path.join(dir, 'failed')], '16.4.6');

    assert.equal(status, 1);
    assert.match(stdout, /measure --next 16\.5\.3/);
  });

  void it('keeps the results of an earlier run', () => {
    writeFileSync(path.join(dir, 'next-16.5.3.json'), 'old');

    const { status, stderr } = measureAll([dir]);

    assert.equal(status, 1);
    assert.match(stderr, /has results of an earlier run/);
    assert.equal(readFileSync(path.join(dir, 'next-16.5.3.json'), 'utf8'), 'old');
  });

  /** Starts the script with a measurement that does not end, and waits for that measurement. */
  async function startSlow(name) {
    const results = path.join(dir, name);
    const pidFile = path.join(dir, `${name}.pid`);
    const script = spawn('bash', [path.join(import.meta.dirname, 'measure-all.sh'), results], {
      // Its own group, so that a signal for the group does not reach this test.
      detached: true,
      stdio: ['ignore', 'pipe', 'inherit'],
      // Not a Turbo input: Turbo does not run this file.
      // oxlint-disable-next-line turbo/no-undeclared-env-vars
      env: { ...process.env, SLOW: pidFile, PATH: `${dir}${path.delimiter}${process.env.PATH}` },
    });
    let stdout = '';

    script.stdout.on('data', chunk => (stdout += chunk));

    // Not `close`: a measurement that the script left behind keeps the output open.
    const closed = new Promise(resolve => {
      script.once('exit', (code, signal) => resolve({ code, signal }));
    });
    const deadline = Date.now() + 10_000;

    while (!existsSync(pidFile) || readFileSync(pidFile, 'utf8') === '') {
      assert.ok(Date.now() < deadline, `The measurement did not start.\n${stdout}`);
      await sleep(20);
    }

    return {
      script,
      closed,
      measurement: Number(readFileSync(pidFile, 'utf8')),
      log: path.join(results, 'next-16.4.6.log'),
      output: () => stdout,
    };
  }

  /** The process group of a script that started. It has the number of the script. */
  const groupOf = script => script.pid ?? assert.fail('The script did not start.');

  const isAlive = pid => {
    try {
      process.kill(pid, 0);

      return true;
    } catch {
      return false;
    }
  };

  /** The system can need a moment to remove a process that was stopped. */
  async function hasStopped(pid) {
    const deadline = Date.now() + 5_000;

    while (isAlive(pid) && Date.now() < deadline) await sleep(20);

    return !isAlive(pid);
  }

  const signals = [
    // A stop of the task, or `kill` with the number of the script.
    { name: 'a SIGTERM for the script alone', send: script => script.kill('SIGTERM') },
    { name: 'a SIGHUP for the script alone', send: script => script.kill('SIGHUP') },
    // Ctrl+C in a terminal.
    {
      name: 'a SIGINT for its process group',
      send: script => process.kill(-groupOf(script), 'SIGINT'),
    },
  ];

  for (const { name, send } of signals) {
    void it(`stops the measurement and starts no other version after ${name}`, async () => {
      const started = await startSlow(name.replaceAll(' ', '-'));
      const stopped = AbortSignal.timeout(10_000);

      // A script that does not stop the measurement must not leave it behind after the test.
      afterStop.push(() => {
        for (const pid of [-groupOf(started.script), started.measurement]) {
          try {
            process.kill(pid, 'SIGKILL');
          } catch {
            // The process has already ended.
          }
        }
      });

      send(started.script);

      const result = await Promise.race([
        started.closed,
        new Promise(resolve => {
          stopped.addEventListener('abort', () => resolve('The script did not stop.'));
        }),
      ]);

      assert.deepEqual(result, { code: 130, signal: null });
      assert.ok(await hasStopped(started.measurement), 'The measurement still runs.');
      assert.match(started.output(), /[=]= next@16\.4\.6/);
      assert.doesNotMatch(started.output(), /[=]= next@16\.5\.3|The results are in/);
      // The measurement writes the path of a directory that it keeps when it stops.
      assert.match(readFileSync(started.log, 'utf8'), /the last message/);
    });
  }

  for (const args of [[], ['--runs', '3'], ['new', '--next', '16'], ['new', '--output=x']]) {
    void it(`refuses the arguments "${args.join(' ')}" and measures nothing`, () => {
      const { status, stdout, stderr } = measureAll(args);

      assert.equal(status, 1);
      assert.equal(stdout, '');
      assert.match(stderr, /Give a directory|sets --/);
      assert.ok(!existsSync('new'));
    });
  }
});
