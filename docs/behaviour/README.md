# Behaviour pages

Up to date with: P122

These pages say how Spyder behaves **now**, one page per area (ADR-0013). Each fact ends with the decisions it comes from, e.g. `(P59, P76)`.

- **The pages win** over `docs/product-decisions.md` for what Spyder does. The log keeps the *why* and the rejected alternatives: read the decisions a page cites before changing them.
- **Same commit:** a new or changed decision adds its P row *and* updates every page it affects, then raises those pages' `Up to date with` line. `npm run check:docs` fails until every page is at the newest P number.
- **If a page and the log disagree,** stop and ask the user.
- Terms come from `CONTEXT.md`; the look comes from `design/DESIGN.md`. Pages link to them instead of repeating them.

Spyder is a personal accountability app with no AI, built for Windows (P1), with a Mac version (P121).

## Pages
- [loop-and-blocks.md](loop-and-blocks.md): Start and Stop, block length, Track from startup, work hours and the end of the day, Keep working, away, asleep or off, tags.
- [prompt.md](prompt.md): Block ended, the midnight card, the start reminder, yesterday's improvements.
- [editing-blocks.md](editing-blocks.md): re-answer, tag, rate, delete, merge, Merge repeats, Unmerge, joined rows, Undo, filling untracked time.
- [bar.md](bar.md): the bar's cells, percent, colours, minimize, hotkey.
- [goal-and-scores.md](goal-and-scores.md): productive time, work, day score, the goal, Sunday rest, streak, efficiency.
- [today.md](today.md), [review.md](review.md), [week-and-month.md](week-and-month.md), [visualizer.md](visualizer.md): the dashboard pages.
- [activity-and-rules.md](activity-and-rules.md): capture, browsers, never-tracked apps, categories, the Rules page, To sort, the nudge.
- [gadget.md](gadget.md): the "How I'll improve" gadget.
- [mac.md](mac.md): what the Mac version has and lacks.
- [settings.md](settings.md): every Settings card and row, in order, with its key.
- [export.md](export.md): the Excel and CSV export.
- [data-and-safety.md](data-and-safety.md): the data folder, backups and restore, the error log, the old-data conversion.
- [look.md](look.md): theme, font, glass, colours, durations, icon.

## Superseded
Decisions whose content no longer holds anywhere, each with what replaced it. A P number is either cited by a page or listed here.

- P2 → P58, P59: no always-on sessions; nothing starts by itself unless Track from startup is on.
- P3 → P58, P66: no session kinds; blocks have tags.
- P4 → P58: no planned sessions to count up or down.
- P5 → P58: no time-up ring or overtime; blocks just end.
- P6 → P58, P61: away time isn't cut out or classified; it's a hint in the prompt.
- P8 → P58: no check-ins.
- P9 → P58, P65: answers are free text; projects are gone.
- P17 → P58: no pause or resume.
- P18 → P61: away never interrupts anything, breaks included.
- P19 → P61: nothing is interrupted, so nothing resumes.
- P21 → P60: unanswered blocks are leftovers; there's no `Unknown`.
- P31 → P50: the bar is the only widget.
- P32 → P59: Start outside work hours runs until Stop instead of extending the day.
- P33 → P61, P76: away doesn't cross days; sleep and shutdowns are handled by the loop rules.
- P34 → P58: no timed sessions.
- P37 → P60, P117: leftovers are unanswered work blocks; a review isn't completed.
- P45 → P55: Today is core first.
- P47 → P49, P63: P49's content-sized cells replaced the fixed slots, and the bar has no block label to wrap.
- P48 → P58: no check-in clock.
- P51 → P58: no check-ins.
- P54 → P64, P73: a merge keeps the earliest block, and only neighbours merge.
- P96 → P117: there's no Complete review, so no Reviewed chip.
