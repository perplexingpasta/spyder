import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '../core/settings';
import type { Db } from './db/db';
import { insertActivity, saveSchedule, writeAnswers } from './db/repo';
import { completeReview, currentStreak, refreshReview, summaryFor } from './report';
import { block, freshDb, T } from './testkit';

let db: Db;
const S = (over: Partial<Settings> = {}): Settings => ({ ...DEFAULT_SETTINGS, ...over });
beforeEach(() => {
  db = freshDb();
});

describe('summaryFor', () => {
  it('matches a day worked out by hand', () => {
    // Work hours are 10:00–17:00; it's 13:00.
    block(db, { start: T(10), end: T(11), answer: 'A' }); // 60 min work
    block(db, { start: T(11), end: T(11, 15), tag: 'break' }); // 15 min break
    block(db, { start: T(11, 15), end: T(12), answer: 'B' }); // 45 min work
    block(db, { start: T(12), end: T(12, 20), tag: 'sleep' }); // P105: sleep isn't break time
    // 10 minutes of a distracting app (steam.exe, a default rule) inside the first work block.
    insertActivity(db, [{ startMs: T(10, 5), endMs: T(10, 15), exe: 'steam.exe', appName: 'Steam', title: null, domain: null, browser: null, isPrivate: false }]);
    const s = summaryFor(db, '2026-11-24', T(13), S());
    expect(s.workSec).toBe(105 * 60);
    expect(s.breakSec).toBe(15 * 60);
    expect(s.distractingSec).toBe(10 * 60);
    expect(s.productiveSec).toBe(95 * 60);
    expect(s.scheduledSec).toBe(7 * 3600);
    expect(s.score).toBeCloseTo((95 * 60) / (7 * 3600));
    // Untracked runs from the end of the sleep block to now.
    expect(s.untracked.map((u) => [u.startMs, u.endMs])).toEqual([[T(12, 20), T(13)]]);
    expect(s.untrackedSec).toBe(40 * 60);
    expect(s.goalMet).toBe(false);
    expect(summaryFor(db, '2026-11-24', T(13), S({ goalSec: 95 * 60 })).goalMet).toBe(true);
  });
});

describe('reviews (P24, P52)', () => {
  it('completing is refused while a block is unanswered, then writes the snapshot', () => {
    const a = block(db, { start: T(10), end: T(11) });
    expect(completeReview(db, '2026-11-24', T(17, 30), S())).toEqual({ error: 'leftovers', count: 1 });
    expect(db.get('SELECT count(*) AS n FROM reviews')).toEqual({ n: 0 });
    writeAnswers(db, [{ id: a, answer: 'A', tag: 'work' }]);
    expect(completeReview(db, '2026-11-24', T(17, 30), S())).toEqual({ ok: true });
    expect(db.get('SELECT completed_ms, work_sec, productive_sec FROM reviews')).toEqual({ completed_ms: T(17, 30), work_sec: 3600, productive_sec: 3600 });
  });

  it('refreshReview updates a completed review only, and keeps its completion time', () => {
    block(db, { start: T(10), end: T(11), answer: 'A' });
    db.run("INSERT INTO reviews (date, completed_ms, productive_sec, work_sec, scheduled_sec, goal_sec, goal_met, score) VALUES ('2026-11-24', 5, 1, 1, 1, 1, 0, 0)");
    db.run("INSERT INTO reviews (date, completed_ms, productive_sec, work_sec, scheduled_sec, goal_sec, goal_met, score) VALUES ('2026-11-23', NULL, 1, 1, 1, 1, 0, 0)");
    block(db, { start: T(10, 0, 23), end: T(11, 0, 23), answer: 'B' });
    refreshReview(db, '2026-11-24', T(17, 30), S());
    refreshReview(db, '2026-11-23', T(17, 30), S());
    expect(db.get("SELECT completed_ms, work_sec FROM reviews WHERE date = '2026-11-24'")).toEqual({ completed_ms: 5, work_sec: 3600 });
    expect(db.get("SELECT completed_ms, work_sec FROM reviews WHERE date = '2026-11-23'")).toEqual({ completed_ms: null, work_sec: 1 });
  });
});

describe('currentStreak (P27, P111)', () => {
  // A goal of one hour; each met day has one answered hour of work.
  const goal = { goalSec: 3600 };
  const met = (day: number) => block(db, { start: T(10, 0, day), end: T(11, 0, day), answer: 'A' });

  it('counts back from today and stops at the first missed scheduled day; weekends off are skipped', () => {
    met(19); // Thu
    // Fri 20 missed; Sat 21 and Sun 22 aren't work days by default.
    met(23); // Mon
    met(24); // Tue, today
    expect(currentStreak(db, T(17, 30), S(goal))).toBe(2);
  });

  it('today not met yet does not break the streak', () => {
    met(23);
    expect(currentStreak(db, T(10, 30), S(goal))).toBe(1);
  });

  it('a scheduled Sunday counts as met when Sunday is a rest day, and breaks the streak when it isn’t', () => {
    saveSchedule(db, [{ weekday: 0, enabled: true, startMin: 600, endMin: 1020 }]);
    met(20);
    met(23);
    met(24);
    // Sun 22 has no work. Sat 21 isn't scheduled.
    expect(currentStreak(db, T(17, 30), S({ ...goal, sundayRest: true }))).toBe(4);
    expect(currentStreak(db, T(17, 30), S({ ...goal, sundayRest: false }))).toBe(2);
  });
});
