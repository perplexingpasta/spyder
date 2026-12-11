# Changelog

What changed on `main`, newest first, written for whoever pulls next (people and their agents). Each entry says
**what** changed for the user, **why**, and **if you pull this**: anything that behaves differently for you, such as a
changed default, a migration, a new setting or a test-helper change. The full reasoning is in the P decision it cites
(`docs/product-decisions.md`).

Add an entry in the same commit as the change (see AGENTS.md → Commits).

## 2026-12-12: the Mac version is built on Electron 43, for macOS 12 Monterey (P122)

**What**
- The Mac version now runs on **macOS 12 (Monterey)** or newer, instead of 13. It's built on Electron 43, the last Electron that supports Monterey. The install script and the README say macOS 12.
- Windows doesn't change: it stays on the Electron in `package.json` (45).

**Why**
The friend's MacBook Air (2017) can't go past macOS 12.7.6, and Electron 44+ needs macOS 13. A full Windows run on Electron 43.9.2 passed first, so Spyder needs nothing newer.

**If you pull this**
- New npm script `mac:electron`: installs Electron 43.9.2 without saving it. `dist:mac` runs it first, so after `npm run dist:mac` on a Mac your `node_modules` has Electron 43 until the next `npm ci`.
- The Build Mac app workflow runs it right after `npm ci` in both Mac jobs, and checks that the packaged app is the same Electron.
- An Electron feature newer than 43 will fail the Mac workflow; keep the code working on both.

## 2026-12-12: the Mac install script checks the app before installing it (P121)

**What**
- `scripts/install-mac.sh` checks that the downloaded app's signature is intact and is Spyder's before it replaces the installed app. If the check fails, it changes nothing and says so.

**Why**
A security review flagged that the script installed whatever it downloaded. The signature is ad-hoc (no paid Apple signing, D7), so this catches a damaged or altered app, not a deliberate swap by someone who controls the release.

**If you pull this**
- Nothing special. The Build Mac app workflow runs the script, so the check is tested on both chips before publishing.

## 2026-12-12: Mac packaging, install script and the Build Mac app workflow (P121)

**What**
- On a real Mac, the dashboard and the prompt get a solid background and the dashboard the normal title bar; the prompt takes typing the Mac way; the bar's minimize hides it; the bar and the prompt show on every desktop; a Dock click opens the dashboard.
- New **Build Mac app** workflow (`.github/workflows/mac.yml`), run only from its button: builds one universal app, tests the installed app on an Apple-chip and an Intel Mac, then publishes it to the `mac-latest` release (never Latest).
- New `scripts/install-mac.sh`: installs or updates Spyder on a Mac from one Terminal line. README → Spyder on a Mac.
- Windows looks and works exactly as before. A failing login-item call is now logged instead of stopping start-up, on every platform.

**Why**
Phase 3 of `docs/MAC-PLAN.md`: what a real Mac needs, and the way to build and install the Mac version.

**If you pull this**
- New workflow `.github/workflows/mac.yml` (manual only); `ci.yml` is unchanged.
- New npm script `dist:mac` (Mac only). New scripts `scripts/install-mac.sh` and `scripts/make-icns.sh`.
- `electron-builder.yml`: the `UrlHelper.exe` entry moved under `win: extraResources:`; new `mac:` and `dmg:` sections.
- `.gitignore`: `build/icon.icns` and `build/icon.iconset/`.
- `src/main/platform.ts` exports `solidBackground`. `tests/e2e/mac.spec.ts` has a block that runs only on a Mac.

## 2026-12-12: Mac mode hides activity, rules and the gadget on the pages (P121)

**What**
- In Mac mode the pages hide everything that needs activity or the gadget: the Rules page, Today's app track, Apps & sites and Distractions, Week's Apps & sites card (Time by day goes full width, and its legend shows only Productive, Break and Away), Review's `Distracting` cell, and in Settings the nudge rows, the gadget switch, Glass tint, App colours and the Tracking card.
- In Mac mode, Settings names the login switch **Start Spyder when you log in**.
- In Mac mode the export leaves out the `Activity` and `App-Site summary` sheets.
- Windows looks and works exactly as before. `docs/behaviour/mac.md` lists every hidden part.

**Why**
Phase 2 of `docs/MAC-PLAN.md`: the Mac version records no activity, so these parts would always be empty there.

**If you pull this**
- `window.spyder.mac` is new (from the window argument `--spyder-mac`), and `src/renderer/dashboard/parts.tsx` exports `MAC` for the pages.
- `buildSheets` and `exportRange` take an optional last argument `mac` (default `false`). New unit test `src/main/export.test.ts`.
- `tests/e2e/mac.spec.ts` grows to 12 tests and saves `mac-today.png`, `mac-week.png`, `mac-review.png` and `mac-settings.png`.

## 2026-12-12: Mac mode in the main process (P121)

**What**
- New **Mac mode** (`src/main/platform.ts`): on a Mac, Spyder records no activity, never shows the gadget and skips the Windows app ID. The tray menu has no `Show How I'll improve` there.
- The tray menu's `Start` / `Stop` now follows the loop as soon as it starts or stops, not only on a right-click (on every platform).
- The error log's start line names the platform, chip and OS version, plus `mac mode` when it's on.
- New behaviour page `docs/behaviour/mac.md`; P121 is in the decision log.

**Why**
Phase 1 of `docs/MAC-PLAN.md`: the Mac version for a friend's MacBook. A Mac opens the tray menu on a plain click, so the menu must already be current.

**If you pull this**
- New debug-only env var `SPYDER_FAKE_MAC=1` (with `SPYDER_DEBUG=1`) turns Mac mode on under Windows. New spec `tests/e2e/mac.spec.ts`.
- Debug state has two new keys, `macMode` and `capture`.
- `smoke.spec.ts` "tray exists" now expects `Stop` (Track from startup runs the loop at launch).

