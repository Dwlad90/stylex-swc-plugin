import { symlinkSync } from 'node:fs';
import path from 'node:path';

import { beforeEach, describe, expect, test } from 'vitest';

import { listGraphRoots } from '../src/carrier-setup';
import type { GraphRootsOptions } from '../src/graph-roots';
import { writeFiles } from './run-rules-graph';
import { makeTemporaryDirectory } from './temporary-directory';

let projectDir: string;

beforeEach(() => {
  // The name has characters that a glob library reads as a pattern.
  projectDir = path.join(makeTemporaryDirectory('roots'), '(a) [b]');
});

const write = (...files: string[]): void =>
  writeFiles(projectDir, Object.fromEntries(files.map(file => [file, ''])));

/** The roots, as paths from the project with `/` separators. */
const list = (options: Omit<GraphRootsOptions, 'projectDir'> = {}): string[] =>
  listGraphRoots({ projectDir, ...options }).files.map(file =>
    path.relative(projectDir, file).split(path.sep).join('/')
  );

describe('the route files', () => {
  test('are the files of both routers with the default extensions of Next.js', () => {
    write(
      'app/layout.tsx',
      'app/(group)/[id]/page.jsx',
      'app/api/route.ts',
      'app/global-not-found.js',
      'app/helper.js',
      'app/my-page.js',
      'app/page.css',
      'app/page.mdx',
      'pages/_app.js',
      'pages/deep/[...all].tsx',
      'pages/style.css',
      'modules/page.js'
    );

    expect(list()).toEqual([
      'app/(group)/[id]/page.jsx',
      'app/api/route.ts',
      'app/global-not-found.js',
      'app/layout.tsx',
      'pages/_app.js',
      'pages/deep/[...all].tsx',
    ]);
  });

  // The files that Next.js reads in a route directory and that can have a component or a handler.
  // Other special files, such as `icon` and `sitemap`, are not in the page.
  test('are each special file of the App Router that can have styles', () => {
    const special = [
      'default',
      'error',
      'forbidden',
      'global-error',
      'global-not-found',
      'layout',
      'loading',
      'not-found',
      'page',
      'route',
      'template',
      'unauthorized',
    ].map(name => `app/${name}.js`);

    write(...special, 'app/icon.js', 'app/sitemap.js', 'app/Page.js', 'app/page.test.js');

    expect(list()).toEqual(special);
  });

  // Next.js makes no route from such a directory, so its files are in no page.
  test('are not in a private folder of the App Router', () => {
    write(
      'app/_drafts/page.js',
      'app/blog/_parts/deep/page.js',
      // `%5F` is how a route can start with this character.
      'app/%5Fshown/page.js',
      'app/my_part/page.js',
      'app/@slot/page.js',
      'pages/_error.js',
      'pages/_private/a.js'
    );

    expect(list()).toEqual([
      'app/%5Fshown/page.js',
      'app/@slot/page.js',
      'app/my_part/page.js',
      'pages/_error.js',
      'pages/_private/a.js',
    ]);
  });

  // Next.js adds this module to each MDX file, and no import of the user names it.
  test('have the components for MDX, which Next.js finds in the project before src', () => {
    write('src/mdx-components.js', 'app/mdx-components.js', 'mdx-components.css');
    expect(list()).toEqual(['src/mdx-components.js']);

    write('mdx-components.js');
    expect(list()).toEqual(['mdx-components.js']);

    // As for each module, a file is before a directory.
    write('mdx-components/index.jsx');
    expect(list()).toEqual(['mdx-components.js']);

    // This is a search for a module, so `pageExtensions` has no effect.
    write('mdx-components.tsx', 'mdx-components.page.tsx');
    expect(list({ pageExtensions: ['page.tsx'] })).toEqual(['mdx-components.tsx']);
  });

  test('have the components for MDX from a directory', () => {
    write('mdx-components/index.jsx', 'src/mdx-components.js');

    expect(list()).toEqual(['mdx-components/index.jsx']);
  });

  test('have the extensions of the config', () => {
    write('app/page.page.tsx', 'app/page.tsx', 'app/layout.mdx', 'pages/a.page.tsx', 'pages/b.tsx');

    expect(list({ pageExtensions: ['page.tsx', 'mdx'] })).toEqual([
      'app/layout.mdx',
      'app/page.page.tsx',
      'pages/a.page.tsx',
    ]);
  });

  // Next.js ignores the directory in `src` if the other one is there.
  test('are in src only if there is no other directory', () => {
    write('src/app/page.js', 'src/pages/a.js');
    expect(list()).toEqual(['src/app/page.js', 'src/pages/a.js']);

    write('pages/b.js');
    expect(list()).toEqual(['pages/b.js', 'src/app/page.js']);
  });

  // The route `/docs/next.js` has a directory with this name.
  test('are not a directory whose name ends with an extension', () => {
    write('pages/docs/next.js/index.tsx', 'app/page.js/page.tsx');

    expect(list()).toEqual(['app/page.js/page.tsx', 'pages/docs/next.js/index.tsx']);
  });

  // An editor can make such a link as a lock file, and Next.js skips it.
  test.skipIf(process.platform === 'win32')('can be links, but not links to nothing', () => {
    write('pages/a.js', 'modules/real.js');
    symlinkSync('user@host.1', path.join(projectDir, 'pages', '.#a.js'));
    symlinkSync('../modules/real.js', path.join(projectDir, 'pages', 'b.js'));

    expect(list()).toEqual(['modules/real.js', 'pages/a.js']);
  });

  // The system refuses such a link with an error that is not "no such file".
  test.skipIf(process.platform === 'win32')('are not links that go in a circle', () => {
    write('pages/a.js', 'app/layout.js');
    symlinkSync('second.js', path.join(projectDir, 'pages', 'first.js'));
    symlinkSync('first.js', path.join(projectDir, 'pages', 'second.js'));
    symlinkSync('page.js', path.join(projectDir, 'app', 'page.js'));

    expect(list({ extractionRoots: ['pages/*.js'] })).toEqual(['app/layout.js', 'pages/a.js']);
  });

  test('are absent in an empty project', () => {
    write('package.json');

    expect(listGraphRoots({ projectDir })).toEqual({ files: [], unusedGlobs: [] });
  });
});

