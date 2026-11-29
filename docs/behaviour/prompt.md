# The prompt

Up to date with: P113

The small window that asks questions. Its wording comes from `src/core/promptView.ts`. It shows one card at a time, never closes by itself, and time keeps running while it's open (P22). The look is in `design/DESIGN.md` and [look.md](look.md).

## Which card shows
In this order (P22, P98):
1. **Block ended**: every ended, unanswered block of today.
2. **The midnight card**: the last day's wins and improvements.
3. **The start reminder**.

## Block ended (accounting for blocks)
- When a block ends, the prompt pops on top with no sound. Heading `Block ended`, title `What did you do 10:00–10:15?`. With several blocks, `3 blocks` and `What did you do in these 3 blocks?` (P60).
- **Focus:** it takes keyboard focus when it appears or another block ends, even while you're typing in another app (`UrlHelper.exe focus`; without the helper, a plain focus) (P71).
- **Hints** under each block: `Computer asleep or off · a break until answered` on a filled gap (`… · sleep until answered` for a Sleep one), `Away 12m` when away a minute or more, and the top apps used (P60, P61, P95, P105).
- **The answer box** suggests earlier answers as you type (P60).
- **Buttons:** `Save` makes a work block with the typed answer, which is required. `Break` makes a break and keeps any typed text. `Same: <last answer>` reuses today's latest answer (P60, P66).
- **Sleep** shows only for Sleep gap blocks. It keeps the Sleep tag and saves typed text as the answer. With one answer for all, it shows only when every block is a Sleep gap (P105).
- **Several blocks:** `One answer for all` or `Each separately`. In Each separately, every block has its own box and `Break` (and `Sleep`) toggle. Blocks left empty stay for later (P60, P66).
- **Efficiency** (only while the Efficiency setting is on): an optional `25% · 50% · 75% · 100%` picker under the answer, for Save only. Clicking the picked one clears it. In Each separately every work block has its own (P75, P108).
- `Keep working` at the top right shows when the end of work hours cut the loop (P62).
- **How do these count?** Up to 3 apps or sites these blocks used that still want a category, each with Productive / Neutral / Distracting. It's optional: answering the block doesn't wait for it ([activity-and-rules.md](activity-and-rules.md), P70).
- **Yesterday's improvements:** under a hairline at the bottom, `Your “How I'll improve” from yesterday` (or `from Friday`), one bullet each. They show until a block of today has your own answer (a filled gap's preset answer doesn't count), and not at all when that day has none. Long items wrap (P99, P101).
- Unanswered blocks stay asked about until answered. Which gap blocks to ask about is kept in memory only (P60, P95).

## The midnight card
- After a day ends, it asks about the **last day with blocks** before today. Days with only Sleep blocks don't count. At midnight that's the day just ended. If Spyder was asleep or off at midnight, it asks on the next wake or launch (Monday morning asks about Friday). Older days are never asked about (P98, P105).
- Heading `Yesterday` (or the date, `Fri, Nov 20`). Title `How did yesterday go?` (or `How did Friday go?`) (P98).
- Two sections, `Wins` and `How I'll improve`, one line per item (P98, P100):
  - Enter adds a line; Backspace on an empty line removes it. `+ Add` under each section adds a line and focuses it.
  - At most 10 lines per section.
  - Long items wrap; Enter never adds a line break, and a pasted one becomes a space (P101).
  - The card grows up to 720 px, then the sections scroll.
- The button reads `Skip` until anything changes, then `Save`. Save replaces the day's wins and improvements with the card's lines. Skip leaves them. Either way that day isn't asked about again (P98, P99).
- A day whose review already has a win **and** an improvement isn't asked about. With only one of them, the card starts with what's written (P98).
- Saved improvements also go to the gadget ([gadget.md](gadget.md), P107).
- Settings → Goal → **Ask about the day at midnight** (`askReflection`, on by default) (P98).

## The start reminder
- With Track from startup off, during work hours with no loop running: heading `Not started`, title `Work hours have started`, `Press Start to begin 15m blocks.`, buttons `Start` and `Not now`. It repeats every block length (P59).
- It also shows yesterday's improvements, as on Block ended (P99).
