#!/bin/sh
set -eu
root="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
out="${1:-$root/dist}"
mkdir -p "$out"
out="$(CDPATH= cd -- "$out" && pwd)"
cache="${CLOUDARC_CACHE:-$root/.cache}"
archive=electron-v45.6.1-linux-x64.zip
expected=c0970f342bf3d1483195437015f1bb0d319478f6c3d210d538ed21e4222f6a3c
mkdir -p "$cache"
if [ ! -f "$cache/$archive" ]; then
  curl -fL --retry 2 "https://github.com/electron/electron/releases/download/v45.6.1/$archive" -o "$cache/$archive.part"
  mv "$cache/$archive.part" "$cache/$archive"
fi
printf '%s  %s\n' "$expected" "$cache/$archive" | sha256sum -c -
version="$(node -p 'require(process.argv[1]).version' "$root/package.json")"
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
package="CloudArc-$version-linux-x64"
mkdir -p "$stage/$package/runtime"
unzip -oq "$cache/$archive" -d "$stage/$package/runtime"
cp -R "$root/app" "$root/assets" "$root/package.json" "$root/CloudArc" "$root/README.md" "$root/LICENSE" "$root/UPSTREAM-LICENSE" "$stage/$package/"
chmod +x "$stage/$package/CloudArc"
tar -C "$stage" -czf "$out/$package.tar.gz" "$package"
