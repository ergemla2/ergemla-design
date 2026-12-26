// Works section v3 on the home page (index.html comes from the live site). Safe to run again.
const fs = require("fs");
const p = "public/index.html";
let s = fs.readFileSync(p, "utf8");
const v = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
// order, colour and copy from Figma; m = the phone screenshot
const W = [
  ["Modohouz", "modohouz", "#999c9f", "Brand, design system, UI/UX", "wk/m-modohouz.webp", "700/2030", "1800/1013"],
  ["Rollpop", "rollpop", "#0c0f12", "iGaming, brand, design system, UI/UX", "rollpop/m-home.webp", "390/3220", "1800/2880"],
  ["Pine", "pine", "#4ea660", "Brand, design system, UI/UX", "wk/m-pine.webp", "692/2006", "1776/3060"],
  ["Almasika", "almasika", "#68625c", "Brand, design system, UI/UX", "wk/m-almasika.webp", "640/1376", "1800/3060"],
];
const card = ([n, f, c, d, m, mr, r], k) => {
  const [w, h] = r.split("/"), [mw, mh] = mr.split("/");
  return `
        <li style="--d:${(k % 2) * 0.12}s"><a class="wc" href="${f}.html" data-pt="${n}" aria-label="${n}, case study" style="--c:${c};--go:${n === "Modohouz" ? 200 : 420}">
          <span class="wc__txt"><b>${n.toUpperCase()}</b><small>${d}</small></span>
          <span class="wc__br" aria-hidden="true"><span class="wc__bar"><i></i><i></i><i></i><svg viewBox="0 0 60 18"><rect x="1" y="2" width="19" height="14" rx="3"/><path d="M8 2v14M42 3l-6 6 6 6M54 3l6 6-6 6"/></svg><span class="wc__url">${f}</span></span>
          <span class="wc__vw"><span class="wc__scr"><picture><source media="${n === "Modohouz" ? "(max-width: 639px), (max-aspect-ratio: 4/5)" : "(max-width: 639px)"}" srcset="${m}?v=2" width="${mw}" height="${mh}"><img src="wk/${f}.webp?v=2" width="${w}" height="${h}" alt=""></picture></span></span></span></a></li>`;
};
const LABEL = `
        <li class="wk__l"><div class="lbl" role="img" aria-label="Internet resident, est. 2012. Still curious after all these years.">
          <span class="lbl__bg"></span><svg><rect width="100%" height="100%" pathLength="1"/></svg>
          <p class="lbl__big"><span><b style="--i:0">INTERNET</b></span><span><b style="--i:1">RESIDENT</b></span><span><b style="--i:2">EST. 2012 <em>©</em></b></span></p>
          <p class="lbl__sm">Still curious after all these years.</p>
        </div></li>`;
const HTML = `<section class="wk" id="works" data-tone="light" aria-labelledby="wkT">
    <div class="wk__pin"><div class="wk__s">
      <h2 class="wk__t" id="wkT" aria-label="Works: made to connect, move, play, matter"><span class="wk__m" aria-hidden="true">MADE TO</span><span class="rl" role="button" tabindex="0" aria-label="Next word"><span class="rl__w" aria-hidden="true">CONNECT</span><span class="rl__w" aria-hidden="true">MOVE</span><span class="rl__w" aria-hidden="true">PLAY</span><span class="rl__w" aria-hidden="true">MATTER</span></span></h2>
      <p class="wk__p" data-reveal="lines">Selected brands and digital experiences, shaped with purpose.</p>
      <ol class="wk__g">${W.map(card).join("")}${LABEL}
      </ol>
    </div></div>
  `;
const i = ['<section class="works" id="works"', '<section class="wk" id="works"'].map((x) => s.indexOf(x)).find((x) => x >= 0), j = i == null ? -1 : s.indexOf("</section>", i);
if (i == null || j < 0) { console.error("works-v2: section not found"); process.exit(1); }
s = s.slice(0, i) + HTML + s.slice(j);
s = s.replace(/\n?<link rel="stylesheet" href="works2\.css[^>]*>/g, "").replace(/\n?<script src="works2\.js[^>]*><\/script>/g, "");
s = s.replace("</head>", `<link rel="stylesheet" href="works2.css?v=${v}">\n</head>`);
s = s.replace(/<script src="hero2\.js[^>]*><\/script>/, (m) => `${m}\n<script src="works2.js?v=${v}"></script>`);
if (!s.includes('src="works2.js')) { console.error("works-v2: hero2.js tag not found"); process.exit(1); }
fs.writeFileSync(p, s);
console.log("works-v2 ok");
