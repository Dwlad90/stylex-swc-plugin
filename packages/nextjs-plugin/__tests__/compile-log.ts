/** Reads what the compiler and the plugin did in a build. */

import { existsSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { assertBuilt } from './build-project';
import type { BuildEnvironment, BuildOptions, BuildResult } from './build-project';

const PRELOAD = pathToFileURL(path.join(__dirname, '__fixtures__', 'log-compiles.mjs')).href;

/** Next.js writes the log with these environment variables. */
export const LOG_ENVIRONMENT: BuildEnvironment = { NODE_OPTIONS: `--import ${PRELOAD}` };

/** A build with these options writes the log. */
export const LOG_COMPILES: BuildOptions = { environment: LOG_ENVIRONMENT };

/** One line of the log. See `log-compiles.mjs`. */
export interface LogEntry {
  compiled?: string;
  package?: string;
  thread?: string;
}

/** Reads and removes the log of a good build, so that the next build starts a new one. */
export function takeLog(result: BuildResult): LogEntry[] {
  assertBuilt(result);

  return takeLogOf(result.projectDir);
}

/** The log of a project. */
export const logFileOf = (projectDir: string): string => path.join(projectDir, 'compiles.log');

/** Reads and removes the log in a project. */
export function takeLogOf(projectDir: string): LogEntry[] {
  const file = logFileOf(projectDir);
  const lines = existsSync(file) ? readFileSync(file, 'utf8').trim().split('\n') : [];

  rmSync(file, { force: true });

  return lines.map(line => JSON.parse(line) as LogEntry);
}

/** The kind of each thread that ran the compiler. */
export const threadsOf = (log: LogEntry[]): Set<string> =>
  new Set(log.flatMap(({ thread }) => thread ?? []));

/** How many times the compiler ran on each file. */
export function compilerRuns(log: LogEntry[]): Record<string, number> {
  const runs: Record<string, number> = {};

  for (const { compiled } of log) {
    if (compiled !== undefined) {
      const name = path.basename(compiled);

      runs[name] = (runs[name] ?? 0) + 1;
    }
  }

  return runs;
}
