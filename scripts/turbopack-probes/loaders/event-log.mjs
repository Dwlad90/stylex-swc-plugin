import { appendFileSync } from 'node:fs';

import { runtime } from './runtime.mjs';

/** Adds one line to the log that the probe reads. Loaders share no memory. */
export const logEvent = (logFile, event) =>
  appendFileSync(logFile, `${JSON.stringify({ ...event, runtime })}\n`);
