# Plan: the Mac version of Spyder

**Behaviour:** P121 (added in phase 1). **Architecture:** ADR-0014 (proposed now, accepted after phase 4). **Terms:** `CONTEXT.md` → Platforms → **Mac version**.

A friend of the user wants Spyder's time accountability on her MacBook Air (2017), which can't go past macOS 12.7.6 Monterey, so the Mac version is built on Electron 43 (P122). The Mac version is this same app with **Mac mode** switched on. Mac mode records no activity and leaves out everything that can't work on a Mac or would always be empty there. GitHub builds the Mac app on a hosted Mac when the user presses a button. The workflow tests the finished app on an Apple-chip Mac and on an Intel Mac, then publishes it at one download link that always serves the newest version.

## Progress

This table is the only handover between chats. Update your phase's row before you end.

| Phase | Status | Unit tests | e2e | Commit | Notes |
|---|---|---|---|---|---|
| Baseline | done 2026-12-11 | 246 | 26 spec files | `09cfab5` | Before any Mac work. |
| Plan reviewed | done 2026-12-11 | 246 | 26 spec files | see `git log` | Checked against the code and the December 2026 docs. See **Facts checked**. |
| 1. Mac mode in the main process | done 2026-12-12 | 253 | 27 spec files (`mac.spec.ts` 4 tests) | see `git log` | The user agreed to one change to an existing test: `smoke.spec.ts` "tray exists" now expects `Stop`, since Track from startup runs the loop at launch and C23 keeps the menu current. `widget.spec.ts` test 8 (`widgetOnTop`) already failed before phase 1, on this PC, and is untouched. |
| 2. Mac mode on the pages | done 2026-12-12 | 255 | 27 spec files (`mac.spec.ts` 12 tests) | see `git log` | Settings has no capture-unavailable banner today, so there was nothing to hide there. Month needed no change; the Visualizer's app legend and flags already hide themselves (asserted). `buildSheets` / `exportRange` take `mac` as an optional last argument, so `export.spec.ts` is untouched. Settings' Away after idle / Keep-working step row has no line under it in Mac mode, since it's the card's last row. The `mac-*` shots wait for the page fade-in to finish. |
| 3. Real Mac windows, packaging and the build button | done 2026-12-12 | 257 | 27 spec files (`mac.spec.ts` 12 tests + 6 Mac-only, skipped on Windows) | see `git log` | Full e2e on Windows: 83 passed, 7 skipped (the 6 Mac-only tests and `installed.spec.ts`); `widget.spec.ts` test 8 passed this time. The Windows installer still builds and has `UrlHelper.exe`. Not run yet (needs a Mac): `make-icns.sh`, `install-mac.sh`, `dist:mac`, the Mac-only tests and the workflow. If `iconutil` refuses the partial icon set or the universal merge complains, that shows in phase 4. `applyAutostart` logs `login item:` on every call on a Mac (at start-up and when the switch changes), not only once. |
| P122: the Mac build on Electron 43 | done 2026-12-12 | 261 | 27 spec files | see `git log` | Her Mac is a MacBook Air (2017) on macOS 12.7.6, the newest it can run. A full Windows run on Electron 43.9.2 first: type check, 83 passed, 7 skipped, and the log named Electron 43.9.2 with Node 24.23. Then `npm run mac:electron` (exact 43.9.2, not saved) in `dist:mac` and in both Mac jobs right after `npm ci`; a workflow step checks the packaged Electron matches; the install script accepts macOS 12. `platform.test.ts` guards all four. |
| 4. The build on GitHub and the session on her Mac | not started | | | | Needs the user and her Mac. |

**Rules for every phase:**
- Start only when the phase above is done. Read `AGENTS.md` first.
- End green on the phase's **Verify** list.
- After 3 failed attempts at the same problem, stop and ask the user. Give the exact error and what you tried.
- **Git:** commit the finished, verified phase to `main` yourself, in the AGENTS.md format: a subject citing P121, a body with What / Why / If you pull this, and a `CHANGELOG.md` entry in the same commit.
- Never push. Never branch. Never run any other GitHub action without the user's yes.

---

## Facts checked (2026-12-11)

Each fact here was checked against the code or a current source, because the plan relies on it. If you find one has become false, stop and tell the user.

