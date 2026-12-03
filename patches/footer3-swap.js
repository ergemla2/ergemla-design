// Footer v3 on every page that has the old contact footer: swap the markup, add footer3.css/js. Idempotent.
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "public");
const markup = fs.readFileSync(path.join(__dirname, "footer3.html"), "utf8").replace(/\s+$/, "");
let n = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".html"))) {
  const p = path.join(dir, f); let s = fs.readFileSync(p, "utf8");
  const had = s.includes('class="contact ft"');
  // pages fetched from the live site already carry an older copy of this footer: refresh it
  const a = s.search(/[ \t]*<section class="contact( ft)?"[^>]*id="contact"/);
  if (a >= 0) {
    // pages with the old dark footer: swap it
    const b = s.indexOf("</section>", a) + "</section>".length;
    s = s.slice(0, a) + markup + s.slice(b);
  } else {
    // case studies: the footer goes just before "Next project", which carries on to the next case
    const c = s.search(/[ \t]*<section class="c-next"/);
    if (c < 0) continue;
    s = s.slice(0, c) + markup + "\n" + s.slice(c);
  }
  if (!had) {
    s = s.replace("</head>", '<link rel="stylesheet" href="footer3.css">\n</head>');
    s = s.replace("</body>", '<script src="footer3.js"></script>\n</body>');
  }
  fs.writeFileSync(p, s); n++;
}
if (!fs.readFileSync(path.join(dir, "index.html"), "utf8").includes('class="contact ft"')) { console.error("footer3: index.html not patched"); process.exit(1); }
console.log(`footer3: ${n} page(s) updated`);
