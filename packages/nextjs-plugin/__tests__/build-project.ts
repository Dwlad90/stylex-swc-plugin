import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const FIXTURE = path.join(__dirname, '__fixtures__', 'loader-runs');

/** Longer than the time limit of the build, so that no build stays behind. */
export const BUILD_TEST_TIMEOUT = 120_000;

export interface LoaderRun {
  loader: string;
  module: string;
}

/**
 * Runs `next build` on a page that imports each of the modules.
 *
 * @param nextConfig - The text of `next.config.ts`.
 * @param modules - The text of each module, by file name. Each one exports `v`.
 * @returns Each run of a loader, in the order of the build.
 */
export async function buildAndCountRuns(
  nextConfig: string,
  modules: Record<string, string>
): Promise<LoaderRun[]> {
  // The project must be inside this package, so that Next.js is found from it.
  const projectDir = mkdtempSync(path.join(path.dirname(FIXTURE), '.build-'));
  const write = (name: string, text: string): void =>
    writeFileSync(path.join(projectDir, name), text);

  try {
    cpSync(FIXTURE, projectDir, { recursive: true });
    mkdirSync(path.join(projectDir, 'app'));

    for (const [name, text] of Object.entries(modules)) {
      write(name, text);
    }

    const names = Object.keys(modules);

    write('next.config.ts', nextConfig);
    write(
      'app/layout.js',
      'export default function L({ children }) { return <html><body>{children}</body></html>; }'
    );
    write(
      'app/page.js',
      [
        ...names.map((name, index) => `import { v as v${index} } from '../${name}';`),
        `export default function P() { return <p>{[${names.map((_n, index) => `v${index}`).join()}].length}</p>; }`,
      ].join('\n')
    );

    await promisify(execFile)(
      process.execPath,
      [require.resolve('next/dist/bin/next'), 'build', '--turbopack'],
      {
        cwd: projectDir,
        timeout: BUILD_TEST_TIMEOUT - 10_000,
        env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NODE_ENV: 'production' },
      }
    );

    return readFileSync(path.join(projectDir, 'runs.log'), 'utf8')
      .split('\n')
      .map(line => {
        const [loader = '', module = ''] = line.split(' ');

        return { loader, module };
      });
  } finally {
    // A build that was stopped can still write a file for a short time.
    rmSync(projectDir, { recursive: true, force: true, maxRetries: 5 });
  }
}

/** The loaders that ran on one module, in order. */
export const loadersOf = (runs: LoaderRun[], name: string): string[] =>
  runs.filter(run => run.module === name).map(run => run.loader);
