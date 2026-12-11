# The Mac version

Up to date with: P121

Spyder also runs on a Mac, from the same code, with **Mac mode** switched on (P121, ADR-0014). Mac mode is on whenever Spyder runs on macOS. This page lists every way the Mac version differs; the other pages describe Windows. The full reasoning and the remaining steps are in `docs/MAC-PLAN.md`.

## What it leaves out
- **No activity.** Spyder never watches which app or site is open on a Mac, so no activity is recorded (P121).
- **No gadget.** The "How I'll improve" gadget never shows, even with its setting on, and the tray menu has no `Show How I'll improve` (P121).
- **No Windows app ID.** It's a Windows-only setting (P121).

## What's different
- **The tray menu** (the menu bar icon on a Mac) is `Show widget`, `Open dashboard`, `Start` or `Stop`, `Restart`, `Quit`. On every platform, `Start` / `Stop` follows the loop as soon as it starts or stops, not only when the menu is right-clicked, because a Mac opens the menu on a plain click (P121).
- **The error log's start line** names the platform, the chip and the OS version, plus `mac mode` (P121).

## Testing it on Windows
- `SPYDER_FAKE_MAC=1` together with `SPYDER_DEBUG=1` turns Mac mode on under Windows, for tests. Without `SPYDER_DEBUG=1` it does nothing, so an installed Windows app can never fall into Mac mode (P121).
