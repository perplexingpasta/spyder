# The Mac version is the same code with activity capture switched off

**Status:** proposed (2026-12-11, grilling session with the user). It becomes accepted once phase 4 of `docs/MAC-PLAN.md` passes on the friend's Mac.

P1 made Spyder Windows-only. A friend of the user wants Spyder's core on her MacBook: the loop, blocks, accounting for them and the dashboard. Spyder therefore gets a **Mac version** (`CONTEXT.md`, P121). It's built from this same repo. One flag in the main process, **Mac mode**, turns off every part that can't work on a Mac or would always be empty there:

- **No activity capture.** The tracker never starts, so there are no activity rows, no categories, no To sort, no nudge and no app or site charts. The Rules page and those sections are hidden. Nothing in `src/core/` changes: with no activity there's no distraction, so productive time equals work time by the existing rules.
- **No gadget** (its desktop trick is Windows-only, ADR-0012) and **no `UrlHelper.exe`** (ADR-0008).
- Windows-only window touches (app ID, acrylic glass, sending the bar behind other windows, the focus handover of P71) are skipped on a real Mac.

Mac mode is on when the app runs on macOS. A debug-only switch (`SPYDER_FAKE_MAC=1` with `SPYDER_DEBUG=1`) turns it on under Windows, so the Windows e2e suite tests the Mac version's features without a Mac. What only a real Mac can show (title bar, Dock, menu bar icon, packaging) is checked by a short e2e on a GitHub-hosted Mac and by one manual session.

The Mac app is built on request by a GitHub Actions workflow on a hosted Mac. It's unsigned (ad-hoc signed only, with hardened runtime off) and universal (Intel and Apple chips). Before anything is published, the workflow installs the packaged app and runs the Mac e2e spec against it on an Apple-chip Mac and on an Intel Mac. It's published in one fixed GitHub Release, `mac-latest`, which is never marked "Latest", so the README's Windows download link keeps serving the Windows installer. One link always downloads the newest `Spyder-mac.dmg`, and a one-line Terminal install script (`scripts/install-mac.sh`) installs or updates it without the Gatekeeper warning a browser download gets.

Electron 44 and newer need macOS 13 (Ventura), but the friend's MacBook Air (2017) stops at macOS 12 Monterey. So the Mac version is built on Electron 43, the last that supports Monterey, while Windows stays on the newer Electron in `package.json` (P122). Electron 43 gets no fixes after about January 2027; Monterey itself has had none from Apple since 2024. Spyder makes no network requests and shows only its own pages, which keeps that exposure small.

## Considered options
- **A separate, trimmed copy for the Mac.** Rejected by the user: it drifts from the Windows app, and every fix would have to be made twice.
- **Activity capture on the Mac too** (app names via `@miniben90/x-win`, which supports macOS). Rejected by the user: the friend wants time accountability only. It would also need the Mac's Screen Recording permission, Mac app lists in the default rules and a Mac answer to Chrome sites.
- **Hiding more than the always-empty parts** (only the loop, prompt and Today). Rejected by the user: hiding pages that already work costs code, not saves it.
- **Signing and notarizing** ($99 a year Apple developer account). Rejected by the user: some install friction per version is acceptable for one friend. Automatic updates would need it, so there are none.
- **Marking each Mac build as the repo's "Latest" release.** Rejected by Claude on review: the README's Windows link (`releases/latest`) would then serve the Mac file.
- **A native Swift app or Tauri for her Mac** (P122). Rejected by the user: a rewrite or a second codebase, and no safer on an unpatched Monterey.
- **Building on the friend's Mac by hand.** Rejected by the user in favour of the workflow: nothing to install on her Mac.

## Consequences
- P1's "Windows-only" now means "built for Windows first": Windows is where the full suite runs and where features are designed. A feature that needs activity is simply absent on the Mac.
- Any new feature that reads activity must be hidden in Mac mode too, or it shows empty on the Mac. The Mac e2e spec (`tests/e2e/mac.spec.ts`) is where that's checked.
- `@miniben90/x-win` and `UrlHelper.exe` are left out of the Mac package.
- The friend's data lives only on her Mac (`~/Library/Application Support/Spyder`). Nothing is shared with the user's PC.
- Each new Mac version means pressing the workflow's button. She then runs the same Terminal line again; her data stays.
- Windows-only Electron calls (`setAppUserModelId`, `setTitleBarOverlay`, acrylic) must stay behind a Windows check, or the Mac app fails at start-up or on a theme change.
- The Mac app runs on an older Electron (43) than Windows (P122). An Electron feature newer than 43 breaks only the Mac app; the Build Mac app workflow type-checks and tests on Electron 43, so it fails there first. When she has macOS 13 or newer, `npm run mac:electron` goes and the Mac build follows Windows again.
