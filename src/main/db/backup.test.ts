import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dailyName, preUpdateName } from '../../core/backup';
import { initLog } from '../log';
import { backupTo, dailyBackup, preUpdateBackup } from './backup';
import { Db } from './db';
import { loadMigrationsFromDisk } from './loadFromDisk';
import { migrate, pendingVersions } from './migrate';

const MIGRATIONS = loadMigrationsFromDisk(join(__dirname, 'migrations'));
let root: string;
let backups: string;
let db: Db;
const settingRows = (d: Db) => d.all('SELECT key, value FROM settings ORDER BY key');
const open = (file: string) => new Db(file, { readOnly: true });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'spyder-backup-'));
  backups = join(root, 'backups');
  initLog(join(root, 'logs'));
  db = new Db(join(root, 'spyder.db'));
  migrate(db, MIGRATIONS, 0);
  db.run("INSERT INTO settings (key, value) VALUES ('a', '1'), ('b', '2')");
});
afterEach(() => db.close());

describe('backupTo (P112)', () => {
  it('makes a copy that passes quick_check and holds the same rows', () => {
    expect(backupTo(db, backups, 'x.db')).toBe(true);
    const copy = open(join(backups, 'x.db'));
    expect(copy.get('PRAGMA quick_check')).toEqual({ quick_check: 'ok' });
    expect(settingRows(copy)).toEqual(settingRows(db));
    copy.close();
    expect(readdirSync(backups)).toEqual(['x.db']);
    expect(readFileSync(join(root, 'logs', 'spyder.log'), 'utf8')).toContain('INFO backup x.db');
  });

  it('holds only saved data while another connection is mid-transaction', () => {
    const writer = new Db(join(root, 'spyder.db'));
    writer.exec('BEGIN');
    writer.run("INSERT INTO settings (key, value) VALUES ('unsaved', '3')");
    expect(backupTo(db, backups, 'x.db')).toBe(true);
    writer.exec('COMMIT');
    writer.close();
    const copy = open(join(backups, 'x.db'));
    expect(copy.get("SELECT count(*) AS n FROM settings WHERE key = 'unsaved'")).toEqual({ n: 0 });
    expect(copy.get("SELECT count(*) AS n FROM settings WHERE key = 'a'")).toEqual({ n: 1 });
    copy.close();
  });

  it('returns false and leaves no .tmp when the folder is a file', () => {
    writeFileSync(backups, 'not a folder');
    expect(backupTo(db, backups, 'x.db')).toBe(false);
    expect(readdirSync(root).filter((f) => f.endsWith('.tmp'))).toEqual([]);
    expect(readFileSync(join(root, 'logs', 'spyder.log'), 'utf8')).toContain('ERROR backup x.db failed');
  });

  it('replaces a leftover .tmp from an earlier failed try', () => {
    mkdirSync(backups);
    writeFileSync(join(backups, 'x.db.tmp'), 'junk');
    expect(backupTo(db, backups, 'x.db')).toBe(true);
    expect(readdirSync(backups)).toEqual(['x.db']);
  });
});

describe('dailyBackup (P112)', () => {
  it('makes one copy a day', () => {
    dailyBackup(db, backups, '2026-11-29');
    dailyBackup(db, backups, '2026-11-29');
    expect(readdirSync(backups)).toEqual([dailyName('2026-11-29')]);
    dailyBackup(db, backups, '2026-11-30');
    expect(readdirSync(backups).sort()).toEqual([dailyName('2026-11-29'), dailyName('2026-11-30')]);
  });

  it('prunes old copies and leaves every other file alone', () => {
    mkdirSync(join(backups, 'backup-before-blocks'), { recursive: true });
    writeFileSync(join(backups, 'notes.txt'), 'mine');
    for (let d = 1; d <= 14; d++) writeFileSync(join(backups, dailyName(`2026-11-${String(d).padStart(2, '0')}`)), '');
    dailyBackup(db, backups, '2026-11-29');
    const left = readdirSync(backups);
    expect(left).toContain('notes.txt');
    expect(left).toContain('backup-before-blocks');
    expect(left).toContain(dailyName('2026-11-29'));
    expect(left).not.toContain(dailyName('2026-11-01'));
    expect(left.filter((f) => f.startsWith('spyder-'))).toHaveLength(14);
  });
});

describe('pendingVersions and the pre-update copy (P112)', () => {
  const upTo = (v: number) => MIGRATIONS.filter((m) => m.version <= v);

  it('lists what migrate() would apply', () => {
    const old = new Db(':memory:');
    migrate(old, upTo(10), 0);
    expect(pendingVersions(old, MIGRATIONS)).toEqual(MIGRATIONS.map((m) => m.version).filter((v) => v > 10));
    expect(pendingVersions(old, MIGRATIONS).slice(0, 2)).toEqual([11, 12]);
    migrate(old, MIGRATIONS, 0);
    expect(pendingVersions(old, MIGRATIONS)).toEqual([]);
    old.close();
  });

  it('copies an older database before the update, and nothing for a current or new one', () => {
    const file = join(root, 'old.db');
    const old = new Db(file);
    migrate(old, upTo(10), 0);
    preUpdateBackup(old, MIGRATIONS, backups, '2026-11-29');
    old.close();
    expect(readdirSync(backups)).toEqual([preUpdateName(10, '2026-11-29')]);
    const copy = open(join(backups, preUpdateName(10, '2026-11-29')));
    expect(copy.get('SELECT max(version) AS v FROM schema_migrations')).toEqual({ v: 10 });
    copy.close();

    preUpdateBackup(db, MIGRATIONS, backups, '2026-11-30');
    const fresh = new Db(':memory:');
    preUpdateBackup(fresh, MIGRATIONS, backups, '2026-11-30');
    fresh.close();
    expect(readdirSync(backups)).toEqual([preUpdateName(10, '2026-11-29')]);
  });
});
