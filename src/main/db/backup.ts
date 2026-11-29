// Backups (P112): a checked copy of the database in <data>\backups, once a day and before an update.
// No electron import, so Vitest can load it.
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { dailyName, isDailyDue, preUpdateName, toPrune } from '../../core/backup';
import { log } from '../log';
import { Db } from './db';
import { pendingVersions, schemaVersion, type Migration } from './migrate';

const list = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir) : []);

/**
 * Copies the database to `dir/name`. VACUUM INTO gives a consistent copy even while the app writes (WAL), which a
 * file copy doesn't. The copy is checked before it gets its name. A failure is logged and returns false: a backup
 * must never stop the app or the update after it.
 */
export function backupTo(db: Db, dir: string, name: string): boolean {
  const tmp = join(dir, `${name}.tmp`);
  try {
    mkdirSync(dir, { recursive: true });
    rmSync(tmp, { force: true });
    db.run('VACUUM INTO ?', tmp);
    const copy = new Db(tmp, { readOnly: true });
    let check: string | undefined;
    try {
      check = copy.get<{ quick_check: string }>('PRAGMA quick_check')?.quick_check;
    } finally {
      copy.close();
    }
    if (check !== 'ok') throw new Error(`quick_check: ${check}`);
    renameSync(tmp, join(dir, name));
    log.info(`backup ${name}`);
    return true;
  } catch (e) {
    try {
      rmSync(tmp, { force: true });
    } catch {
      // the tmp can't be there if the dir can't be made
    }
    log.error(`backup ${name} failed`, e);
    return false;
  }
}

/** Deletes old backups (toPrune), never any other file. */
function prune(dir: string): void {
  for (const f of toPrune(list(dir))) {
    try {
      rmSync(join(dir, f));
    } catch (e) {
      log.warn(`backup prune ${f}`, e);
    }
  }
}

/** Today's backup, if it isn't there yet. Cheap when not due (one directory read). */
export function dailyBackup(db: Db, dir: string, today: string): void {
  if (!isDailyDue(list(dir), today)) return;
  if (backupTo(db, dir, dailyName(today))) prune(dir);
}

/** Before migrate(): a copy of the data as it is, if an update is about to change it. A new file has nothing to keep. */
export function preUpdateBackup(db: Db, migrations: Migration[], dir: string, today: string): void {
  const from = schemaVersion(db);
  if (from === 0 || pendingVersions(db, migrations).length === 0) return;
  if (backupTo(db, dir, preUpdateName(from, today))) prune(dir);
}
