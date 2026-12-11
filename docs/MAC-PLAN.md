# Plan: the Mac version of Spyder

**Behaviour:** P121 (added in phase 1). **Architecture:** ADR-0014 (proposed now, accepted after phase 4). **Terms:** `CONTEXT.md` → Platforms → **Mac version**.

A friend of the user wants Spyder's time accountability on her MacBook (about 5 years old). The Mac version is this same app with **Mac mode** on. Mac mode records no activity and leaves out everything that can't work on a Mac or would always be empty there. GitHub builds it on a hosted Mac when the user presses a button, and publishes it as one download link that's always the newest version.

## Progress

The only handover between chats. Update your phase's row before you end.

| Phase | Status | Unit tests | e2e | Commit | Notes |
|---|---|---|---|---|---|
| Baseline | done 2026-12-11 | 246 | 26 spec files | `09cfab5` | Before any Mac work. |
| 1. Mac mode in the main process | not started | | | | |
| 2. Mac mode on the pages | not started | | | | |
| 3. Real Mac windows, packaging and the build button | not started | | | | |
| 4. The session on her Mac | not started | | | | Needs the user and her Mac. |

**Rules for every phase:** start only when the phase above is done. Read `AGENTS.md` first. End green on the phase's **Verify** list. After 3 failed attempts at the same problem, stop and ask the user, with the exact error and what you tried. **Git:** commit the finished, verified phase to `main` yourself, in the AGENTS.md format (subject citing P121, What / Why / If you pull this, a `CHANGELOG.md` entry in the same commit). Never push, never branch, never run any other GitHub action without the user's yes.

---

## Decisions

### The user's (grilling session, 2026-12-11)

| # | Question | Answer | Why |
|---|---|---|---|
| D1 | Does the Mac version watch which app is open? | **No.** No activity at all. | She wants time accountability only. It also avoids the Mac's Screen Recording permission, Mac versions of the default rules and a Mac answer for Chrome sites. |
| D2 | What does "very simple" mean? | **Drop only what can't work on a Mac.** Today, Week, Month, Review, Visualizer, Settings and the bar all stay. | Hiding pages that already work costs code, not saves it. |
| D3 | Same code or a separate copy? | **Same code, one repo.** One switch turns Mac mode on. | Every fix reaches her too; a copy would drift. |
| D4 | How is the Mac app built? | **A GitHub Actions workflow on a hosted Mac, run by a button** (`workflow_dispatch`). | A Mac app can't be built on Windows. The repo is public, so hosted Macs are free. Nothing to install on her Mac. |
| D5 | Parts that would always be empty without activity? | **Hide them on Mac:** the Rules page, To sort, the nudge settings, the app track, Apps & sites and Distractions. | She never sees boxes that can't fill. |
| D6 | The gadget? | **Left out on Mac.** | Its desktop trick is Windows-only (ADR-0012). Her improvements stay in the review. |
| D7 | Sign the app ($99 a year)? | **No, free and unsigned.** | One "Open Anyway" per new version is fine for one friend. No automatic updates: each version is a new download. |
| D8 | How much runs on a Mac automatically? | **Type checks, lint, unit tests, the docs check and one short e2e** (`tests/e2e/mac.spec.ts`) that opens the app, runs a block and answers it. The full e2e suite stays on Windows. | Proves the Mac app opens before she tries it, without Mac exceptions all over the Windows tests. |
| D9 | Wording without activity? | **Keep the same words.** "Productive" stays. | With no distraction, productive time equals work time by the existing rules; goal, day score and streak work as they are. |
| D10 | How does she get new versions? | **A public link that's always the newest.** Each build is a GitHub Release, tagged `mac-<date>-<short commit>`, marked latest, with the file `Spyder-mac.dmg`. | One bookmark: `https://github.com/perplexingpasta/spyder/releases/latest/download/Spyder-mac.dmg`. |
| D11 | Record it? | **Yes:** P121, ADR-0014 and the glossary. | So nobody "fixes" the missing parts by accident, and P1's "Windows-only" is explained. |

### Claude's own choices (the user may veto any)