## 2026-12-12: the Mac plan, checked against the code and current docs (P121)

**What**
- Nothing changes in the app yet. `docs/MAC-PLAN.md` was checked line by line against the code and the December 2026 Electron, electron-builder, GitHub and macOS docs. Its new **Facts checked** table lists what it relies on.
- Corrections: the Mac version needs **macOS 13 (Ventura)** or newer, not 12 (Electron 44+). The ad-hoc signed app needs hardened runtime off, or it won't launch.
- The Mac app is no longer marked as the repo's "Latest" release, which would have sent the README's Windows download link to the Mac file. It lives in one fixed release, `mac-latest`.
- New in the plan: a one-line Terminal install and update for her (no Gatekeeper warning); the workflow tests the installed app on an Apple-chip Mac and an Intel Mac before publishing; fixes for a stale Start / Stop in the Mac menu bar, a theme change that would throw on a Mac, see-through windows with no glass behind them, and the dashboard opening by itself at launch.
- ADR-0014 updated to match.

**Why**
The user asked for a plan that works on her Mac out of the box. Checking it against the code found Mac problems that the first version would have shipped.

**If you pull this**
- Nothing special.

## 2026-12-11: plan for a Mac version (P121, ADR-0014 proposed)

**What**
- Nothing changes in the app yet. `docs/MAC-PLAN.md` plans a **Mac version**: the same app with activity capture, rules, the nudge and the gadget left out, built on request by a GitHub workflow and downloaded from one always-newest link.
- The glossary has a new term, **Mac version** (`CONTEXT.md` → Platforms).
- ADR-0014 (proposed) records why it's the same code with Mac mode switched on, not a separate copy.

**Why**
A friend of the user wants Spyder's time accountability on her MacBook. The decisions come from a grilling session on 2026-12-11.

**If you pull this**
- Nothing special. P121 is added in the plan's phase 1, together with its code; `CONTEXT.md` already refers to it.

## 2026-12-10: Restart in the tray (P119); dev runs have their own app ID (P120)

**What**
- The tray menu has a `Restart` item just above `Quit`. It quits Spyder as `Quit` does and starts it again.
- Searching Start for Spyder opens Spyder again, not bare Electron. Dev and e2e runs now use the Windows app ID `com.spyder.app.dev`, so a Start menu shortcut Electron's dev copy makes (named `Electron`) can't take the installed app's place.
- The log's startup line now includes the process id (`started 0.2.0, pid 1234, …`).

**Why**
The user asked for a quick restart. An `Electron` Start menu shortcut made during a dev run carried Spyder's app ID, and Windows showed it instead of Spyder.

**If you pull this**
- If your Start menu has an `Electron` entry that opens bare Electron, delete `%APPDATA%\Microsoft\Windows\Start Menu\Programs\Electron.lnk`.
- Dev runs' Windows notifications now belong to `com.spyder.app.dev`, not the installed app.
- The smoke e2e expects `Restart` in the tray menu and checks the debug state's new `appId`.

## 2026-12-04: Same as last follows every tag (P118)

**What**
- In the Block ended prompt, the `Same: …` button now shows your latest answer whatever its tag, a break, Gym, Food, Sleep or Game answer too, instead of only the latest work answer. It never offers `Computer asleep or off`.

**Why**
The user wants the button to repeat whatever they did last, work or not.

**If you pull this**
- nothing special

## 2026-12-04: No Complete review (P117)

**What**
- The Review page's top bar has no `Complete review` button and no `✓ Reviewed at HH:MM` chip any more. Leftovers, the day summary, wins, improvements, KPIs and Workout work as before.
- The export's Reviews sheet has no `Completed` column; it lists the days with wins or improvements.

**Why**
The user asked to remove the feature completely.

**If you pull this**
- `window.spyder.completeReview`, `report.completeReview`, `report.refreshReview` and `ReviewVM.completedMs` are gone, and block-edit undo records no longer carry `dates`.
- The `reviews` table stays in the database but nothing reads or writes it; `npm run seed` no longer fills it. No migration.

## 2026-12-04: Time asleep or off is asked about, not prefilled (P116)

**What**
- When the laptop slept or Spyder wasn't running while blocks ran, that time is now a block **not accounted for** instead of a break (or Sleep block) reading "Computer asleep or off". The prompt asks about it on return with the hint "Computer asleep or off", and your answer decides the tag ("sleeping" → Sleep, "walk" → Break, anything else → Work).
- Until answered it counts as nothing: no work, productive, break or sleep time, so a nap or a night can't fill your goal. It shows under Not accounted for and is a review leftover.
- Unanswered ones are still asked about after a restart.

**Why**
The user wants to say what that time was themselves when they're back.

**If you pull this**
- Migration 015 adds `sessions.asleep` (1 = made over time asleep or off) and marks the older "Computer asleep or off" blocks.
- `insertGapBlock` rows no longer carry `name` or `tag`; `repo.pendingBlocks` takes no gap list and returns `asleep`. The prompt's `gap`/`sleep` block flags are now just `gap`, and `SLEEP_GAP_HINT` is gone.

## 2026-12-04: Keywords that match the start of an answer: dev* is a break (P115)

**What**
- A tag keyword ending in `*` matches every answer that begins with it. `dev*` is now on the Break list, so "dev", "Developing Spyder" and "developed the export" are breaks. An exact keyword still wins over a `*` one.
- Settings → Tag keywords explains the `*` above its rows.

**Why**
The user's development answers vary but are all breaks for them.

**If you pull this**
- Migration 014 adds `dev*` to the Break keywords of an install that already saved its lists (unless a tag has it).

## 2026-12-04: Tag keywords, one Save button and the Game tag (P114)

