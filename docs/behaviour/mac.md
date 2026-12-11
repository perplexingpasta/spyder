# The Mac version

Up to date with: P122

Spyder also runs on a Mac, from the same code, with **Mac mode** switched on (P121, ADR-0014). Mac mode is on whenever Spyder runs on macOS. This page lists every way the Mac version differs; the other pages describe Windows. The full reasoning and the remaining steps are in `docs/MAC-PLAN.md`.

## What it leaves out
- **No activity.** Spyder never watches which app or site is open on a Mac, so no activity is recorded (P121).
- **No gadget.** The "How I'll improve" gadget never shows, even with its setting on, and the tray menu has no `Show How I'll improve` (P121).
- **No Windows app ID.** It's a Windows-only setting (P121).

## What the pages leave out
Everything here would always be empty without activity, or belongs to the gadget (P121).
- **Sidebar:** no Rules page. Its address shows Today instead.
- **Today:** no App track switch and no app track in the timeline, no Apps & sites section (with its category bar), no Distractions section and no note about activity outside work hours. The timeline's legend keeps its tag entries.
- **Week:** no Apps & sites card, so Time by day takes the full width. Its legend shows only Productive, Break and Away.
- **Month and Visualizer:** nothing to hide. Their activity parts (the Visualizer's app legend and distraction flags) already hide themselves when there's no activity.
- **Review:** no `Distracting` cell in the stat row.
- **Settings:** no Nudge after, Repeat nudge or Distraction reset; no How I'll improve gadget; no Glass tint (the saved tint still applies); no App colours (the tag colours stay); and no Tracking card. In System, the login switch reads **Start Spyder when you log in** (switch: **Start when you log in**) instead of naming Windows.
- **Prompt:** To sort never shows, since it lists activity.
- **Export:** no `Activity` and no `App-Site summary` sheets, in the workbook and the CSVs.
- **Wording:** stays the same. With no distraction, productive time equals work time, so the goal, day score and streak work as on Windows.

## What's different
- **The tray menu** (the menu bar icon on a Mac) is `Show widget`, `Open dashboard`, `Start` or `Stop`, `Restart`, `Quit`. On every platform, `Start` / `Stop` follows the loop as soon as it starts or stops, not only when the menu is right-clicked, because a Mac opens the menu on a plain click (P121).
- **The error log's start line** names the platform, the chip and the OS version, plus `mac mode` (P121).

## Windows on a real Mac
These follow the real platform, never the fake switch, so faking Mac mode on Windows keeps Windows windows (P121).
- **No glass.** The dashboard and the prompt have a solid background in the theme's page colour, and it follows the theme, including when macOS switches dark mode by itself. The dashboard has the normal Mac title bar. The prompt stays frameless; macOS draws its shadow and rounded corners (P121).
- **The prompt takes your typing** the Mac way, by bringing Spyder to the front (P121).
- **The bar's minimize hides it.** The menu bar icon → Show widget brings it back (P121).
- **Every desktop.** The bar and the prompt show on every desktop (Space) (P121).
- **The Dock.** Spyder has a Dock icon as well as the menu bar icon. Clicking the Dock icon opens the dashboard; launching Spyder doesn't (P121).
- **Login item.** Start Spyder when you log in adds a login item, and the error log records whether macOS enabled it or wants approval (P121).
- **Copy and paste** work in text fields through the Mac's standard Edit menu (P121).

## Getting it
- The **Build Mac app** workflow on GitHub builds one app for Intel and Apple-chip Macs, tests the installed app on both, then publishes it to the release `mac-latest`, which is never marked Latest. The download link `https://github.com/perplexingpasta/spyder/releases/download/mac-latest/Spyder-mac.dmg` always serves the newest build (P121).
- `scripts/install-mac.sh` installs or updates it from one Terminal line (README → Spyder on a Mac). It needs macOS 12 (Monterey) or newer, and it never touches the data folder. Before replacing the old app it checks the new one's signature is intact and is Spyder's (`com.spyder.app`), and changes nothing if not. The signature is ad-hoc, so this catches a damaged or altered app, not a swap by someone who controls the release (P121).
- **Electron 43.** The Mac version is built on Electron 43, the last that runs on macOS 12, since her MacBook Air (2017) can't go past Monterey. Windows stays on the newer Electron in `package.json`. The workflow checks that the packaged app is the Electron its tests ran on (P122).
- The app has an ad-hoc signature, not a paid one, so a by-hand install needs Open Anyway once per version (P121).

## Testing it on Windows
- The pages learn Mac mode from the window's `--spyder-mac` argument, read by the preload as `window.spyder.mac` (P121).
- `SPYDER_FAKE_MAC=1` together with `SPYDER_DEBUG=1` turns Mac mode on under Windows, for tests. Without `SPYDER_DEBUG=1` it does nothing, so an installed Windows app can never fall into Mac mode (P121).
