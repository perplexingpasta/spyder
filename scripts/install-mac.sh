#!/usr/bin/env bash
# Installs or updates Spyder on a Mac (P121, C18). Run it from Terminal:
#   curl -fsSL https://raw.githubusercontent.com/perplexingpasta/spyder/main/scripts/install-mac.sh | bash
# A curl download carries no quarantine flag, so macOS doesn't stop the app. Your data folder is never touched.
# SPYDER_DMG=<file> installs a local disk image instead of downloading (the Build Mac app workflow).
# SPYDER_NO_OPEN=1 doesn't open Spyder at the end.
set -euo pipefail

DMG_URL=https://github.com/perplexingpasta/spyder/releases/download/mac-latest/Spyder-mac.dmg
APP=/Applications/Spyder.app

if [ "$(uname -s)" != "Darwin" ]; then
  echo "This installs the Mac version of Spyder. Run it on a Mac." >&2
  exit 1
fi
version=$(sw_vers -productVersion)
if [ "${version%%.*}" -lt 13 ]; then
  echo "Spyder needs macOS 13 (Ventura) or newer. This Mac has macOS $version, so nothing was installed." >&2
  exit 1
fi

TMP=$(mktemp -d)
MNT="$TMP/mnt"
cleanup() {
  if [ -d "$MNT" ]; then hdiutil detach "$MNT" -quiet >/dev/null 2>&1 || true; fi
  rm -rf "$TMP"
}
trap cleanup EXIT

if pgrep -x Spyder >/dev/null 2>&1; then
  echo "Closing Spyder..."
  osascript -e 'quit app "Spyder"' >/dev/null 2>&1 || true
  for _ in $(seq 1 10); do
    pgrep -x Spyder >/dev/null 2>&1 || break
    sleep 1
  done
fi

if [ -n "${SPYDER_DMG:-}" ]; then
  DMG=$SPYDER_DMG
  echo "Using $DMG"
else
  DMG="$TMP/Spyder-mac.dmg"
  echo "Downloading the newest Spyder..."
  curl -fL --retry 3 -o "$DMG" "$DMG_URL"
fi

echo "Copying Spyder into Applications..."
mkdir -p "$MNT"
hdiutil attach "$DMG" -nobrowse -readonly -mountpoint "$MNT" -quiet
rm -rf "$APP"
ditto "$MNT/Spyder.app" "$APP"
hdiutil detach "$MNT" -quiet
rmdir "$MNT"

xattr -dr com.apple.quarantine "$APP" 2>/dev/null || true

if [ "${SPYDER_NO_OPEN:-}" != "1" ]; then
  echo "Opening Spyder..."
  open "$APP"
fi
echo "Spyder is installed. Your data is kept."
