// The log file (P113): unexpected errors and a few milestones go to <data folder>/logs/spyder.log, so a problem on
// the real laptop leaves a trace. No electron import, so Vitest can load it. Logging must never be what throws.
import { appendFileSync, mkdirSync, renameSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1024 * 1024;
/** The same message within this long of its last written line is only counted (P113). */
const QUIET_MS = 60_000;

type Level = 'INFO' | 'WARN' | 'ERROR';

let file: string | null = null;
let now: () => number = Date.now;
const seen = new Map<string, { atMs: number; repeats: number }>();

/** Starts the log in `dir`. A log over 1 MB becomes spyder.old.log (replacing the older one) and a new one starts. */
export function initLog(dir: string, clock: () => number = Date.now): void {
  now = clock;
  seen.clear();
  file = join(dir, 'spyder.log');
  try {
    mkdirSync(dir, { recursive: true });
    if ((statSync(file, { throwIfNoEntry: false })?.size ?? 0) > MAX_BYTES) renameSync(file, join(dir, 'spyder.old.log'));
  } catch {
    // An unwritable log dir leaves only the console.
  }
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');
function stamp(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

const errText = (err: unknown) => (err instanceof Error ? (err.stack ?? err.message) : String(err));

function write(level: Level, msg: string, err?: unknown): void {
  const detail = err === undefined ? '' : ` ${errText(err)}`;
  const key = `${level} ${msg}${detail}`;
  const t = now();
  const last = seen.get(key);
  if (last && t - last.atMs < QUIET_MS) {
    last.repeats++;
    return;
  }
  if (seen.size > 500) seen.clear();
  seen.set(key, { atMs: t, repeats: 0 });
  const repeated = last?.repeats ? ` (repeated ${last.repeats} times)` : '';
  const line = `${stamp(t)} ${level} ${msg}${detail}${repeated}`;
  if (level === 'ERROR') console.error(`[spyder] ${line}`);
  else if (level === 'WARN') console.warn(`[spyder] ${line}`);
  else console.log(`[spyder] ${line}`);
  if (!file) return;
  try {
    appendFileSync(file, `${line}\n`);
  } catch {
    // Disk full or file locked: the console still has it.
  }
}

export const log = {
  info: (msg: string) => write('INFO', msg),
  warn: (msg: string, err?: unknown) => write('WARN', msg, err),
  error: (msg: string, err?: unknown) => write('ERROR', msg, err),
};
