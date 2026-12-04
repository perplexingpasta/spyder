# Editing blocks

Up to date with: P115

Fixing the record after the fact, in Today's block log, on any day (the top bar's date arrows reach past days) (P52, P64). How the log looks is in [today.md](today.md).

## Rules for every edit
- The running block can't be edited until it ends. Its dropdowns are disabled (P64).
- Edits apply at once, with no confirm dialog. A toast at the bottom offers `Undo` for about 8 s. Undo covers only the latest edit, once (P52).
- If the day's review is already complete, its numbers refresh after an edit. The completion time stays the first one (P52, P96).

## One block
- **Re-answer:** the ✎ icon (`Change the answer`) opens the answer inline. `Save` (or Enter) keeps the block's tag, unless the answer is a tag keyword, which sets its tag; a `→ <tag>` hint shows by Save while it is (P64, P66, P114).
- **Tag:** each ended block has a tag dropdown: Work, Break, Gym, Food, Game or Sleep (P66, P74, P105, P114).
  - Tagging a block Break, Gym, Food or Game clears its rating (P75).
  - Tagging it Work again drops the `Break` name, so a break with no answer of its own becomes not accounted for (P66).
- **Rate:** each ended work block has an efficiency dropdown right of its duration. `—` means not rated, and an unrated block's cell is empty until its row is hovered. It's hidden while the Efficiency setting is off (P75, P102, P103, P108).
- **Delete:** the 🗑 icon hides the block (a soft delete, so Undo is exact). Its time becomes **untracked**: not work, not a leftover, shown as a gap in the log and the timeline (P53, P64).

## Several blocks
Tick blocks to get the selection bar: `3 selected`, `Tag…`, `Rate…` (work blocks only, Efficiency on), `Answer…`, `Merge…`, `Delete`, `Clear` (P64, P66, P75).
- `Answer…` gives every selected block one answer. Save keeps each block's tag, or sets a keyword's tag (P64, P66, P114).

## Merge
- `Merge…` joins ticked neighbouring blocks into one longer block with one answer. It keeps the earliest block and gains the others' time (P64).
- **Neighbours** means nothing is shown between them in the log: no other block, away time or untracked span. A gap under a minute doesn't count (P73).
- Refused merges:
  - fewer than two blocks;
  - blocks that aren't neighbours;
  - a break with work blocks, or blocks with different tags (the message says to change their tags first);
  - a work merge with no answer (P64, P66, P73, P74, P105).
- The merged block's rating is the time-weighted mean of the rated blocks. Unrated ones count in neither (P75).
- **Merge repeats**, at the right of the log's header while any rows are joined, merges every run of neighbouring ended blocks with the same tag and answer on that day, with one Undo. Unanswered blocks are never merged by it (P73).

## Unmerge
- A merged block's row has an **Unmerge** icon (↶) before ✎ and 🗑. It splits the block into the blocks its latest merge combined, each exactly as before that merge. Answers, tags and ratings given to the merged block since are dropped (P86).
- It works any time, on any day and after restarts, and it has its own Undo. A block merged twice unmerges one merge at a time; Merge repeats records one merge per run. Merges made before the `merges` table existed can't be unmerged (P86).

## Joined rows
- Neighbouring blocks with the same tag and answer show joined, collapsed into one row by default. Its range spans them, its duration is their total, and a `3 blocks · 45m` caption with a chevron opens and closes it. Opened groups stay open until the page reloads (P64, P102).
- The collapsed row acts on all its blocks: tick, tag, rate, re-answer and delete. Unmerge needs it opened (P102).
- When its blocks are rated differently, its efficiency shows the time-weighted mean of the rated ones (`67%`), and picking a rating rates them all (P104).

## Filling untracked time
- Any untracked span in the log (before Start, a deleted block, a gap) has a ✎ (`Account for this time`). It opens the inline answer, and `Save` makes one ended block over that span, Work or a keyword's tag, with Undo (P95, P114).
- The span must have passed, lie within one day and overlap no block (P95).
