// Share images (1200x630) for every page, drawn at build time into public/og/<page>.jpg.
// Text is turned into vector paths with the site's own fonts (Stack Sans, from @fontsource), so no system fonts are needed.
// Usage: NODE_PATH=<deps>/node_modules node scripts/og.js <public dir> <deps dir>
const fs = require("fs"), path = require("path");
const sharp = require("sharp"), opentype = require("opentype.js");
const PUB = process.argv[2] || "public", DEPS = process.argv[3] || ".";
const pages = require("./pages.json");

const font = (pkg, w) => {
  const f = path.join(DEPS, "node_modules/@fontsource", pkg, "files", `${pkg}-latin-${w}-normal.woff`);
  const b = fs.readFileSync(f); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const HEAD7 = font("stack-sans-headline", 700), HEAD6 = font("stack-sans-headline", 600), TEXT4 = font("stack-sans-text", 400);

const W = 1200, H = 630, PAD = 56;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// break words into lines that fit maxW at this size
function wrap(f, text, size, maxW, track = 0) {
  const words = text.split(/\s+/), lines = []; let cur = "";
  const width = (s) => f.getAdvanceWidth(s, size) + track * size * Math.max(0, s.length - 1);
  for (const w of words) { const t = cur ? cur + " " + w : w; if (width(t) <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur); return lines;
}
function textPath(f, s, x, y, size, track = 0) {
  if (!track) return f.getPath(s, x, y, size).toPathData(2);
  let d = "", cx = x; // letter-spaced: place glyph by glyph
  for (const ch of s) { d += f.getPath(ch, cx, y, size).toPathData(2); cx += f.getAdvanceWidth(ch, size) + track * size; }
  return d;
}

async function card(p) {
  const textW = p.image ? 540 : W - PAD * 2;
  // title from the bottom up: subtitle sits on the baseline area, title above it
  const subSize = 25, subLH = 34, titleSize = p.titleSize || 74, titleLH = titleSize * 1.02;
  const sub = wrap(TEXT4, p.sub, subSize, textW - 10).slice(0, 3);
  const title = wrap(HEAD6, p.ogTitle, titleSize, textW, -0.03);
  const subTop = H - PAD - (sub.length - 1) * subLH;              // baseline of first sub line
  const titleBase = subTop - subLH - 20 - (title.length - 1) * titleLH; // baseline of first title line
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
  svg += `<path d="${textPath(HEAD7, "ergemla.design ©", PAD, PAD + 22, 26, -0.02)}" fill="#fff"/>`;
  if (p.crumb) svg += `<path d="${textPath(HEAD7, p.crumb, PAD + HEAD7.getAdvanceWidth("ergemla.design © ", 26) - 6, PAD + 22, 26, -0.02)}" fill="#fff" fill-opacity="0.6"/>`;
  title.forEach((l, i) => { svg += `<path d="${textPath(HEAD6, l, PAD - 3, titleBase + i * titleLH, titleSize, -0.03)}" fill="#fff"/>`; });
  sub.forEach((l, i) => { svg += `<path d="${textPath(TEXT4, l, PAD, subTop + i * subLH, subSize)}" fill="#fff" fill-opacity="0.74"/>`; });
  svg += `</svg>`;

  const layers = [];
  if (p.image) {
    const cw = 512, ch = H - 96, cx = W - 48 - cw, cy = 48, r = 28;
    const img = await sharp(path.join(PUB, p.image)).resize(cw, ch, { fit: "cover", position: p.pos || "top" }).toBuffer();
    const mask = Buffer.from(`<svg width="${cw}" height="${ch}"><rect width="${cw}" height="${ch}" rx="${r}" fill="#fff"/></svg>`);
    const rounded = await sharp(img).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
    layers.push({ input: rounded, left: cx, top: cy });
  }
  layers.push({ input: Buffer.from(svg), left: 0, top: 0 });
  const out = path.join(PUB, "og", p.slug + ".jpg");
  await sharp({ create: { width: W, height: H, channels: 3, background: p.bg } }).composite(layers).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
  console.log("og", out);
}

(async () => {
  fs.mkdirSync(path.join(PUB, "og"), { recursive: true });
  for (const p of pages) {
    try { await card(p); }
    catch (e) { // one missing picture should not cost the others: draw the card without it
      console.error("og: " + p.slug + ": " + e.message); try { await card({ ...p, image: null }); } catch (e2) { console.error("og: " + p.slug + " failed: " + e2.message); }
    }
  }
})();
