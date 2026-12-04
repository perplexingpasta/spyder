import { beforeEach, describe, expect, it } from 'vitest';
import { initialState } from '../../core/blockEngine';
import type { Effect } from '../../core/types';
import { block, freshDb, T } from '../testkit';
import type { Db } from './db';
import { answerSuggestions, applyDbEffects, BREAK_NAME, lastAnswer, loadHeartbeat, pendingBlocks, saveHeartbeat, writeAnswers } from './repo';

type DbEffect = Extract<Effect, { db: string }>;
let db: Db;
beforeEach(() => {
  db = freshDb();
});

const insert = (id: string, startedMs: number): DbEffect => ({
  db: 'insertSession',
  row: { id, kind: 'open', name: null, projectId: null, plannedSec: 900, direction: null, status: 'running', startedMs, createdMs: startedMs },
});

describe('applyDbEffects', () => {
  it('applies effects in order', () => {
    applyDbEffects(db, [
      insert('s1', T(10)),
      { db: 'openSegment', row: { id: 'g1', sessionId: 's1', startMs: T(10), source: 'live' } },
      { db: 'closeSegment', row: { id: 'g1', endMs: T(10, 15) } },
      { db: 'updateSession', row: { id: 's1', status: 'done', endedMs: T(10, 15), elapsedSec: 900 } },
    ] as DbEffect[]);
    expect(db.get('SELECT status, ended_ms, elapsed_sec FROM sessions')).toEqual({ status: 'done', ended_ms: T(10, 15), elapsed_sec: 900 });
    expect(db.get('SELECT start_ms, end_ms FROM segments')).toEqual({ start_ms: T(10), end_ms: T(10, 15) });
  });

  it('rolls back every effect when one fails', () => {
    // The second insert reuses the id, so the batch fails part-way.
    expect(() => applyDbEffects(db, [insert('s1', T(10)), insert('s2', T(10, 15)), insert('s1', T(10, 30))])).toThrow();
    expect(db.get('SELECT count(*) AS n FROM sessions')).toEqual({ n: 0 });
  });
});

describe('writeAnswers (P60, P66, P75)', () => {
  it('a break with no answer is named Break and loses its rating; work keeps the answer', () => {
    const a = block(db, { start: T(10), end: T(10, 15), efficiency: 75 });
    const b = block(db, { start: T(10, 15), end: T(10, 30) });
    writeAnswers(db, [
      { id: a, answer: null, tag: 'break' },
      { id: b, answer: 'Email', tag: 'work', efficiency: 50 },
    ]);
    expect(db.get('SELECT kind, tag, name, efficiency FROM sessions WHERE id = ?', a)).toEqual({ kind: 'break', tag: null, name: BREAK_NAME, efficiency: null });
    expect(db.get('SELECT kind, tag, name, efficiency FROM sessions WHERE id = ?', b)).toEqual({ kind: 'open', tag: null, name: 'Email', efficiency: 50 });
    writeAnswers(db, [{ id: b, answer: 'Lunch', tag: 'food' }]);
    expect(db.get('SELECT kind, tag, name, efficiency FROM sessions WHERE id = ?', b)).toEqual({ kind: 'break', tag: 'food', name: 'Lunch', efficiency: null });
  });
});

describe('answerSuggestions (P114)', () => {
  it('suggests answers of every tag, most recent first, but never the asleep-or-off preset', () => {
    block(db, { start: T(10), end: T(10, 15), answer: 'Writing' });
    block(db, { start: T(10, 15), end: T(10, 30), tag: 'break', answer: 'walk' });
    block(db, { start: T(10, 30), end: T(10, 45), tag: 'game', answer: 'Gaming' });
    block(db, { start: T(10, 45), end: T(11), tag: 'break', answer: 'Computer asleep or off' });
    expect(answerSuggestions(db, 'w')).toEqual(['walk', 'Writing']);
    expect(answerSuggestions(db, 'G')).toEqual(['Gaming']);
    expect(answerSuggestions(db, 'comp')).toEqual([]);
  });
});

describe('lastAnswer (P118)', () => {
  it('is the latest answer of any tag, but never the asleep-or-off preset', () => {
    block(db, { start: T(10), end: T(10, 15), answer: 'Writing' });
    expect(lastAnswer(db)).toBe('Writing');
    block(db, { start: T(10, 15), end: T(10, 30), tag: 'break', answer: 'walk' });
    expect(lastAnswer(db)).toBe('walk');
    block(db, { start: T(10, 30), end: T(10, 45), tag: 'game', answer: 'Gaming' });
    expect(lastAnswer(db)).toBe('Gaming');
    block(db, { start: T(10, 45), end: T(11), tag: 'break', answer: 'Computer asleep or off' });
    block(db, { start: T(11), end: T(11, 15) });
    expect(lastAnswer(db)).toBe('Gaming');
  });
});

describe('pendingBlocks (P60)', () => {
  it('lists unanswered ended work blocks in the range, oldest first; not answered, deleted, break or running ones', () => {
    const late = block(db, { start: T(11), end: T(11, 15) });
    const early = block(db, { start: T(10), end: T(10, 15) });
    block(db, { start: T(10, 15), end: T(10, 30), answer: 'A' });
    block(db, { start: T(10, 30), end: T(10, 45), tag: 'break' });
    const gone = block(db, { start: T(10, 45), end: T(11) });
    db.run('UPDATE sessions SET deleted_ms = 1 WHERE id = ?', gone);
    db.run("INSERT INTO sessions (id, kind, status, started_ms, created_ms) VALUES ('run', 'open', 'running', ?, ?)", T(11, 15), T(11, 15));
    block(db, { start: T(9), end: T(9, 15) }); // before the range
    expect(pendingBlocks(db, T(10), T(12)).map((r) => r.id)).toEqual([early, late]);
  });

  it('lists blocks over time asleep or off as unanswered work blocks, marked asleep (P116)', () => {
    applyDbEffects(db, [{ db: 'insertGapBlock', row: { id: 'gap', segmentId: 'g-gap', startMs: T(10), endMs: T(11), createdMs: T(11) } }]);
    expect(db.get("SELECT kind, tag, name, asleep FROM sessions WHERE id = 'gap'")).toEqual({ kind: 'open', tag: null, name: null, asleep: 1 });
    expect(pendingBlocks(db, T(10), T(12))).toEqual([{ id: 'gap', start_ms: T(10), end_ms: T(11), asleep: 1 }]);
  });
});

describe('heartbeat', () => {
  it('round-trips, and corrupt JSON gives null', () => {
    expect(loadHeartbeat(db)).toBeNull();
    const state = initialState();
    saveHeartbeat(db, T(10), state);
    saveHeartbeat(db, T(11), state);
    expect(loadHeartbeat(db)).toEqual({ tsMs: T(11), state });
    db.run("UPDATE heartbeat SET engine_state = '{not json'");
    expect(loadHeartbeat(db)).toBeNull();
  });
});
