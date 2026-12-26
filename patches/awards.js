// Awards v2 on the home page: six medals on the word AWARDED (awards2.css / awards2.js). Safe to run again.
const fs = require("fs");
const p = "public/index.html";
let s = fs.readFileSync(p, "utf8");
const v = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
const ring = (id, t, r = 78, f = 15) => `<path id="${id}" d="M100,100 m0,${r} a${r},${r} 0 1,1 0,-${2 * r} a${r},${r} 0 1,1 0,${2 * r}" fill="none"/><text class="ink" font-size="${f}"><textPath href="#${id}" textLength="${Math.round(2 * Math.PI * r) - 4}" lengthAdjust="spacing">${t}</textPath></text>`;
// a milled edge like a coin's, and a thin inner line
const base = `<circle class="face" cx="100" cy="100" r="100"/><circle class="line" cx="100" cy="100" r="95.5" stroke-width="5" stroke-dasharray="1.3 2.868"/>`;
const mid = (lines, f, lh) => lines.map((t, i) => `<text class="ink" x="100" y="${(100 + f * 0.35 + (i - (lines.length - 1) / 2) * lh).toFixed(1)}" font-size="${f}" letter-spacing="${(-f * 0.045).toFixed(2)}" text-anchor="middle">${t}</text>`).join("");
const svg = (x) => `<svg viewBox="0 0 200 200" aria-hidden="true">${base}${x}</svg>`;
const day = (y, i) => `<div class="aw__d d" data-k="d" role="listitem" aria-label="Site of the Day, ${y}">${svg(ring("awd" + i, "SITE OF THE DAY — AWWWARDS — ", 79, 18) + `` + mid(["’" + String(y).slice(2)], 82, 0))}</div>`;
const hm = `<div class="aw__d h" data-k="h" role="listitem" aria-label="Honorable Mention">${svg(mid(["Honorable", "Mention"], 33, 33))}</div>`;
const DISCS = [
  `<div class="aw__d m" data-k="m" role="listitem" aria-label="Site of the Month">${svg(ring("awm", "AWWWARDS — AWWWARDS — AWWWARDS — ", 82, 12.5) + mid(["Site", "of the", "Month"], 40, 36))}</div>`,
  day(2018, 1), hm, day(2019, 2), hm, day(2020, 3),
].join("\n        ");
const row = (k, n, t, y) => `<li><button type="button" data-k="${k}"><span>${n}</span><span>${t}</span><small>${y}</small></button></li>`;
const HTML = `<section class="awards aw" id="awards" data-tone="light" aria-labelledby="awT">
    <div class="aw__in">
      <div class="aw__top">
        <p class="aw__p" data-reveal="lines">Six awards from the Awwwards jury. Every one was a team effort, and a reminder that the details nobody asks for are the ones people remember.</p>
        <ul class="aw__list">${row("m", 1, "Site of the Month", "")}${row("d", 3, "Site of the Day", "2018, 2019, 2020")}${row("h", 2, "Honorable Mention", "")}</ul>
      </div>
      <div class="aw__lot" role="list" aria-label="Six awards">
        ${DISCS}
        <h2 class="aw__t" id="awT" aria-label="Awarded">${[..."AWARDED"].map((c) => `<span aria-hidden="true">${c}</span>`).join("")}</h2>
      </div>
    </div>
  `;
const i = s.indexOf('<section class="awards'), j = s.indexOf("</section>", i);
if (i < 0 || j < 0) { console.error("awards: section not found"); process.exit(1); }
s = s.slice(0, i) + HTML + s.slice(j);
s = s.replace(/\n?<link rel="stylesheet" href="awards2\.css[^>]*>/g, "").replace(/\n?<script src="awards2\.js[^>]*><\/script>/g, "");
s = s.replace("</head>", `<link rel="stylesheet" href="awards2.css?v=${v}">\n</head>`);
s = s.replace(/<script src="v3\.js[^>]*><\/script>/, (m) => `${m}\n<script src="awards2.js?v=${v}"></script>`);
if (!s.includes('src="awards2.js')) { console.error("awards: v3.js tag not found"); process.exit(1); }
fs.writeFileSync(p, s);
console.log("awards ok");
