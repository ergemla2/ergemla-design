// About on the home page: the sharp photos (made in scripts/build.sh from the Figma originals) replace the small PNGs. Safe to run again.
const fs = require("fs");
const p = "public/index.html";
let s = fs.readFileSync(p, "utf8");
const v = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
for (const n of ["about-lit", "about-dark"]) {
  if (fs.existsSync(`public/assets/${n}-xl.webp`)) s = s.replace(`src="assets/${n}.png"`, `src="assets/${n}-xl.webp"`);
  else console.log("about: no large", n);
}
s = s.replace(/src="about-gl\.js[^"]*"/, `src="about-gl.js?v=${v}"`).replace(/src="v3\.js[^"]*"/, `src="v3.js?v=${v}"`);
fs.writeFileSync(p, s);
