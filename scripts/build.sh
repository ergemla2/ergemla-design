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
    # a PNG that already arrived as WebP (files.txt, from the live site) needs no fresh download
    case "$f" in *.png) [ -s "public/${f%.png}.webp" ] && continue;; esac
    mkdir -p "public/$(dirname "$f")"; curl -fsSL --retry 3 --retry-delay 2 -o "public/$f" "$u"
  done < remote.txt
fi
# 2c) Figma exports arrive as PNG: turn them into WebP (max 2400px wide) with sharp
if compgen -G "public/rollpop/*.png" >/dev/null || compgen -G "public/igaming/s3/*.png" >/dev/null || compgen -G "public/rp2/*.png" >/dev/null || compgen -G "public/pn2/*.png" >/dev/null; then
  (mkdir -p /tmp/sharp && cd /tmp/sharp && npm init -y >/dev/null 2>&1 && npm install sharp@0.33.5 --no-audit --no-fund --silent >/dev/null)
  NODE_PATH=/tmp/sharp/node_modules node -e '
    const sharp = require("sharp"), fs = require("fs"), path = require("path");
    (async () => { for (const dir of ["public/rollpop", "public/igaming/s3", "public/rp2", "public/pn2"]) { if (!fs.existsSync(dir)) continue; for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".png"))) {
      const src = path.join(dir, f), out = src.replace(/\.png$/, ".webp");
      await sharp(src, { limitInputPixels: false }).resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(out);
      fs.unlinkSync(src); console.log("webp", out);
    } } })().catch((e) => { console.error(e); process.exit(1); });'
fi
# 2d) share images (public/og/<page>.jpg, 1200x630) drawn with the site fonts; a failure here only costs the previews
( mkdir -p /tmp/og && cd /tmp/og && npm init -y >/dev/null 2>&1 \
  && npm install sharp@0.33.5 opentype.js@1.3.4 @fontsource/stack-sans-headline@5.3.0 @fontsource/stack-sans-text@5.3.0 --no-audit --no-fund --silent >/dev/null ) \
  && NODE_PATH=/tmp/og/node_modules node scripts/og.js public /tmp/og || echo "og: share images skipped"
# 2e) the full-screen About photos, 2560px wide: from the live site once they are there, the first time from the
#     Figma originals; if neither answers the page keeps the small PNGs
big() {
  o="public/assets/$1-xl.webp"; [ -s "$o" ] && return 0
  curl -fsSL --retry 2 -o "$o" "$SRC/assets/$1-xl.webp" 2>/dev/null && return 0; rm -f "$o"
  curl -fsSL --retry 3 -o "/tmp/og/$1.png" "$2" && NODE_PATH=/tmp/og/node_modules node -e 'require("sharp")(process.argv[1]).resize({ width: 2560 }).webp({ quality: 84, effort: 5 }).toFile(process.argv[2]).catch((e) => { console.error(e); process.exit(1); })' "/tmp/og/$1.png" "$o" || { rm -f "$o"; echo "about: $1 large photo skipped"; }
}
big about-lit "https://www.figma.com/api/mcp/asset/6b2f2830-ade7-4e9a-927a-62df8b128fb4"
big about-dark "https://www.figma.com/api/mcp/asset/11f379cc-0154-4439-811e-ef0e0d6c0e03"
# 3) Dribbble shots listed in shots.json
grep -o '"f": *"[^"]*"' public/shots.json | sed 's/.*"\([^"]*\)"$/\1/' | xargs -P 16 -I{} bash -c 'fetch "$@"' _ {}
# 4) small idempotent fixes on top (scripts/patches.sh)
bash scripts/patches.sh
# 5) titles, descriptions and share tags for every page (scripts/pages.json)
node patches/copy.js
node patches/meta.js
# 6) one "Next project" block on every case study (cs-next.css)
node patches/next-unify.js
# 7) hero v2 + full menu on the home page
node patches/hero-v2.js
# 7a) one header on every page: white bar + full-screen menu
node patches/bar.js
# 7b) works section v2: title, label and the pinned cards
node patches/works-v2.js
# 7c) about: the sharp full-screen photos
node patches/about-full.js
# 7d) loader v3: the work as giant pixels closing in on the hero's first card
node patches/loader-v3.js
# 7e) awards v2: six medals on the word
node patches/awards.js
# 7f) page transition: bars
node patches/pt.js
# 8) one ground colour everywhere (hero grey)
node patches/palette.js
echo "Built $(find public -type f | wc -l) files"
