// 2026-11-30 · hero belt: cards arriving at the upper end come out of a blur
// (like the lower end) instead of a see-through overlap. Idempotent.
const fs = require("fs");
const p = "public/v3.js";
let s = fs.readFileSync(p, "utf8");
if (!s.includes("const tOut = 1 - fadeOut")) {
  const R = [
    ["const fadeIn = range(s, -1.9, -0.2), fadeOut = 1 - range(s, 3.6, 4.6);",
     "const fadeIn = range(s, -1.9, -0.2), fadeOut = 1 - ease(range(s, 3.5, 4.7));"],
    ["      const sc = 0.92 + 0.08 * ease(fadeIn);\n      c.style.filter = fadeIn < 1 ? `blur(${((1 - fadeIn) * 6).toFixed(2)}px)` : \"none\";",
     "      // the far (upper) end gets the same soft focus as the lower one, so new cards\n      // arrive out of a blur instead of a see-through overlap\n      const tOut = 1 - fadeOut, bl = Math.max((1 - fadeIn) * 6, tOut * 14);\n      const sc = (0.92 + 0.08 * ease(fadeIn)) * (1 + 0.06 * tOut);\n      c.style.filter = bl > 0.01 ? `blur(${bl.toFixed(2)}px)` : \"none\";"],
    ["c.style.filter = fadeIn < 1 ? `blur(${((1 - fadeIn) * 6 * k).toFixed(2)}px)` : \"none\";",
     "c.style.filter = bl > 0.01 ? `blur(${(bl * k).toFixed(2)}px)` : \"none\";"],
  ];
  for (const [a, b] of R) {
    if (!s.includes(a)) { console.error("belt-blur: pattern not found:", a.slice(0, 60)); process.exit(1); }
    s = s.replace(a, b);
  }
  fs.writeFileSync(p, s);
}
console.log("belt-blur ok");
