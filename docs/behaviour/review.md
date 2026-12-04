# Review

Up to date with: P116

The end-of-day page. It opens by itself at the end of work hours, and on the first start of a new day with Track from startup (P62, P76). The top bar's date arrows reach any past day (P52).

## Completing a review
- `Complete review` in the top bar stays disabled while leftovers remain (P24, P60).
- Once complete, the top bar shows only `✓ Reviewed at 17:32`. There's no second completion, and later edits still refresh the stored numbers (P52, P96).
- The sidebar shows a badge while today has leftovers (P60).

## Left column
- **Day summary** comes first (P97):
  - **Productive** stands alone as `5h 23m/6h` in 32 px bold: red under the goal, green at or over it, plain on a day off;
  - under it, one row of five: `Work`, `Day score`, `Efficiency` (hidden while Efficiency is off), `Break`, `Distracting` (P97, P108).
- The **day split** donut: `Work`, `Break`, `Gym`, `Food`, `Game`, `Sleep`, `Not accounted for` (ended work blocks with no answer), `Untracked` (within work hours only) (P68, P74, P105, P114):
  - the running block counts as work;
  - empty slices are left out;
  - hovering a slice or legend row shows its share in the middle.
- A small timeline of the day, with the app track but no names or legend. The App track switch doesn't change it (P77, P85).
- **Leftover:** the day's ended work blocks with no answer, blocks over time asleep or off included (P116). Each can be answered with Save or Enter (Work, or a tag keyword's tag, with the `→ <tag>` hint) or deleted with `Delete block` (P50, P60, P66, P114).

## Right column
- `Today's wins` and `How I'll improve` (P24, P100):
  - one line per item; Enter adds the next line;
  - items can be dragged to reorder (⋮⋮);
  - long items wrap and the field grows. Enter never adds a line break, and a pasted one becomes a space (P101);
  - no limit on items here, unlike the midnight card ([prompt.md](prompt.md)).
- Every improvement saved here is also added to the gadget ([gadget.md](gadget.md), P107).
- **KPIs:** the user's own daily numbers (P24, P80):
  - added here and filled in per day;
  - `Edit` renames or removes one. Removing archives it, so past values stay in Month and the exports.
- **Workout**, below KPIs, shown every day, past days too but never future ones (P110):
  - `Bodyweight` (kg) and `Distance ran` (km, one total per day);
  - values are rounded to 2 decimals, and zero, negative or blank clears the day's value;
  - it isn't a KPI, so it can't be renamed or removed.
