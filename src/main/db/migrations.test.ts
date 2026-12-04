import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Db } from './db';
import { loadMigrationsFromDisk } from './loadFromDisk';
import { migrate } from './migrate';
import { MIGRATIONS } from './migrations';

const onDisk = loadMigrationsFromDisk(join(__dirname, 'migrations')).sort((a, b) => a.version - b.version);
const latest = Math.max(...onDisk.map((m) => m.version));
const versions = (db: Db) => db.all<{ version: number }>('SELECT version FROM schema_migrations ORDER BY version').map((r) => r.version);

describe('migrations', () => {
  it('the bundled list matches the .sql files on disk, version for version and byte for byte', () => {
    // Catches a new .sql file that was never added to migrations/index.ts (the app would never run it).
    expect([...MIGRATIONS].sort((a, b) => a.version - b.version)).toEqual(onDisk);
    expect(onDisk.map((m) => m.version)).toEqual(Array.from({ length: latest }, (_, i) => i + 1));
  });

  it('an empty database migrates to the latest version', () => {
    const db = new Db(':memory:');
    expect(migrate(db, MIGRATIONS, 0)).toEqual(onDisk.map((m) => m.version));
    expect(versions(db)).toEqual(onDisk.map((m) => m.version));
    expect(migrate(db, MIGRATIONS, 0)).toEqual([]);
    db.close();
  });

  it.each(onDisk.map((m) => m.version))('a database at version %i migrates to the latest', (k) => {
    const db = new Db(':memory:');
    migrate(db, MIGRATIONS.filter((m) => m.version <= k), 0);
    expect(versions(db).at(-1)).toBe(k);
    migrate(db, MIGRATIONS, 0);
    expect(versions(db)).toEqual(onDisk.map((m) => m.version));
    db.close();
  });

  it('014 adds "dev*" to saved Break keywords once (P115)', () => {
    const db = new Db(':memory:');
    migrate(db, MIGRATIONS.filter((m) => m.version <= 13), 0);
    const words = { break: ['walk'], food: [], gym: [], sleep: [], game: [] };
    db.run("INSERT INTO settings (key, value) VALUES ('tagKeywords', ?)", JSON.stringify(words));
    migrate(db, MIGRATIONS, 0);
    const read = () => JSON.parse(db.get<{ value: string }>("SELECT value FROM settings WHERE key = 'tagKeywords'")!.value);
    expect(read().break).toEqual(['walk', 'dev*']);
    // Already there (on any tag): left alone.
    const db2 = new Db(':memory:');
    migrate(db2, MIGRATIONS.filter((m) => m.version <= 13), 0);
    db2.run("INSERT INTO settings (key, value) VALUES ('tagKeywords', ?)", JSON.stringify({ ...words, game: ['DEV*'] }));
    migrate(db2, MIGRATIONS, 0);
    expect(JSON.parse(db2.get<{ value: string }>("SELECT value FROM settings WHERE key = 'tagKeywords'")!.value).break).toEqual(['walk']);
    db.close();
    db2.close();
  });
});
