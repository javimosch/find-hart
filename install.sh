#!/bin/sh
# Build, install to ~/.local/bin, and add menu + desktop shortcuts.
set -eu
cd "$(dirname "$0")"
./build.sh
mkdir -p "$HOME/.local/bin" "$HOME/.local/share/applications"
install -m 755 find-hart "$HOME/.local/bin/find-hart"
entry="$HOME/.local/share/applications/find-hart.desktop"
icon="$HOME/.local/share/icons/hicolor/scalable/apps/find-hart.svg"
mkdir -p "$(dirname "$icon")"
cp docs/icon.svg "$icon"
sed -e "s|@BIN@|$HOME/.local/bin/find-hart|" -e "s|@ICON@|$icon|" find-hart.desktop.in > "$entry"
desktop=$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")
install -m 755 "$entry" "$desktop/find-hart.desktop"
# GNOME only launches desktop icons marked as trusted
gio set "$desktop/find-hart.desktop" metadata::trusted true 2>/dev/null || true
echo "installed: $desktop/find-hart.desktop"
