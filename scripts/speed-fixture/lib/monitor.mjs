/**
 * Reads the process table during a run: the memory of the measured program, and
 * the CPU time that other programs use.
 */

import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { setTimeout as sleep } from 'node:timers/promises';
import { promisify } from 'node:util';

const SAMPLE_MS = 500;

/** The kernel. Its time is also the disk and memory work of the measured program. */
const KERNEL_PID = 0;

/** A `ps` line: process, parent, group, memory in KiB, and `[[days-]hours:]minutes:seconds`. */
const LINE = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(?:(\d+)-)?(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)\s*$/;

/** Reads the output of `ps`. Memory is in bytes and CPU time is in seconds. */
export function parseProcesses(table) {
  return table
    .split('\n')
    .filter(line => line.trim() !== '')
    .map(line => {
      const match = LINE.exec(line);

      if (!match) throw new Error(`Could not read this line of ps: ${line}`);

      const [pid, parent, group, kibibytes, days, hours, minutes, seconds] = match
        .slice(1)
        .map(part => Number(part ?? 0));

      return {
        pid,
        parent,
        group,
        memory: kibibytes * 1024,
        cpu: ((days * 24 + hours) * 60 + minutes) * 60 + seconds,
      };
    });
}

/**
 * The CPU seconds that other programs used between two samples.
 *
 * `root` and the processes that it started are not other programs. A process
 * that lost its parent is found by its group. A process that is not in the first
 * sample started after it, so all its time counts.
 */
export function compareProcesses(before, after, root) {
  const own = new Set([root]);
  let size;

  // `ps` gives no order in which each parent comes before its children.
  do {
    size = own.size;
    for (const { pid, parent, group } of after) {
      if (own.has(parent) || own.has(group)) own.add(pid);
    }
  } while (own.size > size);

  const old = new Map(before.map(({ pid, cpu }) => [pid, cpu]));

  return after
    .filter(({ pid }) => pid !== KERNEL_PID && !own.has(pid))
    .reduce((sum, { pid, cpu }) => {
      const start = old.get(pid) ?? 0;

      // A lower time is a new process that got the number of an old one.
      return sum + (cpu < start ? cpu : cpu - start);
    }, 0);
}

/**
 * The largest part of all CPU cores that other programs used in one phase. A
 * short phase can be busy while the average of the run is low.
 *
 * @param {{ at: number, seconds: number }[]} samples The CPU seconds of other
 *   programs from the start until each time in milliseconds.
 * @param {number[]} ends The end of each phase. The last phase has no entry.
 * @param {number} cores
 */
export function worstLoad(samples, ends, cores) {
  let start = samples[0];
  let worst = 0;

  for (const end of [...ends, Infinity]) {
    const last = samples.find(({ at }) => at >= end) ?? samples.at(-1);

    // Two phases can end between the same samples.
    if (last.at === start.at) continue;

    worst = Math.max(worst, (last.seconds - start.seconds) / ((last.at - start.at) / 1000) / cores);
    start = last;
  }

  return worst;
}

const readProcesses = async () => {
  const { stdout } = await promisify(execFile)(
    'ps',
    ['-A', '-o', 'pid=,ppid=,pgid=,rss=,time='],
    // The columns depend on the language of the system.
    { env: { ...process.env, LC_ALL: 'C' }, maxBuffer: 2 ** 26 }
  );

  return parseProcesses(stdout);
};

/**
 * Starts to read the process table.
 *
 * `peakMemory(group)` is the largest sum of the memory of one process group.
 * `endPhase()` ends one timed part of the run. `stop()` returns the load of other
 * programs in the busiest phase.
 */
export function startMonitor() {
  const peaks = new Map();
  const stopping = new AbortController();
  const samples = [];
  const ends = [];

  const sample = async before => {
    const processes = await readProcesses();
    const memory = Map.groupBy(processes, ({ group }) => group);

    for (const [group, members] of memory) {
      const sum = members.reduce((total, member) => total + member.memory, 0);

      peaks.set(group, Math.max(sum, peaks.get(group) ?? 0));
    }

    const added = before ? compareProcesses(before, processes, process.pid) : 0;

    samples.push({ at: performance.now(), seconds: (samples.at(-1)?.seconds ?? 0) + added });

    return processes;
  };

  const loop = async () => {
    let processes = await sample();

    while (!stopping.signal.aborted) {
      await sleep(SAMPLE_MS, undefined, { signal: stopping.signal }).catch(() => {});
      processes = await sample(processes);
    }
  };

  const finished = loop();

  // `stop` reports the error. Without this handler it would end the process first.
  finished.catch(() => {});

  return {
    peakMemory: group => peaks.get(group),
    endPhase: () => ends.push(performance.now()),
    async stop() {
      stopping.abort();
      await finished;

      return worstLoad(samples, ends, availableParallelism());
    },
  };
}
