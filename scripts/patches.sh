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

# 2026-11-30 · hero belt: upper end blurs like the lower end (node script, idempotent)
(cd .. && node patches/belt-blur.js)

# 2026-12-01 · footer palette (appended once to v3.css)
grep -q 'footer-v2' v3.css || cat ../patches/footer2.css >> v3.css

# 2026-12-01 · loader v2 markup + stylesheet in index.html (node, idempotent)
(cd .. && node patches/loader-v2.js)

# 2026-11-30 · Playground link becomes iGaming (side nav + burger menu)
for h in *.html; do
  sed -i -E \
    -e 's#href="playground.html" data-sec="playground"><span>PLAYGROUND</span>#href="igaming.html" data-sec="igaming"><span>IGAMING</span>#g' \
    -e 's#href="playground.html"([^>]*)><span class="mrow__n">03</span><span class="mrow__w"><span>Playground</span>#href="igaming.html"\1><span class="mrow__n">03</span><span class="mrow__w"><span>iGaming</span>#g' \
    -e 's#href="igaming.html" aria-current="page"#href="igaming.html"#g' "$h"
done
sed -i 's#href="igaming.html" style="--i:2"#href="igaming.html" aria-current="page" style="--i:2"#' igaming.html
grep -q 'href="igaming.html"' index.html

# 2026-12-03 · About gets its own page; home awards label reads "Awards"
for h in *.html; do sed -i 's#href="index.html\#about"#href="about.html"#g' "$h"; done
sed -i -e 's#<a href="\#about" data-sec="about">#<a href="about.html" data-sec="about">#' \
  -e 's#class="mrow" href="\#about"#class="mrow" href="about.html"#' \
  -e 's#class="link-btn about__btn" href="\#works"#class="link-btn about__btn" href="about.html"#' \
  -e 's#<span>Recognition</span><span>(03)</span>#<span>Awards</span><span>(03)</span>#' index.html
grep -q 'href="about.html" data-sec="about"' index.html

# 2026-12-03 · footer v3 on every page (markup swap + footer3.css/js links)
(cd .. && node patches/footer3-swap.js)

# 2026-12-03 · real social links in the menus and any leftover placeholders
for h in *.html; do
  sed -i -E \
    -e 's#<a href="[^"]*">Behance</a>#<a href="https://www.behance.net/ergemla" target="_blank" rel="noopener">Behance</a>#g' \
    -e 's#<a href="[^"]*">Dribbble</a>#<a href="https://dribbble.com/ergemla" target="_blank" rel="noopener">Dribbble</a>#g' \
    -e 's#<a href="[^"]*">LinkedIn</a>#<a href="https://www.linkedin.com/in/ergemla/" target="_blank" rel="noopener">LinkedIn</a>#g' \
    -e 's#<a href="[^"]*">Instagram</a>#<a href="https://www.instagram.com/ergemla/" target="_blank" rel="noopener">Instagram</a>#g' "$h"
done

# 2026-12-03 · hero text no longer waits on every web font (footer fonts load late); the logo waits for the loader to clear
sed -i 's#const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();#const fontsReady = Promise.race([document.fonts \&\& document.fonts.ready ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 700))]);#' reveal.js
grep -q 'setTimeout(r, 700)' reveal.js
sed -i 's#data-reveal-delay="0.55"#data-reveal-delay="0.2"#g' index.html
grep -q 'loader-logo-fix' loader2.css || cat >> loader2.css <<'CSS'
/* loader-logo-fix: the site logo waits until the loader has cleared, so it never sits on the loader's own label */
html.is-loading .logo, html.is-loading .burger { visibility: hidden !important; }
CSS

# 2026-12-03 · Works gets its own page (works.html): menus, side nav and footer link to it
for h in *.html; do
  sed -i -e 's#href="index.html\#works"#href="works.html"#g' -e 's#class="mrow" href="\#works"#class="mrow" href="works.html"#g' "$h"
done
sed -i 's#<a href="\#works" data-sec="works">#<a href="works.html" data-sec="works" data-pt="Works">#' index.html
grep -q 'href="works.html" data-sec="works"' index.html

# 2026-12-07 · Vercel Speed Insights: inject tracking script into all HTML pages
(cd .. && node patches/speed-insights.js)

# Cache-busting: every build stamps local css/js links with a fresh version,
# so phones never keep an old stylesheet or script after a deploy.
V="${VERCEL_GIT_COMMIT_SHA:-$(date +%s)}"; V="${V:0:8}"
for h in *.html; do
  sed -i -E "s#((href|src)=\"[A-Za-z0-9_./-]+\\.(css|js))(\\?v=[A-Za-z0-9]*)?\"#\\1?v=${V}\"#g" "$h"
done
echo "Stamped assets with v=${V}"
echo "Patches applied"
