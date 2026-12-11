import { app, nativeTheme, Notification } from 'electron';
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createClock, parseLocalIso } from '../core/clock';
import { dateKey } from '../core/schedule';
import { cleanSettings } from '../core/settings';
import { Tracker } from './capture/tracker';
import { rememberAppPath } from './appIcons';
import { applyAutostart } from './autostart';
import type { AppCtx } from './context';
import { dailyBackup, preUpdateBackup } from './db/backup';
import { Db } from './db/db';
import { migrate } from './db/migrate';
import { MIGRATIONS } from './db/migrations';
import { seedDefaults } from './db/seedDefaults';
import { addDebugHook, addDebugState, registerDebug } from './debug';
import { EngineHost, type ActivitySample } from './engineHost';
import { registerHotkey } from './hotkey';
import { startIdle } from './idle';
import { registerIpc } from './ipc';
import { isAppUrl } from './paths';
import { initLog, log } from './log';
import { captureOn, MAC_MODE } from './platform';
import { loadSettings } from './settings';
import { applyTheme } from './theme';
import { createTray } from './tray';
import { applyGadget, createDashboard, createPrompt, createWidget, openDashboard, QUIET, showWidget } from './windows';

// Must happen before whenReady (plan §3).
app.setName('Spyder');
// P120: dev and e2e runs get their own ID. A Start menu shortcut made for them (Electron's dev copy names it
// "Electron") would otherwise share the installed app's ID, and Windows would show it in place of Spyder.
const APP_ID = app.isPackaged ? 'com.spyder.app' : 'com.spyder.app.dev';
if (process.platform === 'win32') app.setAppUserModelId(APP_ID); // Windows-only (P121)
// The widget plays the ring chime without a user gesture (plan §12).
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const dataDir = process.env.SPYDER_DATA_DIR ?? join(app.getPath('appData'), 'Spyder');
mkdirSync(dataDir, { recursive: true });
// Keep Chromium profile + single-instance lock inside the data dir so test instances are isolated.
app.setPath('userData', join(dataDir, 'electron'));

// P113: errors go to the log file and the app keeps running, instead of Electron's error dialog. Started before the
// database opens, so a failing migration leaves a trace too.
initLog(join(dataDir, 'logs'));
process.on('uncaughtException', (e) => log.error('uncaught exception', e));
process.on('unhandledRejection', (e) => log.error('unhandled rejection', e));
app.on('render-process-gone', (_e, wc, d) => {
  if (d.reason !== 'clean-exit') log.error(`window ${wc.getURL().split('#')[1] ?? '?'} gone: ${d.reason} (exit ${d.exitCode})`);
});
app.on('child-process-gone', (_e, d) => {
  if (d.reason !== 'clean-exit') log.error(`${d.type} process ${d.name ?? ''} gone: ${d.reason} (exit ${d.exitCode})`);
});

// Every window shows only Spyder's own page: no pop-ups, no navigating away, no web views.
app.on('web-contents-created', (_e, wc) => {
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', (e, url) => {
    if (!isAppUrl(url)) e.preventDefault();
  });
  wc.on('will-attach-webview', (e) => e.preventDefault());
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  void boot();
}

