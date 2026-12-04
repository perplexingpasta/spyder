import { beforeEach, describe, expect, it } from 'vitest';
import type { EngineError } from '../core/types';
import { BlockEditor, type EditResult } from './blockEdit';
import type { Db } from './db/db';
import { summaryFor } from './report';
import { asHost, block, fakeApp, fakeHost, freshDb, T, type FakeHost } from './testkit';

const NOW = T(17, 30);
let db: Db;
let host: FakeHost;
let ed: BlockEditor;

beforeEach(() => {
  db = freshDb();
  host = fakeHost();
  ed = new BlockEditor(fakeApp(db, NOW), asHost(host));
});

/** Everything an edit can touch, to compare before and after. */
const dump = () => ({
  sessions: db.all('SELECT * FROM sessions ORDER BY id'),
  segments: db.all('SELECT * FROM segments ORDER BY id'),
  merges: db.all('SELECT * FROM merges ORDER BY id'),
});
const row = (id: string) => db.get('SELECT * FROM sessions WHERE id = ?', id)!;
type Out = EditResult | { ok: true } | EngineError;
const ok = <R extends Out>(r: R) => {
  if ('error' in r) throw new Error(r.message);
  return r as Exclude<R, EngineError>;
};
const refused = (r: Out) => ('error' in r ? r.message : null);

describe('delete and undo (P64)', () => {
  it('hides the blocks, their time becomes untracked, and undo gives back exactly the rows before', () => {
    const a = block(db, { start: T(10), end: T(10, 15), answer: 'A' });
    const b = block(db, { start: T(10, 15), end: T(10, 30), answer: 'B' });
    const before = dump();
    const r = ok(ed.delete([a, b]));
    expect(r.message).toBe('Deleted 2 blocks');
    expect(row(a).deleted_ms).toBe(NOW);
    expect(summaryFor(db, '2026-11-24', NOW, fakeApp(db, NOW).settings).untracked[0]).toMatchObject({ startMs: T(10) });
    expect(host.changed).toBe(1);
    expect(ed.undo(r.undoId)).toEqual({ ok: true });
    expect(dump()).toEqual(before);
    // Only the most recent edit, and only once.
    expect(refused(ed.undo(r.undoId))).toBe('Nothing to undo');
  });
});