| Fact | Source | What the plan does about it |
|---|---|---|
| Electron 44 and newer need **macOS 13 (Ventura)**; Monterey support was dropped. Electron 43 is the last for macOS 12 Monterey and bundles Node 24, so `node:sqlite` works; its support ends about January 2027. Spyder uses Electron 45.4.1 on Windows. | electronjs.org/blog/electron-44-0; endoflife.date/electron; a full Windows run on 43.9.2 (2026-12-12) | P122: the Mac build installs Electron 43.9.2 (`npm run mac:electron`). README, Manual check 1 and the install script say macOS 12 or newer. |
| `app.setAppUserModelId` is Windows-only. Spyder calls it at module load in `main.ts`, so on a Mac the app would fail before any window opens. | Electron `app` docs; `src/main/main.ts:33` | Phase 1 calls it only on `win32`. |
| `win.setTitleBarOverlay` is Windows/Linux only. `applyTheme` calls it on the dashboard whenever the theme changes. | Electron `BrowserWindow` docs; `src/main/theme.ts:13` | Phase 3 calls it only on `win32`. On a Mac it sets a solid background colour instead. |
| `backgroundMaterial` (acrylic) is Windows 11 only. The dashboard and prompt pages paint a *see-through* tint (`styles.css`, `body.dashboard, body.prompt`) over a `#00000000` window background. On a Mac nothing shows behind that tint, so the pages would look wrong. | Electron docs; `src/renderer/styles.css:146` | Phase 3 gives both windows a solid background in the theme's `--color-bg` (`#0e0e10` dark, `#ffffff` light) on a real Mac. |
| electron-builder **26.18.0** has `mac.identity`. `"-"` means an ad-hoc signature. The default `hardenedRuntime: true` combined with ad-hoc signing makes the app fail to launch unless `hardenedRuntime: false` is set. electron-builder 27 moves these keys to `mac.sign.*`. | `node_modules/app-builder-lib/scheme.json`; electron.build/docs/mac | `mac.identity: '-'` and `hardenedRuntime: false`. Don't upgrade electron-builder's major version during this plan. |
| With no signature at all, Apple-chip Macs call a downloaded Electron app "damaged". An ad-hoc signature turns that into the normal "can't verify" warning, which **Open Anyway** gets past. | electron-builder scheme text; many 2026 project fixes | Ad-hoc signing, checked with `codesign --verify` in the workflow. |
| Since macOS 15, right-click → Open no longer gets past Gatekeeper. The only way is System Settings → Privacy & Security → **Open Anyway**, within about an hour of the blocked attempt. | Apple support 102445; 2026 guides | The README's main install route is a one-line Terminal command, which avoids Gatekeeper altogether (see C18). The Open Anyway steps are the fallback. |
| Files downloaded with `curl` get no quarantine flag, so Gatekeeper never asks about them. | macOS behaviour | `scripts/install-mac.sh` (C18). |
| `macos-latest` is now **macOS 26 on Apple chips**. `macos-15-intel` is an Intel runner, supported until November 2027. Standard runners are free for public repos, and `perplexingpasta/spyder` is public. | GitHub changelog 2026-05-14; runner-images #15456 | The build runs on `macos-26` (pinned, not `latest`). A second job tests the same app on `macos-15-intel`. |
| `gh release create --latest=false` keeps a release from becoming "Latest". `gh release upload --clobber` replaces an asset. | `gh` 2.98 help text | The Mac app lives in one fixed release, `mac-latest`, which is never "Latest". The README's Windows link (`releases/latest`) keeps pointing at the Windows installer (C19). |
| Sandboxed preloads can read `process.argv`, `process.env` and `process.platform`. The preload already reads `process.env.SPYDER_DEBUG`. | Electron `process` docs; `src/preload/index.ts` | Phase 2 passes Mac mode to the pages as `--spyder-mac`. |
| `@miniben90/x-win` is loaded only by `foregroundProbe.js`, in a utility process that starts only in `Tracker.start()`. | `src/main/capture/foreground.ts:29`, `tracker.ts:48` | It can be left out of the Mac package safely, as long as `Tracker.start()` never runs in Mac mode. |
| On a Mac, clicking the menu bar icon opens its menu straight away. Today the menu is rebuilt only on `right-click`, so on a Mac its **Start / Stop** item could show the wrong word, and choosing it would do the opposite. | Electron Tray docs; `src/main/tray.ts:41` | Phase 1 rebuilds the menu whenever the loop starts or stops. |
| `app.on('activate')` (a Dock click) also fires when the app is first launched. | Electron `app` docs | Phase 3 ignores activations until start-up is done. A test checks that the dashboard doesn't open by itself at launch. |
| Electron's default application menu gives a Mac its Edit menu, without which Cmd+C, Cmd+V and Cmd+A do nothing in text fields. Spyder never sets a menu, so the default stays. | Electron Menu docs | Hard rule: never call `Menu.setApplicationMenu(null)`. A Mac test asserts the Edit menu exists. |
| `app.setLoginItemSettings` on macOS 13+ goes through SMAppService. The `name` option is Windows-only and ignored on a Mac. A throw inside `boot()` would leave the app with no windows. | Electron `app` docs; `src/main/main.ts:134` | Phase 3 wraps `applyAutostart` in try/catch. On a Mac it logs the login item's status for phase 4. |
| `resources/icon.png` is 256 × 256. electron-builder refuses a PNG under 512 × 512 for a Mac, but takes an `.icns`. | file header; electron-builder | `scripts/make-icns.sh` (C14). |
| The week chart already counts work with no activity as productive (`stacksOf`, P25). Today's Distractions section already hides itself when there's none. | `src/core/trends.ts:41`; `Today.tsx:68` | `src/core/` needs no change. Phase 2 only hides what would show empty. |
| `tests/e2e/helpers.ts` honours `SPYDER_EXE`, so specs can run against a packaged app. Debug hooks stay in the packaged app (P42), and the inspect fuse is on. | `helpers.ts:45`; `electron-builder.yml` | The workflow runs `mac.spec.ts` against the **installed** Mac app on both chips. That catches problems that only appear once packaged. |

---

## Decisions

### The user's (grilling session, 2026-12-11)

| # | Question | Answer | Why |
|---|---|---|---|
| D1 | Does the Mac version watch which app is open? | **No.** It records no activity at all. | She wants time accountability only. This also avoids the Mac's Screen Recording permission, Mac versions of the default rules, and a Mac answer for Chrome sites. |
| D2 | What does "very simple" mean? | **Drop only what can't work on a Mac.** Today, Week, Month, Review, Visualizer, Settings and the bar all stay. | Hiding pages that already work costs code instead of saving it. |
| D3 | Same code or a separate copy? | **Same code, one repo.** One switch turns Mac mode on. | Every fix reaches her too, while a copy would drift. |
| D4 | How is the Mac app built? | **A GitHub Actions workflow on a hosted Mac, started with a button** (`workflow_dispatch`). | A Mac app can't be built on Windows. Hosted Macs are free for this public repo, and nothing needs installing on her Mac. |
| D5 | What about parts that would always be empty without activity? | **Hide them on Mac:** the Rules page, To sort, the nudge settings, the app track, Apps & sites and Distractions. | She never sees boxes that can't fill. |
| D6 | The gadget? | **Left out on Mac.** | Its desktop trick is Windows-only (ADR-0012). Her improvements stay in the review. |
| D7 | Sign the app ($99 a year)? | **No, free and unsigned.** | For one friend, a little friction when installing each new version is acceptable. There are no automatic updates: each version is a new install. |
| D8 | How much runs on a Mac automatically? | **Type checks, lint, unit tests, the docs check and one short e2e spec** (`tests/e2e/mac.spec.ts`) that opens the app, runs a block and answers it. The full e2e suite stays on Windows. | It proves the Mac app opens before she tries it, without adding Mac exceptions all over the Windows tests. |
| D9 | Wording without activity? | **Keep the same words.** "Productive" stays. | With no distraction, productive time equals work time under the existing rules. Goal, day score and streak work as they are. |
| D10 | How does she get new versions? | **A public link that always serves the newest version.** | One bookmark, the same for every version. |
| D11 | Record it? | **Yes:** P121, ADR-0014 and the glossary. | So nobody "fixes" the missing parts by accident, and so P1's "Windows-only" is explained. |

### Claude's own choices (the user may veto any)