**What**
- An answer that is exactly one of a tag's keywords (ignoring case) sets that tag when it's saved: `walk` → Break, `dinner walk` → Food, `gaming` → Game, `took a nap` → Sleep. Any other answer keeps the block's tag (new blocks are Work). The typed text stays the answer. This works in the prompt, Today's ✎ and `Answer…`, untracked spans and Review leftovers. Past blocks aren't re-tagged.
- Settings has a **Tag keywords** card to add and remove each tag's words. A word belongs to one tag at most.
- The `Break` button is gone from the prompt, Today and the Review, and so is the prompt's `Sleep` button: one `Save`, and Enter saves. While the answer is a keyword, `→ Break` (with the tag's colour) shows by Save and the Efficiency picker hides.
- Answer suggestions now come from every past answer, breaks included, but never `Computer asleep or off`.
- A new **Game** tag: break time like Gym and Food, red by default (Settings → Look → Game colour), with its own slice, legend entries, tag-dropdown entry and export Kind `game`.

**Why**
The user uses the same words for the same activities and wants the tag to follow without picking it, and wants their gaming time apart.

**If you pull this**
- Migration 013 rebuilds `sessions.tag` to allow `game` (a backup is taken first, P112).
- New settings keys: `tagKeywords` (the starting lists are in `src/core/tagKeywords.ts`) and `gameColor` (`#e05252`).
- e2e: the test ids `account-break`, `account-sleep`, `account-row-break`, `account-row-sleep`, `edit-break`, `panel-break` and `leftover-break` are gone; type a keyword such as `break` and Save instead. New ids: `tag-hint`, `tag-keywords`, `keywords-<tag>`, `keyword`, `keyword-add-<tag>`.
- Error text `Say what you did, or pick Break` is now `Say what you did`.

## 2026-11-29: Behaviour pages say how Spyder works now (ADR-0013)

**What**
- Nothing changes in the app. `docs/behaviour/` has one short page per area (the loop and blocks, the prompt, editing blocks, the bar, goal and scores, Today, Review, Week and Month, Visualizer, activity and rules, the gadget, Settings, export, data and safety, look). Each says how Spyder behaves now and cites the decisions behind each fact.
- Its README lists the 21 decisions that no longer hold anywhere, each with what replaced it.
- New `npm run check:docs` fails when a decision is neither cited nor listed as replaced, when a page cites a decision that doesn't exist, or when a page is behind the newest decision.

**Why**
To learn what one part does today, you had to follow a chain of amendments through 113 decisions. Now you read one page. ADR-0013 is accepted.

**If you pull this**
- Read `docs/behaviour/` before changing behaviour. The pages win over `docs/product-decisions.md`, which keeps the why.
- A new or changed decision now updates its pages and their `Up to date with` line in the same commit. `npm run check:docs` is part of AGENTS.md → Verify, the PR template and the CI `check` job.

## 2026-11-29: Fast tests for block edits, storage, reports and migrations

