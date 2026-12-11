// Start with Windows (plan Phase 8): HKCU\…\Run\Spyder. Only for the installed app, so dev and
// e2e runs never point the Run key at electron.exe. On a Mac it's a login item (P121); `name` is ignored there.
import { app } from 'electron';
import type { AppCtx } from './context';
import { log } from './log';

export function applyAutostart(ctx: AppCtx): void {
  if (!app.isPackaged) return;
  try {
    app.setLoginItemSettings({ openAtLogin: ctx.settings.autostart, name: 'Spyder' });
    // P121: macOS may need her approval; the log tells the Mac session which (enabled / requires-approval / …).
    if (process.platform === 'darwin') log.info(`login item: ${app.getLoginItemSettings().status}`);
  } catch (e) {
    log.warn('login item', e); // a throw here would stop start-up and leave no windows
  }
}
