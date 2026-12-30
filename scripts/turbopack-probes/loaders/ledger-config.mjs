/**
 * Makes the Next.js config of the ledger fixture. It reads the ledger id, or
 * makes the ledger with a new id, and gives the id to each loader as an option.
 * The plugin does not do that: its loaders watch a file with the id.
 */

import { randomUUID } from 'node:crypto';
import { linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { logEvent } from './event-log.mjs';

export const ledgerConfig = ({ root, strategy, ledgerDir, stampFile, logFile }) => {
  mkdirSync(ledgerDir, { recursive: true });
  mkdirSync(path.dirname(stampFile), { recursive: true });
  createOnce(stampFile, 'no-write');

  const ledgerId = createOnce(path.join(ledgerDir, 'id'), randomUUID());

  logEvent(logFile, { event: 'config', ledgerId });

  // The id is an option only because options are part of the cache key.
  const loader = name => ({
    loaders: [
      {
        loader: path.join(import.meta.dirname, name),
        options: { ledgerDir, ledgerId, logFile, stampFile },
      },
    ],
  });

  return {
    turbopack: {
      root,
      rules: { '*.js': loader('ledger-source.mjs'), 'carrier.css': loader('ledger-carrier.mjs') },
    },
    experimental: { turbopackPluginRuntimeStrategy: strategy },
  };
};

/**
 * Writes a file if it does not exist, and returns the text that it has then.
 * Two processes can evaluate the config together, and both must get one id.
 */
function createOnce(file, text) {
  const temporary = `${file}.${randomUUID()}.tmp`;

  writeFileSync(temporary, text);

  try {
    // A link fails if the name exists, and the file is complete when it appears.
    linkSync(temporary, file);
    return text;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    return readFileSync(file, 'utf8');
  } finally {
    rmSync(temporary);
  }
}
