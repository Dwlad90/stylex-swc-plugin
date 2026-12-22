/**
 * The carrier loader of the ledger transport. It reads the change stamp through
 * the tracked read of Turbopack, and only then reads the ledger. A write that
 * comes after the ledger read then changes the stamp and starts this loader
 * again.
 */

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

import { logEvent } from './event-log.mjs';

async function ledgerCarrierLoader(source) {
  const callback = this.async();
  const { ledgerDir, logFile, stampFile } = this.getOptions();

  try {
    const stamp = String(await promisify(this.fs.readFile)(stampFile));
    const data = readdirSync(ledgerDir)
      .filter(file => file.endsWith('.json'))
      .map(file => JSON.parse(readFileSync(path.join(ledgerDir, file), 'utf8')).data);

    logEvent(logFile, { event: 'carrier', stamp, count: data.length });

    callback(null, `${source}\n:root { --stamp: "${stamp}"; --data: "${data.join('|')}"; }\n`);
  } catch (error) {
    callback(error);
  }
}

export default ledgerCarrierLoader;
