import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const FIXTURES = path.join(__dirname, '__fixtures__');

/** Longer than the time limit of the build, so that no build stays behind. */
export const BUILD_TEST_TIMEOUT = 120_000;

/** The text of the files of a project, by path with `/` separators. */
export type ProjectFiles = Record<string, string>;

/** More environment variables of a build. */
export type BuildEnvironment = Record<string, string>;

export interface BuildResult {
  /** The path of the project. It exists only during `inspect`. */
  projectDir: string;
  /** Stdout and stderr of `next build`. */
  output: string;
  succeeded: boolean;
  /** Builds the project again, with the cache of the build before. */
  rebuild: () => Promise<BuildResult>;
}

/**
 * Runs `next build` on a new project, and always deletes the project.
 *
 * @param fixture - The directory in `__fixtures__` that the project starts from.
 * @param files - More files of the project.
 * @param inspect - Reads what the build made.
 * @param environment - More environment variables of the build.
 */
export async function buildProject<T>(
  fixture: string,
  files: ProjectFiles,
  inspect: (result: BuildResult) => T | Promise<T>,
  environment: BuildEnvironment = {}
): Promise<T> {
  // The project must be inside this package, so that Next.js is found from it.
  const projectDir = mkdtempSync(path.join(FIXTURES, '.build-'));

  try {
    cpSync(path.join(FIXTURES, fixture), projectDir, { recursive: true });

    for (const [name, text] of Object.entries(files)) {
      const file = path.join(projectDir, name);

      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, text);
    }

    const build = async (): Promise<BuildResult> => ({
      projectDir,
      rebuild: build,
      ...(await runBuild(projectDir, environment)),
    });

    return await inspect(await build());
  } finally {
    // A build that was stopped can still write a file for a short time.
    rmSync(projectDir, { recursive: true, force: true, maxRetries: 5 });
  }
}

/** Runs `next build` one time in a project that exists. */
async function runBuild(
  cwd: string,
  environment: BuildEnvironment
): Promise<Pick<BuildResult, 'output' | 'succeeded'>> {
  try {
    const { stdout, stderr } = await promisify(execFile)(
      process.execPath,
      [require.resolve('next/dist/bin/next'), 'build', '--turbopack'],
      {
        cwd,
        timeout: BUILD_TEST_TIMEOUT - 10_000,
        env: {
          ...process.env,
          NEXT_TELEMETRY_DISABLED: '1',
          NODE_ENV: 'production',
          NO_COLOR: '1',
          ...environment,
        },
      }
    );

    return { succeeded: true, output: stdout + stderr };
  } catch (error) {
    const { stdout = '', stderr = '' } = error as { stdout?: string; stderr?: string };

    return { succeeded: false, output: `${stdout}${stderr}\n${String(error)}` };
  }
}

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
  modules: ProjectFiles
): Promise<LoaderRun[]> {
  const names = Object.keys(modules);
  const files = {
    ...modules,
    'next.config.ts': nextConfig,
    'app/layout.js':
      'export default function L({ children }) { return <html><body>{children}</body></html>; }',
    'app/page.js': [
      ...names.map((name, index) => `import { v as v${index} } from '../${name}';`),
      `export default function P() { return <p>{[${names.map((_n, index) => `v${index}`).join()}].length}</p>; }`,
    ].join('\n'),
  };

  return buildProject('loader-runs', files, ({ projectDir, output, succeeded }) => {
    if (!succeeded) {
      throw new Error(output);
    }

    return readFileSync(path.join(projectDir, 'runs.log'), 'utf8')
      .split('\n')
      .map(line => {
        const [loader = '', module = ''] = line.split(' ');

        return { loader, module };
      });
  });
}

/** The loaders that ran on one module, in order. */
export const loadersOf = (runs: LoaderRun[], name: string): string[] =>
  runs.filter(run => run.module === name).map(run => run.loader);
