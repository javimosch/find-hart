#!/bin/sh
# Build ./find-hart. Needs machin, zig, rg, and libwebkit2gtk-4.1-dev.
set -eu
cd "$(dirname "$0")"
mkdir -p build
machin encode src/client.src > build/client.mfl
machin build build/client.mfl --target wasm -o build/app.wasm
python3 -I - <<'P'
import base64
out = []
for name, path in (("asset_html", "web/index.html"), ("asset_js", "web/host.js"), ("asset_wasm", "build/app.wasm")):
    data = base64.b64encode(open(path, "rb").read()).decode()
    out.append('func %s() (s) { s = "%s" }\n' % (name, data))
open("build/assets.src", "w").write("\n".join(out))
P
machin encode vend/machweb.src src/config.src src/sync.src src/search.src src/act.src src/app.src build/assets.src > build/app.mfl
args=""
for f in $(pkg-config --cflags webkit2gtk-4.1); do args="$args --cflags $f"; done
for f in $(pkg-config --libs webkit2gtk-4.1); do args="$args --ldflags $f"; done
machin build build/app.mfl --cflags "-I$PWD/include" $args -o find-hart
