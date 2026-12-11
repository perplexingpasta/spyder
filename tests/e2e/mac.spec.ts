/// <reference lib="dom" />
// The Mac version (P121, ADR-0014). Runs on Windows with SPYDER_FAKE_MAC=1, on a Mac's dev build, and on a Mac
// against the installed app (SPYDER_EXE), so it asserts nothing Windows-only.
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, shot, type Launched } from './helpers';

let s: Launched;
test.beforeAll(async () => {
  s = await launch({ scale: 1, env: { SPYDER_FAKE_MAC: '1' } });
});
test.afterAll(async () => {
  await s?.close();
});

const gadgetWindows = () =>
  s.app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().filter((w) => w.webContents.getURL().includes('#/gadget')).length);

const MENU = ['Show widget', 'Open dashboard', 'Start', 'Restart', 'Quit'];

test('Mac mode is on and nothing captures activity', async () => {
  const st = await s.debug.state();
  expect(st.macMode).toBe(true);
  expect(st.capture).toBe(false);
});

test('the log start line names the platform and Mac mode', async () => {
  const platform = await s.app.evaluate(() => process.platform);
  const start = readFileSync(join(s.dataDir, 'logs', 'spyder.log'), 'utf8')
    .split('\n')
    .find((l) => l.includes(' INFO started '))!;
  expect(start).toContain('mac mode');
  expect(start).toContain(platform);
});

test('no gadget, in the tray or as a window, even with its setting on', async () => {
  expect((await s.debug.trayInfo()).menu).toEqual(MENU);
  expect(await gadgetWindows()).toBe(0);
  await s.dashboard.evaluate(() => window.spyder.setSettings({ gadget: true }));
  await s.widget.waitForTimeout(1500);
  expect(await gadgetWindows()).toBe(0);
  expect((await s.debug.trayInfo()).menu).toEqual(MENU);
});

test('a block runs and is answered; the tray menu follows Start and Stop by itself (C23)', async () => {
  // As startFromSidebar in widget.spec.ts, with the shortest block length the sidebar allows.
  await s.widget.evaluate(() => window.spyder.openDashboard('today'));
  const len = s.dashboard.getByTestId('block-length');
  await len.fill('5');
  await len.press('Enter');
  await s.dashboard.getByTestId('sidebar-start').click();
  await expect.poll(async () => ((await s.debug.state()).host as { engine: { loop: unknown } }).engine.loop).not.toBeNull();
  await expect.poll(async () => (await s.debug.trayInfo()).menu).toContain('Stop');

  await s.debug.advance(5 * 60 + 5);
  const p = s.prompt;
  await expect(p.getByTestId('prompt-account')).toBeVisible();
  await p.getByLabel('Answer').fill('testing');
  await shot(p, 'mac-prompt');
  await p.getByTestId('account-save').click();
  await expect
    .poll(() => s.db().prepare('SELECT name, kind FROM sessions WHERE deleted_ms IS NULL ORDER BY started_ms').get())
    .toEqual({ name: 'testing', kind: 'open' });

  await s.dashboard.getByTestId('sidebar-stop').click();
  await expect.poll(async () => (await s.debug.trayInfo()).menu).toEqual(MENU);
});