| # | Choice | Why |
|---|---|---|
| C1 | **One universal app** for Intel and Apple-chip Macs. | Nobody has to find out which chip her Mac has. |
| C2 | **Dock icon plus a menu bar icon** (the tray). Clicking the Dock icon opens the dashboard. | The normal Mac pattern. The tray code already makes a menu bar icon on macOS. |
| C3 | **The bar's minimize hides it** (to the menu bar) on a real Mac. | P83's "drop behind every window" needs `UrlHelper.exe back`, which doesn't exist on Mac. |
| C4 | **The prompt takes focus the Mac way** (`app.focus({ steal: true })`), no helper. | P71's helper is Windows-only. |
| C5 | **Plain window background and the normal Mac title bar** for the dashboard and prompt. No glass. | Acrylic is Windows-only. A flat background is what Windows already paints on an unfocused window, so the pages are designed for it. |
| C6 | **Same hotkey (`Control+Alt+S`, i.e. Control+Option+S) and the same default settings** as Windows. | No Mac-only settings to maintain. |
| C7 | **Away time stays.** | Mac reports idle time to Electron like Windows does. |
| C8 | **The export leaves out the Activity and App-Site summary sheets** in Mac mode; the review's stat row leaves out `Distracting`. | Same rule as D5. |
| C9 | **The Windows CI doesn't change**, and the Mac workflow runs only on its button. | Windows work stays as fast as today. |
| C10 | **A debug-only switch, `SPYDER_FAKE_MAC=1`** (honoured only with `SPYDER_DEBUG=1`), turns Mac mode on under Windows. | Most of the Mac version can then be tested on the user's PC, in the normal e2e run, without pushing. |
| C11 | **Real Mac window code checks `process.platform === 'darwin'`, never the fake switch.** | Faking Mac mode on Windows must not break Windows windows. |
| C12 | **One behaviour page, `docs/behaviour/mac.md`**, lists every Mac difference. Other pages are not annotated. | One owner per subject (AGENTS.md); the other pages stay about Windows. |
| C13 | **P121 is added in phase 1, not now.** The glossary and ADR-0014 are added now. | `npm run check:docs` makes every behaviour page cite or catch up with the newest P, and behaviour pages say what Spyder does *now*. P121 lands with the code. |
| C14 | **The Mac icon is made on the build Mac** from `resources/icon.png` (256 × 256) with `sips` and `iconutil`, as `build/icon.icns`. | electron-builder refuses a PNG under 512 × 512 for macOS, and there's no bigger source. An `.icns` up to 256 px is accepted. Swap in a 1024 px icon later if one is made. |
| C15 | **Ad-hoc signature** (`mac.identity: '-'`), checked with `codesign --verify` in the workflow. | Apple-chip Macs refuse to run code with no signature at all ("is damaged"). Ad-hoc costs nothing. |
| C16 | **The log's start line adds the platform and chip** (`started 0.2.0, pid 1234, darwin arm64, …`) and says `mac mode` when it's on. | Phase 4 confirms her setup from her log file instead of asking her. |
| C17 | **Her data folder** is the Mac default `~/Library/Application Support/Spyder`. Nothing is shared with the user's PC. | `app.getPath('appData')` already gives it. |

---

## Pointers

Read these when the phase says so, not all at once.

