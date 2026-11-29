// P112: Spyder saves a copy of its data once a day, also when it runs past midnight without a restart.
import { expect, test } from '@playwright/test';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { launch, type Launched } from './helpers';

let s: Launched | undefined;
test.afterEach(async () => {
  await s?.close().catch(() => undefined);
  s = undefined;
});

test('a daily backup at launch, and another the next day without a restart (P112)', async () => {
  s = await launch();
  expect(readdirSync(join(s.dataDir, 'backups'))).toEqual(['spyder-2026-11-24.db']);
  // A second check the same day makes nothing new.
  expect(await s.debug.backupCheck()).toEqual(['spyder-2026-11-24.db']);
  await s.debug.setNow(new Date(2026, 10, 25, 9, 0).getTime());
  expect((await s.debug.backupCheck()).sort()).toEqual(['spyder-2026-11-24.db', 'spyder-2026-11-25.db']);
});
