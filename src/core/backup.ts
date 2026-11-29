// Backup names and which to keep (P112). Pure: the file work is in src/main/db/backup.ts.

export type BackupName = { kind: 'daily'; date: string } | { kind: 'preUpdate'; date: string; version: number };

const KEEP_DAILY = 14;
const KEEP_PRE_UPDATE = 5;
const DAILY = /^spyder-(\d{4}-\d{2}-\d{2})\.db$/;
const PRE_UPDATE = /^spyder-before-v(\d+)-(\d{4}-\d{2}-\d{2})\.db$/;

/** `spyder-2026-11-29.db` */
export function dailyName(date: string): string {
  return `spyder-${date}.db`;
}

/** `spyder-before-v12-2026-11-29.db`: the data as it was at `fromVersion`, before the update. */
export function preUpdateName(fromVersion: number, date: string): string {
  return `spyder-before-v${fromVersion}-${date}.db`;
}

/** A backup's kind and date, or null for any other file (a user's own file, a `.tmp`, `backup-before-blocks`). */
export function parseBackupName(file: string): BackupName | null {
  const d = DAILY.exec(file);
  if (d) return { kind: 'daily', date: d[1]! };
  const p = PRE_UPDATE.exec(file);
  if (p) return { kind: 'preUpdate', date: p[2]!, version: Number(p[1]) };
  return null;
}

export function isDailyDue(files: string[], today: string): boolean {
  return !files.includes(dailyName(today));
}

/** Backups beyond the newest 14 daily and the newest 5 pre-update ones. Never a file parseBackupName rejects. */
export function toPrune(files: string[]): string[] {
  const parsed = files.flatMap((f) => {
    const b = parseBackupName(f);
    return b ? [{ f, b }] : [];
  });
  const daily = parsed.filter((x) => x.b.kind === 'daily').sort((x, y) => y.b.date.localeCompare(x.b.date));
  const version = (x: (typeof parsed)[number]) => (x.b.kind === 'preUpdate' ? x.b.version : 0);
  const pre = parsed
    .filter((x) => x.b.kind === 'preUpdate')
    .sort((x, y) => y.b.date.localeCompare(x.b.date) || version(y) - version(x));
  return [...daily.slice(KEEP_DAILY), ...pre.slice(KEEP_PRE_UPDATE)].map((x) => x.f);
}