**What**
- Nothing changes for the user. The code that changes or adds up your data now has Vitest tests that run in about a second: block edits (delete, merge, unmerge, merge repeats, fill, tag, rate, undo), storage (effects, answers, pending blocks, heartbeat), reports (a day's numbers, reviews, the streak with Sunday rest) and migrations.
- A test now fails if a new `.sql` migration is never added to `migrations/index.ts`, and every older version is checked to upgrade cleanly.

**Why**
These were tested only through the slow end-to-end run, so a mistake that could damage data was found minutes later, if at all.

**If you pull this**
- New `src/main/testkit.ts`: `freshDb()`, `block()`, `fakeApp()`, `fakeHost()` / `asHost()` and `T()` for tests of main-process data code.
- `npm run test:cov` now also measures `src/main/db`, `blockEdit.ts`, `report.ts`, `reflect.ts`, `gadget.ts` and `log.ts`.

## 2026-11-29: Automatic daily backups and a copy before each update (P112)

**What**
- Spyder saves a checked copy of its data to `backups\` in the data folder once a day (checked at launch and every minute, so a laptop that runs for days still gets one), and before a database update (migration) changes the data.
- It keeps the newest 14 daily and 5 pre-update copies. It never deletes a file it didn't name, so `backup-before-blocks\` and anything else you put there stay.
- The README has the restore steps (**Backups and restore**). There's no Restore button and no setting (P112).

**Why**
All history is one file, `spyder.db`, and git doesn't cover it. A bad update or a broken file now costs at most a day instead of everything.

**If you pull this**
- A new `backups\` folder in the data folder: about 1 MB per copy, up to 19 copies. Dev and e2e data dirs get one too.
- `Db` takes `{ readOnly: true }` to open a file without changing it. `migrate.ts` exports `pendingVersions` and `schemaVersion`, and `migrate()` uses `pendingVersions`.
- New debug hook `backupCheck()`: runs the daily check now and returns the files in `backups\`.
- New e2e spec `tests/e2e/backup.spec.ts`, and one more test in `migration.spec.ts`.

## 2026-11-29: One error no longer stops the block loop (P113)

**What**
- If a tick fails, Spyder logs it and the next tick still runs, so blocks keep ending, prompts keep coming and the bar keeps counting. Before, one error stopped the loop until Spyder was restarted.
- A failing away event (idle, sleep, lock) or activity sample is logged the same way, instead of escaping as an uncaught error.

**Why**
The tick only scheduled its next run after a successful one, so a single error froze the app while it looked fine.

**If you pull this**
- New debug hook `failTicks(n)`: the next `n` engine ticks throw. `debug.state().host.failTicks` shows how many are left.
- New e2e spec `tests/e2e/resilience.spec.ts`.

## 2026-11-29: Errors are written to a log file (P113)

**What**
- Spyder keeps a log at `logs\spyder.log` in the data folder: one line at start, warnings (a missing helper, a restarting probe) and every unexpected error, with its stack.
- An error thrown by an IPC handler, an uncaught exception or rejection, and a window or helper process that dies are all logged. The app carries on, with no error dialog.
- The same message within 60 s is written once, then counted (`(repeated N times)`). A log over 1 MB at launch becomes `spyder.old.log`.

**Why**
Errors only went to the console, which nobody sees in the installed app, so a problem on the real laptop left no trace.

**If you pull this**
- A new `logs\` folder in the data folder (dev and e2e data dirs too).
- `src/main` logs through `log` from `src/main/log.ts` instead of `console.*`.

## 2026-11-29: Plan backups, error logging and behaviour pages (P112, P113, ADR-0013)

**What**
- P112: Spyder will back up its data by itself, once a day and before each database update, keeping 14 daily and 5 pre-update copies in the data folder's `backups` folder. Restore is by written steps.
- P113: unexpected errors will go to a log file in the data folder, and the app will keep running. Nothing pops up.
- ADR-0013 (proposed): pages in `docs/behaviour/` will say how Spyder works now and win over the decision log, which keeps the why.
- CONTEXT.md adds Backup. `docs/plans/reliability-and-docs.md` is the phased build plan.

**Why**
All history is one file with no backup, one error can stop the block loop for good with no trace, and current behaviour is spread over chains of amended decisions.

**If you pull this**
nothing special (docs only, no code yet)

## 2026-11-29: Sunday is a rest day (P111)

**What**
- On Sundays the daily goal counts as met whatever the productive time: the productive number is green on the bar, Today, Review, Week, Month and the Visualizer.
- A Sunday with work hours adds to the streak and to goals hit; the export's Goal met says Yes.
- Settings → Goal has a new **Sunday is a rest day** switch, on by default. Turn it off to judge Sunday like any day.

**Why**
Sunday is meant for rest, so the daily productive goal doesn't apply.

**If you pull this**
- New settings key `sundayRest` (on by default), so a Sunday that missed the goal now shows as met, including past Sundays.
- `WidgetVM` has a new `goalMet` field; the bar and Visualizer use it instead of comparing productive time to the goal themselves.

## 2026-11-28: Workout on Review and Month (P110)

**What**
- Review has a new **Workout** card below KPIs, every day, past days included (step back with ‹ to fill in a missed week): **Bodyweight** (kg) and **Distance ran** (km). Values are rounded to 2 decimals; zero or blank clears one.
- Month has a Workout row below the KPI graphs: a **Bodyweight** line zoomed to the month's range (corner: latest value and change, e.g. `72.92 kg · −0.46 kg`) and **Distance ran** bars (corner: total and runs, e.g. `53.10 km · 8 runs`). Hidden when the month has no values.
- The export has a new **Workout** sheet (and `workout.csv`): Date, Bodyweight (kg), Distance ran (km).

**Why**
The user wants to log bodyweight and running and see them over time, kept apart from work KPIs.

**If you pull this**
- Migration 012 adds a `workout` table (`date`, `bodyweight`, `distance`).
- New IPC call `setWorkout(date, field, value)`; `ReviewVM.workout` and `RangeVM.workout` are new.
- The export now has 8 sheets. `npm run seed` also writes workout values.

## 2026-11-28: Week shows productive time when efficiency is off (P109)

**What**
- With efficiency off in Settings, Week shows a **Productive time · by day** chart where the efficiency chart was, the same line as Month's.

**Why**
With efficiency off, Week had no by-day chart left; the user wants productive time there.

**If you pull this**
- nothing special

## 2026-11-28: Efficiency can be turned off (P108)

**What**
- Settings → Goal has a new **Efficiency** toggle (on by default) with a short explanation under it.
- Off hides every part of efficiency: the prompt's picker, Today's Efficiency stat, the block log's efficiency column and `Rate…`, Review's Efficiency, Week and Month's Efficiency stat and chart, and the export's `Efficiency %` and `Effective` columns.
- Ratings already saved are kept and come back when it's turned on again.

**Why**
The user wants efficiency to be optional.

**If you pull this**
- New settings key `efficiency` (true). `DayVM`, `RangeVM`, `ReviewVM` and the prompt's `AccountVM` carry an `efficiency` flag; `accountView()` takes it as a new last argument (default true).
- `StatStrip` accepts `cols={3}`.

## 2026-11-28: The "How I'll improve" gadget on the desktop (P107)

**What**
- A new window, the **gadget**, sits on the desktop: never above an app, still there on Show desktop (Win+D). It holds **gadget rows**: a checkbox, the text (wraps), and the row's date on the far right.
- **+** writes a row dated today; click a row's text to edit it; tick it to strike it through and move it below the fresh rows; right-click (or the hover dot) for a colour label; × removes it with Undo; **Clear ticked** removes every ticked row after a confirm.
- Every improvement saved from now on (Review page or midnight card) is added by itself. **Import** picks improvements from past reviews. The same day and text is never added twice.
- Minimize sends it to the tray (`Show How I'll improve`). Settings → Goal → **How I'll improve gadget** turns it off; improvements keep collecting meanwhile.

**Why**
The user wants one place where they always see how they'll improve, without it ever covering their apps.

**If you pull this**
- Migration 011 adds `gadget_rows` and fills it with the last day that has improvements.
- New settings keys: `gadget` (on), `gadgetHidden` (false) and `gadgetBounds` (null).
- `UrlHelper.exe` has a new `desktop` mode: run `npm run build:helper`. Without it the gadget is an ordinary window (not on top, hidden by Win+D).
- e2e: every launch has a fourth window (`#/gadget`); `security.spec.ts` expects 4 windows, `smoke.spec.ts` expects the new tray item. New debug hook `trayClick(label)`.

## 2026-11-28: The "How I'll improve" gadget is specified, not built yet (P107)

**What**
- Docs only. P107 specifies a desktop gadget that holds "How I'll improve" rows. ADR-0012 (proposed) covers how it stays on the desktop. DESIGN §2b covers its look, and `CONTEXT.md` adds Gadget, Gadget row and Ticked. `docs/plans/p107-gadget.md` is the phased build plan.

**Why**
The user wants one place where they always see how they'll improve, without it ever covering their apps.

**If you pull this**
- Nothing special. No code has changed yet.

## 2026-11-28: Sleep is beige (P106)

**What**
- The Sleep tag's default colour is beige (`#e8dcc4`) instead of indigo.

**Why**
The user wants Sleep in cream/white/beige.

**If you pull this**
- Migration 010 changes a saved `sleepColor` of `#6c71c4` (the old default) to `#e8dcc4`; a colour you picked yourself stays.

## 2026-11-27: Ask about time asleep or off all day; the Sleep tag (P105)

**What**
- Settings → Blocks & nudges → **Ask about time asleep or off**: `Work hours` (as before) or `All day`.
- With All day, time the laptop was asleep or off outside work hours (while blocks ran) becomes `Computer asleep or off` blocks tagged **Sleep**, one per stretch of a day, which the prompt asks about on wake with a new **Sleep** button.
- **Sleep** is a new tag: neither work nor break time. It has its own colour (Settings → Look), slice in Where the day went, legend entry, tag-dropdown entry and export kind `sleep`.
- Days with only Sleep blocks don't count for the midnight card.

**Why**
Sleep after midnight and a night with the laptop off were left untracked and never asked about; the user wants every minute accounted for without the night swelling break time.

**If you pull this**
- Migration 009 rebuilds `sessions.tag` so its CHECK allows `sleep` (the column moves to the end of the table; no rows change).
- New settings keys `asleepScope` (default `work_hours`, so nothing changes until you pick All day) and `sleepColor`.
- `insertGapBlock` rows carry a `tag` (`break` / `sleep`); `EngineSettings` includes `asleepScope`.

## 2026-11-26: Collapsed rows show their efficiency (P104)

**What**
- A collapsed row whose blocks are rated differently shows their time-weighted mean (e.g. `67%`), the same value a merge would keep, instead of `mixed`.

**Why**
The user asked never to show `mixed`, just the calculated efficiency.

**If you pull this**
- Nothing to do.

## 2026-11-26: Efficiency after the duration (P103)

**What**
- In Today's block log, the efficiency picker moved to the right of the duration.

**Why**
The user asked for the duration next to the tag and the rating after it.

**If you pull this**
- Nothing changes beyond the column order.

## 2026-11-26: Today at a glance (P102)

**What**
- Today's stat tiles have icons: a target (Productive), a briefcase (Work), a gauge (Efficiency) and a flame (Streak), orange while the streak is alive.
- Week and Month's stat tiles have icons too: target, briefcase, a star (Avg day score), gauge and a check circle (Goals hit).
- The running block's dot sends out a ring as it pulses.
- Joined blocks start collapsed into one row with the whole time span and total duration. Click the `3 blocks · 45m ›` caption to open them. The collapsed row ticks, tags, rates (`mixed` when the ratings differ), re-answers and deletes all of its blocks.
- An unrated work block no longer shows `—`; the cell stays empty until you hover the row.
- Every duration on screen reads `1h 26m` (was `1:26` in Apps & sites, Week, Month, Rules and the prompt's app list). Exports are unchanged.
- Apps & sites shows each app's real icon, read from its program file; a site shows its browser's icon.

**Why**
The user wants Today easier to take in at a glance.

**If you pull this**
- Migration 008 adds the `app_paths` table. Apps get their icon once capture has seen them run after this update; older apps show none until then.
- `AppRow` has a new `exe` field. New IPC `appIcons(exes)` and debug hook `rememberAppPath(exe, path)`.
- e2e: block rows of joined blocks are hidden until opened; `openRuns(d)` in `tests/e2e/helpers.ts` opens them all. `fmtHM` is now used only by the export.

## 2026-11-26: Long wins and improvements wrap (P101)

**What**
- On the Review page and in the midnight card, a long win or improvement wraps onto more lines and its field grows to show all of it. Nothing is cut off.
- Enter still adds the next line; it never puts a line break inside an entry.

**Why**
Long entries were cut off in their one-line fields.

**If you pull this**
- Nothing special. Those fields are now `<textarea>`s (new `WrapInput` in `ui/controls.tsx`); the test ids are unchanged.

## 2026-11-26: The midnight card: Wins, + Add, up to 10 (P100)

**What**
- The midnight card's first section reads "Wins" instead of "Today's wins".
- Each section has a "+ Add" button for another line, up to 10 lines each. The card grows with its lines, and scrolls inside once the prompt window is at its tallest.

**Why**
The card is about yesterday, and the user wants an obvious way to add several wins and improvements.

**If you pull this**
- Nothing special.

## 2026-11-26: Clearer heading for yesterday's improvements (P99)

**What**
- The heading above yesterday's improvements on the Block ended card and the start reminder now reads "Your “How I'll improve” from yesterday" (or "from Friday").

**Why**
The user found "Yesterday I'll improve" unclear.

**If you pull this**
- Nothing special.

## 2026-11-26: Yesterday's improvements in the morning (P99)

**What**
- The next day, the Block ended card and the start reminder show yesterday's "How I'll improve" items at the bottom, until you answer your first block of the day.
- The midnight card's button reads "Skip" instead of "Skip for today".

**Why**
The user wants to see yesterday's improvements when starting the day. The start reminder alone wouldn't do, because it never shows with Track from startup on.

**If you pull this**
- Nothing special. `accountView` and `reminderView` take an optional `improves`, and their view models gain an `improves` field.

## 2026-11-26: The midnight card (P98)

**What**
- Once a day ends, the prompt asks for its wins and how I'll improve, the same columns as Review. Both are optional: the button reads "Skip for today" until you type, then "Save". What you save shows on that day's Review.
- If the laptop was asleep or off at midnight, it asks on the next wake or launch, about the last day with blocks. Each day is asked about once, and not at all if its review already has a win and an improvement.
- Settings → Goal → "Ask about the day at midnight" turns it off.

**Why**
The user wants to write the day's wins and improvements every day without opening the dashboard.

**If you pull this**
- Migration 007 adds the `reflections` table. New setting `askReflection` (on by default) and IPC method `saveReflection(date, lists | null)`. `ReviewVM` gains `reflectedMs`.
- The e2e helper's `SPYDER_DEFAULTS` now turns `askReflection` off, so specs that cross midnight don't see the card; `reflect.spec.ts` turns it on.

## 2026-11-26: Productive is the Review headline (P97)

**What**
- On Review, the Day summary card is now first and the Leftover card is under it.
- Day summary leads with **productive time** against the daily goal in large type, e.g. "5h 23m/6h": red under the goal, green at or over it, and the plain text colour on a day off. The other five stats sit in one smaller row under it.

**Why**
Productive time and hitting the daily goal are what matter most to the user.

**If you pull this**
- Nothing special. `review.spec.ts` checks the headline's text and colour (new test id `review-productive`).

## 2026-11-26: No "Update review" (P96)

**What**
- Once a day's **review** is complete, the Review page shows only the green "✓ Reviewed at HH:MM" chip. The "Update review" button is gone.

**Why**
Re-completing only moved the completion time, because the saved day numbers already follow later edits (P52). The second label confused the user.

**If you pull this**
- Nothing special. `review.spec.ts` checks that the button is gone after completing.

## 2026-11-26: Time asleep or off is accounted for (P95)

**What**
- When the laptop sleeps or Spyder isn't running while the loop runs, the work hours of that gap become a **break** block reading "Computer asleep or off". The prompt asks about it on return, alongside the other ended blocks. If it's never answered it stays a break, so it never counts as work. The night (outside work hours) stays untracked.
- Every **untracked** row in Today's block log gets a ✎. It opens the inline answer (Save = work, Break = break), and the span becomes one block, with Undo.

**Why**
The user wants every minute of the day accounted for. A 2-hour nap with the laptop asleep showed only as untracked, with no way to say what it was.

**If you pull this**
- New engine DB effect `insertGapBlock` and IPC method `fillUntracked(startMs, endMs, answer, tag)`. No migration and no new settings.
- Waking after a sleep in work hours now adds a break block before the fresh loop, so specs that count blocks across a sleep or restart may see one more.

## 2026-11-25: Release 0.2.0

**What**
- Spyder 0.2.0: everything from P75 to P94 since 0.1.0, packaged as `Spyder Setup 0.2.0.exe`.

**Why**
The user asked for a new release.

**If you pull this**
- `package.json` version is 0.2.0, tagged `v0.2.0`.

## 2026-11-25: e2e runs stay off your screen

**What**
- `npm run test:e2e` no longer takes over the screen: the test windows are invisible and click-through, never steal focus or keyboard input, stay off the taskbar, and nudge toasts don't pop up. The app itself is unchanged.

**Why**
Test runs hijacked the user's screen and keyboard, so they couldn't work while the suite ran.

**If you pull this**
- New debug-only env var `SPYDER_QUIET=1` (ignored without `SPYDER_DEBUG=1`); the e2e helper sets it. Set `SPYDER_E2E_SHOW=1` to watch a run with real windows.

## 2026-11-25: Spider web in the sidebar (P94)

**What**
- The dashboard's top-left mark beside "Spyder" is now the spider web app icon instead of the purple square with an "S".

**Why**
The user expected the dashboard to show the latest icon.

**If you pull this**
- The renderer imports `resources/icon.png` directly, so replacing that file updates the sidebar too. The mark has `data-testid="sidebar-mark"`.

## 2026-11-25: Accent colour in Settings (P93)

**What**
- Settings → Look has an **Accent colour** swatch: pick any colour and it replaces Spyder purple at once in the dashboard, the bar and the prompt (buttons, selection, toggles, highlights). `Reset to default` brings back the purple.
- Text on the accent turns dark when the picked colour is light, so it stays readable.

**Why**
The user wanted to choose the accent colour themselves.

**If you pull this**
- New setting `accentColor` (`#rrggbb`, or `null` = Spyder purple, the default). Nothing changes until it's set.
- `applyFont` / `applyFontTo` in `src/main/theme.ts` are now `applyStyle` / `applyStyleTo`; they insert the accent CSS along with the font. New e2e screenshot `settings-accent.png` (theme spec).

## 2026-11-25: Prompt glass like the dashboard (P92)

**What**
- The prompt (Block ended, start reminder) now looks like the dashboard: a smoke-tinted glass frame with a solid rounded card inside, so its text is crisp whether or not the window is focused.
- The grey bar at the bottom of the prompt is gone.
- Settings → Glass tint now tints the prompt's frame too.

**Why**
The prompt looked faded and out of place next to the glass dashboard, with a stray grey bar at the bottom.

**If you pull this**
- The prompt's `<body>` has class `prompt` (was `transparent`); the `.glass-prompt` frosting rules are gone. New e2e screenshot `prompt-glass-tint.png` (theme spec).

## 2026-11-25: Spider web icon (P91)

**What**
- Spyder's app, installer and tray icon is now a spider web instead of the purple circle with an "S".

**Why**
The user wanted a spider web as Spyder's icon.

**If you pull this**
- `resources/icon.png` is now the source image; `scripts/make-icon.ps1` and `npm run icon` are gone (running it would have overwritten the web).

## 2026-11-25: Glass tint slider in Settings (P90)

**What**
- Settings → Look has a **Glass tint** slider: 0 % is clear glass, 100 % is a solid sidebar colour, in steps of 5. It retints the dashboard's glass frame live as you drag and is kept; `Reset` brings back 55 %.

**Why**
The user wanted to choose how dark or see-through the glass is.

**If you pull this**
- New setting `glassTint` (whole percent 0–100, default 55); the dashboard reads it into the CSS variable `--glass-tint`. E2e: the slider is `set-glassTint`, its reset `reset-glassTint`; new screenshot `settings-glass-tint.png`.

## 2026-11-25: Smoke-tinted glass sidebar (P89)

**What**
- The dashboard's glass frame (the sidebar and the edge around the content card) has a see-through smoke tint: charcoal in dark, frost in light. The glass still shows through, but the colour no longer follows the wallpaper.

**Why**
The user disliked the untinted sidebar's colour and wanted a calm, even one while keeping the Arc glass look.

**If you pull this**
- `--color-sidebar` is in use again, as the tint colour (at 55 %). `theme.spec.ts` checks the tint in both themes.

## 2026-11-25: Visualizer page, today as a 24-hour star clock (P88)

**What**
- A **Visualizer** item in the sidebar's Day group, after Review, shows today as a 24-hour star clock (00 at the top, 12 at the bottom) on an always-dark night sky.
- A slowly spinning ring of stars carries the bar: a comet at now, stars lit purple across the work hours passed. The bar's numbers sit in the middle.
- Outward rings: the block track, then the app track (Today's timeline colours), with distraction flags, a now hand and hour labels; an inner ring fills toward the daily goal. Hover shows the timeline's details. View only, today only; stars hold still under reduced motion.

**Why**
The user wanted a clock view of the day as its own page, so nothing else in the app changes.

**If you pull this**
- New e2e spec `tests/e2e/visualizer.spec.ts` and screenshot `__shots__/visualizer.png`. Nav id `visualizer`, route `#/dashboard/visualizer`.

## 2026-11-25: Arc look, glass dashboard and prompt, soft shapes (P87)

**What**
- The dashboard window is Windows 11 acrylic glass with no title bar; Windows' min/max/close sit over the glass and the top strip drags the window.
- The sidebar is see-through glass; the current page is a frosted pill that slides between items; the timer card is frosted.
- Each page sits on a floating rounded card. Bigger page title, stats as separate rounded tiles, block rows as soft rounded tiles (joined blocks form one tile). A row's checkbox and dropdown arrows show on hover or when ticked.
- Short motion (page fade-in, tile lift, sliding pill), off when Windows animations are off.
- The prompt window is acrylic glass too. The bar is unchanged.

**Why**
The user wanted Spyder much prettier, Arc-style, with real see-through glass. Appearance only; amends P56's flat style.

**If you pull this**
- Glass shows only on the focused window; unfocused, in battery saver or with Transparency effects off, Windows paints a flat colour.
- `theme.spec.ts` now checks the resolved `--color-bg` token instead of `body`'s background, which is see-through. Screenshots in `__shots__` can't capture acrylic, so the sidebar looks washed out there.
- `windowBackground()` is gone from `src/main/theme.ts`; use `titleBarOverlay()` for the dashboard's window buttons.
- Known failure: `widget.spec.ts` test 8 fails most runs at `widgetOnTop` before the first minimize. The dashboard window's acrylic causes it (without it, the test passes). Merged as is on the user's call; the bar may sometimes drop behind other apps while the glass dashboard is open.

## 2026-11-25: Unmerge a merged block any time (P86)

**What**
- A merged block on Today shows a small **Unmerge** icon (↶) next to the pencil and trash on hover. It splits the block back into the blocks it was made from, each with its own answer, tag and rating as before the merge. It works any time, after restarts too; the Undo toast still undoes the unmerge.

**Why**
A merge could only be undone from the Undo toast, which is gone after a few seconds, the next edit or a restart.

**If you pull this**
- Migration 006 adds a `merges` table recording what each merge combined. Merges made before it can't be unmerged.
- New IPC call `unmergeBlock(id)`; `SessionLine` gains `merged`. E2e: the icon is `block-unmerge`.

## 2026-11-25: README brought up to date (P75–P85)

**What**
- The README describes Track from startup (on by default), Every day work hours, the bar's goal/workday percent, two-step minimize, efficiency ratings, the Today stats and app track, and the theme, font and app colour settings. The old "Nothing starts by itself" line is gone.

**Why**
The README still described the app as of P74.

**If you pull this**
- Nothing special.

## 2026-11-25: App track switch under Today's timeline (P85)

**What**
- A small **App track** switch under Today's timeline. Off, the timeline is back to how it looked before the app track (P77): the blocks with the thin category strip under them, and no app legend. It's on by default and remembers your choice.

**Why**
The app track shows every app switch, which makes the timeline busy. The user wants to be able to hide it.

**If you pull this**
- New settings key `showAppTrack` (boolean, default `true`). No migration. E2e: the switch is `app-track-toggle`.

## 2026-11-25: Every day is a toggle in Work hours (P84)

`3f4d947`

**What**
- In **Settings → Work hours**, **Every day** has a switch. When it's on, you set one start–end for all 7 days, and the weekday rows and **Today only** are hidden. When it's off, the weekday rows and Today only show as before.
- The `days differ` hint is gone. The switch now shows whether all 7 days share the same hours.

**Why**
The user wants a short card when every day has the same hours, and the full grid only when they differ.

**If you pull this**
- Nothing special: no setting or migration. The switch starts on when all 7 days already match. E2e: the Every day switch is `sched-all-enabled`, and the `sched-all-start`/`-end` fields only exist while it's on.

## 2026-11-25: Minimize in two steps (P83)

`43b7e48`

**What**
- The bar's **minimize** button no longer hides the bar straight away. While the bar is on top, it drops the bar behind all your windows. Pressed again while the bar is behind, it sends the bar to the tray.
- A tray click, **Show widget** or the hotkey puts the bar back on top. If the bar is behind your windows, the hotkey brings it back on top instead of hiding it.

**Why**
The user wanted the bar out of the way of their apps but still on the desktop, with the tray one more press away.

**If you pull this**
- Run `npm run build:helper`: `UrlHelper.exe` has a new `back <hwnd>` mode that puts the bar behind other windows. Without the rebuilt helper the bar only stops being on top.
- New IPC `minimizeWidget` (`hideWidget` still hides straight away). The debug `state()` has a new `widgetOnTop` field.

## 2026-11-25: Local reinstall on push, not on every commit

**What**
- The maintainer's auto-reinstall now runs after a successful `git push` of `main` (`.githooks/pre-push`), not after every commit. The `.githooks/post-commit` hook is gone.

**Why**
A rebuild after every commit was slow and ran several reinstalls back to back. Pushing is the point where a change is meant to be used.

**If you pull this**
- Only matters if you turned the hooks on (`core.hooksPath .githooks`, maintainer only). Committing no longer reinstalls. Pushing `main` does, about 3 minutes later. To reinstall without pushing, run `npm run install:local`.

## 2026-11-25: Bar percent setting, Every day work hours, Track from startup on by default (P82)

`6eaa43d`

**What**
- **Track from startup is on by default.** On a fresh install the loop starts by itself at launch, without pressing Start.
- New setting **Settings → Look → Bar percent**: `Of day` shows how much of today's work hours has passed (the workday %). `Of goal` shows today's productive time ÷ the daily goal (the goal %). Default: `Of goal`. The bar no longer chooses the percent from Track from startup.
- **Work hours** has a new **Every day** row at the top: one start–end that turns all 7 days on with those hours. It's empty and shows `days differ` until all 7 days match. 12 AM as the end means midnight.

**Why**
Under Track from startup the user still wants to see how much of their usual work hours (11 AM–12 AM every day) has passed and how much is left, without entering the same hours 7 times.

**If you pull this**
- An existing install that already **saved Track from startup off** keeps it off and gets `Bar percent = Of day`, so its bar looks the same. Every other install gets the new defaults (seeded at boot, `src/main/db/seedDefaults.ts`).
- Using Every day turns **weekends on**, so streak and day score count every day.
- New settings key `barPercent` (`'day' | 'goal'`). `EngineSettings` includes it.
- **Tests:** `launch()` in `tests/e2e/helpers.ts` now sets `SPYDER_DEFAULTS` to `{"trackFromStartup":false,"barPercent":"day"}`, so existing e2e tests keep the old first-run behaviour. To test the real defaults, pass `env: { SPYDER_DEFAULTS: '{}' }`. Unit tests use `trackFromStartup: false` through `engine.testkit.ts`.
- New debug env var `SPYDER_DEFAULTS` (JSON, only with `SPYDER_DEBUG=1`) sets first-run settings.

## 2026-11-24: Coherence pass, productive green, one colour per app (P80, P81)

`1ed1404` (PR #7)

**What**
- Productive time is the headline number: it leads every stat row. Today shows Productive · Work · Efficiency · Streak. Day score moved to Review, Week and Month.
- One word per idea: Work, Day score, Not accounted for, Apps & sites. The sidebar group is named "Day".
- Settings is regrouped into Work hours · Blocks & nudges · Goal · Look · Tracking · System. Block length is set only in the sidebar.
- KPIs are set up on Review (add, or Edit to rename or remove). The Rules page has no KPIs tab.
- Productive uses the goal-met green everywhere. Each app keeps one colour across the dashboard, its app-track colour.
- Removed the empty Estimate accuracy table and its planned-session code.

**Why**
Features added one by one had drifted apart in wording, colours and placement.

**If you pull this**
- Settings and KPI controls moved, so update any e2e test or doc that points to the old place.

## 2026-11-24: App track on the timeline, font choice, app colours (P77–P79)

`04fb2ce`

**What**
- P77: a second track under the blocks on the timeline shows which app or site was in front. It replaces the thin category strip.
- P78: **Settings → Font** switches every window between Segoe UI and Atkinson Hyperlegible Next.
- P79: each app gets a fixed automatic colour from its name. Any app's colour can be picked from the timeline legend or **Settings → App colours**.

**Why**
To see which apps a block was spent in, and to make the app more readable.

**If you pull this**
- New settings keys: `font` (`'system' | 'atkinson'`) and `appColors` (an app → `#rrggbb` map).

## 2026-11-24: Track from startup, sleep ends the loop (P76)

`63ae18f`

**What**
- New Settings switch, **Track from startup** (off at the time; P82 turned it on by default). While it's on, the loop starts by itself on launch and on wake and ignores work hours.
- Sleep cuts the block like a shutdown does. So does a minute without a heartbeat.
- The block running at midnight is cut at midnight.

**Why**
For a user who works whenever the computer is on rather than in fixed hours.

**If you pull this**
- New settings key `trackFromStartup`.

## 2026-11-24: Efficiency rating for work blocks (P75)

`7865a92` (PR #4), follow-ups `b9b6aa7`

**What**
- An optional 25/50/75/100% rating in the end-of-block prompt and on Today. Day and range efficiency and effective time show on Today, Review, Week and Month, and are included in exports.
- Unrated blocks count in neither total.
- Tagging a block Break, Gym or Food clears its rating.

**Why**
Time worked doesn't say how well it went. The user wanted a quick self-rating.

**If you pull this**
- **Migration 005** adds `sessions.efficiency`. It runs on first launch.
