(() => {
  const burger = document.querySelector(".burger"), menu = document.getElementById("menu"), root = document.documentElement;
  function setMenu(open) {
    menu.classList.toggle("is-open", open); root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
    menu.toggleAttribute("inert", !open);
  }
  menu.setAttribute("inert", "");
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("is-open")) { e.stopImmediatePropagation(); setMenu(false); burger.focus(); } }, true);
  const clock = menu.querySelector(".menu__clock b");
  const tick = () => { clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi" }).format(new Date()); };
  tick(); setInterval(tick, 15000);
})();

(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const t = $(a.getAttribute("href")); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 });
    }));
  }

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".rv").forEach((el) => io.observe(el));

  /* ---------- hero ---------- */
  const ah = $(".ah"), sent = $(".ah__s"), words = $$(".ah__w", ah);
  words.forEach((w, k) => { w.innerHTML = `<i>${w.textContent}</i>`; w.style.setProperty("--k", k); });
  const big = $(".ah__big"), letters = $$(":scope > span", big);
  letters.forEach((l, k) => l.querySelector("i").style.setProperty("--k", k));
  const fitBig = () => { big.style.fontSize = "100px"; const nat = letters.reduce((w, l) => w + l.getBoundingClientRect().width, 0); big.style.fontSize = `${Math.floor((big.clientWidth / nat) * 100 * 0.98)}px`; };
  // FLIP: measure where each word would sit in one centred line, and start it there
  let S = 0.42;
  const place = () => {
    const pin = $(".ah__pin").getBoundingClientRect(), cs = getComputedStyle(sent), fs = parseFloat(cs.fontSize);
    const m = document.createElement("div");
    m.style.cssText = `position:absolute;left:0;right:0;top:0;visibility:hidden;white-space:nowrap;text-align:center;font-family:${cs.fontFamily};font-weight:${cs.fontWeight};letter-spacing:-0.05em;line-height:1;font-size:100px`;
    m.innerHTML = words.map((w) => `<span>${w.textContent}</span>`).join(" ");
    $(".ah__pin").appendChild(m);
    const w100 = [...m.children].reduce((a, c) => a + c.getBoundingClientRect().width, 0) * 1.08;
    S = Math.min(0.42, (pin.width * 0.84) / w100 * 100 / fs);
    m.style.fontSize = `${fs * S}px`;
    const ms = [...m.children];
    words.forEach((w, k) => {
      const i = w.querySelector("i"), r = i.getBoundingClientRect(), mr = ms[k].getBoundingClientRect();
      const cy = pin.top + pin.height * 0.45;
      i.style.setProperty("--fx", `${(mr.left - r.left).toFixed(1)}px`);
      i.style.setProperty("--fy", `${(cy - (r.top + r.height / 2)).toFixed(1)}px`); i.style.setProperty("--fs", S);
    });
    m.remove();
    const bc = big.getBoundingClientRect(), mid = bc.left + bc.width / 2;
    letters.forEach((l) => { const r = l.getBoundingClientRect(); l.querySelector("i").style.setProperty("--cx", `${(mid - (r.left + r.width / 2)).toFixed(1)}px`); });
  };
  const run = () => {
    fitBig();
    if (reduce) { ah.classList.add("is-show", "is-apart"); return; }
    place();
    requestAnimationFrame(() => { ah.classList.add("is-show"); setTimeout(() => ah.classList.add("is-apart"), 1150); });
  };
  // wait for the headline face itself, otherwise the line is measured in the fallback font and the words collide
  const fontsIn = document.fonts ? Promise.all([document.fonts.load('700 100px "Stack Sans Headline"'), document.fonts.load('400 16px "Stack Sans Text"')]).then(() => document.fonts.ready) : Promise.resolve();
  let ran = false; const once = () => { if (!ran) { ran = true; run(); } };
  fontsIn.then(once, once); setTimeout(once, 3000);
  addEventListener("resize", () => { fitBig(); });
  const DIR = words.map((w) => (+w.style.getPropertyValue("--c") <= 4 ? -1 : 1));
  const LS = [0.55, 0.85, 0.4, 0.75, 0.6];

  /* ---------- bio + statement ---------- */
  const bio = $(".bio"), frame = $(".bio__frame");
  const stLines = $$(".st__l");

  /* ---------- chapters: ruler + active row ---------- */
  const rows = $$(".cv__row"), span = $(".cv__span"), yrs = $$(".cv__years span");
  let cur = -1;
  const setRow = (i) => {
    if (i === cur) return; cur = i;
    rows.forEach((r, k) => r.classList.toggle("is-on", k === i));
    const r = rows[i], f = +r.dataset.f - 2015, t = Math.min(12, +r.dataset.t - 2015);
    span.style.setProperty("--sf", f); span.style.setProperty("--sw", Math.max(1, t - f));
    yrs.forEach((y, k) => y.classList.toggle("on", k >= f && k < Math.max(f + 1, t)));
  };
  setRow(0);

  /* ---------- kind words: painted on scroll ---------- */
  const kw = $(".kw"), qs = $$(".kw__q"), kwC = $(".kw__c b");
  const qWords = qs.map((q) => { const b = q.querySelector("blockquote"); b.innerHTML = b.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" "); return $$(".w", b); });
  let kwCur = -1;
  const cvSec = $(".cv");

  /* ---------- tone under the fixed logo ---------- */
  const toned = $$("[data-tone]");
  const toneAt = (y) => { for (const s of toned) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) return s.dataset.tone; } return "dark"; };

  /* ---------- scroll-linked ---------- */
  const onScroll = () => {
    const H = innerHeight;
    // hero: words drift apart and fade, letters rise at their own speeds
    const hr = ah.getBoundingClientRect(), hp = reduce ? 0 : clamp(-hr.top / (hr.height - H));
    $(".ah__pin").style.setProperty("--hs", hp.toFixed(4));
    if (hr.bottom > 0) {
      words.forEach((w, k) => { w.style.setProperty("--sx", `${(DIR[k] * hp * innerWidth * 0.22).toFixed(1)}px`); w.style.setProperty("--sy", `${(-hp * H * (0.12 + (k % 3) * 0.08)).toFixed(1)}px`); w.style.setProperty("--so", clamp(1 - hp * 2.2).toFixed(3)); });
      letters.forEach((l, k) => { l.style.setProperty("--ly", `${(-hp * H * LS[k] * 0.4).toFixed(1)}px`); l.style.setProperty("--lr", `${((k - 2) * hp * 4).toFixed(2)}deg`); });
    }
    // bio: the light comes on while the text is read
    const br = bio.getBoundingClientRect();
    frame.style.setProperty("--l", (reduce ? 1 : clamp((H * 0.7 - br.top) / (br.height * 0.6))).toFixed(4));
    // statement: each line is inked in from the left
    stLines.forEach((l, k) => { const r = l.getBoundingClientRect(); l.style.setProperty("--p", (reduce ? 1 : clamp((H * 0.85 - r.top) / (H * 0.45))).toFixed(4)); });
    // chapters
    let best = 0, bd = 1e9; rows.forEach((row, i) => { const b = row.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - H * 0.55); if (d < bd) { bd = d; best = i; } });
    setRow(best);
    const cvr = cvSec.getBoundingClientRect(); root.classList.toggle("cv-on", cvr.top < H * 0.6 && cvr.bottom > H * 0.5);
    // kind words: paint each quote from 80% to 30% of the screen, tint the section with the quote being read
    let act = 0;
    qs.forEach((q, k) => {
      const r = q.querySelector("blockquote").getBoundingClientRect();
      const p = reduce ? 1 : clamp((H * 0.8 - r.top) / (r.height + H * 0.35));
      const n = Math.round(p * qWords[k].length); qWords[k].forEach((w, i) => w.classList.toggle("on", i < n));
      q.style.setProperty("--done", p >= 0.98 ? 1 : 0);
      if (r.top < H * 0.6) act = k;
    });
    const kr = kw.getBoundingClientRect(), inKw = kr.top < H * 0.5 && kr.bottom > H * 0.4;
    const want = inKw ? act : -1;
    if (want !== kwCur) { kwCur = want; kw.style.setProperty("--kbg", want < 0 ? "var(--paper)" : qs[want].dataset.bg); kwC.textContent = Math.max(0, want) + 1; }
    root.classList.toggle("tone-light", toneAt(40) === "light");
  };
  if (lenis) lenis.on("scroll", onScroll); else addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll); onScroll();

  /* ---------- footer: copy the address, fit the wordmark ---------- */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const done = () => { b.classList.add("is-done"); b.firstChild.textContent = "Copied"; setTimeout(() => { b.classList.remove("is-done"); b.firstChild.textContent = "Copy"; }, 1800); };
    const sel = () => { const rg = document.createRange(); rg.selectNodeContents($(".contact__addr")); const g = getSelection(); g.removeAllRanges(); g.addRange(rg); };
    try { navigator.clipboard.writeText(b.dataset.copy).then(done, sel); } catch (_) { sel(); }
  }));
  const wm = $(".wordmark");
  const fitWm = () => {
    if (!wm) return; wm.style.fontSize = "100px";
    const cs = getComputedStyle(wm), avail = wm.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const nat = [...wm.children].reduce((w, s) => w + s.getBoundingClientRect().width, 0);
    wm.style.fontSize = `${Math.floor((avail / nat) * 100 * 0.97)}px`;
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitWm); addEventListener("resize", fitWm);

  if (lenis) { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
})();
