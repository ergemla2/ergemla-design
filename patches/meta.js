// Titles, descriptions, canonical links and share tags (Open Graph + Twitter) for every page, from scripts/pages.json.
// Runs on the built site; replaces whatever a page already has, so it is safe to run again.
const fs = require("fs"), path = require("path");
const SITE = "https://ergemla.design";
const pages = JSON.parse(fs.readFileSync(path.join(__dirname, "../scripts/pages.json"), "utf8"));
const attr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

for (const p of pages) {
  const f = path.join("public", p.file);
  if (!fs.existsSync(f)) { console.error("meta: missing " + f); continue; }
  let s = fs.readFileSync(f, "utf8");
  // drop the old tags (and any earlier run of this patch)
  s = s.replace(/<!-- meta:start -->[\s\S]*?<!-- meta:end -->\n?/g, "")
       .replace(/<meta\s+name="description"[^>]*>/gi, "")
       .replace(/<meta\s+(?:property|name)="(?:og|twitter):[^"]*"[^>]*>/gi, "")
       .replace(/<link\s+rel="canonical"[^>]*>/gi, "")
       .replace(/<title>[\s\S]*?<\/title>/i, "");
  const url = SITE + p.url, img = SITE + "/og/" + p.slug + ".jpg";
  const block = [
    "<!-- meta:start -->",
    `<title>${attr(p.title)}</title>`,
    `<meta name="description" content="${attr(p.desc)}">`,
    `<meta name="author" content="Nicholas Ergemla">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:site_name" content="ergemla.design">`,
    `<meta property="og:type" content="${p.type}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${attr(p.title)}">`,
    `<meta property="og:description" content="${attr(p.desc)}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${attr(p.ogTitle + " — " + p.sub)}">`,
    `<meta property="og:locale" content="en_US">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${attr(p.title)}">`,
    `<meta name="twitter:description" content="${attr(p.desc)}">`,
    `<meta name="twitter:image" content="${img}">`,
    "<!-- meta:end -->",
  ].join("\n");
  // right after the viewport tag, so the title is near the top of <head>
  const vp = s.match(/<meta\s+name="viewport"[^>]*>/i);
  s = vp ? s.replace(vp[0], vp[0] + "\n" + block) : s.replace(/<head>/i, "<head>\n" + block);
  fs.writeFileSync(f, s);
}
console.log("meta ok");
