# Activity, rules and the nudge

Up to date with: P122

What Spyder records about the apps and sites in front of the user, and how it sorts them. Capture's internals are in `SPYDER_PLAN.md` §9 and ADR-0007 and ADR-0008.

## Capture
- The foreground app is sampled every `sampleIntervalSec` (2 s by default; Settings → Tracking → **Sample the active window every**), whether or not the loop runs. Activity outside work hours is recorded and shown apart (P10).
- **Browsers** (no extensions, ADR-0007):
  - Chrome's site comes from its address bar (P15);
  - Firefox's site comes from the window title, through title patterns. A title ending in `YouTube` counts as youtube.com (P15, P35);
  - **Zen Browser** counts as Firefox, from titles ending ` — Zen Browser`. Unmatched pages show as `Zen: <title>` (P69).
- **Private browsing** is recorded without its site and can't be re-categorized (P36).
- **Never tracked:** `spyder.exe`, `electron.exe` and the Windows shell overlays (`ScreenClippingHost`, `LockApp`, `SearchHost`, `StartMenuExperienceHost`, `ShellExperienceHost`). The previous app's row ends when one takes focus, and reports skip any such rows already stored (P44).
- Spyder remembers each program's latest full path (`app_paths`), so Apps & sites can show its icon (P102).

## Categories
- Every app or site is **Productive**, **Neutral**, **Distracting** or **Uncategorized**. A default rule list makes it useful on day one, and the user's own rules override it. There's no AI (P1, P12).
- Categories and Firefox sites are worked out when reports are read, not stored. A rule or title pattern added later re-labels past activity (P12, P39; ADR-0005).
- A row that mixes categories (youtube.com with one video matched as productive by a title rule) shows the category with the most time. The totals still count each part exactly (P36).
- Picking a category from a row (Today's or Week's Apps & sites, To sort or the prompt) makes the user's rule for that row's key (P36, P70):
  - a domain rule for a site;
  - an app rule for an app;
  - a title rule for an unmatched Firefox page.

## The Rules page
Three tabs: `Rules`, `Title patterns`, `To sort`.
- **Rules:** categorization rules, filterable. Default rules are read-only. Changing a default rule's category makes a user rule, and deleting that user rule brings the default back (P39).
- **Title patterns:** Firefox title text mapped to a domain. Default patterns are read-only (P39).
- **To sort:** everything used 3 min or more, over all time, that no rule of the user's decides, most time first (P70):
  - rows that only a default rule labels carry the `default` chip, with the current category outlined;
  - picking a category makes the user's own rule, so confirming a default counts too and the row isn't asked about again;
  - rows no rule can change (private browsing, a browser page with no site) are never listed;
  - the prompt asks about up to 3 of the same rows ([prompt.md](prompt.md)).

## The distraction nudge
- During a running block, 5 continuous minutes on Distracting apps or sites (`nudgeAfterSec`) turns the bar red and shows a Windows toast. It repeats every 5 min (`nudgeRepeatSec`) while you stay distracted, and each nudge is stored and listed under Today's Distractions. Nothing is blocked (P13).
- The count resets only after 60 s continuous away from Distracting things (`nudgeResetSec`), so a quick tab switch doesn't reset it (P14).
- All three are in Settings → Blocks & nudges ([settings.md](settings.md)).
