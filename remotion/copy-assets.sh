#!/bin/sh
# Copies the Passwordy icon, font and screenshots from a pass-app checkout into public/ (not committed).
# Usage: sh copy-assets.sh [path-to-pass-app]
set -e
cd "$(dirname "$0")"
SRC="${1:-../../pass-app}"
mkdir -p public/passwordy
cp "$SRC"/store/screenshots/iphone/ar/*.png public/passwordy/
cp "$SRC"/assets/icon/icon.png "$SRC"/assets/icon/icon_foreground.png "$SRC"/assets/fonts/*.ttf public/passwordy/
