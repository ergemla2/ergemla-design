// 2026-12-01 · Loader v2 markup + stylesheet link in index.html. Idempotent.
const fs = require("fs");
const p = "public/index.html";
let s = fs.readFileSync(p, "utf8");
const MARKUP = "<!-- Preloader -->\n<div class=\"loader ld2\" id=\"loader\" aria-hidden=\"true\">\n  <div class=\"ld2__c ld2__tl\"><span>Nicholas</span><span>Product designer</span></div>\n  <div class=\"ld2__c ld2__tr\"><span>Portfolio</span><span>Since 2012</span></div>\n  <div class=\"ld2__stage\">\n    <div class=\"ld2__w ld2__l\"><i style=\"--k:0\">E</i><i style=\"--k:1\">R</i><i style=\"--k:2\">G</i><i style=\"--k:3\">E</i><i style=\"--k:4\">M</i><i style=\"--k:5\">L</i><i style=\"--k:6\">A</i></div>\n    <div class=\"loader__frame\">\n      <div class=\"ld2__img\">\n        <img src=\"assets/modohouz.png\" alt=\"\" data-n=\"Modohouz\">\n        <img src=\"assets/payflow.png\" alt=\"\" data-n=\"Payflow\">\n        <img src=\"assets/sony-sx.png\" alt=\"\" data-n=\"Sony VHS\">\n        <img src=\"assets/crypto-wallet.png\" alt=\"\" data-n=\"Crypto wallet\">\n        <img src=\"assets/sony-hex.png\" alt=\"\" data-n=\"Sony Hex\">\n        <img src=\"assets/delivery-dashboard.png\" alt=\"\" data-n=\"Delivery\">\n        <img src=\"assets/crypto-components.png\" alt=\"\" data-n=\"Crypto kit\">\n      </div>\n      <span class=\"ld2__line\"><i></i></span>\n      <div class=\"ld2__cap\"><span class=\"ld2__name\">Modohouz</span><span class=\"ld2__num\">000</span></div>\n    </div>\n    <div class=\"ld2__w ld2__r\"><i class=\"dot\" style=\"--k:0\">.</i><i style=\"--k:1\">D</i><i style=\"--k:2\">E</i><i style=\"--k:3\">S</i><i style=\"--k:4\">I</i><i style=\"--k:5\">G</i><i style=\"--k:6\">N</i></div>\n  </div>\n  <div class=\"ld2__c ld2__bl\"><span>Loading selected work</span></div>\n  <div class=\"ld2__c ld2__br\"><span>Tbilisi <b class=\"ld2__clock\">--:--</b></span></div>\n  <div class=\"loader__bar\"><i></i></div>\n</div>\n";
if (!s.includes('class="loader ld2"')) {
  const a = s.indexOf("<!-- Preloader -->"), b = s.indexOf('<div class="loader-trail"');
  if (a < 0 || b < 0) { console.error("loader-v2: markers not found"); process.exit(1); }
  s = s.slice(0, a) + MARKUP + s.slice(b);
}
if (!s.includes('href="loader2.css')) {
  const at = s.indexOf('<link rel="stylesheet" href="v3.css');
  if (at < 0) { console.error("loader-v2: v3.css link not found"); process.exit(1); }
  const end = s.indexOf(">", at) + 1;
  s = s.slice(0, end) + '\n<link rel="stylesheet" href="loader2.css">' + s.slice(end);
}
fs.writeFileSync(p, s);
console.log("loader-v2 ok");
