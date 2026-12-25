// 2026-12-25 · one ground colour for the whole site: the hero's grey (#d4d4d4) replaces the old cream (#dcdcd0). Safe to run again.
const fs = require("fs");
let n = 0;
for (const f of fs.readdirSync("public").filter((x) => /\.(css|html|js)$/.test(x))) {
  const p = "public/" + f, s = fs.readFileSync(p, "utf8");
  const t = s.replace(/#dcdcd0/gi, "#d4d4d4").replace(/220, 220, 208/g, "212, 212, 212");
  if (t !== s) { fs.writeFileSync(p, t); n++; }
}
console.log("palette: " + n + " file(s)");
