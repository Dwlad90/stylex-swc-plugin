/**
 * Reads the output of `next build` with Turbopack, page by page.
 *
 * A directory of the output can have files of an older build, for example with
 * `cleanDistDir: false`. The files here are thus only those that the last build names,
 * directly or through a different file.
 */

import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { runInNewContext } from 'node:vm';

import { UnreadableFileError, readIfPresent } from './file-state';
import { isObject } from './utils';

export interface OutputPage {
  /** The path of the page in the project, without the extension, such as `app/(shop)/page`. */
  readonly name: string;
  /** The files that name the first scripts and stylesheets of the page. */
  readonly entries: readonly string[];
}

export interface OutputFile {
  readonly isStylesheet: boolean;
  readonly text: string;
  /** The files of the output that this file names. */
  readonly names: readonly string[];
}

/** Gives a file of the output, or `undefined` if it does not exist. */
export type ReadOutput = (file: string) => OutputFile | undefined;

/**
 * The name of a script or of a stylesheet in the text of a different file. It can have a query,
 * such as `?dpl=` with the `deploymentId` of the user. Without the limits of the length, a long
 * text with no quotes takes a very long time.
 */
const FILE_NAME =
  /(?:server|static)\/[^"`\\\n]{1,512}?\.(?:css|js)(?=(?:\?[^"'`\\\n]{0,512})?["'`\\])/g;

/** The part of a URL before the name of a file. An `assetPrefix` can have `static/` in it. */
const URL_PREFIX = /^.*\/_next\//;

/** The names of the files in a text, as paths in the output. */
const namesIn = (text: string): string[] =>
  Array.from(new Set(text.match(FILE_NAME)), name => name.replace(URL_PREFIX, ''));

/** The end of the name of the manifest that has the stylesheets of an App Router page. */
const CLIENT_MANIFEST = '_client-reference-manifest.js';

/** An edge page names this file, which has the files of all pages of the Pages Router. */
const ALL_PAGES_MANIFEST = 'server/middleware-build-manifest.js';

/** The files of the Pages Router that are not a page. `_app` is a part of each page. */
const NOT_A_PAGE = /^\/(?:_app|_document|api(?:\/.*)?)$/;

type JsonObject = Readonly<Record<string, unknown>>;

const isJsonObject = (value: unknown): value is JsonObject =>
  isObject(value) && !Array.isArray(value);

/**
 * Reads a JSON file of Next.js. A project with one router does not have the files of the other.
 *
 * @throws `UnreadableFileError` if the file has no object.
 */
function readManifest(outputDir: string, name: string): JsonObject {
  const file = path.join(outputDir, 'server', name);
  const text = readIfPresent(file);

  if (text === undefined) {
    return {};
  }

  try {
    const manifest: unknown = JSON.parse(text);

    if (isJsonObject(manifest)) {
      return manifest;
    }
  } catch (error) {
    throw new UnreadableFileError(file, error);
  }

  throw new UnreadableFileError(file, 'It has no JSON object.');
}

/** The scripts of the edge runtime for a page, which only one manifest names. */
function edgeFilesOf(functions: unknown, route: string): string[] {
  const page = isJsonObject(functions) ? functions[route] : undefined;
  const files: unknown = isJsonObject(page) ? page.files : undefined;

  return Array.isArray(files)
    ? files.filter(
        (file): file is string => typeof file === 'string' && file !== ALL_PAGES_MANIFEST
      )
    : [];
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
  const { functions } = readManifest(outputDir, 'middleware-manifest.json');

  const appPages = Object.keys(readManifest(outputDir, 'app-paths-manifest.json'))
    // The other entries are route handlers, which have no stylesheet.
    .filter(route => route.endsWith('/page'))
    .map(route => ({
      name: `app${route}`,
      entries: [
        `server/app${route}.js`,
        `server/app${route}${CLIENT_MANIFEST}`,
        `server/app${route}/react-loadable-manifest.json`,
        ...edgeFilesOf(functions, route),
      ],
    }));
  const pagesPages = Object.keys(readManifest(outputDir, 'pages-manifest.json'))
    .filter(route => !NOT_A_PAGE.test(route))
    .map(route => ({
      name: `pages${route === '/' ? '/index' : route}`,
      entries: [
        ...pagesEntriesOf(route),
        ...pagesEntriesOf('/_app'),
        ...edgeFilesOf(functions, route),
      ],
    }));

  return [...appPages, ...pagesPages];
}

/**
 * Gives the content of a client manifest as JSON.
 *
 * The manifest is a script. From Next.js 16.5, it puts the names of files together from
 * parts, so a search in its text does not find them. This runs the script as Next.js does,
 * in a different realm, so its global values do not stay in this process. This is not a
 * protection against a hostile script. Each manifest has its own realm, because it adds its
 * page to the pages that it finds there.
 */
function clientManifestOf(script: string, file: string): string {
  // The script can read the deployment id.
  const scope: Record<string, unknown> = { process: { env: { ...process.env } } };

  try {
    runInNewContext(script, scope, { filename: file });

    const { process: _process, ...content } = scope;

    return JSON.stringify(content);
  } catch (error) {
    throw new UnreadableFileError(file, error);
  }
}

const isStylesheet = (file: string): boolean => file.endsWith('.css');

/**
 * Makes a function that reads each file of the output only one time. The function throws an
 * `UnreadableFileError` for a client manifest that it cannot run.
 */
export function outputReader(outputDir: string): ReadOutput {
  const files = new Map<string, OutputFile | undefined>();

  const read = (file: string): OutputFile | undefined => {
    const absolute = path.join(outputDir, file);
    const content = readIfPresent(absolute);

    if (content === undefined) {
      return undefined;
    }

    const text = file.endsWith(CLIENT_MANIFEST) ? clientManifestOf(content, absolute) : content;

    return isStylesheet(file)
      ? { isStylesheet: true, text, names: [] }
      : { isStylesheet: false, text, names: namesIn(text) };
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
