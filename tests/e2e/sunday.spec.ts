// P111: Sunday is a rest day, so its daily goal counts as met whatever the productive time; a setting turns it off.
import { expect, test } from '@playwright/test';
import { launch, shot } from './helpers';

test('Sunday counts as goal met with no productive time, until the setting is off (P111)', async () => {
  const s = await launch({ now: '2026-11-29T12:00:00' }); // Sunday
  try {
    const d = s.dashboard;
    const bar = s.widget.getByTestId('bar-productive').locator('span').first();
    const today = d.getByTestId('stat-productive');

    // On by default: green on the bar and on Today with 0m.
    await d.evaluate(() => window.spyder.openDashboard('today'));
    await expect(today).toHaveText('0m');
    await expect(today).toHaveClass(/text-green/);
    await expect(bar).toHaveClass(/text-green/);

    // Settings → Goal: the switch is on; turning it off drops the green.
    await d.evaluate(() => (location.hash = '#/dashboard/settings'));
    const toggle = d.getByTestId('set-sundayRest');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await d.waitForTimeout(300); // let the switch finish sliding
    await d.screenshot(); // the hidden test window paints late: this one makes it catch up
    await shot(d, 'settings-sunday-rest-off');
    await expect(bar).not.toHaveClass(/text-green/);
    await d.evaluate(() => window.spyder.openDashboard('today'));
    await expect(today).toHaveText('0m');
    await expect(today).not.toHaveClass(/text-green/);
  } finally {
    await s.close();
  }
});
