import { execFile, spawn } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { promisify } from 'node:util';

const FIXTURES = path.join(__dirname, '__fixtures__');

/** Longer than the time limit of the build, so that no build stays behind. */
export const BUILD_TEST_TIMEOUT = 120_000;

/** A link to a directory. A relative target starts at the directory of the link. */
export interface Link {
  linkTo: string;
}

/** The text or the link of each file of a project, by path with `/` separators. */
export type ProjectFiles = Record<string, string | Link>;

/** The bundler that `next build` uses. */
export type Bundler = 'turbopack' | 'webpack';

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

export interface BuildOptions {
  environment?: BuildEnvironment;
  /** The default is `turbopack`. */
  bundler?: Bundler;
}

/** Writes the files into a project. A text file replaces the file that exists. */
export function writeFiles(projectDir: string, files: ProjectFiles): void {
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(projectDir, name);

    mkdirSync(path.dirname(file), { recursive: true });

    if (typeof content === 'string') {
      writeFileSync(file, content);
    } else {
      symlinkSync(content.linkTo, file, 'dir');
    }
  }
}

/**
 * Runs `next build` on a new project, and always deletes the project.
 *
 * @param fixture - The directory in `__fixtures__` that the project starts from.
 * @param files - More files of the project.
 * @param inspect - Reads what the build made.
 * @param options - How the build runs.
 */
export async function buildProject<T>(
  fixture: string,
  files: ProjectFiles,
  inspect: (result: BuildResult) => T | Promise<T>,
  options: BuildOptions = {}
): Promise<T> {
  // The project must be inside this package, so that Next.js is found from it.
  const projectDir = mkdtempSync(path.join(FIXTURES, '.build-'));

  try {
    cpSync(path.join(FIXTURES, fixture), projectDir, { recursive: true });

    writeFiles(projectDir, files);

    const build = async (): Promise<BuildResult> => ({
      projectDir,
      rebuild: build,
      ...(await runBuild(projectDir, options)),
    });

    return await inspect(await build());
  } finally {
    // A build that was stopped can still write a file for a short time.
    rmSync(projectDir, { recursive: true, force: true, maxRetries: 5 });
  }
}

/** Stops the test with the output of the build if the build failed. */
export function assertBuilt({ succeeded, output }: BuildResult): void {
  if (!succeeded) {
    throw new Error(output);
  }
}

/** Runs `next build` one time in a project that exists. */
async function runBuild(
  cwd: string,
  { environment, bundler = 'turbopack' }: BuildOptions
): Promise<Pick<BuildResult, 'output' | 'succeeded'>> {
  try {
    const { stdout, stderr } = await promisify(execFile)(
      process.execPath,
      [require.resolve('next/dist/bin/next'), 'build', `--${bundler}`],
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

/** Runs `next start` on a project that was built, and gives the address to `inspect`. */
export async function serveProject<T>(
  { projectDir }: BuildResult,
  inspect: (address: string) => Promise<T>
): Promise<T> {
  const server = spawn(
    process.execPath,
    [require.resolve('next/dist/bin/next'), 'start', '--port', '0'],
    {
      cwd: projectDir,
      env: { ...process.env, NO_COLOR: '1' },
      stdio: ['ignore', 'pipe', 'inherit'],
    }
  );

  try {
    let address: string | undefined;

    // The system selects a free port, and the server prints it.
    for await (const line of createInterface({ input: server.stdout })) {
      address ??= /http:\/\/localhost:\d+/.exec(line)?.[0];

      if (line.includes('Ready')) {
        break;
      }
    }

    if (address === undefined) {
      throw new Error('next start printed no address');
    }

    return await inspect(address);
  } finally {
    server.kill();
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

  return buildProject('loader-runs', files, result => {
    assertBuilt(result);

    return readFileSync(path.join(result.projectDir, 'runs.log'), 'utf8')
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
