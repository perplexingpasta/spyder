/// <reference lib="dom" />
// The Mac version (P121, ADR-0014). Runs on Windows with SPYDER_FAKE_MAC=1, on a Mac's dev build, and on a Mac
// against the installed app (SPYDER_EXE), so it asserts nothing Windows-only.
import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dateKey } from '../../src/core/schedule';
import { solidBackground } from '../../src/main/platform';
import { INSTALLED_EXE, launch, shot, type Launched } from './helpers';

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
  await expect(p.getByTestId('prompt-asks')).toHaveCount(0); // To sort needs activity, so it never shows (P121)
  await p.getByLabel('Answer').fill('testing');
  await shot(p, 'mac-prompt');
  await p.getByTestId('account-save').click();
  await expect
    .poll(() => s.db().prepare('SELECT name, kind FROM sessions WHERE deleted_ms IS NULL ORDER BY started_ms').get())
    .toEqual({ name: 'testing', kind: 'open' });

  await s.dashboard.getByTestId('sidebar-stop').click();
  await expect.poll(async () => (await s.debug.trayInfo()).menu).toEqual(MENU);
});

// ---- phase 2: the pages (P121). Runs after the block above, so the pages aren't empty. --------------------------

const page = async (route: string, testId: string) => {
  await s.dashboard.evaluate((r) => window.spyder.openDashboard(r), route);
  await s.dashboard.getByTestId(testId).waitFor();
  // Let the page's fade-in and the sidebar pill finish, so the shots show the page.
  await s.dashboard.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  return s.dashboard;
};

test('the pages learn Mac mode', async () => {
  expect(await s.dashboard.evaluate(() => window.spyder.mac)).toBe(true);
});

test('no Rules page: the sidebar has no Rules item and its route shows Today', async () => {
  const d = await page('today', 'today');
  await expect(d.locator('[data-nav=settings]')).toBeVisible();
  await expect(d.locator('[data-nav=rules]')).toHaveCount(0);
  await d.evaluate(() => window.spyder.openDashboard('rules'));
  await expect(d.locator('h1')).toHaveText('Today');
  await expect(d.getByTestId('today')).toBeVisible();
});

test('Today has no app track, Apps & sites or Distractions', async () => {
  const d = await page('today', 'today');
  await expect(d.getByTestId('timeline-card')).toBeVisible();
  await expect(d.getByText('testing').first()).toBeVisible();
  await expect(d.getByTestId('app-track-toggle')).toHaveCount(0);
  await expect(d.getByTestId('app-legend')).toHaveCount(0);
  await expect(d.getByRole('heading', { name: 'Apps & sites' })).toHaveCount(0);
  await expect(d.getByTestId('app-row')).toHaveCount(0);
  await expect(d.getByRole('heading', { name: 'Distractions' })).toHaveCount(0);
  await expect(d.getByTestId('off-hours-note')).toHaveCount(0);
  await shot(d, 'mac-today');
});

test('Week has no Apps & sites card; Time by day is full width; the legend is Productive, Break, Away', async () => {
  const d = await page('week', 'week');
  await d.getByTestId('week-bars').waitFor();
  await expect(d.getByText('Apps & sites')).toHaveCount(0);
  await expect(d.getByTestId('week-legend').locator('> span')).toHaveText(['Productive', 'Break', 'Away']);
  const [bars, row] = await Promise.all([
    d.getByTestId('week-bars').evaluate((e) => e.getBoundingClientRect().width),
    d.getByTestId('week').evaluate((e) => e.clientWidth),
  ]);
  expect(bars).toBeGreaterThan(row * 0.85);
  await shot(d, 'mac-week');
});

test('Month and the Visualizer show nothing fed only by activity', async () => {
  const d = await page('month', 'month');
  await expect(d.getByText('Apps & sites')).toHaveCount(0);
  await page('visualizer', 'visualizer');
  await expect(d.getByTestId('viz-app-legend')).toHaveCount(0);
});

test('Review has no Distracting cell', async () => {
  const d = await page('review', 'review-productive');
  await expect(d.getByText('Break', { exact: true })).toBeVisible();
  await expect(d.getByText('Distracting', { exact: true })).toHaveCount(0);
  await shot(d, 'mac-review');
});

