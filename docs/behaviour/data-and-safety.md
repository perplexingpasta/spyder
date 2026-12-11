# Data and safety

Up to date with: P122

Where the user's data lives and how it's protected. Storage design is in ADR-0003, ADR-0004 and ADR-0011.

## The data folder
- Everything is in `%APPDATA%\Spyder`: `spyder.db` (one SQLite file), `backups\` and `logs\`. Settings → System → Data folder → `Open folder` opens it (P112, P113).
- Spyder is personal and Windows-only, and it sends nothing anywhere: no AI, no network for icons (P1, P102; ADR-0009).
- The uninstaller keeps the data folder and removes the Windows Run entry (P42).
- Data from before blocks was converted once (P65):
  - each old session became one block of its own length, and projects were dropped;
  - old away periods marked Break became break blocks, and those marked Meeting, Offline work or Working became blocks with that answer;
  - Not working and unclassified away time became untracked.

## Backups
- Once a day, and before a database update (a migration) of an existing data file, Spyder saves a copy to `backups\` (P112):
  - daily copies are named `spyder-YYYY-MM-DD.db`;
  - pre-update copies are named `spyder-before-v<N>-YYYY-MM-DD.db`, where N is the schema version before the update.
- The daily check runs at launch and then every minute, so an app left running for days still gets one a day (P112).
- Each copy is made with `VACUUM INTO` and must pass `PRAGMA quick_check` before it gets its name. A failed copy is logged and never stops the app or the update (P112).
- Spyder keeps the newest 14 daily and the newest 5 pre-update copies. It never touches any other file in the folder, such as `backup-before-blocks\` (P112).
- There's no setting and no Restore button. Restoring is manual, with the steps in the README → Backups and restore (P112):
  1. Quit Spyder from the tray.
  2. Rename `spyder.db` to `spyder-broken.db`, and delete `spyder.db-wal` and `spyder.db-shm`.
  3. Copy the chosen backup to `spyder.db`.
  4. Start Spyder.

## Errors
- An unexpected error in the main process is written to `logs\spyder.log`, and the app carries on. Nothing pops up (P113). That covers:
  - a failing tick, IPC handler, away event or activity sample;
  - an uncaught exception or rejection;
  - a window's renderer or a helper process dying.
- The tick loop always schedules its next tick, so one error can't freeze the bar or stop blocks ending (P113).
- The same message within 60 s is written once and then counted (`(repeated N times)`). A log over 1 MB at launch becomes `spyder.old.log` (P113).
- The log also gets a line at startup and one per backup (P112, P113).

## Startup and test hooks
- Spyder starts with Windows by default (`autostart`). Only the installed app writes the Run entry, so dev and e2e runs never point it at `electron.exe` (P29, P42).
- Test hooks stay behind `SPYDER_DEBUG=1`, also in the installed app (P42).
- The tray's `Restart`, just above `Quit`, quits as `Quit` does and starts Spyder again (P119).
- The installed app's Windows app ID is `com.spyder.app`; dev and e2e runs use `com.spyder.app.dev`, so a Start menu shortcut made for a dev run (named `Electron`) never shows in place of Spyder (P120).
