#!/usr/bin/env bash
# Small, idempotent fixes applied to the built site in ./public.
# Each one checks whether it is already there, so it is safe on every build.
set -euo pipefail
cd public

# 2026-11-30 · Works colour fills the screen when the mobile toolbar hides
grep -q 'works-lvh-fix' v3.css || cat ../patches/works-lvh.css >> v3.css
sed -i 's/const st = worksScene\.style;/const st = worksSticky.style;/; s/worksScene\.style\.setProperty("--cover"/worksSticky.style.setProperty("--cover"/' v3.js
grep -q 'const st = worksSticky.style;' v3.js
grep -q 'worksSticky.style.setProperty("--cover"' v3.js

echo "Patches applied"
