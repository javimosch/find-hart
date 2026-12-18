#!/bin/sh
# Install the latest find-hart release for the current user. No sudo.
#   curl -fsSL https://github.com/javimosch/find-hart/releases/latest/download/get.sh | sh
# FAS_BASE_URL overrides where the assets come from.
set -eu

main() {
    base=${FAS_BASE_URL:-https://github.com/javimosch/find-hart/releases/latest/download}
    tarball=find-hart-linux-x86_64.tar.gz
    [ "$(uname -sm)" = "Linux x86_64" ] || { echo "error: only Linux x86_64 is published; build from source" >&2; exit 2; }

    tmp=$(mktemp -d)
    trap 'rm -rf "$tmp"' EXIT
    curl -fsSL "$base/$tarball" -o "$tmp/$tarball"
    curl -fsSL "$base/SHA256SUMS" -o "$tmp/SHA256SUMS"
    (cd "$tmp" && grep " $tarball\$" SHA256SUMS | sha256sum -c - >/dev/null) || { echo "error: checksum mismatch" >&2; exit 3; }
    tar -C "$tmp" -xzf "$tmp/$tarball"
    src=$tmp/find-hart

    missing=$(ldd "$src/find-hart" 2>&1 | grep -E 'not found' || true)
    if [ -n "$missing" ] || ! command -v rg >/dev/null 2>&1; then
        echo "error: missing system packages. On Debian/Ubuntu run:" >&2
        echo "  sudo apt install ripgrep libwebkit2gtk-4.1-0 libgtk-3-0 libsqlite3-0" >&2
        [ -z "$missing" ] || echo "$missing" >&2
        exit 4
    fi

    bin=$HOME/.local/bin/find-hart
    icon=$HOME/.local/share/icons/hicolor/scalable/apps/find-hart.svg
    entry=$HOME/.local/share/applications/find-hart.desktop
    mkdir -p "$(dirname "$bin")" "$(dirname "$icon")" "$(dirname "$entry")"
    install -m 755 "$src/find-hart" "$bin"
    cp "$src/icon.svg" "$icon"
    sed -e "s|@BIN@|$bin|" -e "s|@ICON@|$icon|" "$src/find-hart.desktop.in" > "$entry"

    desktop=$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")
    if [ -d "$desktop" ] && [ "$desktop" != "$HOME" ]; then
        install -m 755 "$entry" "$desktop/find-hart.desktop"
        gio set "$desktop/find-hart.desktop" metadata::trusted true 2>/dev/null || true
    fi
    echo "installed find-hart $("$bin" --version) to $bin"
}

main "$@"