describe('merge and unmerge (P73, P86)', () => {
  it('two neighbours become the first block, longer, with both segments and a merges row', () => {
    const a = block(db, { start: T(10), end: T(10, 15), answer: 'A', efficiency: 50 });
    const b = block(db, { start: T(10, 15), end: T(10, 45), answer: 'B', efficiency: 100 });
    ok(ed.merge([b, a], 'AB'));
    expect(row(a)).toMatchObject({ name: 'AB', ended_ms: T(10, 45), elapsed_sec: 2700, deleted_ms: null });
    // P75: the time-weighted mean of the ratings: (15 × 50 + 30 × 100) ÷ 45.
    expect(row(a).efficiency).toBe(83);
    expect(row(b).deleted_ms).toBe(NOW);
    expect(db.all('SELECT id FROM segments WHERE session_id = ? ORDER BY id', a)).toEqual([{ id: `g-${a}` }, { id: `g-${b}` }]);
    expect(db.all('SELECT keep_id FROM merges')).toEqual([{ keep_id: a }]);
  });

  it('unmerge puts both blocks back as they were', () => {
    const a = block(db, { start: T(10), end: T(10, 15), answer: 'A' });
    const b = block(db, { start: T(10, 15), end: T(10, 30), answer: 'B', efficiency: 75 });
    const before = dump();
    ok(ed.merge([a, b], 'AB'));
    const r = ok(ed.unmerge(a));
    expect(r.message).toBe('Unmerged “AB” into 2 blocks');
    expect(dump()).toEqual(before);
    expect(refused(ed.unmerge(a))).toBe('This block wasn’t made by a merge');
  });

  it('undo of an unmerge brings the merged block and its merge record back', () => {
    const a = block(db, { start: T(10), end: T(10, 15), answer: 'A' });
    const b = block(db, { start: T(10, 15), end: T(10, 30), answer: 'B' });
    ok(ed.merge([a, b], 'AB'));
    const merged = dump();
    ok(ed.undo(ok(ed.unmerge(a)).undoId));
    expect(dump()).toEqual(merged);
  });

  it('refuses work with a break, different tags, a gap between, one block, and a work block with no answer', () => {
    const a = block(db, { start: T(10), end: T(10, 15), answer: 'A' });
    const brk = block(db, { start: T(10, 15), end: T(10, 30), tag: 'break' });
    const gym = block(db, { start: T(10, 30), end: T(10, 45), tag: 'gym' });
    const food = block(db, { start: T(10, 45), end: T(11), tag: 'food' });
    const late = block(db, { start: T(11, 5), end: T(11, 20), answer: 'C' }); // 5 untracked minutes before it
    const before = dump();
    expect(refused(ed.merge([a, brk], 'x'))).toBe('A break can’t be merged with work blocks. Change their tags first.');
    expect(refused(ed.merge([gym, food], null))).toBe('Blocks with different tags can’t be merged. Change their tags first.');
    expect(refused(ed.merge([food, late], 'x'))).toBe('Only blocks next to each other can be merged');
    expect(refused(ed.merge([a], 'x'))).toBe('Pick at least two blocks');
    const b = block(db, { start: T(11, 20), end: T(11, 35), answer: 'D' });
    expect(refused(ed.merge([late, b], '  '))).toBe('Say what you did');
    expect(dump().merges).toEqual(before.merges);
  });

  it('merge repeats joins only neighbours with the same tag and answer, with one undo', () => {
    const a1 = block(db, { start: T(10), end: T(10, 15), answer: 'A' });
    const a2 = block(db, { start: T(10, 15), end: T(10, 30), answer: 'A' });
    const g = block(db, { start: T(10, 30), end: T(10, 45), tag: 'gym', answer: 'A' });
    const x = block(db, { start: T(10, 45), end: T(11), answer: 'X' });
    const y = block(db, { start: T(11), end: T(11, 15), answer: 'X' });
    const before = dump();
    const r = ok(ed.mergeRepeats('2026-11-24'));
    expect(r.message).toBe('Merged 4 blocks into 2');
    expect(row(a1)).toMatchObject({ ended_ms: T(10, 30), deleted_ms: null });
    expect(row(a2).deleted_ms).toBe(NOW);
    expect(row(g).deleted_ms).toBeNull();
    expect(row(x)).toMatchObject({ ended_ms: T(11, 15), deleted_ms: null });
    expect(row(y).deleted_ms).toBe(NOW);
    ok(ed.undo(r.undoId));
    expect(dump()).toEqual(before);
    expect(refused(ed.mergeRepeats('2026-11-23'))).toBe('No neighbouring blocks share an answer');
  });
});

