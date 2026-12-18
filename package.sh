#!/bin/sh
# Build the release assets into dist/.
set -eu
cd "$(dirname "$0")"
./build.sh
stage=$(mktemp -d)
mkdir -p "$stage/find-hart" dist
cp find-hart docs/icon.svg find-hart.desktop.in LICENSE "$stage/find-hart/"
strip "$stage/find-hart/find-hart"
tar -C "$stage" -czf dist/find-hart-linux-x86_64.tar.gz find-hart
cp get.sh dist/
(cd dist && sha256sum find-hart-linux-x86_64.tar.gz get.sh > SHA256SUMS)
ls -l dist
