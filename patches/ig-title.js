// 2026-12-01 · iGaming hero title: "Designed for players" (three reel words). Idempotent.
const fs = require("fs");
const edit = (p, pairs) => {
  let s = fs.readFileSync(p, "utf8");
  for (const [a, b, mark] of pairs) {
    if (s.includes(mark)) continue;
    if (!s.includes(a)) { console.error("ig-title: pattern not found in " + p + ": " + a.slice(0, 60)); process.exit(1); }
    s = s.replace(a, b);
  }
  fs.writeFileSync(p, s);
};
edit("public/igaming.html", [[
  '<h1 id="h1" class="reel" aria-label="iGaming"><span class="reel__w" data-word="IGAMING"></span></h1>',
  '<h1 id="h1" class="reel reel--multi" aria-label="Designed for players"><span class="reel__w" data-word="DESIGNED"></span><span class="reel__w" data-word="FOR"></span><span class="reel__w" data-word="PLAYERS"></span></h1>',
  "reel--multi"]]);
edit("public/igaming.css", [[
  ".reel__w { display: flex; }",
  ".reel__w { display: flex; }\n/* reel-multi: several words wrap like a headline; the last one lands in orange */\n.reel--multi { display: flex; flex-wrap: wrap; column-gap: 0.22em; font-size: clamp(52px, 10.6vw, 190px); }\n.reel--multi .reel__w:last-child .rc__s span:last-child { color: var(--orange-300); }\n.reel--multi .reel__w:last-child .rc.is-hit .rc__s span:last-child { animation: none; }\n@media (max-width: 700px) { .reel--multi { font-size: 16.5vw; } }",
  "reel-multi"]]);
edit("public/igaming.js", [
  ['const word = document.querySelector(".reel__w");', 'const word = document.querySelector(".reel"), reelWords = [...word.querySelectorAll(".reel__w")];', "reelWords"],
  ["[...word.dataset.word].forEach((ch, i) => {", "reelWords.flatMap((w) => [...w.dataset.word].map((ch) => [ch, w])).forEach(([ch, host], i) => {", "[ch, host]"],
  ["rc.append(z, s); word.appendChild(rc);", "rc.append(z, s); host.appendChild(rc);", "host.appendChild(rc)"],
]);
console.log("ig-title ok");
