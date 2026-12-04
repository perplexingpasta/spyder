# Settings

Up to date with: P117

Every card and row of the Settings page, in order, with its key in `src/core/settings.ts`. There's one card per subject. The block length isn't here: it's beside Start in the sidebar (P59, P80).

Settings are checked in the main process (`cleanSettings`): unknown keys are dropped, choices are checked, and numbers are rounded and kept in range. Changes apply live (P40).

A warning at the top says when the hotkey couldn't be registered.

## Left column

**Work hours** (`the review opens when the day ends`) (P10, P82, P84)
- **Every day** switch: on shows one start–end for all 7 days and hides the weekday rows and Today only. Filling both times turns all 7 days on with those hours.
- The switch only changes what's shown and isn't stored. It starts on when all 7 days are on with the same hours.
- Off shows one row per weekday (on/off, start–end) and **Today only** (`Working` / `Day off`, with its own hours, or `uses the weekly hours`).
- A Today only override set before turning Every day on still applies while hidden.
- Hours end by midnight (12 AM = end of day).

**Blocks & nudges** (P80)
- **Track from startup**: `trackFromStartup`, on (P76, P82; [loop-and-blocks.md](loop-and-blocks.md)).
- **Ask about time asleep or off** (`while blocks ran; All day asks about outside work hours too`): `Work hours` / `All day`, `asleepScope`, `work_hours` (P105, P116).
- **Away after idle**: `idleThresholdSec`, 5 min, at least 1 min (P7, P40).
- **Keep-working step**: `keepWorkingStepMin`, 30 min, at least 5 (P20).
- **Nudge after**: `nudgeAfterSec`, 5 min (P13).
- **Repeat nudge**: `nudgeRepeatSec`, 5 min (P13).
- **Distraction reset**: `nudgeResetSec`, 60 sec (P14).

**Tag keywords** (`an answer that is one of these words gets that tag`) (P114)
- `tagKeywords`: one row per tag, Break, Food, Gym, Sleep and Game, with its words as chips. × removes a word; the `Add a word` box adds one on Enter.
- A word belongs to one tag at most: adding one that's taken says `“walk” is already a Break word`.
- A word ending in `*` matches every answer that begins with it; the card says so above the rows (P115).
- Starts with: Break suf, dsm, walk, break, brush teeth, pooptime, riddhi, call, went for a walk, dev* (P115); Food dinner, breakfast, lunch, eating, dinner walk; Gym gym; Sleep asleep, sleep, sleeping, took a nap, naptime; Game game, gaming.
- How answers use them: [prompt.md](prompt.md).

## Right column

**Goal**
- **Daily productive goal**: `goalSec`, 5 h (P24).
- **Sunday is a rest day**: `sundayRest`, on (P111).
- **Ask about the day at midnight**: `askReflection`, on (P98).
- **How I'll improve gadget**: `gadget`, on (P107).
- **Efficiency**: `efficiency`, on, with a few lines saying what it does (P108).

**Look** (details in [look.md](look.md))
- **Theme**: `System` / `Light` / `Dark`, `theme`, `system` (P57).
- **Font**: `System` / `Atkinson Hyperlegible`, `font`, `system` (P78).
- **Glass tint**: a 0–100 % slider in steps of 5, `glassTint`, 55, with `Reset` once changed (P90).
- **Bar percent**: `Of day` / `Of goal`, `barPercent`, `goal` (P82).
- **Accent colour**: `accentColor`, null = Spyder purple (P93).
- **Work colour**: `workColor`, `#3fb27f` (P67).
- **Gym colour**: `gymColor`, `#e8853d` (P74).
- **Food colour**: `foodColor`, `#d9669b` (P74).
- **Game colour**: `gameColor`, `#e05252` (P114).
- **Sleep colour**: `sleepColor`, `#e8dcc4` (P106).
- Each colour has `Reset to default` once changed.
- **App colours**: picked app colours with a reset each, plus a name box (`App or site, e.g. youtube.com`) and `Add`, for apps not seen yet. Stored as `appColors` (P79).

**Tracking**
- **Sample the active window every**: `sampleIntervalSec`, 2 sec.
- **App & site percentages over**: `Work hours` / `All day`, `appPercentScope`, `work_hours` (P26).

**System**
- **Start Spyder when Windows starts**: `autostart`, on (P29, P42). It writes the Windows Run entry only in the installed app.
- **Widget hotkey**: `hotkey`, `Control+Alt+S` (P23).
- **Data folder**: shows the path, with `Open folder` ([data-and-safety.md](data-and-safety.md)).
- **Export to Excel / CSV**: `Export…` opens the export dialog. This is the only place to export (P72; [export.md](export.md)).

## Stored but not on the page
- `widgetPos`: the bar's place (P23).
- `showAppTrack`: Today's App track switch (P85).
- `gadgetHidden` and `gadgetBounds` (P107).
- `blockLengthSec`: the sidebar's length box (P59).
