// One light tone for the whole site: the hero's grey (#d4d4d4) replaces both old creams (#dcdcd0, #ebebdf),
// as a ground and as a text colour. Safe to run again.
const fs = require("fs");
let n = 0;
for (const f of fs.readdirSync("public").filter((x) => /\.(css|html|js)$/.test(x))) {
  const p = "public/" + f, s = fs.readFileSync(p, "utf8");
  const t = s.replace(/#dcdcd0|#ebebdf/gi, "#d4d4d4").replace(/\b(?:220, ?220, ?208|235, ?235, ?223)\b/g, "212, 212, 212");
  if (t !== s) { fs.writeFileSync(p, t); n++; }
}
console.log("palette: " + n + " file(s)");
