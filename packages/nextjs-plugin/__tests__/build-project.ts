import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { promisify } from 'node:util';

const FIXTURES = path.join(__dirname, '__fixtures__');

/** The `turbopack.root` of the fixtures. The standalone output has the paths from here. */
const WORKSPACE = path.join(__dirname, '../../..');

const PACKAGE = path.join(__dirname, '..');

const NEXT_CLI = require.resolve('next/dist/bin/next');

/** Longer than the time limit of the build, so that no build stays behind. */
export const BUILD_TEST_TIMEOUT = 120_000;

/** A link to a directory. A relative target starts at the directory of the link. */
export interface Link {
  linkTo: string;
}

/** The text or the link of each file of a project, by path with `/` separators. */
export type ProjectFiles = Record<string, string | Link>;

/**
 * The bundler flag of the command. With `no-flag`, Next.js uses Turbopack, or Rspack if the
 * config selects it.
 */
export type Bundler = 'turbopack' | 'webpack' | 'no-flag';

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
  /** The Next.js command that runs. The default is `build`. */
  command?: 'build' | 'typegen';
}

export interface DevServer {
  /** The path of the project. It exists only during `inspect`. */
  projectDir: string;
  address: string;
  /** Gives the text that the server wrote to stderr so far. */
  warningsOf: () => string;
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
 * Puts this package into the `node_modules` of a project, as an installation does. The other
 * packages are in the `node_modules` of this package, which Next.js also searches.
 */
function linkThisPackage(projectDir: string): void {
  const link = path.join(projectDir, 'node_modules', '@stylexswc', 'nextjs-plugin');

  mkdirSync(path.dirname(link), { recursive: true });
  // Windows permits a junction without more rights.
  symlinkSync(PACKAGE, link, 'junction');
}

/** Makes a new project from a fixture and more files, and always deletes it. */
async function withProject<T>(
  fixture: string,
  files: ProjectFiles,
  use: (projectDir: string) => Promise<T>
): Promise<T> {
  // The project must be inside this package, so that Next.js is found from it.
  const projectDir = mkdtempSync(path.join(FIXTURES, '.build-'));

  try {
    cpSync(path.join(FIXTURES, fixture), projectDir, { recursive: true });
    linkThisPackage(projectDir);
    writeFiles(projectDir, files);

    return await use(projectDir);
  } finally {
    // A build that was stopped can still write a file for a short time.
    // On Windows this fails until the last process has stopped.
    await rm(projectDir, { recursive: true, force: true, maxRetries: 20 });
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
export const buildProject = <T>(
  fixture: string,
  files: ProjectFiles,
  inspect: (result: BuildResult) => T | Promise<T>,
  options: BuildOptions = {}
): Promise<T> =>
  withProject(fixture, files, async projectDir => inspect(await buildIn(projectDir, options)));

/** Builds a project that exists. */
const buildIn = async (projectDir: string, options: BuildOptions = {}): Promise<BuildResult> => ({
  projectDir,
  rebuild: () => buildIn(projectDir, options),
  ...(await runBuild(projectDir, options)),
});

/** Stops the test with the output of the build if the build failed. */
export function assertBuilt({ succeeded, output }: BuildResult): void {
  if (!succeeded) {
    throw new Error(output);
  }
}

/** Runs the command one time in a project that exists. */
async function runBuild(
  cwd: string,
  { environment, bundler = 'turbopack', command = 'build' }: BuildOptions
): Promise<Pick<BuildResult, 'output' | 'succeeded'>> {
  try {
    const { stdout, stderr } = await promisify(execFile)(
      process.execPath,
      [NEXT_CLI, command, ...flagOf(bundler)],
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

/** Rspack has no flag, and neither has the default of Next.js. */
const flagOf = (bundler: Bundler): string[] => (bundler === 'no-flag' ? [] : [`--${bundler}`]);

/** Runs a server in a directory, and gives the address that it prints to `inspect`. */
async function withServer<T>(
  cwd: string,
  command: readonly string[],
  environment: BuildEnvironment,
  inspect: (address: string, warningsOf: () => string) => Promise<T>
): Promise<T> {
  const server = spawn(process.execPath, command, {
    cwd,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NO_COLOR: '1', ...environment },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let warnings = '';

  server.stderr.on('data', (text: Buffer) => {
    warnings += text.toString();
    process.stderr.write(text);
  });

  const lines = createInterface({ input: server.stdout });

  try {
    let address: string | undefined;

    for await (const line of lines) {
      address ??= /http:\/\/localhost:\d+/.exec(line)?.[0];

      if (line.includes('Ready')) {
        break;
      }
    }

    if (address === undefined) {
      throw new Error(`node ${command.join(' ')} printed no address`);
    }

    // The server stops when nobody reads its messages and the pipe is full.
    server.stdout.resume();

    return await inspect(address, () => warnings);
  } finally {
    // The files of the project are deleted next, so the server must be gone.
    if (server.exitCode === null && server.signalCode === null) {
      const exit = once(server, 'exit');

      server.kill();
      await exit;
    }
  }
}

/** The command for a server of Next.js, on a free port that the system selects. */
const nextServer = (...command: string[]): string[] => [NEXT_CLI, ...command, '--port', '0'];

/** Runs `next start` on a project that was built, and gives the address to `inspect`. */
export const serveProject = <T>(
  { projectDir }: BuildResult,
  inspect: (address: string) => Promise<T>
): Promise<T> => withServer(projectDir, nextServer('start'), {}, inspect);

/** Gives a port that no program uses now. */
async function findFreePort(): Promise<number> {
  const server = createServer().listen(0);

  await once(server, 'listening');

  const address = server.address();

  server.close();
  await once(server, 'close');

  if (address === null || typeof address === 'string') {
    throw new Error('The system gave no port.');
  }

  return address.port;
}

/** Runs the server of a build with `output: 'standalone'`, and gives the address to `inspect`. */
export async function serveStandalone<T>(
  { projectDir }: BuildResult,
  inspect: (address: string) => Promise<T>
): Promise<T> {
  const output = path.join(projectDir, '.next');
  const serverDir = path.join(output, 'standalone', path.relative(WORKSPACE, projectDir));

  // Next.js leaves this copy to the user.
  cpSync(path.join(output, 'static'), path.join(serverDir, '.next', 'static'), {
    recursive: true,
  });

  // This server uses port 3000 if it gets the port 0.
  const environment = { HOSTNAME: 'localhost', PORT: String(await findFreePort()) };

  return withServer(serverDir, ['server.js'], environment, inspect);
}

/** Runs `next dev` in the project, and stops it after `inspect`. */
export type Develop = <T>(inspect: (server: DevServer) => Promise<T>) => Promise<T>;

/** Runs `next build` in the project, also while `next dev` runs. */
export type Build = () => Promise<BuildResult>;

/**
 * Makes a new project in which `next dev` and `next build` can run more than one time, and
 * always deletes it.
 */
export const withDevProject = <T>(
  fixture: string,
  files: ProjectFiles,
  use: (projectDir: string, develop: Develop, build: Build) => Promise<T>,
  environment: BuildEnvironment = {},
  bundler: Bundler = 'turbopack'
): Promise<T> =>
  withProject(fixture, files, projectDir =>
    use(
      projectDir,
      inspect =>
        withServer(
          projectDir,
          nextServer('dev', ...flagOf(bundler)),
          // Vitest sets the value `test`, which Next.js does not expect.
          { NODE_ENV: 'development', ...environment },
          (address, warningsOf) => inspect({ projectDir, address, warningsOf })
        ),
      () => buildIn(projectDir)
    )
  );

/** Runs `next dev` on a new project, and always deletes the project. */
export const developProject = <T>(
  fixture: string,
  files: ProjectFiles,
  inspect: (server: DevServer) => Promise<T>,
  bundler?: Bundler
): Promise<T> =>
  withDevProject(fixture, files, (_projectDir, develop) => develop(inspect), {}, bundler);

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
