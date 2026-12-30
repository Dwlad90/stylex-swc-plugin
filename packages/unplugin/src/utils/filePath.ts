import path from 'node:path';

const DIRECT_REQUEST_RE = /(?:\?|&)direct(?:&|$)/;
const SPECIAL_CSS_QUERY_RE = /(?:\?|&)(?:inline|url|raw)(?:[=&]|$)/;

// What Vite's `normalizePath` does: the watcher reports native paths, while
// resolver ids and the CSS pipeline's dependency list use forward slashes.
export function normalizePath(file: string): string {
  return path.sep === '\\' ? file.replaceAll('\\', '/') : file;
}

/**
 * The extension of a file or a module id, without the dot. A part of a file is a module too, and
 * its query ends with an extension, as in `App.vue?vue&lang.ts` and
 * `index.html?html-proxy&index=0.js`. The number at the end of `card.tsx?v=1.2` is not one.
 */
export function extensionOf(filePath: string): string {
  const [file = ''] = filePath.split('?', 1);
  const queryExtension = path.extname(filePath.slice(file.length)).slice(1);

  return /^[a-z]/i.test(queryExtension) ? queryExtension : path.extname(file).slice(1);
}

/**
 * The file of a stylesheet that can have the marker, or `null` for a different module. A
 * stylesheet the browser fetched through `<link>` arrives with the `direct` flag Vite adds
 * alongside any existing cache-busting query. Alternate imports (`inline`, `url`, `raw`) keep
 * their own semantics.
 */
export function markerFileOf(id: string): string | null {
  const [file = id] = id.split('?', 1);
  const isStylesheet =
    file.endsWith('.css') &&
    !SPECIAL_CSS_QUERY_RE.test(id) &&
    (file === id || DIRECT_REQUEST_RE.test(id));

  return isStylesheet ? file : null;
}
