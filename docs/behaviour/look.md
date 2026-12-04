# Look

Up to date with: P117

The user-facing choices about how Spyder looks. `design/DESIGN.md` owns the tokens, sizes and anatomy; this page only says what the user can change and what's fixed.

## Theme and font
- **Theme:** Light, Dark or System (follows Windows' app theme), default System. It covers every window and applies live (P57).
- **Font:** System (Segoe UI) or Atkinson Hyperlegible Next, applied live to every window. The font isn't bundled: Spyder uses the copy installed in Windows and falls back to Segoe UI (P78).

## Glass and style
- The dashboard is dense and neutral, with one accent colour and colour only where it carries meaning (P56).
- The dashboard window is Windows 11 acrylic glass with no title bar. The page sits on a floating rounded card (P87).
- The glass frame (the sidebar and the edge around the card) is tinted in the sidebar colour: charcoal in dark, frost in light. Settings → Look → **Glass tint** sets its strength, 0 % (clear) to 100 % (solid), default 55 % (P89, P90).
- The prompt has the same tinted glass frame with a near-solid card inside (P92). The gadget is tinted glass too (P107).
- Glass shows only on the focused window; unfocused, Windows paints a flat colour. The bar stays solid (P87).
- Short motion (page fade-in, tile lift, the sliding sidebar pill) is off when Windows animations are off (P87).

## Colours
- **Accent colour** (Settings → Look, default Spyder purple): buttons, selection, toggles, the now line and Productive on the bar, live in every window. One pick serves both themes, and text on it turns dark on a light pick (P93).
- **Tag colours:** Work green `#3fb27f`, Gym orange `#e8853d`, Food pink `#d9669b`, Game red `#e05252`, Sleep beige `#e8dcc4`, each picked in Settings → Look. Breaks stay blue-grey, and blocks not accounted for stay grey (P67, P74, P106, P114).
- **Productive is green**, the same green as goal met, everywhere it shows (P81).
- **App colours:** each app or site has one colour across the dashboard (P79, P81):
  - an automatic one, fixed by its name, from 8 colours (colours repeat across apps);
  - or the user's pick, made from the timeline legend, the Apps & sites square or Settings → Look → App colours, kept for good;
  - `Reset` returns an app to its automatic colour;
  - a run's name is drawn in light ink on a dark pick.

## Numbers
- Every duration on screen reads `1h 26m` (`45m`, `0m` under a minute). Timers keep `mm:ss`; only exported files use `h:mm` (P102).

## Icon
- The app, installer and tray icon is a spider web, from `resources/icon.png` (P91).
- The sidebar shows the same icon beside "Spyder". It doesn't follow the accent colour (P94).
