// Hero v2 + full menu on the home page (index.html comes from the live site). Safe to run again.
const fs = require("fs");
const p = "public/index.html";
let s = fs.readFileSync(p, "utf8");
const v = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
const up = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 8 8 2M3 2h5v5"/></svg>';
const row = (i, href, pt, note) => `
        <a class="mn__row" href="${href}" data-k="${pt.toLowerCase()}" data-pt="${pt}" aria-label="${pt}" style="--i:${i - 1}"><span class="mn__side mn__dot"><b>0${i}</b><span>${note}</span></span><span class="mn__w"><span class="mn__m"><span class="mn__l">${pt.toUpperCase()}</span></span><span class="mn__go">${up}</span></span></a>`;
const MENU = `<div class="mn" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
  <div class="mn__dim" data-close></div>
  <div class="mn__sheet">
    <i class="mn__crop"></i><i class="mn__crop"></i><i class="mn__crop"></i><i class="mn__crop"></i>
    <div class="mn__top">
      <span class="mn__idx mn__dot">Menu — Index</span>
      <a class="mn__logo" href="#top">ergemla.design ©</a>
      <button class="mn__close" type="button" data-close aria-label="Close menu">Close <kbd>ESC</kbd><em></em></button>
      <span class="mn__status mn__dot"><i></i>Open for new projects<s>/</s><span data-tbs="Tbilisi %"></span></span>
    </div>
    <div class="mn__body">
      <nav class="mn__nav" aria-label="Main">${row(1, "about.html", "About", "(Bio · Awards ×6)")}${row(2, "works.html", "Works", "(04 case studies)")}${row(3, "igaming.html", "iGaming", "(Casinos · Slots · Games)")}${row(4, "#contact", "Contact", "(Say hi)")}
      </nav>
      <div class="mn__pv">
        <a class="mn__deck" href="works.html" data-pt="Works" tabindex="-1" aria-label="Open Works"><span class="mn__c"><img alt=""></span><span class="mn__c"><img alt=""></span><span class="mn__c"><img alt=""><span class="mn__note"><b>SAY HI</b><span class="mn__dot">nicholasui.design@gmail.com</span></span></span></a>
        <p class="mn__cap mn__dot"></p>
      </div>
    </div>
    <div class="mn__foot">
      <button class="mn__mail" type="button" aria-label="Copy email address nicholasui.design@gmail.com"><small class="mn__dot" data-t="[ Click to copy ]">[ Click to copy ]</small>nicholasui.design@gmail.com</button>
      <span class="mn__soc mn__dot"><a href="https://www.behance.net/ergemla" target="_blank" rel="noopener">Behance ${up}</a><a href="https://dribbble.com/ergemla" target="_blank" rel="noopener">Dribbble ${up}</a><a href="https://www.linkedin.com/in/ergemla/" target="_blank" rel="noopener">LinkedIn ${up}</a></span>
      <span class="mn__copy mn__dot">© 2012—2026 · Esc to close</span>
    </div>
  </div>
</div>

`;
const swap = (name, a, b, html) => {
  const i = a.map((x) => s.indexOf(x)).find((x) => x >= 0), j = i == null ? -1 : s.indexOf(b, i);
  if (i == null || j < 0) { console.error("hero-v2: " + name + " not found"); process.exit(1); }
  s = s.slice(0, i) + html + s.slice(j);
};
const belt = s.match(/<div class="belt" id="belt"[\s\S]*?<\/div>\s*<\/div>(?=\s*<(?:p|ul))/);
if (!belt) { console.error("hero-v2: belt not found"); process.exit(1); }
const HERO = `<section class="hero h2" id="top" data-tone="light" aria-label="Intro">
    <div class="hbar">
      <a class="hbar__logo" href="#top" aria-label="ergemla.design, back to top"><span>ergemla.design <b>©</b></span></a>
      <button class="hb" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
    </div>
    <div class="canvas">
      ${belt[0]}
      <ul class="sk" aria-label="What I do"><li>Product design</li><li>Design systems</li><li>iGaming</li><li>Front-end development</li><li>Brand identity</li><li>Logo design</li></ul>
      <div class="h2c">
        <p class="intro" data-reveal="lines" data-reveal-delay="0.2">I’m Nicholas, a product designer from Tbilisi. I take messy, many-sided problems and turn them into products people understand on the first try.</p>
        <i class="rule" aria-hidden="true"></i>
        <p class="meta"><span>Tbilisi, Georgia</span><span>Born 1995, Since 2012</span><span data-tbs="% GMT+4"></span></p>
      </div>
    </div>
    <div class="mq" role="img" aria-label="Making things make sense"><div class="mq__track" aria-hidden="true"></div></div>
  `;
swap("menu", ['<div class="menu" id="menu"', '<div class="mn" id="menu"'], "<main", MENU);
swap("hero", ['<section class="hero"', '<section class="hero h2"'], "</section>", HERO);
s = s.replace(/\n?<link rel="stylesheet" href="hero2\.css[^>]*>/g, "").replace(/\n?<script src="hero2\.js[^>]*><\/script>/g, "");
s = s.replace("</head>", `<link rel="stylesheet" href="hero2.css?v=${v}">\n</head>`);
s = s.replace(/<script src="v3\.js[^>]*><\/script>/, (m) => `${m}\n<script src="hero2.js?v=${v}"></script>`);
if (!s.includes('src="hero2.js')) { console.error("hero-v2: v3.js tag not found"); process.exit(1); }
fs.writeFileSync(p, s);
console.log("hero-v2 ok");

// reduced motion: the portrait used to sit over the hero from the start; it now waits until the hero has scrolled away
const j = "public/v3.js", a = "frame.style.opacity = (reduce ? 1 :", b = "frame.style.opacity = (reduce ? +(pos > 0.6) :";
const t = fs.readFileSync(j, "utf8");
if (t.includes(a)) fs.writeFileSync(j, t.replace(a, b)); else if (!t.includes(b)) console.error("hero-v2: frame line not found in v3.js");
