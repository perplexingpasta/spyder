# Behaviour pages own current behaviour; the decision log owns the why

**Status:** proposed (2026-11-29). It becomes accepted when phase 5 of `docs/plans/reliability-and-docs.md` lands: the pages exist, `npm run check:docs` passes in CI, and AGENTS.md points to them.

`docs/product-decisions.md` records every settled decision with its reasons, and a later decision amends an earlier one by number. By P111 the log held 111 rows, 38 of them amending older ones. To learn how one part works today, a reader has to follow a chain (the bar: P43 → P46 → P47 → P49 → P50 → P63 → P82 → P83) and work out what's left standing. Agents read about 225 KB of docs before a change, and a missed amendment means building on a rule that no longer holds.

So current behaviour gets its own home: **`docs/behaviour/`**, one page per area (the loop and blocks, the prompt, editing blocks, the bar, goal and scores, each dashboard page, activity and rules, the gadget, settings, export, data and safety). A page says how Spyder behaves **now**, with UI labels and settings keys exactly as in the code. Each fact cites the decisions it comes from, e.g. `(P59, P76)`. A page holds no history.

## Rules
- **The pages win** over `docs/product-decisions.md` for what Spyder does. The log stays the record of *why* and of what was rejected. It's still append-only, and each new decision still gets a P number.
- **Same commit:** a new or changed decision adds its P row and updates the pages it affects. Each page carries `Up to date with: P<n>`.
- **If a page and the log disagree,** stop and ask the user. Don't pick one.
- `design/DESIGN.md` still owns the look. `CONTEXT.md` still owns the terms. Pages link to them instead of repeating them.
- `npm run check:docs` (`scripts/check-docs.ts`) runs in CI. It fails when:
  - a P number is neither cited by a page nor listed as superseded in `docs/behaviour/README.md`;
  - a page cites a P number that doesn't exist;
  - a page's `Up to date with` is behind the newest P number.

## Considered options
- **Keep the log as the only source** and summarise it on the side. Rejected by the user (2026-11-29). A summary that can lag gets ignored, and the chains stay.
- **Rewrite old rows in place** to say what holds now. Rejected: the reasons and the rejected alternatives at each step would be lost, and so would the record of who decided what and when.

## Consequences
- Each behaviour change costs one more edit (the page), and the check script enforces it.
- Agents read the page for the area they're changing, plus the decisions it cites, instead of the whole log.
- `SPYDER_PLAN.md` stays as it is: the original spec, overridden by later decisions as before.
