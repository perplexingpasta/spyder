# The "How I'll improve" gadget

Up to date with: P120

A second small window that lives on the desktop and holds the user's improvements. It's not a widget: it's never above an app, it stays visible on Show desktop (Win+D), and clicking it never leaves it over an app (P107, ADR-0012).

## Rows
- A row has a checkbox at the far left, the text (it wraps; Enter never adds a line break, a pasted one becomes a space), and the row's date at the far right (`Nov 26`, with the year only when it isn't this year). The date is its review's day, or the day it was written on the gadget (P107).
- **Order:** fresh rows newest date first. Ticked rows show struck through below them, most recently ticked first, and stay until removed. Unticking puts a row back in its date place (P107).
- **Adding:** `+` in the header adds an empty row at the top, dated today, with the cursor in it. Enter saves it and opens another. Esc, or clicking away while it's empty, discards it (P107).
- **Editing:** click a row's text. Enter or clicking away saves; Esc cancels; emptying it removes the row (P107).
- **Removing:** an × on hover removes a row, with Undo for 5 s. `Clear ticked` in the header removes every ticked row after a confirm (P107).
- **Colour labels:** right-click a row, or its hover dot, for red, orange, yellow, green, blue, purple or none. The whole row gets a soft tint, dimmed once ticked (P107).

## Where rows come from
- Rows are independent copies: editing or removing one never touches a review, and the reverse (P107).
- Every improvement saved from the Review page or the midnight card is added by itself (P107).
- `Import` opens a picker of past days with improvements, newest first, with a checkbox per improvement and an `All` per day. Ones already on the gadget show `added` (P107).
- An improvement is already on the gadget when a row has the same date and text, ignoring case and spaces. So re-saving a day adds only its new or reworded improvements, and a removed row can be imported again but isn't added back by itself (P107).
- Gadget rows aren't exported (P107).

## The window
- Smoke-tinted acrylic glass like the prompt (P107; [look.md](look.md)).
- A header with `How I'll improve`, `+`, `Import`, `Clear ticked` (only with ticked rows) and minimize. Drag it by the header (P107).
- Resizable. It starts at 340 × 420 at the desktop's top right, and its size and place are remembered (`gadgetBounds`). Rows scroll inside (P107).
- **Minimize** sends it to the tray, and it stays hidden across restarts (`gadgetHidden`) until the tray's `Show How I'll improve` (P107).
- Settings → Goal → **How I'll improve gadget** (`gadget`, on by default). Off hides it and drops the tray item, but improvements keep being added (P107).
