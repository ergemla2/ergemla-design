#!/usr/bin/env bash
# Build ./public for Vercel.
# Every file listed in files.txt (plus the shots in shots.json) ends up in the site. A file committed to this
# repo is used as-is; anything not committed is copied from the current live
# site. Any failed download fails the build, so production is never replaced
# by a broken deployment.
set -euo pipefail
SRC="${ASSET_ORIGIN:-https://ergemla-design.vercel.app}"
rm -rf public && mkdir -p public
# 1) committed site files
find . -type f -not -path './.git/*' -not -path './public/*' -not -path './scripts/*' -not -path './patches/*' -not -path './b64/*' -not -path './node_modules/*' \
  | sed 's|^\./||' | grep -vE '^(files\.txt|remote\.txt|vercel\.json|\.gitignore|README\.md|\.vercel/.*)$' \
  | while read -r f; do mkdir -p "public/$(dirname "$f")"; cp "$f" "public/$f"; done || true
# 2) everything else from the live site
fetch() {
  f="$1"; [ -s "public/$f" ] && return 0
  mkdir -p "public/$(dirname "$f")"
  curl -fsSL --retry 3 --retry-delay 2 -o "public/$f" "$SRC/$f"
}
export -f fetch; export SRC
grep -v '^\s*$' files.txt | xargs -P 16 -I{} bash -c 'fetch "$@"' _ {}
# 2a) binary assets kept in the repo as base64 text (b64/<path>.b64 -> public/<path>)
if [ -d b64 ]; then
  find b64 -type f -name '*.b64' | while read -r f; do o="public/${f#b64/}"; o="${o%.b64}"; mkdir -p "$(dirname "$o")"; base64 -d "$f" > "$o"; done
  # bigger files are split into parts (<file>.b64.p0, .p1, ...): joined in order, then decoded
  find b64 -type f -name '*.b64.p[0-9]*' | sed 's/\.p[0-9]*$//' | sort -u | while read -r f; do o="public/${f#b64/}"; o="${o%.b64}"; mkdir -p "$(dirname "$o")"; cat $(ls "$f".p* | sort -V) | base64 -d > "$o"; done
fi
# 2b) images still hosted on the Framer site (remote.txt: "local/path url" per line)
if [ -f remote.txt ]; then
  while read -r f u; do
    [ -z "${f:-}" ] && continue; [ -s "public/$f" ] && continue
    mkdir -p "public/$(dirname "$f")"; curl -fsSL --retry 3 --retry-delay 2 -o "public/$f" "$u"
  done < remote.txt
fi
# 3) Dribbble shots listed in shots.json
grep -o '"f": *"[^"]*"' public/shots.json | sed 's/.*"\([^"]*\)"$/\1/' | xargs -P 16 -I{} bash -c 'fetch "$@"' _ {}
# 4) small idempotent fixes on top (scripts/patches.sh)
bash scripts/patches.sh
echo "Built $(find public -type f | wc -l) files"
