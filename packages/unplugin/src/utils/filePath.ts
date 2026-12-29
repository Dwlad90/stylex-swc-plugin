import path from 'node:path';

// What Vite's `normalizePath` does: the watcher reports native paths, while
// resolver ids and the CSS pipeline's dependency list use forward slashes.
export function normalizePath(file: string): string {
  return path.sep === '\\' ? file.replaceAll('\\', '/') : file;
}

/** The extension of a file or a module id, without the dot and the query. */
export function extensionOf(filePath: string): string {
  return path.extname(filePath).slice(1).split('?', 1)[0] ?? '';
}