test('Settings hides the nudge, gadget, glass, app colour and Tracking rows; the login item is named for a Mac', async () => {
  const d = await page('settings', 'settings');
  for (const id of ['set-nudgeAfterSec', 'set-nudgeRepeatSec', 'set-nudgeResetSec', 'set-gadget', 'set-glassTint', 'app-colors', 'set-sampleIntervalSec', 'set-appPercentScope']) {
    await expect(d.getByTestId(id), id).toHaveCount(0);
  }
  for (const label of ['Nudge after', 'Repeat nudge', 'Distraction reset', "How I'll improve gadget", 'Glass tint', 'App colours', 'Tracking', 'Start Spyder when Windows starts']) {
    await expect(d.getByText(label, { exact: true }), label).toHaveCount(0);
  }
  await expect(d.getByText('Start Spyder when you log in', { exact: true })).toBeVisible();
  await expect(d.getByLabel('Start when you log in')).toBeVisible();
  for (const id of ['set-idleThresholdSec', 'set-keepWorkingStepMin', 'set-hotkey', 'set-workColor']) {
    await expect(d.getByTestId(id), id).toBeVisible();
  }
  // The hidden rows are in the lower half: show that part.
  await d.getByTestId('settings').evaluate((e) => (e.scrollTop = e.scrollHeight));
  await shot(d, 'mac-settings');
});

test('the export has no Activity or App-Site summary sheet', async () => {
  const day = dateKey((await s.debug.state()).now as number);
  const xlsxPath = join(s.dataDir, 'out', 'export.xlsx');
  const r = await s.dashboard.evaluate(
    ([d, x, c]) => window.spyder.exportData({ from: d, to: d, xlsxPath: x, csvDir: c }),
    [day, xlsxPath, join(s.dataDir, 'out', 'csv')] as const,
  );
  expect(r).toMatchObject({ ok: true });
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);
  const names = wb.worksheets.map((w) => w.name);
  expect(names).toContain('Sessions');
  expect(names).not.toContain('Activity');
  expect(names).not.toContain('App-Site summary');
});

// ---- phase 3: a real Mac's windows (C2–C5, C11). Skipped elsewhere; the Build Mac app workflow runs it. ------------

test.describe('a real Mac', () => {
  test.skip(process.platform !== 'darwin', 'real-Mac window code (C11)');

  let m: Launched;
  let launchedAt = 0;
  test.beforeAll(async () => {
    m = await launch({ scale: 1, env: { SPYDER_FAKE_MAC: '1' } });
    launchedAt = Date.now();
  });
  test.afterAll(async () => {
    await m?.close();
  });

  const win = (hash: string) =>
    m.app.evaluate(({ BrowserWindow, nativeTheme }, h) => {
      const w = BrowserWindow.getAllWindows().find((x) => x.webContents.getURL().includes(`#/${h}`));
      return { visible: w?.isVisible() ?? null, bg: w?.getBackgroundColor().toLowerCase() ?? null, dark: nativeTheme.shouldUseDarkColors };
    }, hash);
  const errorLines = () =>
    readFileSync(join(m.dataDir, 'logs', 'spyder.log'), 'utf8')
      .split('\n')
      .filter((l) => l.includes(' ERROR ')).length;

  test('launching does not open the dashboard (C2)', async () => {
    await m.widget.waitForTimeout(Math.max(0, launchedAt + 3000 - Date.now()));
    expect((await win('dashboard')).visible).toBe(false);
  });

  test('the application menu keeps its Edit menu, so copy and paste work', async () => {
    const edit = await m.app.evaluate(({ Menu }) => {
      const items = Menu.getApplicationMenu()?.items ?? [];
      const e = items.find((i) => (i.role ?? '').toLowerCase() === 'editmenu' || i.label === 'Edit');
      return e?.submenu?.items.map((i) => (i.role ?? '').toLowerCase()) ?? null;
    });
    expect(edit).toContain('paste');
  });

  test('the dashboard and the prompt have a solid background in the page colour (C5)', async () => {
    for (const h of ['dashboard', 'prompt']) {
      const w = await win(h);
      expect(w.bg, h).toBe(solidBackground(w.dark));
    }
  });

  test('switching the theme repaints the dashboard and logs no error', async () => {
    const before = errorLines();
    for (const theme of ['light', 'dark'] as const) {
      await m.dashboard.evaluate((t) => window.spyder.setSettings({ theme: t }), theme);
      await expect.poll(async () => (await win('dashboard')).bg).toBe(solidBackground(theme === 'dark'));
    }
    expect(errorLines()).toBe(before);
  });

  test("the bar's minimize hides it, and Show widget brings it back (C3)", async () => {
    await m.widget.evaluate(() => window.spyder.minimizeWidget());
    await expect.poll(async () => (await win('widget')).visible).toBe(false);
    await m.dashboard.evaluate(() => window.spyder.showWidget());
    await expect.poll(async () => (await win('widget')).visible).toBe(true);
  });

  test('the installed app is packaged and its log names darwin and Mac mode', async () => {
    test.skip(!INSTALLED_EXE, 'set SPYDER_EXE to the installed app');
    expect(await m.app.evaluate(({ app }) => app.isPackaged)).toBe(true);
    const start = readFileSync(join(m.dataDir, 'logs', 'spyder.log'), 'utf8')
      .split('\n')
      .find((l) => l.includes(' INFO started '))!;
    expect(start).toContain('darwin');
    expect(start).toContain('mac mode');
  });
});