describe('fill untracked time (P95)', () => {
  it('makes an ended block over the span, and refuses time that is taken, in the future or a work block with no answer', () => {
    block(db, { start: T(10), end: T(11), answer: 'A' });
    const r = ok(ed.fill(T(11), T(11, 30), ' Reading ', 'work'));
    expect(r.message).toBe('Accounted for “Reading”');
    expect(db.get("SELECT kind, name, status, started_ms, ended_ms, elapsed_sec FROM sessions WHERE name = 'Reading'")).toEqual({
      kind: 'open', name: 'Reading', status: 'done', started_ms: T(11), ended_ms: T(11, 30), elapsed_sec: 1800,
    });
    const s = summaryFor(db, '2026-11-24', NOW, fakeApp(db, NOW).settings);
    expect(s.untracked[0]).toMatchObject({ startMs: T(11, 30) });
    expect(refused(ed.fill(T(10, 50), T(11, 40), 'x', 'work'))).toBe('Some of that time already belongs to a block');
    expect(refused(ed.fill(T(17), T(18), 'x', 'work'))).toBe('Only time that has passed can be accounted for');
    expect(refused(ed.fill(T(12), T(12, 30), null, 'work'))).toBe('Say what you did');
    ok(ed.fill(T(12), T(12, 30), null, 'break'));
    expect(db.get('SELECT kind, name FROM sessions WHERE started_ms = ?', T(12))).toEqual({ kind: 'break', name: 'Break' });
  });

  it('an answer that is a tag keyword sets its tag (P114)', () => {
    ok(ed.fill(T(11), T(11, 30), ' Gaming ', 'work'));
    expect(db.get('SELECT kind, tag, name FROM sessions WHERE started_ms = ?', T(11))).toEqual({ kind: 'break', tag: 'game', name: 'Gaming' });
    ok(ed.fill(T(12), T(12, 30), 'WALK', 'work'));
    expect(db.get('SELECT kind, tag, name FROM sessions WHERE started_ms = ?', T(12))).toEqual({ kind: 'break', tag: null, name: 'WALK' });
    ok(ed.fill(T(13), T(13, 30), 'walk to the shop', 'work'));
    expect(db.get('SELECT kind, tag FROM sessions WHERE started_ms = ?', T(13))).toEqual({ kind: 'open', tag: null });
  });

  it('undo hides the filled block again', () => {
    const r = ok(ed.fill(T(11), T(11, 30), 'Reading', 'work'));
    ok(ed.undo(r.undoId));
    expect(db.get("SELECT deleted_ms FROM sessions WHERE name = 'Reading'")).toEqual({ deleted_ms: NOW });
  });
});

describe('tag and rate (P66, P74, P75)', () => {
  it('tagging a rated work block as a break clears its rating; back to work drops the Break name', () => {
    const a = block(db, { start: T(10), end: T(10, 15), efficiency: 75 });
    ok(ed.tag([a], 'break'));
    expect(row(a)).toMatchObject({ kind: 'break', tag: null, name: 'Break', efficiency: null });
    ok(ed.tag([a], 'gym'));
    expect(row(a)).toMatchObject({ kind: 'break', tag: 'gym', name: 'Break' });
    ok(ed.tag([a], 'work'));
    expect(row(a)).toMatchObject({ kind: 'open', tag: null, name: null });
  });

  it('rates work blocks and refuses a break', () => {
    const a = block(db, { start: T(10), end: T(10, 15), answer: 'A' });
    const b = block(db, { start: T(10, 15), end: T(10, 30), tag: 'break' });
    expect(ok(ed.rate([a], 75)).message).toBe('“A” is 75% efficient');
    expect(row(a).efficiency).toBe(75);
    expect(refused(ed.rate([a, b], 50))).toBe('Only work blocks have an efficiency');
    ok(ed.rate([a], null));
    expect(row(a).efficiency).toBeNull();
  });
});

describe('refused edits', () => {
  it('the running block, a deleted block, an unknown id and no blocks', () => {
    const a = block(db, { start: T(10), end: T(10, 15), answer: 'A' });
    db.run("INSERT INTO sessions (id, kind, status, started_ms, created_ms) VALUES ('run', 'open', 'running', ?, ?)", T(17), T(17));
    expect(refused(ed.delete(['run']))).toBe('The running block can’t be edited until it ends');
    host.state.loop = { block: { id: a } };
    expect(refused(ed.rate([a], 50))).toBe('The running block can’t be edited until it ends');
    host.state.loop = null;
    ok(ed.delete([a]));
    expect(refused(ed.delete([a]))).toBe('No such block');
    expect(refused(ed.tag(['nope'], 'break'))).toBe('No such block');
    expect(refused(ed.delete([]))).toBe('Pick a block');
    expect(host.changed).toBe(1);
  });
});
