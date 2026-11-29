# Plan: safe data, an app that keeps running, and docs that say how it works now

**Behaviour:** P112 and P113 (recorded in phase 0). **Docs rule:** ADR-0013 (recorded in phase 0). **Terms:** `CONTEXT.md`.

**Status:** phase 0 done 2026-11-29 (P112, P113, ADR-0013 and the Backup term recorded). Baseline: typecheck, lint, 173 unit tests and 63 e2e tests green (1 skipped: `installed.spec.ts` needs `SPYDER_EXE`); `npm run test:e2e` took 218 s. Phase 1 done (`4c776eb`). Phase 2 done: `resilience.spec.ts` failed with the fix removed (the prompt never appeared) and passes with it; 66 e2e green. Phase 3 done: 193 unit and 68 e2e green; checked on a copy of the real data (a daily copy appeared, passed `quick_check`, and every table matched, apart from the `sundayRest` setting that P111's new code adds at launch). *As built:* the pre-update copy is skipped when the file has no applied version, not by checking whether the file existed, so one check covers a new file and an empty one; the manual check launched the built app hidden on the copy (Playwright `launch`) instead of `npm run dev`, so no windows or capture ran. Phase 4 done: 230 unit tests in about 1.5 s; lines covered: `blockEdit.ts` 99%, `repo.ts` 57% (projects, rules, title patterns and schedule saving are left to e2e), `report.ts` 44% (the view-model builders are left to e2e); one break per new test file turned it red; no bug found. Phase 5 done: 16 pages in `docs/behaviour/` (README plus 15 areas; `look.md` was added for theme, font, glass and colours) cite 92 decisions and list 21 as superseded; `check:docs` passes and failed on each of a new P row, a made-up P number and a removed superseded line; every settings key is on `settings.md`; every backticked phrase is in the code or is a filled-in example of a template there; the cold read was done by reading only `loop-and-blocks.md` (no subagent); the pages total 48 KB against the log's 73 KB, and a change reads one page of 1–5 KB.

This plan says *what*, *why*, *how* and *in what order*. Where it disagrees with a P decision or an ADR, the decision wins: stop and ask the user. Each phase ends green on `npm run typecheck`, `npm run lint` and `npm test`. Phases 1–3 also run `npm run test:e2e`. No phase starts before the previous one is verified. After 3 failed attempts at the same problem, stop and ask the user (AGENTS.md).

**Git:** the user's own rules come first. At the end of each phase, show the user one short list (repo, branch `main`, action "commit phase N") and wait for their yes. Never push, never branch.

---

## Why these five, and why in this order

A review of the whole app on 2026-11-29 found it healthy: strict types, a pure core, 173 passing unit tests, 24 e2e specs and thorough docs. So the most useful work isn't features or rewrites. It's making sure the user's data can't be lost, that a single error can't silently freeze the app, and that the next change is as cheap as the last. The user chose these five from that review.

| # | Change | The problem today | Why it's worth it |
|---|---|---|---|
| 1 | **A log file** (phase 1) | Errors go to `console.*` only (about 10 places in `src/main`). In the installed app nobody sees them. | Every later bug on the real laptop can be found from evidence, not guesses. Phases 2 and 3 need somewhere to report errors, so it goes first. |
| 2 | **The engine keeps running after an error** (phase 2) | `EngineHost.boot()` schedules the next tick only after `dispatch` returns. One throw (a DB error, a bug in a view model) and the tick never runs again: the bar freezes, blocks stop ending, no prompts, until the user restarts. Nothing says so. | A few lines remove the worst failure the app can have while it looks fine. |
| 3 | **Automatic backups** (phase 3) | All history is in one file, `%APPDATA%\Spyder\spyder.db` (about 0.9 MB). The only copy is `backup-before-blocks/` from 2026-11-22, made by copying the files while the app was running, so it may not open cleanly. Git backs up code, not data (ADR-0010). Migrations run at every launch with no copy first. | Biggest protection for the smallest code (about 100 lines). A bad migration or a broken file costs at most a day instead of everything. |
| 4 | **Fast tests for the code that changes data** (phase 4) | `blockEdit.ts` (delete, merge, unmerge, undo, fill), `repo.ts`, `report.ts` and the migrations are tested only through Playwright: one worker, minutes per run. `src/main/gadget.test.ts` already shows that Vitest against an in-memory `node:sqlite` works. | Mistakes that could damage data get caught in about a second, so agents run the tests after every edit instead of once at the end. |
| 5 | **One "how it works now" page per area** (phase 5) | 111 decisions, 38 of them amending older ones, and about 225 KB of docs to read before a change. To learn what the bar does today you follow P43 → P46 → P47 → P49 → P50 → P63 → P82 → P83. | Every future change starts from a short, current page instead of an archaeology dig, so it's faster and less likely to be built on an outdated rule. |

**Order:** 1 before 2 and 3, because both report through the log. 2 before 3 because it's the smaller fix to a worse problem. 4 after the code changes, so its tests also cover the new backup code. 5 last because it's writing only, and phase 4's tests help check its claims.

**Out of scope (on purpose):** a Restore button, a backup location setting, toasts on error, renderer-side error capture, reloading a crashed window, splitting big files such as `Today.tsx`, and performance work. The user chose the simpler option for each of the first three (2026-11-29). The rest aren't needed now. If one starts to look necessary, ask.

---

## Phase 0: Before starting

1. Read the `CHANGELOG.md` entries newer than your last pull.
2. `git status` is clean, or anything uncommitted belongs to someone else: leave it alone and ask.
3. Run all four checks once and note the result and how long `npm run test:e2e` took. That is the baseline phase 4 compares against.
4. Record the user's answers from 2026-11-29 as decisions, using the existing table format:
   - **P112 Automatic backups.** Once a day, and before any database update (migration), Spyder saves a copy of its data to `backups\` in the data folder. It keeps the last 14 daily copies and the last 5 pre-update copies, and never touches any other file there. Restoring is manual (written steps in the README). No setting. *By:* User (asked, 2026-11-29). *Why:* all history is one file, and git doesn't cover it. *Rejected:* a folder picked in Settings, a Restore button.
   - **P113 Errors are logged, and Spyder keeps running.** An unexpected error is written to `logs\spyder.log` in the data folder, and the app carries on. The tick loop always schedules its next tick. Nothing pops up. *By:* User (asked, 2026-11-29). *Why:* one error used to stop the loop for good with no trace. *Rejected:* a toast per run, Electron's default error dialog.
5. Write **ADR-0013** (`docs/adr/0013-behaviour-pages-own-current-behaviour.md`), status *proposed* until phase 5 lands: the pages in `docs/behaviour/` describe current behaviour and win over `docs/product-decisions.md`, which becomes the record of *why*. Every new or changed decision updates the page in the same commit. If a page and the log disagree, stop and ask the user.
6. Add **Backup** to `CONTEXT.md`: "A copy of Spyder's data, saved by itself once a day and before a database update (P112). _Avoid_: snapshot, export (an export is the user's own spreadsheet)."

**Verify:** `git diff` shows only `docs/product-decisions.md` (P112, P113), `docs/adr/0013-…md`, `CONTEXT.md` and this file. Show the user the commit list and wait for yes. Subject: `docs: plan backups, error logging and behaviour pages (P112, P113)`.

---

## Phase 1: The log file (P113)

**Build `src/main/log.ts`.** No `electron` import, so Vitest can load it.
- `initLog(dir: string, now: () => number): void` creates `dir` if needed. If `spyder.log` is over 1 MB at start, renames it to `spyder.old.log`, replacing any older one. One rotation step is enough for a single user.
- `log.info / log.warn / log.error(msg: string, err?: unknown)` append one line, `2026-11-29 20:31:05.123 ERROR <msg> <err.stack or String(err)>`, with `appendFileSync`. That's synchronous on purpose: a line written just before a crash must not be lost, and the volume is tiny. It also mirrors to `console`, so `npm run dev` output stays the same.
- **Flood guard:** the same message within 60 s isn't written again. It's counted, and the next line says `(repeated N times)`. Without it, a failing tick would write a line every second.
- A write that fails (disk full, file locked) is swallowed. Logging must never be the thing that throws.

**Wire it in.**
- `main.ts`: `initLog(join(dataDir, 'logs'))` at the top of the module, right after the data dir is known, before the DB opens, so a DB or migration failure is logged. *As built:* it stamps lines with real time (`Date.now`), not the app clock, because the clock only exists inside `boot()` and a log is read against the real time anyway. Replace the startup `console.log` with `log.info` and add the app version.
- Replace every `console.log/warn/error` in `src/main` with `log.*`: `main.ts`, `capture/chromeUrl.ts`, `capture/foreground.ts`, `windows.ts`. Leave `foregroundProbe.ts`, which runs in a utility process; it reports back through its exit code, and `foreground.ts` logs that.
- `process.on('uncaughtException', e => log.error('uncaught', e))` and `process.on('unhandledRejection', e => log.error('unhandled rejection', e))` in `main.ts`, registered first. **Reason:** Electron's default is a modal dialog the user can't act on. The core is pure and every DB write is in a transaction, so carrying on after an error is safe here (see P113).
- `ipc.ts` `h`: wrap the call. On a throw, `log.error(\`ipc ${method}\`, e)` and rethrow, so the renderer still gets the rejection. Throws are unexpected there, because expected failures are returned as `EngineError` values.
- `app.on('render-process-gone')` and `app.on('child-process-gone')`: log the reason and the window's hash. Only log; don't reload.

**Tests (`src/main/log.test.ts`, Vitest, temp dir from `mkdtempSync`)**
- A line has the timestamp from `now`, the level and the message. An `Error` adds its stack.
- The same message 5 times within 60 s gives 1 line. After 60 s the next one gives a line with `(repeated 4 times)`.
- Rotation: a file over 1 MB becomes `spyder.old.log`, and a new `spyder.log` starts.
- A log dir that can't be written to (a path under a file) doesn't throw.

**Verify**
- `npm test` green, including the new file.
- `grep -rn "console\." src/main --include=*.ts` finds only `foregroundProbe.ts`, `log.ts` itself and tests.
- Extend `tests/e2e/smoke.spec.ts` with one assertion (add it, change nothing else): after launch, `<dataDir>/logs/spyder.log` exists and contains `started`.
- All four checks green. Commit after the user's yes: `feat: errors are written to a log file (P113)`, with a CHANGELOG entry ("If you pull this: new `logs\` folder in the data folder").

---

## Phase 2: The engine keeps running (P113)

**Build**
- `EngineHost.boot()`: the `loop` body becomes `try { dispatch TICK } catch (e) { log.error('tick', e) } finally { schedule next }`. The next tick is always scheduled.
- `idle.ts`: `begin`/`end` run from `powerMonitor` events and a `setInterval`. Wrap each `host.dispatch` there the same way (log, don't rethrow), so a failing away event can't escape as an uncaught exception.
- `Tracker.tick` already schedules in `.finally`. Add a `.catch(e => log.error('sample', e))` before it, so a failed sample is logged instead of becoming an unhandled rejection.
- Debug hook `failTicks(n: number)` (SPYDER_DEBUG only, `debug.ts` pattern): the next `n` TICK dispatches throw `new Error('debug: failTicks')` before reducing. Add it to `DebugApi` in `src/preload/api.d.ts`.

**Tests (e2e, new `tests/e2e/resilience.spec.ts`)**
1. Launch, Start a 15-minute loop from the sidebar (`startFromSidebar`). Call `debug.failTicks(3)`, then advance the clock past the block's end (`loop.block.startedMs` + 15 min + a few seconds).
2. Expect: the block ended and the prompt shows `prompt-account`. The engine state has a new running block. The bar's timer is counting again.
3. Expect: `logs/spyder.log` contains `debug: failTicks` **once**, plus a `(repeated 2 times)` line if the flood guard flushed. Assert at least "once", not an exact layout.
4. Also: a debug hook that throws from an IPC handler (use an existing handler with a bad argument that throws, or add `debug.throwInIpc()`) leaves the app responsive. `getDay` still answers afterwards, and the log has an `ipc` line.

**Why e2e here:** `engineHost.ts` imports the window and tray modules, which need Electron. The behaviour under test is "the real loop survives", which only the built app shows.

**Verify**
- Temporarily revert the `try/finally` in `boot()` and run `resilience.spec.ts`: it must **fail**, which proves the test catches the bug. Restore the fix and it passes. Say in the commit body that this was done.
- All four checks green. Commit after the user's yes: `fix: one error no longer stops the block loop (P113)`, with a CHANGELOG entry ("If you pull this: new debug hook `failTicks`").

---

## Phase 3: Automatic backups (P112)

**Pure rules: `src/core/backup.ts` (ADR-0006: no fs, time comes in as arguments)**
- `dailyName(date: string)` → `spyder-2026-11-29.db`. `preUpdateName(fromVersion: number, date: string)` → `spyder-before-v13-2026-11-29.db`.
- `parseBackupName(file)` → `{ kind: 'daily' | 'preUpdate', date, version? } | null`. Anything else (`backup-before-blocks`, a user's own file, a `.tmp`) → `null`.
- `isDailyDue(files: string[], today: string)`: true if no daily backup is named for `today`.
- `toPrune(files: string[])`: daily backups beyond the newest 14 and pre-update backups beyond the newest 5, by date (then version). **Never** a name that `parseBackupName` rejects.
- Tests (`backup.test.ts`): names round-trip. Unknown names are never pruned. 20 dailies keep the newest 14. 7 pre-update copies keep the newest 5. Due and not due around midnight.

**File work: `src/main/db/backup.ts`** (no `electron` import)
- `backupTo(db: Db, dir: string, name: string): boolean`:
  1. `VACUUM INTO` a `<name>.tmp` path, bound as a parameter. This gives a consistent, compact copy even while the app is writing in WAL mode, which a file copy doesn't.
  2. Open the tmp file with `new Db(...)`, run `PRAGMA quick_check` (must be `ok`), close it.
  3. Rename it to `<name>`.
  4. On any failure: delete the tmp, `log.error`, return false. A failed backup must never stop the app or the migration path that follows.
- `dailyBackup(db, dir, today)`: if due, `backupTo`, then delete what `toPrune` lists.
- `pendingVersions(db, migrations)` in `migrate.ts`: the versions not applied yet, using the same logic as `migrate()`. Refactor `migrate()` to use it so they can't drift.

**Wire it in: `main.ts`**
- Before `migrate(...)`: if the DB file already existed and `pendingVersions` isn't empty, `backupTo(db, backupsDir, preUpdateName(currentVersion, today))`. Skip it for a brand-new file, since there's nothing to protect.
- After `seedDefaults`: `dailyBackup(...)`.
- A 60 s `setInterval` calls `dailyBackup`. It's cheap when not due (one `readdirSync`). It's needed because with Track from startup (P76) the app can run for days without restarting. Use `clock.now()` for "today", so e2e can move the date with `setNow`.
- Debug hook `backupCheck()` runs the same check at once and returns the file list, so e2e doesn't wait 60 s.
- Leave `backup-before-blocks/` alone.

**README:** a short **Backups and restore** section under Getting started:
- Where backups are and how many are kept.
- To restore: quit Spyder from the tray. In the data folder, rename `spyder.db` to `spyder-broken.db` and delete `spyder.db-wal` and `spyder.db-shm`. Copy the chosen backup to `spyder.db`. Start Spyder.
- Settings → System → Data folder → **Open folder** gets you there.

**Tests**
- Vitest `src/main/db/backup.test.ts` (temp dir, file DB, not `:memory:`):
  - A backup opens, passes `quick_check` and has the same `sessions` rows as the source.
  - A backup made while a transaction is open on the source holds only committed data.
  - A second `dailyBackup` the same day makes nothing.
  - Pruning leaves a planted `notes.txt` and `backup-before-blocks/` untouched.
  - A failing target (the dir is a file) returns false and leaves no `.tmp`.
  - `pendingVersions` on a v10 DB is `[11, 12]`, and on a current DB it's `[]`.
- e2e (extend `migration.spec.ts` by adding a test, changing nothing else): build a v2 DB as the existing test does, launch, and expect `backups/spyder-before-v2-<date>.db` to exist and open with the old schema (`schema_migrations` max = 2).
- e2e (`resilience.spec.ts` or a new `backup.spec.ts`): launch, and `backups/` has today's daily. `setNow` to the next day, call `debug.backupCheck()`, and there are 2 dailies.

**Verify**
- All four checks green.
- Manual check against a **copy** of the real data, never the live folder: copy `%APPDATA%\Spyder\spyder.db*` to a temp dir and run `SPYDER_DATA_DIR=<temp> npm run dev`. Then:
  - a daily backup appears;
  - `sqlite3` or `npm run db:dump` with `SPYDER_DATA_DIR` pointing at a folder holding only the backup shows the same row counts;
  - `logs\spyder.log` has a `backup` line.
  - Delete the temp dir afterwards.
- Commit after the user's yes: `feat: automatic daily backups and a copy before each update (P112)`, with a CHANGELOG entry ("If you pull this: a new `backups\` folder in the data folder, about 1 MB per copy, up to 19 copies; new debug hook `backupCheck`").

---

## Phase 4: Fast tests for the data code

**Goal:** the code that writes or computes the user's data has Vitest tests that run in seconds. No behaviour changes in this phase. If a test shows a bug, stop, write it down and ask the user before fixing it: the fix may need a decision.

**Test kit: `src/main/testkit.ts`** (like `src/core/engine.testkit.ts`)
- `freshDb()`: `new Db(':memory:')`, migrated with `loadMigrationsFromDisk`, then `seedDefaults`.
- `block(db, { start, end, tag?, answer?, efficiency? })`: inserts an ended block through `insertEndedBlock`, so test rows have exactly the app's shape.
- `fakeApp(db, nowMs)`: an `AppCtx`-shaped object with only `db`, `clock` (`createClock` with a fixed origin) and `settings` (`DEFAULT_SETTINGS`), cast with a `// reason:` comment. Also `fakeHost()`: `{ state: { loop: null }, dataChanged() {} }`. `blockEdit.ts` uses only these (it imports `EngineHost` and `AppCtx` as types), so it loads without Electron.

**What to cover** (one test file next to each module)
- `blockEdit.test.ts`:
  - delete then undo gives back exactly the rows before;
  - merging two neighbours makes one block with both segments and a `merges` row;
  - unmerge restores both blocks as they were;
  - Work + Break can't merge; a gap shown in the log blocks a merge (P73);
  - merge repeats joins only same-tag, same-answer runs;
  - filling untracked time makes a block (P95);
  - tag and rate (rating a break is refused);
  - a running block is refused.
- `repo.test.ts`:
  - `applyDbEffects` rolls back all effects when one fails;
  - `writeAnswers` sets a break's name to `Break` when the answer is empty;
  - `pendingBlocks` excludes answered and deleted blocks;
  - heartbeat round-trips, and corrupt JSON gives `null`.
- `report.test.ts`:
  - `summaryFor` on a hand-built day matches numbers worked out by hand in the test (work, break, untracked, productive);
  - `refreshReview` changes only completed reviews;
  - `completeReview` refuses while leftovers remain;
  - `currentStreak` stops at the first missed scheduled day, and a Sunday counts when `sundayRest` is on (P111).
- `migrations.test.ts`:
  - every bundled migration in `migrations/index.ts` matches a file on disk and the other way round (same versions, same SQL). This catches a new `.sql` file that was never added to `index.ts`. Vitest understands `?raw`.
  - From an empty DB to the latest: succeeds, and `schema_migrations` lists every version.
  - For each version k, migrate to k, then to the latest: succeeds.

**Config:** in `vitest.config.mts`, add `src/main/db/**`, `src/main/blockEdit.ts`, `src/main/report.ts`, `src/main/reflect.ts`, `src/main/gadget.ts` and `src/main/log.ts` to `coverage.include`. Don't add a threshold (nobody asked for one).

**Verify**
- `npm test` green, and the whole Vitest run still takes under about 10 s.
- `npm run test:cov`: note the new coverage for those files in the commit body. Aim for most lines of `blockEdit.ts` and `repo.ts`, but don't chase a number.
- Each new file fails when its code is broken. For one test per file, briefly break the code it covers (for example, skip the segment move in `merge`), see red, then restore.
- e2e specs are untouched (`git diff --stat tests/e2e` is empty).
- Commit after the user's yes: `test: fast tests for block edits, storage, reports and migrations`, with a CHANGELOG entry ("If you pull this: new `src/main/testkit.ts`").

---

## Phase 5: Behaviour pages (ADR-0013)

Load the `writing-for-agents` skill before writing these pages or editing `AGENTS.md`.

**Build `docs/behaviour/`**
- `README.md`:
  - what these pages are and the rule from ADR-0013;
  - the list of pages;
  - a **Superseded** list: P numbers whose content no longer holds anywhere (for example the session-era P2–P8). Each comes with its replacement, such as `P8 → P58`.
- One page per area, each describing how the app behaves **now**:
  - Short sections and bullets, with the UI labels and settings keys exactly as in the code.
  - Each fact ends with the decisions it comes from, e.g. `(P59, P76)`.
  - No history and no "used to". That stays in the log.
  - Header: `Up to date with: P111 (or the latest number at the time of writing)`.
- Suggested areas; merge or split if the material says otherwise:
  - `loop-and-blocks.md`: Start/Stop, block length, the loop, Track from startup, end of work hours, Keep working, away, asleep or off, Sleep tag.
  - `prompt.md`: accounting for blocks, asks (to sort), the start reminder, the midnight card, yesterday's improvements.
  - `editing-blocks.md`: re-answer, tag, rate, delete, merge, merge repeats, unmerge, undo, filling untracked time.
  - `bar.md`: the bar, its cells, percent, minimize steps.
  - `goal-and-scores.md`: productive time, daily goal, goal %, day score, streak, Sunday rest, efficiency on and off.
  - `today.md`, `review.md`, `week-and-month.md`, `visualizer.md`.
  - `activity-and-rules.md`: capture, browsers and sites, categories, rules, title patterns, nudge.
  - `gadget.md`, `settings.md` (every card and row, in order), `export.md`.
  - `data-and-safety.md`: data folder, backups, restore, log (P112, P113).
- Don't change `design/DESIGN.md`, which owns the look. Pages link to it for visuals instead of repeating them.

**Check script: `scripts/check-docs.ts`** and an `npm run check:docs` script
- Fails if any P number in `docs/product-decisions.md` is neither cited by a behaviour page nor listed as Superseded.
- Fails if a page cites a P number that doesn't exist.
- Fails if a page's `Up to date with` is below the latest P number. That forces each new decision to touch the pages.
- Add `npm run check:docs` to AGENTS.md → Verify and to the `check` job in `.github/workflows/ci.yml`, after `npm test`.

**Update `AGENTS.md`** (sources of truth):
- `docs/behaviour/` owns current behaviour: read the page for the area you're changing.
- `docs/product-decisions.md` owns the *why*: read the decisions a page cites before changing them.
- A new or changed decision gets its P row **and** a page update in the same commit.
- If a page and the log disagree, ask the user.
- Trim the "read before changing behavior" wording to match.
- Set ADR-0013 to **accepted**.

**Verify** (the agent checks its own pages)
1. `npm run check:docs` passes.
2. **Claims match the code.** For every settings key a page names, `grep` finds it in `src/core/settings.ts`. For every UI label in backticks, `grep` finds it in `src/renderer`. List any misses and fix the page, or ask if the code looks wrong.
3. **Hand-traced spot checks.** For each of the bar, the loop and merge, follow the amendment chain in the log by hand and confirm the page says what the chain ends with (bar: P43 → P46 → P47 → P49 → P50 → P63 → P82 → P83). Write the three traces in the commit body.
4. **Cold read.** Hand one page plus the question "what happens when the user presses Start during off hours with Track from startup off?" to a fresh subagent that has seen nothing else, only if the user agrees to spawn one. Its answer must match P59/P76. Otherwise, do this check yourself by reading only that page.
5. Size: the pages together are much smaller than `product-decisions.md` (70 KB). Report the number.
6. All four checks green. Commit after the user's yes: `docs: behaviour pages say how Spyder works now (ADR-0013)`, with a CHANGELOG entry ("If you pull this: read `docs/behaviour/` first; `npm run check:docs` is now part of Verify and CI").

---

## Done when

- [x] P112, P113 and ADR-0013 are recorded; ADR-0013 is accepted.
- [x] `logs/spyder.log` gets startup lines, errors, backups and crashes; repeats are folded.
- [x] `resilience.spec.ts` proves the loop survives failing ticks and failed without the fix.
- [x] Daily backups and pre-update backups exist, verify themselves, are pruned to 14 + 5 and never touch other files. The README explains restore. Checked once on a copy of the real data.
- [x] Vitest covers block edits, storage, reports and migrations in a few seconds.
- [x] `docs/behaviour/` covers every live P decision, `check:docs` guards it in CI, and AGENTS.md points to it.
- [x] Each phase is its own commit, made after the user's yes, with a CHANGELOG entry. Nothing pushed.