- `AGENTS.md`: the project map, invariants, verify commands and commit format. Read before any phase.
- `CONTEXT.md`: terms. **Mac version** is under Platforms.
- `docs/adr/0014-mac-version-from-the-same-code-without-activity.md`: why the Mac version is shaped this way.
- `docs/adr/0008-uia-helper-dotnet-framework-csc.md` and `docs/adr/0012-gadget-owned-by-the-desktop.md`: the two Windows-only tricks the Mac goes without.
- `docs/adr/0006-pure-core-injected-clock-debug-hooks.md`: `src/core/` must not learn about Mac mode. All switching lives in `src/main/` and `src/renderer/`.
- `docs/adr/0013-behaviour-pages-own-current-behaviour.md` and `docs/behaviour/README.md`: how P121 and `mac.md` must be recorded.
- `docs/behaviour/activity-and-rules.md`, `today.md`, `review.md`, `settings.md`, `export.md`, `week-and-month.md`, `visualizer.md`, `bar.md`, `look.md`: what each hidden or changed part does on Windows.
- `design/DESIGN.md`: the look; the dashboard (line ~146) and prompt (~105) describe the glass that Mac goes without.
- `src/main/main.ts`: start-up. The tracker starts near the end of `boot()`; `applyGadget`, `createTray` and `app.setAppUserModelId` are here too.
- `src/main/windows.ts`: `createDashboard` (acrylic, title bar), `showPrompt` → `takeForeground`, `minimizeWidget` → `sendToBack`, the gadget section.
- `src/main/tray.ts` line ~24: the gadget menu item.
- `src/main/export.ts`: `buildSheets` (sheets at lines ~91–328).
- `src/preload/index.ts` and `api.d.ts`: `window.spyder`, the only bridge to the pages.
- `src/renderer/dashboard/Dashboard.tsx` (nav, line ~38), `Today.tsx` (app track toggle ~57, Apps & sites ~63, Distractions ~951), `Review.tsx`, `Settings.tsx`, `Week.tsx`, `Month.tsx`, `Visualizer.tsx`.
- `tests/e2e/helpers.ts` (`launch()`, env defaults), `tests/e2e/widget.spec.ts` (`startFromSidebar`, line ~52), `tests/e2e/smoke.spec.ts` (tray menu assertions).
- `electron-builder.yml`, `package.json` scripts and `.github/workflows/ci.yml`: today's Windows packaging and CI.

---

## Phase 1: Mac mode in the main process

**Goal:** one switch, Mac mode, that stops activity capture, the gadget and the Windows app ID, testable on Windows with `SPYDER_FAKE_MAC=1`. P121 and `mac.md` recorded.

**Read:** AGENTS.md, ADR-0014, ADR-0006, `docs/behaviour/README.md`, `activity-and-rules.md`, `gadget.md`, `src/main/main.ts`, `src/main/tray.ts`, `tests/e2e/helpers.ts`, `tests/e2e/smoke.spec.ts`.

**Design:**
- New `src/main/platform.ts`:
  - `macMode(platform: string, env: Record<string, string | undefined>): boolean`: true on `darwin`; true on any platform when `env.SPYDER_DEBUG === '1' && env.SPYDER_FAKE_MAC === '1'`; false otherwise.
  - `captureOn(mac: boolean, env): boolean`: `!mac && env.SPYDER_CAPTURE !== '0'`.
  - `export const MAC_MODE = macMode(process.platform, process.env)`.
- `main.ts`:
  - Call `app.setAppUserModelId` only when `process.platform === 'win32'`.
  - Start the tracker only when `captureOn(MAC_MODE, process.env)`. Still construct `Tracker` so the debug hooks keep working; just never `start()` it.
  - Skip `applyGadget(ctx)` in Mac mode.
  - Add debug state `macMode` and `capture`.
  - Startup log line: add `${process.platform} ${process.arch}` and, in Mac mode, `mac mode` (C16).
- `tray.ts`: the `Show How I'll improve` item only when `ctx.settings.gadget && !MAC_MODE`.
- Leave the gadget IPC handlers and settings in place. They're harmless and keep the code shared.
- Docs, in the same commit:
  - P121 row in `docs/product-decisions.md`. Decision: the Mac version (D1–D11 and C1–C17 in short, citing ADR-0014). By: User (2026-12-11 grilling); the C choices by Claude. Why: a friend's MacBook. Rejected: a separate copy, activity on Mac, signing, building on her Mac.
  - New `docs/behaviour/mac.md` (`Up to date with: P121`): what the Mac version has and lacks. Phase 1 writes the main-process facts; phases 2 and 3 add theirs.
  - `docs/behaviour/README.md`: add `mac.md` to Pages. Change "Spyder is a personal, Windows-only accountability app with no AI (P1)" to say it also has a Mac version (P121).
  - Raise every page's `Up to date with` to P121.

