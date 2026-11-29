/// <reference lib="dom" />
// P113: an unexpected error is logged and Spyder keeps running. The block loop survives failing ticks, and a
// throwing IPC handler leaves the app answering.
import { expect, test } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, type Launched } from './helpers';

let s: Launched | undefined;
test.afterEach(async () => {
  await s?.close().catch(() => undefined);
  s = undefined;
});

type Loop = { block: { id: string; startedMs: number } } | null;
const loop = async (l: Launched) => ((await l.debug.state()).host as { engine: { loop: Loop } }).engine.loop;
const readLog = (l: Launched) => {
  const f = join(l.dataDir, 'logs', 'spyder.log');
  return existsSync(f) ? readFileSync(f, 'utf8') : '';
};
const MIN = 60_000;

test('the block loop keeps running after ticks fail, and the error is logged once (P113)', async () => {
  s = await launch({ scale: 1 });
  await s.widget.evaluate(() => window.spyder.openDashboard('today'));
  await s.dashboard.getByTestId('sidebar-start').click();
  await expect.poll(() => loop(s!)).not.toBeNull();
  const first = (await loop(s))!.block;

  // The next 3 ticks throw. Past the block's end, the block must still end, be asked about, and the next block run.
  await s.debug.failTicks(3);
  await s.debug.setNow(first.startedMs + 15 * MIN + 5_000);
  await expect(s.prompt.getByTestId('prompt-account')).toBeVisible({ timeout: 15_000 });
  await expect.poll(async () => (await loop(s!))?.block.startedMs).toBe(first.startedMs + 15 * MIN);
  expect(((await s.debug.state()).host as { failTicks: number }).failTicks).toBe(0);
  // The bar counts again within the new block.
  const timer = async () => ((await s!.debug.state()).host as { widgetVM: { timerSec: number } }).widgetVM.timerSec;
  const t1 = await timer();
  await expect.poll(timer, { timeout: 5_000 }).toBeGreaterThan(t1);

  // Three failures in a few seconds are one line (the flood guard), not three.
  expect(readLog(s).match(/ERROR tick Error: debug: failTicks/g)).toHaveLength(1);
});

test('a throwing IPC handler is logged and the app still answers (P113)', async () => {
  s = await launch();
  // null isn't a list of answers: the handler throws, which is a bug path, not an EngineError.
  const err = await s.dashboard.evaluate(() =>
    window.spyder.answerBlocks(null as never).then(
      () => null,
      (e: unknown) => String(e),
    ),
  );
  expect(err).not.toBeNull();
  await expect.poll(() => readLog(s!)).toContain('ERROR ipc answerBlocks');
  const day = await s.dashboard.evaluate(() => window.spyder.getDay());
  expect(day.date).toBe('2026-11-24');
});
