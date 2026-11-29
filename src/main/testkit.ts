// Test harness for the main-process data code (like src/core/engine.testkit.ts): an in-memory database shaped exactly
// like the app's, blocks inserted the way the app inserts them, and the few parts of AppCtx and EngineHost the
// data code reads. No electron import.
import { join } from 'node:path';
import { createClock } from '../core/clock';
import { DEFAULT_SETTINGS, type Settings } from '../core/settings';
import type { Efficiency, Tag } from '../core/types';
import type { AppCtx } from './context';
import { Db } from './db/db';
import { loadMigrationsFromDisk } from './db/loadFromDisk';
import { migrate } from './db/migrate';
import { insertEndedBlock } from './db/repo';
import { seedDefaults } from './db/seedDefaults';
import type { EngineHost } from './engineHost';

export const MIGRATIONS = loadMigrationsFromDisk(join(__dirname, 'db', 'migrations'));

/** 2026-11-24 is a Tuesday (default work hours 10:00–17:00). */
export const T = (h: number, m = 0, day = 24) => new Date(2026, 10, day, h, m).getTime();

/** A migrated, seeded in-memory database, as a first launch leaves it. */
export function freshDb(nowMs = T(9)): Db {
  const db = new Db(':memory:');
  migrate(db, MIGRATIONS, nowMs);
  seedDefaults(db, nowMs);
  return db;
}

let n = 0;
/** An ended block over [start, end) with one segment, inserted by the app's own insertEndedBlock. Returns its id. */
export function block(
  db: Db,
  b: { id?: string; start: number; end: number; tag?: Tag; answer?: string | null; efficiency?: Efficiency | null },
): string {
  const id = b.id ?? `b${++n}`;
  insertEndedBlock(db, { id, segmentId: `g-${id}`, startMs: b.start, endMs: b.end, tag: b.tag ?? 'work', name: b.answer ?? null, createdMs: b.start });
  if (b.efficiency != null) db.run('UPDATE sessions SET efficiency = ? WHERE id = ?', b.efficiency, id);
  return id;
}

/** Only db, clock (fixed at nowMs) and settings; the rest of AppCtx is windows the data code never touches. */
export function fakeApp(db: Db, nowMs: number, settings: Partial<Settings> = {}): AppCtx {
  const clock = createClock({ origin: nowMs, realNow: () => 0 });
  // reason: the windows, tray and flags aren't read by blockEdit or report; a full AppCtx would need Electron.
  return { db, clock, settings: { ...DEFAULT_SETTINGS, ...settings } } as unknown as AppCtx;
}

export interface FakeHost {
  state: { loop: { block: { id: string } } | null };
  changed: number;
  dataChanged(): void;
}

/** What BlockEditor reads from EngineHost: the running block, and a data-changed signal it counts. */
export function fakeHost(): FakeHost {
  const h: FakeHost = {
    state: { loop: null },
    changed: 0,
    dataChanged() {
      h.changed++;
    },
  };
  return h;
}

/** The fake where an EngineHost is expected. */
export function asHost(h: FakeHost): EngineHost {
  // reason: BlockEditor uses only state.loop and dataChanged; the real host needs Electron windows.
  return h as unknown as EngineHost;
}