**Tests, in order (write each, see it fail, then make it pass):**
1. `src/main/platform.test.ts`: `macMode` for darwin, win32, win32 with both env vars, win32 with only `SPYDER_FAKE_MAC`; `captureOn` for mac true / false × `SPYDER_CAPTURE` `'0'` / unset.
2. New `tests/e2e/mac.spec.ts`. Launch with `env: { SPYDER_FAKE_MAC: '1' }`; on a real Mac the variable is harmless.
   - debug state `macMode` is true and `capture` is false;
   - the tray menu is `['Show widget', 'Open dashboard', 'Start', 'Restart', 'Quit']` while the `gadget` setting is on;
   - no gadget window exists (add a debug state for it if none exists);
   - the log's start line contains `mac mode`;
   - **the core loop:** start from the sidebar with the shortest block length, advance the fake clock past the block's end, the prompt appears, answer `testing`, save. The block exists with answer `testing` and tag Work. Copy the few lines of `startFromSidebar` instead of moving it (keep existing tests as they are).
3. `smoke.spec.ts` stays as is and must stay green, which proves Windows is unchanged.

**Verify:**
```
npm run typecheck
npm run lint
npm test
npm run check:docs
npm run test:e2e
npx playwright test tests/e2e/mac.spec.ts   # the spec on its own, as the Mac workflow will run it
```
- `git diff --stat` shows no change under `src/core/`.
- Update the Progress row, then commit: `feat: Mac mode in the main process (P121)`.

---

## Phase 2: Mac mode on the pages

**Goal:** in Mac mode the pages show nothing that needs activity or the gadget. Windows looks exactly as before.

**Read:** `docs/behaviour/mac.md` (phase 1), `today.md`, `review.md`, `settings.md`, `export.md`, `week-and-month.md`, `visualizer.md`, `prompt.md` (To sort), `design/DESIGN.md` (Today and Settings), `src/preload/*`, the renderer files under Pointers.

**Design:**
- The pages learn Mac mode from the preload. In `windows.ts` `webPreferences()`, pass `additionalArguments: ['--spyder-mac']` when `MAC_MODE`. In `src/preload/index.ts`, expose `mac: process.argv.includes('--spyder-mac')` on `window.spyder`; add `mac: boolean` to `api.d.ts`. Sandboxed preloads can read `process.argv`; if that turns out to be false, use a synchronous value the existing API already passes the same way, and note it in Progress.
- Hide in Mac mode:
  - **Sidebar:** the Rules item. `#/dashboard/rules` shows Today instead.
  - **Today:** the app track and its toggle, the app part of the timeline legend (tag entries stay), Apps & sites, Distractions.
  - **Review:** the `Distracting` cell in the stat row.
  - **Settings:** Nudge after, Repeat nudge, Distraction reset, How I'll improve gadget, App colours, the whole Tracking card (sample interval, app % scope) and the capture-unavailable banner. Rename **Start Spyder when Windows starts** to **Start Spyder when you log in**.
  - **Week, Month, Visualizer:** read their pages and hide any part fed only by activity (for example top apps or distraction flags). The work split by category stays: with no activity it shows all work as productive, which is correct (D9). List what you hid in `mac.md`.
  - **Export** (main process): `buildSheets` leaves out `Activity` and `App-Site summary` in Mac mode.
  - **Prompt:** nothing to change. To sort needs activity, so it never shows. Assert it.
- No layout holes: where a section is hidden, the remaining ones close up as DESIGN.md's grid allows.
- Update `mac.md` with every hidden part. No new P number: this is P121.

**Tests, in order:**
1. Unit test (next to `export.ts`, or in a new `export.test.ts` using in-memory `node:sqlite` as `gadget.test.ts` does): `buildSheets` sheet names in Mac mode lack `Activity` and `App-Site summary`, and in Windows mode are unchanged.
2. Extend `tests/e2e/mac.spec.ts`:
   - `window.spyder.mac` is true;
   - the sidebar has no Rules item, and `#/dashboard/rules` shows Today;
   - Today has no app track toggle, no Apps & sites and no Distractions section;
   - Review has no `Distracting` cell;
   - Settings has none of the hidden rows and shows `Start Spyder when you log in`;
   - after the block is answered, the prompt never showed To sort;
   - screenshots `mac-today.png`, `mac-review.png` and `mac-settings.png` in `tests/e2e/__shots__/`.