| # | Choice | Why |
|---|---|---|
| C1 | **One universal app** for Intel and Apple-chip Macs, tested on both (C20). | Nobody has to find out which chip her Mac has. |
| C2 | **A Dock icon plus a menu bar icon** (the tray). Clicking the Dock icon opens the dashboard. Launching the app doesn't open it. | This is the normal Mac pattern. The tray code already makes a menu bar icon on macOS. |
| C3 | **The bar's minimize hides it** on a real Mac. The menu bar icon → Show widget brings it back. | P83's "drop behind every window" needs `UrlHelper.exe back`, which doesn't exist on a Mac. |
| C4 | **The prompt takes focus the Mac way** (`app.focus({ steal: true })`), with no helper. | P71's helper is Windows-only. |
| C5 | **A solid window background and the normal Mac title bar** for the dashboard and the prompt. No glass. | Acrylic is Windows-only, and the pages' see-through tint needs something solid behind it. |
| C6 | **Same hotkey (`Control+Alt+S`, which is Control+Option+S on a Mac) and the same default settings** as Windows. | No Mac-only settings to maintain. |
| C7 | **Away time stays.** | macOS reports idle time, sleep and lock to Electron just as Windows does. |
| C8 | **The export leaves out the Activity and App-Site summary sheets** in Mac mode. The review's stat row leaves out `Distracting`. | Same rule as D5. |
| C9 | **The Windows CI doesn't change**, and the Mac workflow runs only when its button is pressed. | Windows work stays as fast as it is today. |
| C10 | **A debug-only switch, `SPYDER_FAKE_MAC=1`**, turns Mac mode on under Windows. It works only with `SPYDER_DEBUG=1`. | Most of the Mac version can then be tested on the user's PC, in the normal e2e run, without pushing. |
| C11 | **Real-Mac window code checks `process.platform === 'darwin'`, never the fake switch.** | Faking Mac mode on Windows must not break Windows windows. |
| C12 | **One behaviour page, `docs/behaviour/mac.md`**, lists every Mac difference. Other pages aren't annotated. | One owner per subject (AGENTS.md). The other pages stay about Windows. |
| C13 | **P121 is added in phase 1, not now.** The glossary and ADR-0014 are added now. | `npm run check:docs` requires every behaviour page to catch up with the newest P, and behaviour pages describe what Spyder does *now*. So P121 lands with its code. |
| C14 | **The Mac icon is made at build time** from `resources/icon.png` (256 × 256) by `scripts/make-icns.sh` (`sips` + `iconutil`), as `build/icon.icns` (gitignored). | electron-builder refuses a PNG under 512 px for a Mac, and no bigger source exists. An `.icns` up to 256 px is accepted. A 1024 px icon can be swapped in later. |
| C15 | **Ad-hoc signature** (`mac.identity: '-'`, `hardenedRuntime: false`), checked with `codesign --verify` in the workflow. | Apple-chip Macs refuse code with no signature at all ("is damaged"). Ad-hoc signing is free. Hardened runtime is only needed for notarizing, and with ad-hoc signing it stops the app launching. |
| C16 | **The log's start line adds the platform, chip and OS version** (`started 0.2.0, pid 1234, darwin arm64 15.1, mac mode, …`). | Phase 4 confirms her setup from her log file instead of asking her. |
| C17 | **Her data folder** is the Mac default `~/Library/Application Support/Spyder`. Nothing is shared with the user's PC. | `app.getPath('appData')` already gives it. |
| C18 | **The main install route is one Terminal line** that runs `scripts/install-mac.sh` from the public repo: `curl -fsSL https://raw.githubusercontent.com/perplexingpasta/spyder/main/scripts/install-mac.sh \| bash`. The script quits Spyder if it's running, downloads the newest `.dmg` with `curl`, copies Spyder into Applications and opens it. The same line updates her app. Opening the `.dmg` by hand, with Open Anyway, is the fallback in the README. | A `curl` download carries no quarantine flag, so there's no Gatekeeper warning, no "damaged" message and no Open Anyway step. Paste one line and it works. The workflow runs the same script, so the route is tested before she uses it. |
| C19 | **The Mac app lives in one fixed GitHub Release, `mac-latest`, which is never marked "Latest".** The first build creates it. Each later build replaces its `Spyder-mac.dmg` (`--clobber`) and rewrites its notes with the commit and date. The link is `https://github.com/perplexingpasta/spyder/releases/download/mac-latest/Spyder-mac.dmg`. | The README's Windows link is `releases/latest`. Marking a Mac release "Latest" would send Windows users to a Mac file. A fixed tag never moves, so nobody's `git fetch` complains about a changed tag. |
| C20 | **The workflow has three jobs.** (1) `build` on `macos-26` checks, tests and builds the app, then installs it with C18's script and runs `mac.spec.ts` against the installed app. (2) `intel` on `macos-15-intel` installs the same `.dmg` and runs `mac.spec.ts` against it. (3) `publish` on `ubuntu-latest` updates the release, only if both test jobs pass. | Her Mac may be either chip, and a 5-year-old Mac may run an older macOS. The packaged app is what she runs, so that's what gets tested. Nothing is published unless it passed on both chips. |
| C21 | **On a real Mac, the bar and the prompt show on every desktop (Space)** (`setVisibleOnAllWorkspaces(true)`). | Without it, a prompt that ends a block would drag her back to the Space where the window was first opened. |
| C22 | **Settings → Glass tint is hidden in Mac mode.** | There's no glass on the Mac. The tint still applies at its saved value, so the look stays the same. |
| C23 | **The tray menu is rebuilt whenever the loop starts or stops,** on every platform, as well as on right-click. | On a Mac, a left click opens the menu without the right-click rebuild, so Start / Stop could be stale. On Windows nothing visible changes. |

---

## Pointers

Read these when the phase says so, not all at once.

- `AGENTS.md`: the project map, invariants, verify commands and commit format. Read before any phase.
- `CONTEXT.md`: terms. **Mac version** is under Platforms.
- `docs/adr/0014-mac-version-from-the-same-code-without-activity.md`: why the Mac version is shaped this way.
- `docs/adr/0008-uia-helper-dotnet-framework-csc.md` and `docs/adr/0012-gadget-owned-by-the-desktop.md`: the two Windows-only tricks the Mac goes without.
- `docs/adr/0006-pure-core-injected-clock-debug-hooks.md`: `src/core/` must not learn about Mac mode. All the switching lives in `src/main/` and `src/renderer/`.
- `docs/adr/0013-behaviour-pages-own-current-behaviour.md` and `docs/behaviour/README.md`: how P121 and `mac.md` must be recorded.
- `docs/behaviour/activity-and-rules.md`, `today.md`, `review.md`, `settings.md`, `export.md`, `week-and-month.md`, `visualizer.md`, `bar.md`, `look.md`, `gadget.md`: what each hidden or changed part does on Windows.
- `design/DESIGN.md`: the look. The prompt (line ~105) and the dashboard (~146) describe the glass the Mac goes without.
- `src/main/main.ts`: start-up. `setAppUserModelId` runs at module load (line ~33). `applyAutostart` and `applyTheme` run early in `boot()`, `applyGadget` and `createTray` after the windows, and the tracker near the end.
- `src/main/windows.ts`: `webPreferences()`, `createPrompt` and `createDashboard` (acrylic and the title bar), `showPrompt` → `takeForeground`, `minimizeWidget` → `sendToBack`, and the gadget section (`applyGadget` is the one entry point for creating or showing it).
- `src/main/theme.ts`: `titleBarOverlay`, `applyTheme`.
- `src/main/tray.ts`: the menu template, `rebuild`, `refreshTrayMenu`, `trayClick`, `trayInfo`, `setTrayTooltip` (called from `engineHost.ts:336` on every bar change).
- `src/main/autostart.ts`, `src/main/hotkey.ts`, `src/main/capture/tracker.ts` and `foreground.ts`.
- `src/main/export.ts`: `buildSheets`, with its sheets at lines ~91–328.
- `src/preload/index.ts` and `api.d.ts`: `window.spyder`, the only bridge to the pages.
- `src/renderer/dashboard/Dashboard.tsx` (`GROUPS`, line ~38), `Today.tsx` (app track toggle ~57, Apps & sites ~62, Distractions ~68), `Week.tsx` (Apps & sites card ~74, `Legend` ~101), `Visualizer.tsx` (app legend ~426), `Review.tsx` (`Distracting` ~74), `Settings.tsx` (rows listed in phase 2), `Month.tsx`.
- `src/renderer/styles.css`: the `--color-bg` tokens (lines 5 and 76) and the see-through `body.dashboard, body.prompt` tint (~146).
- `tests/e2e/helpers.ts` (`launch()`, `exeLaunch`, `SPYDER_EXE`), `tests/e2e/widget.spec.ts` (`startFromSidebar`, line ~52; the block-answer flow in test 1), `tests/e2e/smoke.spec.ts` (tray menu assertions), `tests/e2e/installed.spec.ts` (how a packaged app is launched).
- `electron-builder.yml`, `package.json` scripts, `.github/workflows/ci.yml`: today's Windows packaging and CI.

