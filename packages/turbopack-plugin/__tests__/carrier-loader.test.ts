import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import carrierLoader from '../src/carrier-loader';
import { loaderContext } from './loader-context';
import { styled } from './run-rules-graph';

const OWN_CONTENT = '.own { color: red; }';

let projectDir: string;
let carrierPath: string;

beforeEach(() => {
  // A build with this loader stops on Windows.
  vi.spyOn(process, 'platform', 'get').mockReturnValue('linux');
  projectDir = realpathSync(mkdtempSync(path.join(tmpdir(), 'stylex-carrier-loader-')));
  mkdirSync(path.join(projectDir, 'app'));
  carrierPath = path.join(projectDir, 'app', 'carrier.css');
  writeFileSync(carrierPath, OWN_CONTENT);
});

afterEach(() => {
  vi.restoreAllMocks();
  rmSync(projectDir, { recursive: true, force: true });
});

/** Runs the loader with a stand-in for the loader context of Turbopack. */
function runLoader(resourcePath = carrierPath): Promise<string> {
  const page = path.join(projectDir, 'app', 'page.js');

  writeFileSync(page, styled(1));

  const context = loaderContext<ThisParameterType<typeof carrierLoader>>({
    resourcePath,
    mode: 'production' as const,
    sourceMap: false,
    addDependency: () => undefined,
    emitWarning: () => undefined,
    getResolve: () => (directory: string, specifier: string) =>
      specifier.startsWith('.')
        ? Promise.resolve(path.join(directory, specifier))
        : Promise.reject(new Error('not found')),
    getOptions: () => ({
      carrierPath,
      sheetOptions: {},
      moduleLoader: {
        transport: 'graph' as const,
        stateDir: path.join(projectDir, '.next'),
        memoId: 'id',
        rsOptions: { dev: false },
      },
      graph: { roots: [page], followedPackages: [], unusedGlobs: [], extraConditions: [] },
    }),
  });

  return carrierLoader.call(context, OWN_CONTENT);
}

describe('the loader of the carrier stylesheet', () => {
  test('puts the rules after the content of the carrier', async () => {
    const css = await runLoader();

    expect(css.startsWith(OWN_CONTENT)).toBe(true);
    expect(css).toContain('z-index:1');
  });

  test('stops a build on Windows with an error', async () => {
    vi.spyOn(process, 'platform', 'get').mockReturnValue('win32');

    await expect(runLoader()).rejects.toThrow(/does not support next build on Windows/);
  });

  test('leaves a different file with the same name unchanged', async () => {
    const other = path.join(projectDir, 'carrier.css');

    writeFileSync(other, OWN_CONTENT);

    expect(await runLoader(other)).toBe(OWN_CONTENT);
  });

  test.skipIf(process.platform === 'win32')(
    'knows the carrier when a directory of its path is a link',
    async () => {
      const link = path.join(projectDir, 'link');

      symlinkSync(path.dirname(carrierPath), link);

      expect(await runLoader(path.join(link, 'carrier.css'))).toContain('z-index:1');
    }
  );
});