3. The existing Windows specs stay green and unchanged (`today.spec.ts`, `rules.spec.ts`, `settings.spec.ts`, `export.spec.ts`, `review.spec.ts`).

**Verify:**
```
npm run typecheck
npm run lint
npm test
npm run check:docs
npm run test:e2e
```
- Open the three `mac-*.png` shots with the Read tool and compare them with DESIGN.md: no empty cards, no gaps, nothing cut off. Open the Windows `today`/`settings` shots too: unchanged.
- Update the Progress row, then commit: `feat: Mac mode hides activity, rules and the gadget on the pages (P121)`.

---

## Phase 3: Real Mac windows, packaging and the build button

**Goal:** the code a real Mac needs, a Mac package config, the "Build Mac app" workflow and install steps for her. Nothing here runs on Windows, so it's checked in phase 4.

**Read:** `look.md`, `bar.md` (minimize, P83), `prompt.md` (focus, P71), DESIGN.md (dashboard and prompt windows), `src/main/windows.ts`, `electron-builder.yml`, `.github/workflows/ci.yml`, README.

**Design (real Mac only: `process.platform === 'darwin'`, never `MAC_MODE`, C11):**
- `windows.ts`:
  - **Dashboard and prompt:** no `backgroundMaterial`, no `titleBarOverlay`, `titleBarStyle: 'default'`, and an opaque `backgroundColor` matching the current theme's background (C5). Re-apply it on theme change if Windows' code does the same for the overlay.
  - **Prompt focus:** call `app.focus({ steal: true })` before `p.focus()` (C4).
  - **Bar minimize:** `minimizeWidget` hides the bar (C3).
