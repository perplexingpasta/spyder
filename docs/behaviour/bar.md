# The bar

Up to date with: P118

The bar is Spyder's only widget (P50): a small always-on-top strip on the desktop. Sizes, colours and type are in `design/DESIGN.md` §2.

## What it shows
- A flat 512 px strip with sharp corners (P43, P46, P49). From left to right:
  - a dashboard button (a 2×2 grid icon);
  - three cells;
  - a minimize button;
  - a ⋮⋮ drag handle.
- **Cell 1, the block:** a timer counting up within the current block, captioned `Block` / `of 15m` with the block length (P63).
  - With no loop running, the cell reads `Not started` (`Press Start` / `in Spyder`), highlighted orange, during work hours (P59).
  - Outside them it reads `Off hours` (`Day off`, `Before work hours` or `Workday done`) (P63).
  - An orange dot shows while blocks wait to be accounted for (P60).
- **Cell 2, productive today:** in the accent colour, green once the goal is met, and on a Sunday while Sunday is a rest day (P43, P67, P111).
- **Cell 3, percent:** `of goal` (today's productive time ÷ the daily goal) or `of day` (the share of today's work hours passed, `–` on a day off). Settings → Look → **Bar percent** picks which (`barPercent`; default `goal`) (P11, P82).
- States show by colour only. **Distracted** turns the bar red, with `Distracted` and the app or site as the caption ([activity-and-rules.md](activity-and-rules.md), P13, P43).
- Labels and controls are in the dashboard, not the bar: Start, Stop and the block length are in the sidebar (P46, P59).

## Using it
- The dashboard button is the only way to open the dashboard from the bar. Clicking a cell does nothing (P49).
- Drag it by the handle, the cells or the gaps. It remembers its place (`widgetPos`) (P23, P49).
- **Minimize in two steps** (P83):
  1. While the bar is on top, minimize drops it behind every window. Clicking it then brings it forward like any window, but not back on top.
  2. Pressed again while it's behind, minimize sends it to the tray.
  - A tray click, the tray's `Show widget`, the sidebar's `Show widget` or the hotkey brings it back on top.
  - The hotkey on a bar that's behind brings it on top instead of hiding it.
  - The bar remembers which step it's at, but not across launches.
  - Sending it behind uses `UrlHelper.exe back`. Without the helper it only stops being on top.
- **Hotkey:** `Control+Alt+S` by default (`hotkey`; Settings → System → **Widget hotkey**) shows or hides the bar (P23).
- The bar never takes focus and stays solid, without glass (P87).
- It carries no Rize logo or brand marks (P23).