---

## Phase 1: Mac mode in the main process

**Goal:** one switch, Mac mode. It stops activity capture, the gadget and the Windows app ID, and it can be tested on Windows with `SPYDER_FAKE_MAC=1`. The tray's Start / Stop is never stale. P121 and `mac.md` are recorded.

**Read:** AGENTS.md, ADR-0014, ADR-0006, `docs/behaviour/README.md`, `activity-and-rules.md`, `gadget.md`, `src/main/main.ts`, `src/main/tray.ts`, `src/main/windows.ts` (gadget section), `tests/e2e/helpers.ts`, `tests/e2e/smoke.spec.ts`, `tests/e2e/widget.spec.ts` test 1.

**Design:**
- New `src/main/platform.ts`, with **no electron import** so Vitest can load it:
  - `macMode(platform: string, env: Record<string, string | undefined>): boolean` is true on `darwin`. On any platform it is also true when `env.SPYDER_DEBUG === '1' && env.SPYDER_FAKE_MAC === '1'`. Otherwise it is false.
  - `captureOn(mac: boolean, env): boolean` returns `!mac && env.SPYDER_CAPTURE !== '0'`.
  - `export const MAC_MODE = macMode(process.platform, process.env)`.
- `main.ts`:
  - Call `app.setAppUserModelId(APP_ID)` only when `process.platform === 'win32'`. Keep `APP_ID` and its debug state.
  - Start the tracker only when `captureOn(MAC_MODE, process.env)`. Still construct `Tracker`, so the debug hooks keep working; just never call `start()` (that's what forks the x-win probe).
  - Add debug state `macMode` (`MAC_MODE`) and `capture` (whether the tracker was started).
  - Startup log line: after the pid, add `${process.platform} ${process.arch} ${process.getSystemVersion()}`, and `mac mode` when it's on (C16). Keep the rest of the line as it is.
- `windows.ts`: `applyGadget` returns at once in Mac mode, hiding the gadget if one somehow exists. This one guard covers start-up, the Settings toggle (`ipc.ts:72`), the tray item, `showGadget` / `minimizeGadget` and the re-create timer. Remove the `applyGadget` call from `main.ts` only if it's then redundant; otherwise leave it.
- `tray.ts`:
  - Add the `Show How I'll improve` item only when `ctx.settings.gadget && !MAC_MODE`.
  - **C23:** keep the label last built by `rebuild`. In `setTrayTooltip` (called on every bar change), call `rebuild` when `h.loopLabel()` differs from it. Store `rebuild` and the handlers at module level to make this possible. `right-click` still rebuilds as today.
- Leave the gadget IPC handlers and settings in place. They're harmless, and the code stays shared.
- Docs, in the same commit:
  - The P121 row in `docs/product-decisions.md`. **Decision:** the Mac version, as D1–D11 and C1–C23 in short, citing ADR-0014 and this plan. **By:** User (2026-12-11 grilling); the C choices by Claude. **Why:** a friend's MacBook. **Rejected:** a separate copy, activity on a Mac, signing, building on her Mac, marking Mac releases "Latest".
  - New `docs/behaviour/mac.md` (`Up to date with: P121`) on what the Mac version has and lacks. Phase 1 writes the main-process facts; phases 2 and 3 add theirs.
  - `docs/behaviour/README.md`: add `mac.md` to Pages. Change "Spyder is a personal, Windows-only accountability app with no AI (P1)" to say it also has a Mac version (P121).
  - Raise every page's `Up to date with` to P121.
  - `AGENTS.md`: in the first line, "a personal Windows app" becomes "a personal Windows app with a Mac version (P121, ADR-0014)". Add `SPYDER_FAKE_MAC=1` (debug only: Mac mode on Windows) to the env list under Verify. Add `platform.ts` (Mac mode) to the `src/main/` line of the code map.

**Tests, in order (write each, watch it fail, then make it pass):**
1. `src/main/platform.test.ts`: `macMode` for `darwin`; for `win32`; for `win32` with both env vars; for `win32` with only `SPYDER_FAKE_MAC` (false, so an installed Windows app can never fall into Mac mode); and for `win32` with only `SPYDER_DEBUG`. `captureOn` for every combination of mac true / false and `SPYDER_CAPTURE` `'0'` / unset.
2. New `tests/e2e/mac.spec.ts`, launched with `launch({ env: { SPYDER_FAKE_MAC: '1' } })`. The variable is harmless on a real Mac. The spec must pass in three places: Windows (dev build, fake), a Mac (dev build) and a Mac with `SPYDER_EXE` (the installed app). So it asserts nothing Windows-only.
   - Debug state `macMode` is true and `capture` is false.
   - The tray menu (`debug.trayInfo().menu`) is `['Show widget', 'Open dashboard', 'Start', 'Restart', 'Quit']`, with the `gadget` setting on, its default.
   - No window's URL contains `#/gadget`, checked via `app.evaluate(({ BrowserWindow }) => …)`, both at start and after `setSettings({ gadget: true })`.
   - The log's start line (`<dataDir>/logs/spyder.log`) contains `mac mode` and `process.platform`.
   - **C23:** after Start, `trayInfo().menu` contains `Stop` *without* any `trayClick` or right-click. After Stop, it contains `Start` again.
   - **The core loop:** start from the sidebar, copying the few lines of `startFromSidebar` instead of moving it, so existing tests stay as they are. Use the shortest block length the sidebar allows, and advance the fake clock past the block's end with `debug.advance`, as widget.spec test 1 does. The prompt shows Block ended. Type `testing` and save. The database's `sessions` row has `name = 'testing'` and `kind = 'open'`. Save screenshot `mac-prompt.png`.
3. A new Windows-only test in `smoke.spec.ts` would mean changing an existing spec, so don't add one. Without the fake switch, the existing `smoke.spec.ts` tray assertion (which includes the gadget item) and the full suite staying green prove Windows is unchanged.

**Verify:**
```
npm run typecheck
npm run lint
npm test
npm run check:docs
npm run test:e2e
npx playwright test tests/e2e/mac.spec.ts   # the spec on its own, as the Mac workflow runs it
```
- `git diff --stat -- src/core` is empty.
- `git diff tests/e2e` shows only the new `mac.spec.ts`.
- Update the Progress row, then commit: `feat: Mac mode in the main process (P121)`.

---

## Phase 2: Mac mode on the pages

**Goal:** in Mac mode, the pages show nothing that needs activity or the gadget. Windows looks exactly as before.

**Read:** `docs/behaviour/mac.md` (from phase 1), `today.md`, `review.md`, `settings.md`, `export.md`, `week-and-month.md`, `visualizer.md`, `prompt.md` (To sort), `look.md` (glass tint), `design/DESIGN.md` (Today, Week, Settings), `src/preload/*`, and the renderer files under Pointers.

**Design:**
- **How the pages learn Mac mode:** in `windows.ts` `webPreferences()`, pass `additionalArguments: ['--spyder-mac']` when `MAC_MODE`. In `src/preload/index.ts`, add `mac: process.argv.includes('--spyder-mac')` to the `api` object, and add `mac: boolean` to `SpyderApi` in `api.d.ts`. The sandboxed preload can read `process.argv` (see Facts checked). One renderer helper, e.g. `export const MAC = window.spyder.mac` in `parts.tsx`, is what the pages read.
- **Hide in Mac mode:**
  - **Sidebar:** the Rules item. Filter it out of `GROUPS`, and make the router show Today for `#/dashboard/rules`.
  - **Today:** the App track toggle and the app track in the timeline (pass `apps={false}`). The app part of the timeline legend, if any; the tag entries stay. The whole Apps & sites section, including its category bar. Distractions already hides itself when there's none, so add no code there, only an assertion. The `offHoursActivitySec` card also needs activity, so it never shows; again, just assert it.
  - **Week:** the Apps & sites card. Time by day then spans the full width (`col-span-12`). In the `Legend`, show only Productive, Break and Away; Neutral, Uncategorized and Distracting are always zero without activity.
  - **Month and Visualizer:** read them. Hide anything fed only by activity. The Visualizer's app legend already hides itself when empty, so assert it. Any stat sub-text that talks about distraction (check `statTexts` and `rangeTexts` in `stats.ts`) loses that part in Mac mode. List everything you hid in `mac.md`.
  - **Review:** the `Distracting` cell in the stat row.
  - **Settings:** these rows: Nudge after, Repeat nudge, Distraction reset (Blocks & nudges), How I'll improve gadget (Goal), Glass tint (Look, C22), the app-colour rows if they're app-only (check what `Settings.tsx:237` lists), the whole Tracking card, and the capture-unavailable banner. In System, rename **Start Spyder when Windows starts** to **Start Spyder when you log in**, and its toggle label **Start with Windows** to **Start when you log in**, in Mac mode only. Keep `Away after idle`, `Keep-working step`, the hotkey, the data folder and export.
  - **Export** (main process): `buildSheets` leaves out the `Activity` and `App-Site summary` sheets in Mac mode. Pass it as a parameter (`mac: boolean`) from the caller, so the unit test needs no globals.
  - **Prompt:** nothing to change. To sort needs activity, so it never shows. Assert that.
- **No layout holes:** where a section is hidden, the remaining ones close up as DESIGN.md's grid allows. A card with every row hidden is removed entirely.
- Update `mac.md` with every hidden part. There's no new P number: this is all P121.

**Tests, in order:**
1. A unit test next to `export.ts`, or a new `export.test.ts` using in-memory `node:sqlite` the way `gadget.test.ts` does. In Mac mode, `buildSheets`'s sheet names lack `Activity` and `App-Site summary`. In Windows mode they're unchanged; compare against the full list.
2. Extend `tests/e2e/mac.spec.ts`:
   - `window.spyder.mac` is true.
   - The sidebar has no Rules item, and `#/dashboard/rules` shows Today.
   - Today has no `app-track-toggle`, no Apps & sites heading, no `app-row` and no Distractions section.
   - Week has no Apps & sites card, and its legend has exactly Productive, Break and Away.
   - Review has no `Distracting` cell.
   - Settings has none of the hidden rows (assert by their labels and test ids), and shows `Start Spyder when you log in`.
   - The prompt never showed To sort after the block was answered.
   - Export sheet names (if `export.spec.ts` has a way to read them, reuse it): no `Activity` and no `App-Site summary`.
   - Screenshots `mac-today.png`, `mac-week.png`, `mac-review.png` and `mac-settings.png` in `tests/e2e/__shots__/`. Before taking them, record one answered block so the pages aren't empty.
3. The existing Windows specs stay green and unchanged (`today.spec.ts`, `rules.spec.ts`, `settings.spec.ts`, `export.spec.ts`, `review.spec.ts`, `trends.spec.ts`, `visualizer.spec.ts`).

**Verify:**
```
npm run typecheck
npm run lint
npm test
npm run check:docs
npm run test:e2e
```
- Open the four `mac-*.png` shots with the Read tool and compare them with DESIGN.md: no empty cards, no gaps, nothing cut off, and Time by day full width. Open the Windows `today` and `settings` shots too: they're unchanged.
- `git diff tests/e2e` shows changes only in `mac.spec.ts`.
- Update the Progress row, then commit: `feat: Mac mode hides activity, rules and the gadget on the pages (P121)`.

---

## Phase 3: Real Mac windows, packaging and the build button

**Goal:** the code a real Mac needs, the Mac package config, the install script, the "Build Mac app" workflow and install steps for her. The real-Mac code can't run on Windows; it's checked by the workflow in phase 4. Everything here must still compile, lint and leave Windows green.

**Read:** `look.md`, `bar.md` (minimize, P83), `prompt.md` (focus, P71), DESIGN.md (prompt and dashboard windows), `src/main/windows.ts`, `src/main/theme.ts`, `src/main/autostart.ts`, `electron-builder.yml`, `.github/workflows/ci.yml`, `tests/e2e/installed.spec.ts`, README.

**Design (real Mac only: check `process.platform === 'darwin'`, never `MAC_MODE`, C11):**
- `platform.ts`: add `solidBackground(dark: boolean): string`, which returns `'#0e0e10'` for dark and `'#ffffff'` for light. Add a comment pointing at `--color-bg` in `styles.css`, which these must match.
- `windows.ts`:
  - **Dashboard:** on darwin, no `backgroundMaterial`, no `titleBarOverlay`, no `titleBarStyle` (the default title bar), and `backgroundColor: solidBackground(nativeTheme.shouldUseDarkColors)` (C5). Windows options stay exactly as they are. Build the options with a darwin branch instead of editing the Windows values.
  - **Prompt:** on darwin, no `backgroundMaterial` and the same solid `backgroundColor`. It stays frameless; macOS draws the shadow and rounded corners.
  - **Prompt focus:** in `showPrompt`, on darwin, call `app.focus({ steal: true })` before `p.focus()` (C4). The QUIET early return stays first.
  - **Bar minimize:** on darwin, `minimizeWidget` calls `hideWidget` (C3).
  - **All Spaces:** on darwin, after creating the bar and the prompt, call `win.setVisibleOnAllWorkspaces(true)` (C21). Don't pass `visibleOnFullScreen`: it briefly hides the Dock icon each time it's called.
- `theme.ts` `applyTheme`: call `setTitleBarOverlay` only on `win32`. On darwin, call `setBackgroundColor(solidBackground(…))` on the dashboard and the prompt. With the theme on System, macOS can switch dark mode on its own, so on darwin also listen once to `nativeTheme.on('updated')` and re-apply.
- `autostart.ts`: wrap `setLoginItemSettings` in try/catch with `log.warn`, on every platform; Windows behaviour is otherwise unchanged. On darwin, after setting it, log `login item: ${app.getLoginItemSettings().status}` once, for phase 4.
- `main.ts`: on darwin, register `app.on('activate', …)` to open the dashboard (C2). Ignore activations until boot has finished plus 2 seconds, so launching never opens the dashboard by itself.
- `electron-builder.yml`:
  - Move the `UrlHelper.exe` entry of `extraResources` under `win: extraResources:`. It doesn't exist on the build Mac. `icon.png` (the tray needs it) and `NOTICE` stay at the top level.
  - Add:
    ```yaml
    mac:
      target:
        - target: dmg
          arch: [universal]
      icon: build/icon.icns            # made by scripts/make-icns.sh (C14)
      identity: '-'                    # ad-hoc signature (C15)
      hardenedRuntime: false           # with ad-hoc signing, hardened runtime stops the app launching (C15)
      category: public.app-category.productivity
      files:
        - '!node_modules/@miniben90/**' # no activity capture on a Mac (D1); its native files would break the universal merge
    dmg:
      artifactName: Spyder-mac.${ext}
    ```
  - Check each key against `node_modules/app-builder-lib/scheme.json` (v26). `mac.identity`, `hardenedRuntime`, `files`, `x64ArchFiles` and `singleArchFiles` are there as of 26.18.0. If the universal merge complains about a file that exists in only one architecture, add it to `mac.singleArchFiles` and note it in Progress.
- `.gitignore`: add `build/icon.icns` and `build/icon.iconset/`.
- New `scripts/make-icns.sh` (bash, `set -euo pipefail`): from `resources/icon.png`, write `build/icon.iconset/` with Apple's file names (`icon_16x16.png`, `icon_16x16@2x.png` at 32, `icon_32x32.png`, `icon_32x32@2x.png` at 64, `icon_128x128.png`, `icon_128x128@2x.png` at 256, `icon_256x256.png`) using `sips -z`. Then run `iconutil -c icns build/icon.iconset -o build/icon.icns`. If `iconutil` refuses the partial set, upscale to 512 and 1024 with `sips` instead, and note it in Progress.
- New `scripts/install-mac.sh` (bash, `set -euo pipefail`), C18. Plain-words `echo` lines, since she'll see them:
  1. Stop unless `uname -s` is `Darwin`. Stop with a clear message if `sw_vers -productVersion` is below 13.
  2. `DMG_URL` defaults to `https://github.com/perplexingpasta/spyder/releases/download/mac-latest/Spyder-mac.dmg`. If `SPYDER_DMG` is set (a local file, used by the workflow), use that file instead of downloading.
  3. Quit a running Spyder (`osascript -e 'quit app "Spyder"'`, ignoring errors) and wait up to 10 s for it to exit (`pgrep -x Spyder`).
  4. Download with `curl -fL --retry 3` into a `mktemp -d` folder.
  5. `hdiutil attach -nobrowse -readonly -mountpoint <tmp>/mnt`. Replace `/Applications/Spyder.app` (`rm -rf`, then `ditto`). Then `hdiutil detach`. Use a `trap` so the disk image is detached and the temp folder removed even on failure.
  6. `xattr -dr com.apple.quarantine /Applications/Spyder.app 2>/dev/null || true`. Nothing should be flagged, but this makes sure.
  7. Unless `SPYDER_NO_OPEN=1`, run `open /Applications/Spyder.app`. Finish with "Spyder is installed. Your data is kept."
  - The data folder is never touched.
- `package.json`: `"dist:mac": "bash scripts/make-icns.sh && npm run build && electron-builder --mac --publish never"`.
- `tests/e2e/mac.spec.ts`: add a `describe` block that runs only on darwin (`test.skip(process.platform !== 'darwin')`), for the real-Mac code:
  - The application menu (`Menu.getApplicationMenu()`) has an item with `role` `editmenu` or label `Edit`, containing a `paste` role.
  - The dashboard and prompt windows' `getBackgroundColor()` equals `solidBackground(dark)` (uppercase-insensitive compare).
  - `setSettings({ theme: 'light' })` then `'dark'` throws nothing. The dashboard's background follows. No `ERROR` line is added to the log.
  - Three seconds after launch, the dashboard is not visible: launching doesn't open it.
  - `minimizeWidget` hides the bar (`isVisible()` false), and `showWidget` brings it back.
  - With `SPYDER_EXE` set: `app.isPackaged` is true, and the log's start line has `darwin` and `mac mode`.
- New `.github/workflows/mac.yml`, named **Build Mac app**:
  - `on: workflow_dispatch` only. `concurrency: { group: mac-build, cancel-in-progress: false }`. Top-level `permissions: contents: read`.
  - **Job `build`** (`runs-on: macos-26`, `timeout-minutes: 40`):
    1. `actions/checkout@v5`, then `actions/setup-node@v5` with `node-version: 22` and `cache: npm`. These are the same versions as `ci.yml`.
    2. `npm ci`, then `npm run mac:electron` (Electron 43, P122).
    3. `npm run typecheck`, `npm run lint`, `npm test`, `npm run check:docs`
    4. `npm run build`, then `npx playwright test tests/e2e/mac.spec.ts` (the dev build on a Mac).
    5. `npm run dist:mac` (makes the icon, builds and packages).
    6. `codesign --verify --deep --strict --verbose=2 release/mac-universal/Spyder.app`. Find the real folder name with `ls release`; electron-builder names it `mac-universal`.
    6a. The packaged Electron (`CFBundleVersion` in `Spyder.app/Contents/Frameworks/Electron Framework.framework/Resources/Info.plist`) equals the installed one and starts with `43.` (P122).
    7. `lipo -archs release/mac-universal/Spyder.app/Contents/MacOS/Spyder` must print both `x86_64` and `arm64`. Fail the step otherwise.
    8. `SPYDER_DMG=release/Spyder-mac.dmg SPYDER_NO_OPEN=1 bash scripts/install-mac.sh`
    9. `SPYDER_EXE=/Applications/Spyder.app/Contents/MacOS/Spyder npx playwright test tests/e2e/mac.spec.ts` (the installed app on an Apple chip).
    10. `actions/upload-artifact@v4`: the `.dmg` as artifact `spyder-mac-dmg`.
    11. On failure (`if: failure()`), upload `test-results/`, `tests/e2e/__shots__/` and `release/*.log` as artifact `mac-build-debug`.
  - **Job `intel`** (`needs: build`, `runs-on: macos-15-intel`, `timeout-minutes: 30`): checkout, setup-node, `npm ci`, `npm run mac:electron`, download `spyder-mac-dmg` into `release/`, run the install script as in step 8, run the `SPYDER_EXE` spec as in step 9, and upload debug files on failure as `mac-intel-debug`.
  - **Job `publish`** (`needs: [build, intel]`, `runs-on: ubuntu-latest`, `permissions: contents: write`): download `spyder-mac-dmg`, then:
    ```sh
    NOTES="Spyder for Mac, built $(date -u +%Y-%m-%d) from ${GITHUB_SHA::7}. Install or update: see README → Spyder on a Mac."
    if gh release view mac-latest >/dev/null 2>&1; then
      gh release upload mac-latest Spyder-mac.dmg --clobber
      gh release edit mac-latest --notes "$NOTES"
    else
      gh release create mac-latest Spyder-mac.dmg --target "$GITHUB_SHA" --latest=false \
        --title "Spyder for Mac" --notes "$NOTES"
    fi
    ```
    with `GH_TOKEN: ${{ github.token }}` and `GH_REPO: ${{ github.repository }}`.
- README, a short **Spyder on a Mac** section in plain words for her. Link to it from the top of the README, next to the Windows download link:
  - What it is: the Mac version, which has no activity, rules or gadget.
  - Needs **macOS 12 (Monterey) or newer** (Apple menu → About This Mac; P122).
  - **Install or update (the sure way):** open Terminal (Spotlight: Cmd+Space, type Terminal), paste the one line from C18 and press Return. It prints each step. Running it again later updates Spyder; her data stays.
  - **Or by hand:** download `Spyder-mac.dmg` from the C19 link, open it, and drag Spyder to Applications. Open Spyder. When the Mac says it can't check it, go to System Settings → Privacy & Security, scroll down, click **Open Anyway** and confirm with your password. Do this within an hour of the warning. If it ever says the app "is damaged", use the Terminal line instead.
  - First start: a Spyder icon appears in the menu bar and the bar shows at the top of the screen. macOS may say "Spyder added a login item"; that's Start Spyder when you log in, which can be turned off in Settings.
  - Her data is in `~/Library/Application Support/Spyder`. The error log is in its `logs` folder.
- `mac.md`: add the window facts: the title bar, no glass, minimize hides, Dock click, menu bar icon, all Spaces, the install script and the release link.
- `CHANGELOG.md` "If you pull this": the new workflow, the `dist:mac` script, the two new scripts, the `UrlHelper.exe` entry moved under `win:`, and the new `.gitignore` lines.

**Tests, in order:**
1. `platform.test.ts`: `solidBackground(true) === '#0e0e10'` and `solidBackground(false) === '#ffffff'`. Also add a test that reads `src/renderer/styles.css` and asserts both `--color-bg` values match, so the two can't drift apart.
2. The darwin-only block in `mac.spec.ts` is written now and skipped on Windows; it runs in phase 4.
3. Windows stays the same: the full `npm run test:e2e` is green, and the Windows shots are unchanged.

**Verify:**
```
npm run typecheck
npm run lint
npm test
npm run check:docs
npm run test:e2e
bash -n scripts/install-mac.sh && bash -n scripts/make-icns.sh && echo "scripts parse"
node -e "const y=require('js-yaml');const f=require('fs');for (const p of ['.github/workflows/mac.yml','electron-builder.yml']) y.load(f.readFileSync(p,'utf8'));console.log('yaml ok')"
npm run build:helper && npx electron-builder --win nsis --publish never   # the Windows installer still builds with UrlHelper moved under win:
```
- If `js-yaml` isn't installed, use any YAML parser that is (`node_modules` has several through electron-builder); don't add a dependency.
- Check that the Windows installer built in the last step still contains `UrlHelper.exe`: list `release/win-unpacked/resources/`.
- Read the finished `mac.yml` against the job and step lists above, line by line.
- Update the Progress row, then commit: `feat: Mac packaging, install script and the Build Mac app workflow (P121)`.

---

## Phase 4: the build on GitHub and the session on her Mac

**Goal:** the workflow builds a Mac app that passes on both chips, and it runs on her Mac. Fix whatever the session finds. Accept ADR-0014.

**Read:** this plan's Manual checks, `mac.md`, README → Spyder on a Mac.

**Steps:**
1. Ask the user to push `main` when they choose. Mention that pushing also reinstalls their own Windows app (AGENTS.md → Gotchas). Then ask them to press **Actions → Build Mac app → Run workflow**.
2. With the user's yes, read the run: `gh run list --workflow mac.yml --limit 1`, then `gh run view <id> --log-failed` if it failed. With another yes, download a debug artifact with `gh run download <id> -n mac-build-debug`. Fix what failed, test first where it can run on Windows, then commit and repeat from step 1. All three jobs must be green before her session.
3. Check the release: `gh release view mac-latest --json isLatest,assets,body`. Expect `Spyder-mac.dmg`, `isLatest` false, and the notes naming the commit you pushed. Also confirm that `gh release view --json tagName` (the repo's Latest) is still the Windows release.
4. Give the user the Manual checks below for one session with her Mac.
5. Confirm from what comes back: her log file, and screenshots of Today and Settings.
   - The start line shows `darwin`, `mac mode`, her chip (`arm64` or `x64`) and a macOS version of 12 or higher, and `electron 43.`.
   - `login item:` is `enabled` or `requires-approval`; either is fine, so note which.
   - There are no `ERROR` lines.
   - There's no `hotkey … is taken` and no `notifications not supported`.
   - The Today screenshot shows the `testing` block.
6. Fix anything found, test first where it can run on Windows, then mark ADR-0014 **accepted**, with a short "What the session showed" section like ADR-0012's.

**Verify:** the five commands from phase 1; a green `Build Mac app` run with all three jobs green (`gh run view <id> --json jobs`); and every Manual check ticked.

Commit: `docs: the Mac version passed on a real Mac; ADR-0014 accepted (P121)`.

---

## Manual checks (one session, about 20 minutes, on her Mac)

The user and she do these together. Everything else is checked by tests and logs.

1. Apple menu → About This Mac: macOS **12 (Monterey) or newer** (P122). Note the chip (Apple M… or Intel) and the version. If it's older, stop: see Risks.
2. Install with the README's sure way: Terminal, paste the one line, press Return. It ends with "Spyder is installed" and Spyder opens. Note any message macOS showed.
3. The bar shows at the top of the screen. A Spyder icon is in the menu bar and in the Dock. The dashboard did **not** open by itself.
4. Settings → Work hours → Override today: from now to 2 hours from now. In the sidebar, set the block length to 5 minutes and press Start. Click the menu bar icon: the menu says **Stop**.
5. After 5 minutes the prompt appears and takes her typing straight away. Type `testing`, then select it, Cmd+C, delete it and Cmd+V: the paste works. Save.
6. Today shows the block. There's no Rules page, no Apps & sites and no Distractions. Week's Time by day is full width.
7. Control+Option+S hides the bar and brings it back. The bar's minimize hides it; menu bar icon → Show widget brings it back.
8. Switch to another desktop (three-finger swipe, or Control+→): the bar is there too.
9. Close the dashboard with the red button: Spyder keeps running. Click the Dock icon: the dashboard opens.
10. With the loop running, close the lid for 2 minutes, then open it: the prompt asks about the time with `Computer asleep or off`.
11. System Settings → General → Login Items: Spyder is listed. If macOS asked to allow it, allow it.
12. Menu bar icon → Quit. Open Spyder from Applications: the `testing` block is still there.
13. Send the user `~/Library/Application Support/Spyder/logs/spyder.log` (in Finder: Go → Go to Folder…, paste the path), plus screenshots of Today and Settings (Cmd+Shift+4, then Space, then click the window).

---

## Hard rules

- **Windows doesn't change.** Every existing test stays as it is and stays green, and Windows screenshots look the same. If an existing test must change, ask the user.
- `src/core/` never learns about Mac mode (ADR-0006).
- `SPYDER_FAKE_MAC` works only with `SPYDER_DEBUG=1`, so an installed Windows app can never fall into Mac mode.
- Real-Mac window code checks `process.platform === 'darwin'`; feature hiding checks Mac mode (C11).
- No activity capture on a Mac, in any form (D1). Don't add `x-win` back to the Mac package, and never call `Tracker.start()` in Mac mode.
- Never call `Menu.setApplicationMenu(null)`. A Mac needs the default Edit menu for copy and paste.
- Every Windows-only Electron call (`setAppUserModelId`, `setTitleBarOverlay`, `backgroundMaterial`, `UrlHelper.exe`) stays behind a `win32` check. Before calling any other Electron API, check its platform tags in `node_modules/electron/electron.d.ts`.
- Never mark a Mac release "Latest". The Mac app lives only in the `mac-latest` release (C19).
- Never push, never branch, never create a release, and never run a GitHub action yourself. Reading run logs or downloading artifacts with `gh` needs the user's yes.
- Use `CONTEXT.md` terms in code, UI copy and commits: **Mac version**, never "Mac port" or "lite".
- Any new feature that reads activity must also be hidden in Mac mode, with a line in `mac.md` and an assertion in `mac.spec.ts`.
- Don't upgrade Electron or electron-builder major versions during this plan. The Mac build stays on Electron 43 (P122) until the user decides otherwise.

## Out of scope

- Activity capture, rules, and Chrome or Firefox sites on a Mac.
- The gadget on a Mac.
- Signing, notarizing and automatic updates.
- Mac App Store, Linux.
- A Mac-only look: vibrancy glass, Mac-style icons, a template menu bar icon, or the bar over full-screen apps.
- A bigger app icon (C14 can swap one in later, if one is made).
- Running the full e2e suite on a Mac.
- Moving data between her Mac and the user's PC.
- Cmd-based shortcuts inside Spyder's own pages (none exist on Windows either, beyond typing).

## Risks, and what catches each

| Risk | What catches it |
|---|---|
| A start-up call is Windows-only and crashes on a Mac (like `setAppUserModelId`). | Facts checked; the hard rule on platform tags; `mac.spec.ts` on the dev build *and* the installed app, on both chips, before anything is published. |
| Something works in the dev build but not once packaged (a missing module, the asar, the fuses, the universal merge). | `mac.spec.ts` with `SPYDER_EXE` against the app installed by the real install script, on `macos-26` and `macos-15-intel`. |
| A hidden part still shows empty on a Mac, or leaves a hole in the layout. | `mac.spec.ts` assertions, and the `mac-*.png` shots read against DESIGN.md (phase 2). |
| The menu bar's Start / Stop shows the wrong word on a Mac. | C23, and its `mac.spec.ts` assertion; Manual check 4. |
| The dashboard or prompt looks dark and muddy with no glass behind it. | C5's solid background; the darwin `mac.spec.ts` checks; the `styles.css` drift test; Manual check screenshots. |
| A theme change throws on a Mac (`setTitleBarOverlay`). | The `win32` guard; the darwin theme-switch test. |
| Fake Mac mode breaks Windows windows. | C11; the full Windows e2e run and its shots in phases 1–3. |
| Fake Mac mode leaks into the installed Windows app. | `platform.test.ts`: `SPYDER_FAKE_MAC` without `SPYDER_DEBUG` gives false. |
| The universal build fails on `x-win`'s native files. | `mac.files` excludes `@miniben90/**`; `lipo` checks both chips; the build step fails loudly. |
| `UrlHelper.exe` is missing on the build Mac and electron-builder stops. | It moves under `win:`; the workflow's build step; phase 3 builds the Windows installer and checks `UrlHelper.exe` is in it. |
| The 256 px icon is refused. | The `.icns` from `make-icns.sh` (C14), with the upscale fallback; the build step fails if not. |
| The app won't launch with an ad-hoc signature and hardened runtime. | `hardenedRuntime: false` (Facts checked); `codesign --verify`; the installed-app spec on both chips. |
| An Apple-chip Mac says the app "is damaged", or Open Anyway is missed. | The main install route doesn't download through a browser (C18). The README's fallback steps cover the rest. |
| The install script fails halfway and leaves a mounted disk image or a broken app. | `set -euo pipefail` and a `trap` cleanup; the workflow runs the script on both chips before publishing. |
| The Windows download link starts serving the Mac file. | C19: `--latest=false` and a fixed tag; phase 4 step 3 checks `isLatest` and the repo's Latest. |
| Login at start-up fails or needs approval (SMAppService with an ad-hoc app). | try/catch in `applyAutostart`; the `login item:` log line; Manual check 11. The rest of Spyder works either way. |
| The prompt doesn't take her typing (P71 on a Mac). | C4; Manual check 5. |
| A prompt drags her to another desktop. | C21; Manual check 8. |
| Unit tests assume Windows and fail on a Mac. | The workflow runs `npm test` on a Mac. If one fails only there, stop and ask the user before changing it (hard rule). |
| Notifications or the hotkey don't work unsigned. | Her log (`notifications not supported`, `hotkey … is taken`); Manual check 7. The prompts are Spyder's own windows, so the loop works without notifications. |
| Her Mac runs older than macOS 12 (Electron 43 needs 12). | Manual check 1, and the install script refuses with a clear message. Her Mac is on 12.7.6, so this only matters for another Mac. |
| Code uses an Electron feature newer than 43 and breaks only the Mac app (P122). | The Build Mac app workflow type-checks, runs `npm test` and `mac.spec.ts` on Electron 43, on both chips, before publishing. |
| `dist:mac` packages a different Electron from the one the tests ran on. | `platform.test.ts` (P122); the workflow's packaged-Electron check. |
| Electron 43 gets no more fixes (about January 2027). | Nothing automatic. Spyder makes no network requests and shows only its own pages, so the exposure is small. When she has macOS 13 or newer, remove `mac:electron` (P122). |
| GitHub retires a runner label (`macos-26`, `macos-15-intel`). | The workflow fails at once with "no runner". Switch to the label GitHub's changelog names; `macos-15-intel` is supported until November 2027. |
| Two builds run at once and race on the release. | `concurrency: mac-build` queues the second one. |
