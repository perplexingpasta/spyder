import type { Db } from './db';

export interface Migration {
  version: number;
  sql: string;
}

function applied(db: Db): Set<number> {
  const hasTable = db.get(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'",
  );
  return new Set(
    hasTable ? db.all<{ version: number }>('SELECT version FROM schema_migrations').map((r) => r.version) : [],
  );
}

/** The highest version applied, or 0 for a new file. */
export function schemaVersion(db: Db): number {
  return Math.max(0, ...applied(db));
}

/** The versions migrate() would apply, in order. */
export function pendingVersions(db: Db, migrations: Migration[]): number[] {
  const done = applied(db);
  return migrations
    .map((m) => m.version)
    .filter((v) => !done.has(v))
    .sort((a, b) => a - b);
}

/** Applies migrations whose version isn't in schema_migrations yet. Returns the versions applied. */
export function migrate(db: Db, migrations: Migration[], nowMs: number): number[] {
  const pending = pendingVersions(db, migrations);
  for (const v of pending) {
    const m = migrations.find((x) => x.version === v)!;
    db.transaction(() => {
      db.exec(m.sql);
      db.run('INSERT INTO schema_migrations (version, applied_ms) VALUES (?, ?)', m.version, nowMs);
    });
  }
  return pending;
}
