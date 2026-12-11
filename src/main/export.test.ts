import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Db } from './db/db';
import { loadMigrationsFromDisk } from './db/loadFromDisk';
import { migrate } from './db/migrate';
import { buildSheets, SHEET_NAMES } from './export';
import { loadSettings } from './settings';

const MIGRATIONS = loadMigrationsFromDisk(join(__dirname, 'db', 'migrations'));

function names(mac?: boolean) {
  const db = new Db(':memory:');
  migrate(db, MIGRATIONS, 0);
  const now = new Date(2026, 11, 12, 12).getTime();
  return buildSheets(db, '2026-12-01', '2026-12-12', now, loadSettings(db), mac).map((s) => s.name);
}

describe('buildSheets in Mac mode (P121)', () => {
  it('leaves out Activity and App-Site summary', () => {
    expect(names(true)).toEqual(SHEET_NAMES.filter((n) => n !== 'Activity' && n !== 'App-Site summary'));
  });
  it('keeps every sheet on Windows', () => {
    expect(names(false)).toEqual([...SHEET_NAMES]);
    expect(names()).toEqual([...SHEET_NAMES]);
  });
});
