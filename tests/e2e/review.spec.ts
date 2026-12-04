// Phase 5: the end-of-day review opens at 17:00, gates on leftovers, persists, and snapshots.
import { expect, test } from '@playwright/test';
import { launch, shot } from './helpers';

test('review opens at 17:00, gates on leftovers, persists and completes', async () => {
  const s = await launch({ now: '2026-11-24T16:30:00' }); // Tuesday, work 10–17
  try {
    const d = s.dashboard;
    await s.prompt.getByTestId('reminder-start').click();
    await expect.poll(async () => ((await s.debug.state()).host as { engine: { loop: unknown } }).engine.loop).not.toBeNull();
    await s.debug.setNow(new Date('2026-11-24T17:00:05').getTime());
    await expect.poll(async () => (await s.debug.state()).dashboardVisible, { timeout: 10_000 }).toBe(true);
    await expect.poll(() => d.url()).toContain('#/dashboard/review');

    // Leftovers: the blocks 16:30–16:45 and 16:45–17:00 aren't accounted for (P60).
    const complete = d.getByTestId('complete-review');
    const left = d.getByTestId('leftover-block');
    await expect(left).toHaveCount(2);
    await expect(left.first()).toContainText('What did you do 16:30–16:45?');
    await expect(complete).toBeDisabled();
    await expect(d.getByTestId('review-badge')).toHaveText('2');
    await shot(d, 'review-leftovers');

    await left.first().getByLabel('Answer').fill('Planning the week');
    await left.first().getByRole('button', { name: 'Save' }).click();
    await expect(left).toHaveCount(1);
    await left.first().getByLabel('Answer').fill('break');
    await left.first().getByRole('button', { name: 'Save' }).click();
    await expect(d.getByTestId('all-accounted')).toBeVisible();
    await expect(complete).toBeEnabled();
    const named = s.db().prepare('SELECT kind, name FROM sessions ORDER BY started_ms').all();
    expect(named).toEqual([
      { kind: 'open', name: 'Planning the week' },
      { kind: 'break', name: 'break' },
    ]);

    // A win, an improvement and a KPI value.
    await d.getByTestId('add-win').click();
    await d.keyboard.type('Shipped the review page');
    await d.keyboard.press('Enter'); // saves and adds an empty row
    await d.getByTestId('add-improve').click();
    await d.keyboard.type('Close YouTube first');
    await d.keyboard.press('Tab');
    await d.getByTestId('add-kpi').click();
    await d.getByTestId('kpi-name').fill('Emails answered');
    await d.getByTestId('kpi-unit').fill('emails');
    await d.getByTestId('kpi-unit').press('Enter');
    const kpi = d.locator('[data-testid=kpi-input][data-kpi="Emails answered"]');
    await kpi.fill('14');
    await kpi.press('Enter');
    await expect
      .poll(() => (s.db().prepare('SELECT COUNT(*) AS n FROM kpi_values').get() as { n: number }).n)
      .toBe(1);

    // P110: Workout, below KPIs. Rounded to 2 decimals; zero clears a value; a day with nothing left has no row.
    const wo = (date: string) => s.db().prepare('SELECT bodyweight, distance FROM workout WHERE date = ?').get(date);
    const weight = d.getByTestId('workout-bodyweight');
    const ran = d.getByTestId('workout-distance');
    await weight.fill('72.456');
    await weight.press('Enter');
    await expect(weight).toHaveValue('72.46');
    await ran.fill('5.2');
    await ran.press('Enter');
    await expect.poll(() => wo('2026-11-24')).toEqual({ bodyweight: 72.46, distance: 5.2 });
    await ran.fill('0');
    await ran.press('Enter');
    await expect(ran).toHaveValue('');
    await expect.poll(() => wo('2026-11-24')).toEqual({ bodyweight: 72.46, distance: null });
    await ran.fill('4.75');
    await ran.press('Enter');
    await expect.poll(() => wo('2026-11-24')).toEqual({ bodyweight: 72.46, distance: 4.75 });

    await d.reload();
    await d.getByTestId('bullets-win').waitFor();
    await expect(weight).toHaveValue('72.46');
    await expect(ran).toHaveValue('4.75');
    const values = async (kind: string) =>
      d.getByTestId(`bullets-${kind}`).getByTestId('bullet-input').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
    expect(await values('win')).toEqual(['Shipped the review page']);
    expect(await values('improve')).toEqual(['Close YouTube first']);
    await expect(kpi).toHaveValue('14');

    // KPIs are set up here (P80): Edit renames and removes them; a removed one is archived.
    await d.getByTestId('add-kpi').click();
    await d.getByTestId('kpi-name').fill('Calls made');
    await d.getByTestId('kpi-name').press('Enter');
    await d.getByTestId('kpi-edit').click();
    await expect(d.getByTestId('kpi-edit-row')).toHaveCount(2);
    const nameBox = d.getByTestId('kpi-edit-row').first().getByLabel('KPI name');
    await nameBox.fill('Emails sent');
    await nameBox.press('Enter');
    await expect
      .poll(() => (s.db().prepare("SELECT COUNT(*) AS n FROM kpis WHERE name = 'Emails sent'").get() as { n: number }).n)
      .toBe(1);
    await d.getByRole('button', { name: 'Remove Calls made' }).click();
    await expect(d.getByTestId('kpi-edit-row')).toHaveCount(1);
    expect((s.db().prepare("SELECT archived FROM kpis WHERE name = 'Calls made'").get() as { archived: number }).archived).toBe(1);
    await d.getByTestId('kpi-edit').click();
    await expect(d.locator('[data-testid=kpi-input][data-kpi="Emails sent"]')).toHaveValue('14');

    // Complete → reviews snapshot.
    await complete.click();
    await expect(d.getByTestId('reviewed-chip')).toContainText('Reviewed at 17:00');
    await expect(complete).toHaveCount(0); // P96: no "Update review"
    const row = s.db().prepare('SELECT * FROM reviews WHERE date = ?').get('2026-11-24') as Record<string, number>;
    expect(row.completed_ms).toBeGreaterThan(0);
    expect(row.work_sec).toBe(15 * 60);
    expect(row.scheduled_sec).toBe(7 * 3600);
    expect(row.goal_sec).toBe(18_000);
    expect(row.goal_met).toBe(0);
    // P97: Productive against the goal is the Day summary's headline, red under the goal.
    const prod = d.getByTestId('review-productive');
    await expect(prod).toHaveText('15m/5h');
    await expect(prod).toHaveClass(/text-red/);
    await d.mouse.move(0, 0);
    await shot(d, 'review');
    // Green once the goal is met.
    await d.evaluate(() => window.spyder.setSettings({ goalSec: 600 }));
    await d.reload();
    await expect(prod).toHaveText('15m/10m');
    await expect(prod).toHaveClass(/text-green/);
    // Plain on a day off (Sunday).
    await d.evaluate(() => (location.hash = '#/dashboard/review/2026-11-22'));
    await expect(prod).toHaveText('0m/10m');
    await expect(prod).not.toHaveClass(/text-(red|green)/);
    // P110: Workout is there every day, empty until logged; clearing both fields leaves no row.
    await expect(weight).toHaveValue('');
    await weight.fill('71.9');
    await weight.press('Enter');
    await expect.poll(() => wo('2026-11-22')).toEqual({ bodyweight: 71.9, distance: null });
    await weight.fill('');
    await weight.press('Enter');
    await expect.poll(() => wo('2026-11-22')).toBeUndefined();
  } finally {
    await s.close();
  }
});

