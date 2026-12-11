# Today

Up to date with: P122

The dashboard's first page: one day, core first (P55). The top bar's date arrows reach any past day (P52). Sections from top to bottom:

## Stat row
- `Productive` (against the goal, with a thin bar), `Work`, `Efficiency`, `Streak` (P80).
- Each tile has a line icon: a target, a briefcase, a gauge, and a flame that's orange while the streak is above 0 (P102).
- Productive turns green at the goal ([goal-and-scores.md](goal-and-scores.md), P67, P111).
- With Efficiency off, the row has 3 tiles (P108).
- Today, Review, Week and Month share one stat strip (P80).

## Blocks (the block log)
- Blocks and untracked spans in time order. The header counts them: blocks, how many are not accounted for, and the untracked time (P55, P64).
- A row reads: a tag colour bar, the time range, the answer, the tag, the duration and the efficiency (P67, P74, P103).
- Hover icons: ↶ Unmerge (merged blocks only), ✎ and 🗑 (P86).
- The running block's dot pulses and sends out a ring, with no ring when Windows animations are off (P102).
- Joined rows, editing, merging and filling untracked time are in [editing-blocks.md](editing-blocks.md).

## Timeline
- **The block track:** blocks in their tag colours; break, untracked and not-accounted-for time muted or hatched. Hover shows details, and clicking a block highlights its row, collapsed or not (P55, P67, P102).
- **The app track** under it, on the same time axis, shows which app or site was in front (P77):
  - back-to-back activity of one app or site is one run, and every switch shows, however short;
  - each Firefox or Zen tab title counts as its own site;
  - names are written inside runs wide enough.
- **Legend:** the day's 12 biggest apps. Clicking an app's swatch picks its colour ([look.md](look.md), P79). The tag entries for Gym, Food, Game and Sleep show only on days that have them (P80, P105, P114).
- The **App track** switch under the timeline (`showAppTrack`, on by default, kept) swaps the app track and its legend for a thin category strip under the block track (P85).

## Apps & sites
- A category bar, then the top 5 apps and sites with `Show all` (P55).
- The header says the scope: `Work hours` or `All day` (Settings → Tracking → **App & site percentages over**, `appPercentScope`) (P26).
- Each row has:
  - the app's colour square (click to pick its colour), then the app's own icon (16 px). Windows reads the icon from the program file, with no network. A site shows its browser's icon (P81, P102);
  - its time and its share, e.g. `youtube.com 38m · 1.2%` (P26);
  - its category as a quiet label. Clicking the label sets the category and makes a rule ([activity-and-rules.md](activity-and-rules.md), P36).
- A note under it gives the time of activity outside work hours (P10).

## Distractions
- Shown only when the day has distracting time or nudges: the distracting total and each nudge ([activity-and-rules.md](activity-and-rules.md), P13, P55).