describe('the files of extractionRoots', () => {
  // The names of the variables have the path in them, so a different path gives the sheet
  // variables that no code uses.
  test.runIf(process.platform === 'darwin' || process.platform === 'win32')(
    'have the letter case of the disk',
    () => {
      write('modules/colors.stylex.js');

      expect(list({ extractionRoots: ['Modules/*.js'] })).toEqual(['modules/colors.stylex.js']);
    }
  );

  test.each([
    ['modules/**/*.js', ['modules/a.js', 'modules/deep/b.js']],
    ['./modules/a.js', ['modules/a.js']],
    ['modules/{a,none}.js', ['modules/a.js']],
    ['modules/*/*.js', ['modules/deep/b.js']],
    ['modules/[id]/*.js', ['modules/[id]/y.js']],
    ['modules/(group)/*.js', []],
    ['modules/\\(group\\)/*.js', ['modules/(group)/z.js']],
    ['node_modules/named/*.js', ['node_modules/named/index.js']],
    ['../outside/*.js', ['../outside/c.js']],
    ['modules/c#d/*.js', ['modules/c#d/x.js']],
  ])('come from the glob %s', (glob, expected) => {
    write(
      'modules/a.js',
      'modules/deep/b.js',
      'modules/deep/style.css',
      'modules/node_modules/nested/index.js',
      'node_modules/named/index.js',
      '../outside/c.js',
      ...(glob.includes('#') ? ['modules/c#d/x.js'] : []),
      ...(glob.includes('[id]') ? ['modules/[id]/y.js'] : []),
      ...(glob.includes('group') ? ['modules/(group)/z.js'] : [])
    );

    expect(list({ extractionRoots: [glob] })).toEqual(expected);
  });

  // The user writes the characters of the path as they are. The two rows are different only
  // on Windows, where the path of the project can have the two separators.
  test.each([
    ['the separators of the system', () => projectDir],
    ['the separator /', () => projectDir.split(path.sep).join('/')],
  ])('come from an absolute path with %s', (_name, directory) => {
    write('modules/a.js');

    expect(list({ extractionRoots: [`${directory()}/modules/*.js`] })).toEqual(['modules/a.js']);
  });

  test.each([
    [path.join('modules', '*.js'), 'modules/a.js'],
    [path.join('modules', '**', 'b.js'), 'modules/deep/b.js'],
    [path.join('node_modules', '@acme', 'ui', '*.js'), 'node_modules/@acme/ui/index.js'],
  ])('come from the glob %s of path.join', (glob, expected) => {
    write('modules/a.js', 'modules/deep/b.js', 'node_modules/@acme/ui/index.js');

    expect(list({ extractionRoots: [glob] })).toEqual([expected]);
  });

  test('do not have the files of a negative glob, which removes no route file', () => {
    write('app/page.js', 'modules/a.js', 'modules/page.js');

    expect(list({ extractionRoots: ['!**/page.js', 'modules/*.js'] })).toEqual([
      'app/page.js',
      'modules/a.js',
    ]);
  });

  test('are in the list one time', () => {
    write('app/page.js');

    expect(list({ extractionRoots: ['app/*.js', '**/page.js'] })).toEqual(['app/page.js']);
  });

  test('name each glob that matches no file, and no negative glob', () => {
    write('modules/a.js');

    const extractionRoots = ['none/*.js', 'modules/*.js', '!other/*.js'];

    expect(listGraphRoots({ projectDir, extractionRoots }).unusedGlobs).toEqual(['none/*.js']);
    expect(listGraphRoots({ projectDir, extractionRoots: ['!a.js'] }).unusedGlobs).toEqual([]);
  });

  // The JavaScript loader gets the real path, and the two loaders share one compile.
  test.skipIf(process.platform === 'win32')('have their real paths', () => {
    write('packages/ui/index.js', 'node_modules/other/index.js');
    symlinkSync('../packages/ui', path.join(projectDir, 'node_modules', 'ui'));

    expect(list({ extractionRoots: ['node_modules/ui/*.js'] })).toEqual(['packages/ui/index.js']);
  });

  // A route file can be a link, and a root of a glob is not different.
  test.skipIf(process.platform === 'win32')('can be links to a file', () => {
    write('shared/real.js', 'modules/a.js', 'modules/dir.js/inner.js');
    symlinkSync('../shared/real.js', path.join(projectDir, 'modules', 'link.js'));
    symlinkSync('nothing.js', path.join(projectDir, 'modules', 'broken.js'));

    const roots = listGraphRoots({
      projectDir,
      extractionRoots: ['modules/l*.js', 'modules/*.js'],
    });

    expect(list({ extractionRoots: ['modules/*.js'] })).toEqual(['modules/a.js', 'shared/real.js']);
    expect(roots.unusedGlobs).toEqual([]);
  });

  test.skipIf(process.platform === 'win32')(
    'can be 2,000 links, also to one file',
    () => {
      const names = Array.from({ length: 1000 }, (_, index) => `${1000 + index}.js`);

      write('shared/one.js', 'modules/a.js', ...names.map(name => `shared/${name}`));

      for (const name of names) {
        symlinkSync(`../shared/${name}`, path.join(projectDir, 'modules', name));
        symlinkSync('../shared/one.js', path.join(projectDir, 'modules', `one-${name}`));
      }

      expect(list({ extractionRoots: ['modules/*.js'] })).toEqual([
        'modules/a.js',
        ...names.map(name => `shared/${name}`),
        'shared/one.js',
      ]);
      // Less than a second alone, and more on a busy system.
    },
    60_000
  );

  test.skipIf(process.platform === 'win32')('do not come from a directory that is a link', () => {
    write('shared/deep/a.js', 'modules/b.js');
    symlinkSync('../shared', path.join(projectDir, 'modules', 'linked'));

    expect(list({ extractionRoots: ['modules/**/*.js'] })).toEqual(['modules/b.js']);
  });
});
