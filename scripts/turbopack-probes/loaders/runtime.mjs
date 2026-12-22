import { isMainThread } from 'node:worker_threads';

/** The runtime that this loader is in: a child process or a worker thread. */
export const runtime = isMainThread ? 'process' : 'thread';
