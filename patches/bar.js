// 2026-12-26 · one header everywhere: the white bar and the full-screen menu on every page of ./public.
// Replaces the old menu block (or an earlier copy of this one). Safe to run again.
const fs = require("fs");
const v = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
const up = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 8 8 2M3 2h5v5"/></svg>';
const row = (i, href, pt, note) => `
        <a class="bmn__row" href="${href}" data-k="${pt.toLowerCase()}" data-pt="${pt}" aria-label="${pt}" style="--i:${i - 1}"><span class="bmn__side bmn__dot"><b>0${i}</b><span>${note}</span></span><span class="bmn__w"><span class="bmn__m"><span class="bmn__l">${pt.toUpperCase()}</span></span><span class="bmn__go">${up}</span></span></a>`;
const HEADER = (home) => `<!-- bar:start -->
<div class="bmn" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
  <span class="menu__clock" hidden><b></b></span>
  <div class="bmn__dim" data-close></div>
  <div class="bmn__sheet">
    <i class="bmn__crop"></i><i class="bmn__crop"></i><i class="bmn__crop"></i><i class="bmn__crop"></i>
    <div class="bmn__top">
      <span class="bmn__idx bmn__dot">Menu — Index</span>
      <a class="bmn__logo" href="${home ? "#top" : "index.html"}">ergemla.design ©</a>
      <button class="bmn__close" type="button" data-close aria-label="Close menu">Close <kbd>ESC</kbd><em></em></button>
      <span class="bmn__status bmn__dot"><i></i>Open for new projects<s>/</s><span data-tbs="Tbilisi %"></span></span>
    </div>
    <div class="bmn__body">
      <nav class="bmn__nav" aria-label="Main">${row(1, "about.html", "About", "(Bio · Awards ×6)")}${row(2, "works.html", "Works", "(04 case studies)")}${row(3, "igaming.html", "iGaming", "(Casinos · Slots · Games)")}${row(4, "#contact", "Contact", "(Say hi)")}
      </nav>
      <div class="bmn__pv">
        <a class="bmn__deck" href="works.html" data-pt="Works" tabindex="-1" aria-label="Open Works"><span class="bmn__c"><img alt=""></span><span class="bmn__c"><img alt=""></span><span class="bmn__c"><img alt=""><span class="bmn__note"><b>SAY HI</b><span class="bmn__dot">nicholasui.design@gmail.com</span></span></span></a>
        <p class="bmn__cap bmn__dot"></p>
      </div>
    </div>
    <div class="bmn__foot">
      <button class="bmn__mail" type="button" aria-label="Copy email address nicholasui.design@gmail.com"><small class="bmn__dot" data-t="[ Click to copy ]">[ Click to copy ]</small>nicholasui.design@gmail.com</button>
      <span class="bmn__soc bmn__dot"><a href="https://www.behance.net/ergemla" target="_blank" rel="noopener">Behance ${up}</a><a href="https://dribbble.com/ergemla" target="_blank" rel="noopener">Dribbble ${up}</a><a href="https://www.linkedin.com/in/ergemla/" target="_blank" rel="noopener">LinkedIn ${up}</a></span>
      <span class="bmn__copy bmn__dot">© 2012—2026 · Esc to close</span>
    </div>
  </div>
</div>
<div class="hbar">
  <a class="hbar__logo" href="${home ? "#top" : "index.html"}" aria-label="${home ? "ergemla.design, back to top" : "ergemla.design, home"}"><span>ergemla.design <b>©</b></span></a>
  <button class="hbar__btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
</div>
<!-- bar:end -->`;
const HEAD = `<script id="barHead">(function(r){if(matchMedia("(max-width: 900px), (max-aspect-ratio: 4/5)").matches)r.classList.add("bar-port")HOME})(document.documentElement)</script>`;
// the block runs from its opening tag to the matching closing one
const block = (s, at) => {
  const re = /<div\b|<\/div>/g; re.lastIndex = at; let d = 0, m;
  while ((m = re.exec(s))) { d += m[0] === "</div>" ? -1 : 1; if (!d) return m.index + 6; }
  return -1;
};
for (const f of fs.readdirSync("public").filter((x) => x.endsWith(".html"))) {
  const p = "public/" + f, home = f === "index.html"; let s = fs.readFileSync(p, "utf8");
  if (!s.includes('class="burger"')) { console.log("bar: no menu in " + f + ", skipped"); continue; }
  let a = s.indexOf("<!-- bar:start -->"), b = a < 0 ? -1 : s.indexOf("<!-- bar:end -->") + 16;
  if (a < 0) {
    a = s.search(/<div class="(menu|mn|bmn)" id="menu"/); b = a < 0 ? -1 : block(s, a);
    // an earlier home page keeps the bar right after the menu
    const old = b < 0 ? null : s.slice(b).match(/^\s*<div class="hbar">/); if (old) b = block(s, b + old[0].indexOf("<div"));
  }
  if (a < 0 || b < a) { console.error("bar: menu block not found in " + f); process.exit(1); }
  s = s.slice(0, a) + HEADER(home) + s.slice(b);
  if (!home) s = s.replace(`<a class="bmn__row" href="${f}"`, `<a class="bmn__row" aria-current="page" href="${f}"`);
  if (!/<section[^>]*id="contact"/.test(s)) s = s.replace('href="#contact" data-k', 'href="index.html#contact" data-k');
  s = s.replace(/\n?<script id="barHead">[\s\S]*?<\/script>/g, "").replace(/\n?<link rel="stylesheet" href="bar\.css[^>]*>/g, "").replace(/\n?<script src="bar\.js[^>]*><\/script>/g, "");
  // home waits for its loader before the bar opens; every other page shows it at once
  s = s.replace("</head>", `${HEAD.replace("HOME", home ? "" : ';r.classList.add("bar-on","bar-ready")')}\n<link rel="stylesheet" href="bar.css?v=${v}">\n</head>`);
  const tag = `<script src="bar.js?v=${v}"></script>`;
  if (home) { if (!/<script src="hero2\.js/.test(s)) { console.error("bar: hero2.js tag not found"); process.exit(1); } s = s.replace(/<script src="hero2\.js/, (m) => `${tag}\n${m}`); }
  else { const i = s.lastIndexOf("</body>"); s = s.slice(0, i) + tag + "\n" + s.slice(i); }
  fs.writeFileSync(p, s);
}
console.log("bar ok");