test('Workout can be filled in for past days, stepping back with Previous day (P110)', async () => {
  const s = await launch({ now: '2026-11-28T12:00:00' }); // Saturday
  try {
    const d = s.dashboard;
    await d.evaluate(() => window.spyder.openDashboard('review'));
    await expect(d.getByTestId('date-label')).toContainText('Nov 28');
    // Last week, Sat 21 to Fri 27: step back from today and fill each day.
    const kg = [73.4, 73.2, 73.25, 73.0, 72.9, 72.85, 72.6]; // Nov 27 back to Nov 21
    const km = [5, null, 8.5, null, 3.25, null, 10];
    for (let i = 0; i < 7; i++) {
      await d.getByRole('button', { name: 'Previous day' }).click();
      await expect(d.getByTestId('date-label')).toContainText(`Nov ${27 - i}`);
      await d.getByTestId('workout-bodyweight').fill(String(kg[i]));
      await d.getByTestId('workout-bodyweight').press('Enter');
      if (km[i] !== null) {
        await d.getByTestId('workout-distance').fill(String(km[i]));
        await d.getByTestId('workout-distance').press('Enter');
      }
      await expect.poll(() => s.db().prepare('SELECT bodyweight, distance FROM workout WHERE date = ?').get(`2026-11-${27 - i}`)).toEqual({
        bodyweight: kg[i],
        distance: km[i],
      });
    }
    // Today can't be passed: Next day stops there.
    await d.getByRole('button', { name: 'Back to today' }).click();
    await expect(d.getByRole('button', { name: 'Next day' })).toBeDisabled();
    // Month adds them up: first weigh-in Nov 21 (72.60), latest Nov 27 (73.40).
    await d.evaluate(() => window.spyder.openDashboard('month'));
    await expect(d.getByTestId('workout-bodyweight-chart')).toContainText('73.40 kg · +0.80 kg');
    await expect(d.getByTestId('workout-distance-chart')).toContainText('26.75 km · 4 runs');
  } finally {
    await s.close();
  }
});
