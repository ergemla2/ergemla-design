// Copy changes on pages that come from the live site (index.html and v3.js are not in the repo). Safe to run again.
const fs = require("fs");

// one spinning badge per award: the ring names it, the middle shows how many times
const badge = (i, ring, n) =>
  `<div class="badge" role="listitem" style="--i:${i}" aria-label="${ring} ×${n}"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="bp${i}" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/></defs>` +
  `<text><textPath href="#bp${i}" textLength="500" lengthAdjust="spacing">${ring.toUpperCase()} ✺ AWWWARDS ✺ ${ring.toUpperCase()} ✺ AWWWARDS ✺</textPath></text></svg><b>×${n}</b></div>`;

const awards = `<section class="awards" id="awards" data-tone="light" aria-labelledby="awT">
    <style>html.is-port .awards__title { font-size: clamp(44px, 12.5vw, 96px); }</style>
    <div class="awards__inner">
      <p class="awards__k" data-reveal="fade"><span>Awards</span><span>(06)</span></p>
      <div class="awards__head">
        <h2 class="awards__title" id="awT" data-reveal="chars">AWARDED</h2>
        <p class="awards__x" aria-label="six times"><span>×</span><b id="awN">0</b></p>
      </div>
      <div class="awards__row">
        <div class="awards__badges" role="list" aria-label="Awwwards: Site of the Month once, Site of the Day three times, Honorable Mention twice">${badge(1, "Site of the Month", 1)}${badge(2, "Site of the Day", 3)}${badge(3, "Honorable Mention", 2)}</div>
        <div class="awards__body">
          <p data-reveal="lines">Six awards from the Awwwards jury: Site of the Month once, Site of the Day three times, in 2018, 2019 and 2020, and two Honorable Mentions. Each one is judged on design, creativity and usability.</p>
          <p data-reveal="lines" data-reveal-delay="0.25">Every one was a team effort, and a reminder that the details nobody asks for are the ones people remember.</p>
        </div>
      </div>
    </div>
  </section>`;

const edits = [
  ["public/index.html", /<section class="awards"[\s\S]*?<\/section>/, () => awards],
  // the big counter beside the title runs up to six
  ["public/v3.js", /awN\.textContent = "\d+"; return;/, () => 'awN.textContent = "6"; return;'],
  ["public/v3.js", /if \(n < \d+\) setTimeout\(tick, \d+\)/, () => "if (n < 6) setTimeout(tick, 180)"],
  // about · the bio and the spec line list all six
  ["public/about.html", /Along the way the work picked up [^.]*\./, () => "Along the way the work picked up six Awwwards: Site of the Month, three Site of the Day and two Honorable Mentions."],
  ["public/about.html", /<dt>Recognition<\/dt><dd>[^<]*<\/dd>/, () => "<dt>Recognition</dt><dd>Awwwards: 1× Site of the Month, 3× Site of the Day, 2× Honorable Mention</dd>"],
];
for (const [f, re, to] of edits) {
  if (!fs.existsSync(f)) { console.error("copy: missing " + f); continue; }
  const s = fs.readFileSync(f, "utf8");
  if (!re.test(s)) { console.error("copy: no match in " + f + " for " + re); continue; }
  fs.writeFileSync(f, s.replace(re, to));
}
console.log("copy ok");
