#!/usr/bin/env bash
# The Mac app icon (P121, C14): build/icon.icns from resources/icon.png, on a Mac (sips + iconutil).
# electron-builder refuses a PNG under 512 px for a Mac, and no bigger source exists; an .icns up to 256 px is accepted.
set -euo pipefail

cd "$(dirname "$0")/.."
SRC=resources/icon.png
SET=build/icon.iconset
rm -rf "$SET" build/icon.icns
mkdir -p "$SET"

# Apple's file names, each with its pixel size.
for pair in \
  icon_16x16.png:16 \
  icon_16x16@2x.png:32 \
  icon_32x32.png:32 \
  icon_32x32@2x.png:64 \
  icon_128x128.png:128 \
  icon_128x128@2x.png:256 \
  icon_256x256.png:256; do
  name=${pair%%:*}
  px=${pair##*:}
  sips -z "$px" "$px" "$SRC" --out "$SET/$name" >/dev/null
done

iconutil -c icns "$SET" -o build/icon.icns
echo "build/icon.icns made"
