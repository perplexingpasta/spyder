import { describe, expect, it } from 'vitest';
import { dailyName, isDailyDue, parseBackupName, preUpdateName, toPrune } from './backup';
import { dateKey } from './schedule';

const days = (n: number) => Array.from({ length: n }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);

describe('backup names (P112)', () => {
  it('round-trip', () => {
    expect(dailyName('2026-11-29')).toBe('spyder-2026-11-29.db');
    expect(preUpdateName(12, '2026-11-29')).toBe('spyder-before-v12-2026-11-29.db');
    expect(parseBackupName(dailyName('2026-11-29'))).toEqual({ kind: 'daily', date: '2026-11-29' });
    expect(parseBackupName(preUpdateName(12, '2026-11-29'))).toEqual({ kind: 'preUpdate', date: '2026-11-29', version: 12 });
  });

  it('reject every other file', () => {
    for (const f of ['backup-before-blocks', 'notes.txt', 'spyder.db', 'spyder-2026-11-29.db.tmp', 'spyder-2026-11-29.db-wal', 'my-spyder-2026-11-29.db', 'spyder-before-vX-2026-11-29.db'])
      expect(parseBackupName(f)).toBeNull();
  });
});

describe('toPrune (P112)', () => {
  it('never lists a file it does not recognise', () => {
    const others = ['backup-before-blocks', 'notes.txt', 'spyder.db', 'x.tmp'];
    expect(toPrune([...others, ...days(20).map(dailyName)]).filter((f) => others.includes(f))).toEqual([]);
    expect(toPrune(others)).toEqual([]);
  });

  it('keeps the newest 14 daily copies', () => {
    const files = days(20).map(dailyName).reverse();
    expect(toPrune(files).sort()).toEqual(days(6).map(dailyName));
  });

  it('keeps the newest 5 pre-update copies, by date and then version', () => {
    const files = [
      preUpdateName(3, '2026-11-01'),
      preUpdateName(4, '2026-11-01'),
      preUpdateName(5, '2026-11-02'),
      preUpdateName(6, '2026-11-03'),
      preUpdateName(7, '2026-11-04'),
      preUpdateName(8, '2026-11-04'),
      preUpdateName(9, '2026-11-05'),
    ];
    expect(toPrune(files).sort()).toEqual([preUpdateName(3, '2026-11-01'), preUpdateName(4, '2026-11-01')]);
  });

  it('counts the two kinds apart', () => {
    const files = [...days(14).map(dailyName), ...days(5).map((d) => preUpdateName(1, d))];
    expect(toPrune(files)).toEqual([]);
  });
});

describe('isDailyDue (P112)', () => {
  it('turns due at local midnight', () => {
    const before = dateKey(new Date(2026, 10, 29, 23, 59, 59).getTime());
    const after = dateKey(new Date(2026, 10, 30, 0, 0, 1).getTime());
    const files = [dailyName('2026-11-29'), preUpdateName(12, '2026-11-30')];
    expect(isDailyDue(files, before)).toBe(false);
    expect(isDailyDue(files, after)).toBe(true);
    expect(isDailyDue([], before)).toBe(true);
  });
});
