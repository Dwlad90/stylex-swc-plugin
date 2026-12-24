/**
 * The JavaScript loader of the ledger transport. It writes the data of each
 * module to its own ledger entry. It writes the change stamp only if the data
 * is different from the old entry.
 */

import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { readDirectives } from './directives.mjs';
import { logEvent } from './event-log.mjs';

function ledgerSourceLoader(source) {
  const { ledgerDir, logFile, stampFile } = this.getOptions();
  const { data } = readDirectives(source);

  if (data === undefined) return source;

  const name = createHash('sha256').update(this.resourcePath).digest('hex');
  const entry = path.join(ledgerDir, `${name}.json`);
  const text = JSON.stringify({ data });
  const changed = readOrUndefined(entry) !== text;

  if (changed) {
    writeAtomic(entry, text);
    // The entry is complete before the stamp changes, so the carrier that the
    // stamp starts can always read it.
    writeAtomic(stampFile, `${Date.now()}-${randomUUID()}`);
  }

  logEvent(logFile, { event: 'source', data, changed });

  return source;
}

/** A reader gets the full old text or the full new text, never a part. */
function writeAtomic(file, text) {
  const temporary = `${file}.${randomUUID()}.tmp`;

  writeFileSync(temporary, text);
  renameSync(temporary, file);
}

function readOrUndefined(file) {
  try {
    return readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  }
}

export default ledgerSourceLoader;
