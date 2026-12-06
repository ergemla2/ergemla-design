// One "Next project" block on every case study (cs-next.css). Pine and Rollpop carry it in their own markup;
// Almasika and Modohouz come from the live site with the older full-screen "keep scrolling" block, so swap it here,
// put it just above the footer like on the other cases, and load cs-next.css. Idempotent.
// Order of the loop: Almasika → Modohouz → Pine → Rollpop → Almasika.
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "public");
const pages = {
  "almasika.html": { href: "modohouz.html", name: "Modohouz", img: "modohouz/collage.webp" },
  "modohouz.html": { href: "pine.html", name: "Pine", img: "pine/cover.webp" },
};
const block = (n) => `<a class="cs-next" href="${n.href}" data-pt="${n.name}">
  <span class="cs-next__k">Next project</span>
  <span class="cs-next__t">${n.name}</span>
  <span class="cs-next__img" aria-hidden="true"><img src="${n.img}" alt="" loading="lazy" decoding="async"></span>
</a>
`;
let n = 0;
for (const [f, next] of Object.entries(pages)) {
  const p = path.join(dir, f);
  if (!fs.existsSync(p)) { console.error(`next-unify: ${f} missing`); process.exit(1); }
  let s = fs.readFileSync(p, "utf8");
  if (s.includes('class="cs-next"')) continue;
  // drop the old block
  const a = s.search(/[ \t]*<section class="c-next"/);
  if (a >= 0) { const b = s.indexOf("</section>", a) + "</section>".length; s = s.slice(0, a) + s.slice(b); }
  // new block right above the footer (or at the end of main if a page has none)
  const ft = s.search(/[ \t]*<section class="contact( ft)?"[^>]*id="contact"/);
  const at = ft >= 0 ? ft : s.indexOf("</main>");
  if (at < 0) { console.error(`next-unify: no place for the block in ${f}`); process.exit(1); }
  s = s.slice(0, at) + block(next) + s.slice(at);
  if (!s.includes('href="cs-next.css"')) s = s.replace("</head>", '<link rel="stylesheet" href="cs-next.css">\n</head>');
  fs.writeFileSync(p, s); n++;
}
for (const f of Object.keys(pages)) {
  const s = fs.readFileSync(path.join(dir, f), "utf8");
  if (!s.includes('class="cs-next"') || s.includes('class="c-next"')) { console.error(`next-unify: ${f} not patched`); process.exit(1); }
}
console.log(`next-unify: ${n} page(s) updated`);
