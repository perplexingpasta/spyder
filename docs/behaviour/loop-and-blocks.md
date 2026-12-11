# The loop and blocks

Up to date with: P121

How time gets cut into blocks. Words follow `CONTEXT.md`. The prompt that asks about each block is in [prompt.md](prompt.md).

## Starting and stopping
- The user presses `Start` in the dashboard sidebar, beside the block-length box (5 to 180 min, `blockLengthSec`, 15 min by default). A new length applies from the next block (P58, P59).
- Blocks run back to back from the moment Start is pressed, not on clock boundaries. When one ends, the next starts at once and the prompt asks about the one that ended (P58, P59, P60).
- `Stop` ends the running block and the loop. The tray menu has the same Start / Stop item (P59).
- **Track from startup** (`trackFromStartup`, on by default; Settings → Blocks & nudges) starts the loop by itself when Spyder launches and when the laptop wakes, and turning it on starts the loop at once. The loop then runs whatever the work hours: no start reminder and no cut at their end. Stop holds until the next launch or wake (P76, P82).
- With Track from startup off, nothing starts by itself. During work hours with no loop running, the bar shows `Not started` and the start reminder asks every block length (P59; [prompt.md](prompt.md)).
- Start works outside work hours too. A loop started inside work hours stops at their end; one started outside them runs until Stop (P59).

## Work hours and the end of the day
- Work hours are set per weekday, with days off, and can be overridden for today only. Default: Mon–Fri 10:00–17:00 (P10, P82, P84; [settings.md](settings.md)).
- Outside work hours there's no start reminder, but apps and sites are still recorded and shown apart (P10).
- At the end of work hours the running block is cut there and asked about, and the day's review opens (P62).
- `Keep working +30` (the step in minutes is `keepWorkingStepMin`, 30 by default) shows in the sidebar outside work hours, and as `Keep working` in the prompt for a block cut by the end of work hours. It extends today's hours by the step from the later of the scheduled end and now, and can be pressed again. A loop cut by the end of work hours carries on from where it was cut (P20, P62).
- Switching today off in Settings ends the workday at once, like reaching its end (P40).
- With Track from startup on, the block running at midnight is cut there, so each day stands alone. The first start on a new day opens the review of the last day Spyder ran (P76).
- Days are local calendar days; anything crossing midnight is split there in reports (P30).

## Away, asleep or off
- **Away** (no keyboard or mouse input for `idleThresholdSec`, 5 min by default; or a lock) doesn't stop the loop. The away minutes only show as a hint in the prompt and aren't stored (P7, P61).
- **Sleep:** with Track from startup on, sleep ends the loop like a shutdown. The block is cut when the laptop sleeps, and a sleep Spyder wasn't told about (no heartbeat for a minute) is treated the same (P76). With it off, sleep is away time inside the block (P61).
- **Spyder not running** (shutdown, crash) stops the loop at the last heartbeat. A restart within 60 s (such as the auto-install) carries on as if nothing happened (P61).
- **Time asleep or off becomes blocks.** When the loop was running and the laptop slept or Spyder wasn't running:
  - the work-hours part of the gap becomes one block per day (P95);
  - with **Ask about time asleep or off** set to `All day` (`asleepScope` = `all_day`; default `Work hours`), the part outside work hours also becomes blocks, one per stretch of a day. A day off is filled whole, one block per day (P105).
  - These blocks aren't prefilled: they're Work blocks **not accounted for**, but they count as nothing (not work, productive, break or sleep time) until answered. The answer then decides as for any block: `sleeping` → Sleep, `walk` → Break, anything else → Work. Unanswered, they're leftovers like any block (P116).
  - Stretches under a minute are skipped, nothing is filled after Stop, and gaps from before the switch aren't backfilled (P95, P105).
  - The prompt asks about these blocks with the others ([prompt.md](prompt.md)).
- Spyder never reminds you to take a break (P16).

## Tags
- Every block has a tag: **Work**, **Break**, **Gym**, **Food**, **Game** or **Sleep**. New blocks are Work. An answer that is a tag keyword sets its tag when saved ([prompt.md](prompt.md), P66, P74, P105, P114).
- Break, Gym, Food and Game count as break time, never work or the goal (P66, P74, P114).
- Sleep counts as neither work nor break. It's left out of Work, Productive, Break, the stat rows and the Week and Month bars, it's never rated or merged with other tags, and it's never a leftover (P105).
- A block with no answer of its own reads its tag (`Break`, `Gym`, …). A Work block with no answer is **not accounted for**: it counts as work time and is a review leftover (P60, P66, P74).
- How tags are stored is in AGENTS.md → Invariants (`kind` and `tag` on `sessions`).
- Each tag has its own colour (P67, P74, P105, P106; [look.md](look.md)).