async function boot(): Promise<void> {
  log.info(`started ${app.getVersion()}, pid ${process.pid}, ${process.platform} ${process.arch} ${process.getSystemVersion()}${MAC_MODE ? ', mac mode' : ''}, node ${process.versions.node}, electron ${process.versions.electron}, data ${dataDir}`);
  const clock = createClock({
    origin: parseLocalIso(process.env.SPYDER_NOW),
    scale: Number(process.env.SPYDER_CLOCK_SCALE ?? 1),
    realNow: Date.now,
  });
  const db = new Db(join(dataDir, 'spyder.db'));
  // P112: a copy of the data before an update changes it, and one a day (checked every minute, since with Track from
  // startup the app can run for days).
  const backupsDir = join(dataDir, 'backups');
  preUpdateBackup(db, MIGRATIONS, backupsDir, dateKey(clock.now()));
  migrate(db, MIGRATIONS, clock.now());
  // e2e: SPYDER_DEFAULTS (JSON) gives a fresh data dir its own first-run settings, e.g. Track from startup off.
  const firstRun = process.env.SPYDER_DEBUG === '1' && process.env.SPYDER_DEFAULTS ? cleanSettings(JSON.parse(process.env.SPYDER_DEFAULTS) as Record<string, unknown>) : {};
  seedDefaults(db, clock.now(), firstRun);
  const backupCheck = () => dailyBackup(db, backupsDir, dateKey(clock.now()));
  backupCheck();
  const backupTimer = setInterval(backupCheck, 60_000);

  const ctx: AppCtx = {
    dataDir,
    db,
    clock,
    settings: loadSettings(db),
    debug: process.env.SPYDER_DEBUG === '1',
    quitting: false,
    widget: null,
    dashboard: null,
    prompt: null,
    gadget: null,
    tray: null,
    hotkeyOk: false,
  };

  if (QUIET) {
    app.on('browser-window-created', (_e, w) => {
      w.setOpacity(0);
      w.setIgnoreMouseEvents(true);
      w.setSkipTaskbar(true);
    });
  }
  app.on('second-instance', () => showWidget(ctx));
  app.on('before-quit', () => {
    ctx.quitting = true;
  });
  app.on('window-all-closed', () => {
    // Stay alive in the tray; only Quit exits.
  });
  // C2: on a real Mac a Dock click opens the dashboard. 'activate' also fires at launch, so it's ignored until start-up
  // has finished plus 2 s: launching never opens the dashboard by itself.
  let dockReady = false;
  if (process.platform === 'darwin') {
    app.on('activate', () => {
      if (dockReady) openDashboard(ctx);
    });
  }
  const host = new EngineHost(ctx);
  let tracker: Tracker | null = null;
  app.on('will-quit', () => {
    clearInterval(backupTimer);
    try {
      tracker?.stop();
      host.stop();
      db.close();
    } catch {
      // already closed
    }
  });

  await app.whenReady();
  registerIpc(ctx, host, { titlePatternsChanged: () => tracker?.firefox.reload() });
  registerDebug(ctx);
  applyAutostart(ctx);
  applyTheme(ctx);
  addDebugState('host', () => host.debugState());
  addDebugState('appId', () => APP_ID);
  addDebugState('theme', () => ({ source: nativeTheme.themeSource, dark: nativeTheme.shouldUseDarkColors }));
  addDebugHook('injectActivity', (s: ActivitySample) => host.feedSample(s));
  addDebugHook('setScale', (scale: number) => ctx.clock.setScale(scale));
  addDebugHook('tick', () => host.dispatch({ type: 'TICK' }));
  addDebugHook('failTicks', (n: number) => {
    host.failTicks = n;
  });
  addDebugHook('backupCheck', () => {
    backupCheck();
    return readdirSync(backupsDir);
  });
  ctx.widget = createWidget(ctx);
  ctx.dashboard = createDashboard(ctx);
  ctx.prompt = createPrompt(ctx);
  applyGadget(ctx); // P107
  ctx.tray = createTray(ctx, {
    toggleLoop: () => (host.state.loop ? host.dispatch({ type: 'STOP' }) : host.start(ctx.settings.blockLengthSec)),
    loopLabel: () => (host.state.loop ? 'Stop' : 'Start'),
  });
  const idleSec = startIdle(ctx, host);
  host.boot();
  // SPYDER_CAPTURE=0 (e2e) keeps the real foreground window out of scripted scenarios. Mac mode never captures (P121):
  // the tracker exists for the debug hooks, but start() (which forks the x-win probe) never runs.
  tracker = new Tracker(ctx, host, idleSec);
  const capture = captureOn(MAC_MODE, process.env);
  if (capture) tracker.start();
  addDebugState('macMode', () => MAC_MODE);
  addDebugState('capture', () => capture);
  const t = tracker;
  addDebugState('tracker', () => t.debugState());
  addDebugHook('flush', () => {
    t.flush();
    host.saveHeartbeat();
  });
  addDebugHook('killProbe', () => t.fg.kill());
  addDebugHook('rememberAppPath', (exe: string, path: string) => rememberAppPath(ctx.db, exe, path));
  if (!registerHotkey(ctx)) log.warn(`hotkey ${ctx.settings.hotkey} is taken`);
  if (!Notification.isSupported()) log.warn('notifications not supported');
  setTimeout(() => {
    dockReady = true;
  }, 2000);
}