- `main.ts`: on `app.on('activate')` (Dock click), open the dashboard (C2).
- `electron-builder.yml`:
  - Move the `UrlHelper.exe` entry of `extraResources` under `win:` (it doesn't exist on the build Mac).
  - Add:
    ```yaml
    mac:
      target:
        - target: dmg
          arch: [universal]
      icon: build/icon.icns           # made by the workflow (C14)
      identity: '-'                   # ad-hoc signature (C15)
      category: public.app-category.productivity
      files:
        - '!node_modules/@miniben90/**'   # no activity capture on Mac; its native files break the universal merge
    dmg:
      artifactName: Spyder-mac.${ext}
    ```
  - Check against the installed electron-builder's docs (`node_modules/electron-builder`) that each key exists in this version; adjust and note it in Progress if not.
- `package.json`: `"dist:mac": "npm run build && electron-builder --mac --publish never"`.
- New `.github/workflows/mac.yml`, named **Build Mac app**:
  - `on: workflow_dispatch` only. `permissions: contents: write`. `runs-on: macos-latest`, `timeout-minutes: 30`.
  - Steps: checkout; setup-node 22 with npm cache; `npm ci`; `npm run typecheck`; `npm run lint`; `npm test`; `npm run check:docs`; `npm run build`; `npx playwright test tests/e2e/mac.spec.ts`; make `build/icon.icns` from `resources/icon.png` (`sips -z` to 16, 32, 64, 128 and 256 into `build/icon.iconset` with Apple's file names, then `iconutil -c icns`); `npx electron-builder --mac --publish never`; `codesign --verify --deep --strict` on the built `Spyder.app`; then:
    ```sh
    TAG="mac-$(date -u +%Y-%m-%d)-${GITHUB_SHA::7}"
    gh release create "$TAG" release/Spyder-mac.dmg --target "$GITHUB_SHA" --latest \
      --title "Spyder for Mac ($TAG)" --notes "Install: see README → Spyder on a Mac."
    ```
    with `GH_TOKEN: ${{ github.token }}`. If the tag exists already (a second build of the same commit on the same day), the step fails with gh's message; that's intended.
  - Upload `test-results/` and `tests/e2e/__shots__/` as an artifact when anything fails.
- README: a short **Spyder on a Mac** section, in plain words for her:
  - What it is: the Mac version (link `CONTEXT.md`), no activity, rules or gadget.
  - Needs macOS 12 (Monterey) or newer.
  - Download: `https://github.com/perplexingpasta/spyder/releases/latest/download/Spyder-mac.dmg`.
  - Install: open the file, drag Spyder to Applications, open it. If the Mac blocks it: on macOS 15 or newer, System Settings → Privacy & Security → **Open Anyway**; on 12–14, right-click Spyder → Open → Open. If it says the app "is damaged", run `xattr -dr com.apple.quarantine /Applications/Spyder.app` in Terminal once.
  - Update: menu bar icon → Quit, then repeat the install. Her data stays.
  - Where her data is: `~/Library/Application Support/Spyder`.
- `mac.md`: add the window facts (title bar, no glass, minimize hides, Dock click, menu bar icon).
- `CHANGELOG.md` "If you pull this": the new workflow, the `dist:mac` script, and the `UrlHelper.exe` entry moved under `win:`.

**Tests, in order:** the real-Mac code can't run on Windows, so:
1. Windows stays the same: the full `npm run test:e2e` is green and the Windows shots are unchanged.
2. `tests/e2e/mac.spec.ts` runs on the hosted Mac (phase 4) and covers the real-Mac windows there.

**Verify:**
```
npm run typecheck
npm run lint
npm test
npm run check:docs
npm run test:e2e
node -e "require('js-yaml').load(require('fs').readFileSync('.github/workflows/mac.yml','utf8')); require('js-yaml').load(require('fs').readFileSync('electron-builder.yml','utf8')); console.log('yaml ok')"
npx electron-builder --win nsis --publish never   # the Windows package still builds with the moved UrlHelper entry (needs npm run build:helper first)
```
- Read the finished `mac.yml` against the step list above, line by line.
- Update the Progress row, then commit: `feat: Mac packaging and the Build Mac app workflow (P121)`.

---

## Phase 4: the session on her Mac

**Goal:** the workflow builds a working Mac app, and it runs on her Mac. Fix what the session finds. Accept ADR-0014.

**Read:** this plan's Manual checks, `mac.md`, README → Spyder on a Mac.

**Steps:**
1. Ask the user to push `main` when they choose (pushing also reinstalls their own Windows app; AGENTS.md → Gotchas), then to press **Actions → Build Mac app → Run workflow**.
2. With the user's yes, read the run: `gh run list --workflow mac.yml --limit 1`, then `gh run view <id> --log-failed` if it failed. Fix, commit, and repeat from 1. The hosted Mac's `mac.spec.ts` must pass before her session.
3. Once a release exists, check the link resolves: `gh release view --json tagName,assets` shows `Spyder-mac.dmg`.
4. Give the user the Manual checks list below for one session with her Mac.
5. Confirm from what comes back (her log file and screenshots): the start line shows `darwin` and `mac mode` with her chip (`arm64` or `x64`); no `ERROR` lines; no `hotkey … is taken`; no `notifications not supported`. The Today screenshot shows the `testing` block.
6. Fix anything found (test first where it can run on Windows), then mark ADR-0014 **accepted** with a short "What the session showed" section like ADR-0012's.

**Verify:** the five commands from phase 1, a green `Build Mac app` run (`gh run list --workflow mac.yml --limit 1` shows `completed success`), and every Manual check ticked.

Commit: `docs: the Mac version passed on a real Mac; ADR-0014 accepted (P121)`.

---

## Manual checks (one session, about 20 minutes, on her Mac)

The user and she do these together; everything else is checked by tests and logs.

1. Apple menu → About This Mac: macOS 12 or newer. Note the chip (Apple M… or Intel).
2. Open the download link in her browser; open `Spyder-mac.dmg`; drag Spyder to Applications; open it. Note which block message (if any) appeared and which way past it worked.
3. The bar shows; a Spyder icon is in the menu bar and the Dock.
4. Settings → Today only: work hours from now to 2 hours from now. In the sidebar, set the block length to 5 minutes and press Start.
5. After 5 minutes the prompt appears and takes her typing right away: type `testing` and save.
6. Today shows the block. There's no Rules page, Apps & sites or Distractions.
7. Control+Option+S hides the bar and brings it back. The bar's minimize hides it; menu bar icon → Show widget brings it back.
8. Close the dashboard with the red button: Spyder keeps running. Click the Dock icon: the dashboard opens.
9. With the loop running, close the lid for 2 minutes and open it: the prompt asks about the time with `Computer asleep or off`.
10. Menu bar icon → Quit. Open Spyder again: the `testing` block is still there.
11. Send the user: `~/Library/Application Support/Spyder/logs/spyder.log` (Finder → Go → Go to Folder… and paste the path), plus screenshots of Today and Settings.

---

## Hard rules

- **Windows doesn't change.** Every existing test stays as it is and green. Windows screenshots look the same. If an existing test must change, ask the user.
- `src/core/` never learns about Mac mode (ADR-0006).
- `SPYDER_FAKE_MAC` works only with `SPYDER_DEBUG=1`, so an installed Windows app can never fall into Mac mode.
- Real-Mac window code checks `process.platform === 'darwin'`; feature hiding checks Mac mode (C11).
- No activity capture on Mac, in any form (D1). Don't add `x-win` back to the Mac package.
- Never push, never branch, never create a release or run a GitHub action yourself. Reading run logs with `gh` needs the user's yes.
- Use `CONTEXT.md` terms in code, UI copy and commits: **Mac version**, never "Mac port" or "lite".
- Any new feature that reads activity must be hidden in Mac mode too, with a line in `mac.md` and an assertion in `mac.spec.ts`.

## Out of scope

- Activity capture, rules, Chrome or Firefox sites on Mac.
- The gadget on Mac.
- Signing, notarizing and automatic updates.
- Mac App Store, Linux.
- A Mac-only look (vibrancy glass, Mac-style icons, a template menu bar icon).
- A bigger app icon (C14 swaps it in later, if one is made).
- Running the full e2e suite on a Mac.
- Moving data between her Mac and the user's PC.

## Risks, and what catches each

| Risk | What catches it |
|---|---|
| Something in start-up is Windows-only and crashes on Mac (like `setAppUserModelId`). | `mac.spec.ts` on the hosted Mac in the workflow, before any release is made; her log in phase 4. |
| A hidden part still shows empty on the Mac, or a hole is left in the layout. | `mac.spec.ts` assertions and the `mac-*.png` shots read against DESIGN.md (phase 2). |
| Fake Mac mode breaks Windows windows. | C11; the full Windows e2e run and its shots in phases 1–3. |
| Fake Mac mode leaks into the installed Windows app. | `platform.test.ts`: `SPYDER_FAKE_MAC` without `SPYDER_DEBUG` is false. |
| The universal build fails on `x-win`'s native files. | `files: '!node_modules/@miniben90/**'`; the workflow's build step fails loudly if not. |
| `UrlHelper.exe` is missing on the build Mac and electron-builder stops. | Moved under `win:`; the workflow's build step; the Windows `electron-builder --win` run in phase 3. |
| The 256 px icon is refused. | `build/icon.icns` made with `iconutil` (C14); the build step fails if not. |
| Apple-chip Mac says the app "is damaged". | Ad-hoc signature and `codesign --verify` in the workflow (C15); the README's `xattr` line; Manual check 2. |
| macOS 15 no longer allows right-click → Open. | README gives both ways; Manual check 2 records which worked. |
| Unit tests assume Windows paths and fail on the Mac. | The workflow runs `npm test` on the Mac. If one fails only there, stop and ask the user before changing it (hard rule). |
| The prompt doesn't take her typing (P71 on Mac). | Manual check 5. |
| Notifications or the hotkey don't work unsigned. | Her log (`notifications not supported`, `hotkey … is taken`); Manual check 7. Spyder's prompts are its own windows, so the loop still works without notifications. |
| Her Mac is older than macOS 12 (Electron 45 needs 12+). | Manual check 1, before installing. If it is, stop and tell the user: the Electron version would have to be pinned lower, which is a new decision. |
| Two builds of the same commit on the same day clash on the tag. | `gh release create` fails with a clear message; wait for a new commit or delete the old release (the user's call). |
| The repo's front page now shows a Mac release as "Latest". | Accepted by the user (D10). |
