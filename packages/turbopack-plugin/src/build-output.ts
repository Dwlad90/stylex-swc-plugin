/**
 * Reads the output of `next build` with Turbopack, page by page.
 *
 * A directory of the output can have files of an older build, for example with
 * `cleanDistDir: false`. The files here are thus only those that the last build names,
 * directly or through a different file.
 */

import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { compileFunction } from 'node:vm';

import { readIfPresent } from './file-state';

export interface OutputPage {
  /** The path of the page in the project, without the extension, such as `app/(shop)/page`. */
  name: string;
  /** The files that name the first scripts and stylesheets of the page. */
  entries: string[];
}

export interface OutputFile {
  isStylesheet: boolean;
  text: string;
  /** The files of the output that this file names. */
  names: string[];
}

/** Gives a file of the output, or `undefined` if it does not exist. */
export type ReadOutput = (file: string) => OutputFile | undefined;

/** The part of `middleware-manifest.json` that names the scripts of the edge runtime. */
interface EdgeManifest {
  functions?: Record<string, { files: string[] } | undefined>;
}

/**
 * The name of a script or of a stylesheet in the text of a different file. Without the limit
 * of the length, a long text with no quotes takes a very long time.
 */
const FILE_NAME = /(?:server|static)\/[^"`\\\n]{1,512}?\.(?:css|js)(?=["'`\\])/g;

/** The end of the name of the manifest that has the stylesheets of an App Router page. */
const CLIENT_MANIFEST = '_client-reference-manifest.js';

/** An edge page names this file, which has the files of all pages of the Pages Router. */
const ALL_PAGES_MANIFEST = 'server/middleware-build-manifest.js';

/** The files of the Pages Router that are not a page. `_app` is a part of each page. */
const NOT_A_PAGE = /^\/(?:_app|_document|api(?:\/.*)?)$/;

/** Reads a JSON file of Next.js. A project with one router does not have the files of the other. */
function readManifest(outputDir: string, name: string): object {
  const text = readIfPresent(path.join(outputDir, 'server', name));

  return text === undefined ? {} : (JSON.parse(text) as object);
}

/** The files that Next.js reads for an entry of the Pages Router. */
function pagesEntriesOf(route: string): string[] {
  // The file of the route `/` is `index`, so a route that starts with `/index` gets one more.
  const file = `server/pages${/^\/(?:index(?:\/.*)?)?$/.test(route) ? `/index${route}` : route}`;
  const name = path.posix.normalize(file).replace(/\/$/, '');

  return [`${name}.js`, `${name}/build-manifest.json`, `${name}/react-loadable-manifest.json`];
}

/** The files that no page names: the scripts that are on each page, and `_document`. */
export const SHARED_ENTRIES: readonly string[] = [
  'build-manifest.json',
  ...pagesEntriesOf('/_document'),
];

/** Gives each page of the last build. */
export function pagesOf(outputDir: string): OutputPage[] {
  const { functions = {} } = readManifest(outputDir, 'middleware-manifest.json') as EdgeManifest;
  const edgeFilesOf = (route: string): string[] =>
    (functions[route]?.files ?? []).filter(file => file !== ALL_PAGES_MANIFEST);

  const appPages = Object.keys(readManifest(outputDir, 'app-paths-manifest.json'))
    // The other entries are route handlers, which have no stylesheet.
    .filter(route => route.endsWith('/page'))
    .map(route => ({
      name: `app${route}`,
      entries: [
        `server/app${route}.js`,
        `server/app${route}${CLIENT_MANIFEST}`,
        `server/app${route}/react-loadable-manifest.json`,
        ...edgeFilesOf(route),
      ],
    }));
  const pagesPages = Object.keys(readManifest(outputDir, 'pages-manifest.json'))
    .filter(route => !NOT_A_PAGE.test(route))
    .map(route => ({
      name: `pages${route === '/' ? '/index' : route}`,
      entries: [...pagesEntriesOf(route), ...pagesEntriesOf('/_app'), ...edgeFilesOf(route)],
    }));

  return [...appPages, ...pagesPages];
}

/**
 * Gives the content of a client manifest as JSON.
 *
 * The manifest is a script. From Next.js 16.5, it puts the names of files together from
 * parts, so a search in its text does not find them. This runs the script as Next.js does,
 * with its own `globalThis`.
 */
function clientManifestOf(script: string, file: string): string {
  const scope: Record<string, unknown> = {};
  const run = compileFunction(script, ['globalThis', 'process'], { filename: file }) as (
    scope: object,
    process: object
  ) => void;

  // The script can read the deployment id.
  run(scope, { env: process.env });

  return JSON.stringify(scope);
}

const isStylesheet = (file: string): boolean => file.endsWith('.css');

/** Makes a function that reads each file of the output only one time. */
export function outputReader(outputDir: string): ReadOutput {
  const files = new Map<string, OutputFile | undefined>();

  const read = (file: string): OutputFile | undefined => {
    const content = readIfPresent(path.join(outputDir, file));

    if (content === undefined) {
      return undefined;
    }

    const text = file.endsWith(CLIENT_MANIFEST) ? clientManifestOf(content, file) : content;

    return isStylesheet(file)
      ? { isStylesheet: true, text, names: [] }
      : { isStylesheet: false, text, names: [...new Set(text.match(FILE_NAME))] };
  };

  return file => {
    if (!files.has(file)) {
      files.set(file, read(file));
    }

    return files.get(file);
  };
}

/** The stylesheets that the entries name. The browser gets these with the page. */
export const firstStylesheetsOf = (read: ReadOutput, { entries }: OutputPage): string[] => [
  ...new Set(entries.flatMap(entry => read(entry)?.names ?? []).filter(isStylesheet)),
];

/** Each stylesheet in the output, also one that no page names. */
export function stylesheetsIn(outputDir: string): string[] {
  const directory = path.join(outputDir, 'static');

  return existsSync(directory)
    ? readdirSync(directory, { recursive: true, encoding: 'utf8' })
        .filter(isStylesheet)
        .map(file => path.join('static', file))
    : [];
}

/** Gives the files that some entries need, also a file that a script loads later. */
export function filesFrom(read: ReadOutput, entries: readonly string[]): OutputFile[] {
  // A `Set` also gives the values that are added during the loop.
  const names = new Set(entries);
  const files: OutputFile[] = [];

  for (const name of names) {
    const file = read(name);

    if (file !== undefined) {
      files.push(file);

      for (const next of file.names) {
        names.add(next);
      }
    }
  }

  return files;
}
