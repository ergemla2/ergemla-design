// Page transition: every page starts covered in the colour the last one closed with. Safe to run again.
const fs = require("fs");
const v = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 12);
const HEAD = `<style id="ptS">html.pt-in body::before{content:"";position:fixed;inset:0;z-index:999;background:var(--ptc,#000)!important}</style><script id="ptH">try{if(sessionStorage.getItem("pt")){var d=document.documentElement;d.classList.add("pt-in");d.style.setProperty("--ptc",sessionStorage.getItem("ptc")||"#000");setTimeout(function(){d.classList.remove("pt-in")},6000)}}catch(e){}</script>`;
let n = 0;
for (const f of fs.readdirSync("public").filter((x) => x.endsWith(".html"))) {
  const p = "public/" + f; let s = fs.readFileSync(p, "utf8"); if (!/src="pt\.js/.test(s)) continue;
  s = s.replace(/\n?<style id="ptS">[\s\S]*?<\/style>/g, "").replace(/<script id="ptH">[\s\S]*?<\/script>/g, "").replace(/<style>html\.pt-in body::before\{[^}]*\}<\/style>/g, "").replace(/<script>try\{if\(sessionStorage\.getItem\("pt"\)\)[\s\S]*?<\/script>/g, "");
  s = s.replace(/\s*<\/head>/, `\n${HEAD}\n</head>`).replace(/src="pt\.js[^"]*"/, `src="pt.js?v=${v}"`);
  fs.writeFileSync(p, s); n++;
}
console.log("pt: " + n + " page(s)");
