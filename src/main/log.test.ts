import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initLog, log } from './log';

let dir: string;
let t: number;
const lines = () => readFileSync(join(dir, 'spyder.log'), 'utf8').trimEnd().split('\n');

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'spyder-log-'));
  t = new Date(2026, 10, 29, 20, 31, 5, 123).getTime();
  initLog(dir, () => t);
  // Keep the test output clean; the console mirror is not under test.
  for (const m of ['log', 'warn', 'error'] as const) vi.spyOn(console, m).mockImplementation(() => undefined);
});

describe('log file (P113)', () => {
  it('writes the time, the level and the message, and an error adds its stack', () => {
    log.info('started');
    log.error('tick', new Error('boom'));
    const [a, b] = lines();
    expect(a).toBe('2026-11-29 20:31:05.123 INFO started');
    expect(b).toMatch(/^2026-11-29 20:31:05\.123 ERROR tick Error: boom/);
    expect(readFileSync(join(dir, 'spyder.log'), 'utf8')).toContain('log.test.ts');
  });

  it('folds the same message within 60 s and says how often it repeated', () => {
    for (let i = 0; i < 5; i++) {
      log.error('tick', 'same');
      t += 1000;
    }
    expect(lines()).toHaveLength(1);
    t += 60_000;
    log.error('tick', 'same');
    expect(lines()).toHaveLength(2);
    expect(lines()[1]).toMatch(/ERROR tick same \(repeated 4 times\)$/);
    // A different message is never held back.
    log.error('tick', 'other');
    expect(lines()).toHaveLength(3);
  });

  it('moves a log over 1 MB to spyder.old.log at start', () => {
    writeFileSync(join(dir, 'spyder.log'), 'x'.repeat(1024 * 1024 + 1));
    initLog(dir, () => t);
    log.info('fresh');
    expect(existsSync(join(dir, 'spyder.old.log'))).toBe(true);
    expect(lines()).toEqual(['2026-11-29 20:31:05.123 INFO fresh']);
  });

  it('keeps a small log at start', () => {
    log.info('one');
    initLog(dir, () => t);
    log.info('two');
    expect(lines()).toHaveLength(2);
    expect(existsSync(join(dir, 'spyder.old.log'))).toBe(false);
  });

  it('never throws when the log dir cannot be written', () => {
    const blocker = join(dir, 'a-file');
    writeFileSync(blocker, '');
    expect(() => {
      initLog(join(blocker, 'logs'), () => t);
      log.error('still fine', new Error('x'));
    }).not.toThrow();
  });
});
