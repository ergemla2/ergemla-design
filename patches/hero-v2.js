// Hero v2 on the home page (the header comes from patches/bar.js) (index.html comes from the live site). Safe to run again.
const fs = require("fs");
const p = "public/index.html";
let s = fs.readFileSync(p, "utf8");
const v = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
const swap = (name, a, b, html) => {
  const i = a.map((x) => s.indexOf(x)).find((x) => x >= 0), j = i == null ? -1 : s.indexOf(b, i);
  if (i == null || j < 0) { console.error("hero-v2: " + name + " not found"); process.exit(1); }
  s = s.slice(0, i) + html + s.slice(j);
};
const belt = s.match(/<div class="belt" id="belt"[\s\S]*?<\/div>\s*<\/div>(?=\s*<(?:p|ul))/);
if (!belt) { console.error("hero-v2: belt not found"); process.exit(1); }
const HERO = `<section class="hero h2" id="top" data-tone="light" aria-label="Intro">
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
