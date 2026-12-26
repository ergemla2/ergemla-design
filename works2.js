// Works on the home page: "MADE TO" with a looping word you can spin, the swinging yellow label,
// cards that open as they arrive, and on phones a pinned strip that travels sideways with the scroll.
(() => {
  const wk = document.querySelector(".wk"); if (!wk || !window.__bar) return;
  const $ = (s) => wk.querySelector(s), $$ = (s) => [...wk.querySelectorAll(s)], { split, lock, sweep } = window.__bar;
  const root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, port = () => root.classList.contains("is-port");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;

  /* title */
  const title = $(".wk__t"), made = $(".wk__m"); made.innerHTML = split(made.textContent.trim());

  /* reel: turns by itself, faster with the scroll; drag it, tap it for the next word, touch a letter to set it solid */
  const rl = $(".rl"), words = $$(".rl__w"), N = words.length;
  words.forEach((w) => { w.innerHTML = split(w.textContent.trim()); });
  const chars = words.flatMap((w) => [...w.querySelectorAll(".bch")]);
  let pos = 0, tgt = 0, idle = 0, push = 0, step = 100, hold = null, moved = 0;
  const next = (d = 1) => { tgt = Math.round(tgt) + d; idle = 0; };
  rl.addEventListener("pointerdown", (e) => { hold = e.clientY; moved = 0; rl.setPointerCapture(e.pointerId); });
  rl.addEventListener("pointermove", (e) => {
    if (hold != null) { const d = hold - e.clientY; hold = e.clientY; moved += Math.abs(d); tgt += d / step; pos += d / step; idle = 0; }
    else sweep(chars, e.clientX, e.clientY, step * 0.55);
  });
  const drop = () => { if (hold == null) return; hold = null; if (moved < 6) next(); else tgt = Math.round(tgt + clamp(tgt - pos, -0.4, 0.4)); };
  ["pointerup", "pointercancel"].forEach((t) => rl.addEventListener(t, drop));
  rl.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, Enter: 1, " ": 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); next(d); } });
  const draw = () => words.forEach((w, i) => {
    const d = ((((i - pos + N / 2) % N) + N) % N) - N / 2;
    w.style.transform = `translate3d(0, ${(d * step).toFixed(2)}px, 0)`; w.style.visibility = Math.abs(d) > 1.2 ? "hidden" : "visible";
  });

  /* label */
  const lbl = $(".lbl"), c = $(".lbl em"), sm = $(".lbl__sm");
  sm.innerHTML = sm.textContent.trim().split(" ").map((w, k) => `<i style="--k:${k}">${w}</i>`).join(" ");
  let a = 0, av = 0, spin = 0, drag = null, seen = false;
  lbl.addEventListener("pointerdown", (e) => { drag = e.clientX; lbl.setPointerCapture(e.pointerId); });
  lbl.addEventListener("pointermove", (e) => { if (drag != null) av += clamp((drag - e.clientX) * 0.05, -4, 4), drag = e.clientX; else av += clamp(-e.movementX * 0.05, -1.2, 1.2); });
  ["pointerup", "pointercancel"].forEach((t) => lbl.addEventListener(t, () => { drag = null; }));
  new IntersectionObserver((es, ob) => es.forEach((e) => {
    if (!e.isIntersecting || seen) return; seen = true; ob.disconnect();
    title.classList.add("on"); lbl.classList.add("on"); setTimeout(() => { av += 5; }, 900);
  }), { rootMargin: "0px 0px -12% 0px" }).observe(title);

  /* cards */
  const pin = $(".wk__pin"), stage = $(".wk__s"), strip = $(".wk__g"), li = $$(".wk__g li:not(.wk__l)");
  const scr = li.map((l) => ({ l, s: l.querySelector(".wc__scr"), v: l.querySelector(".wc__vw") }));
  if (!reduce) wk.classList.add("is-live");
  const seeCard = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; seeCard.unobserve(e.target); e.target.classList.add("in"); setTimeout(() => e.target.classList.add("set"), 1900);
  }), { threshold: 0, rootMargin: "0px 0px -14% 0px" });
  li.forEach((l) => seeCard.observe(l));

  let dist = 0, x = 0, H = innerHeight;
  function measure() {
    step = parseFloat(getComputedStyle(title).fontSize) * 1.02; lock(chars); H = stage.clientHeight;
    const side = port() && !reduce;
    dist = side ? Math.max(0, strip.scrollWidth - innerWidth) : 0;
    pin.style.height = side ? `${Math.round(H + dist * 1.15 + H * 0.25)}px` : "";
    if (!side) { strip.style.transform = ""; scr.forEach((c) => { c.s.style.transform = ""; }); }
    scr.forEach((c) => { c.max = Math.max(0, c.s.offsetHeight - c.v.clientHeight); });
    draw();
  }
  // a sideways swipe on the strip scrolls the page, so both gestures do the same thing
  let tx = null, ty = 0, dir = 0;
  strip.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; dir = 0; }, { passive: true });
  strip.addEventListener("touchmove", (e) => {
    if (!dist || tx == null) return; const X = e.touches[0].clientX, Y = e.touches[0].clientY;
    if (!dir) dir = Math.abs(X - tx) > Math.abs(Y - ty) + 4 ? 1 : Math.abs(Y - ty) > 6 ? 2 : 0;
    if (dir === 1) { if (e.cancelable) e.preventDefault(); scrollBy(0, (tx - X) * 1.15); tx = X; }
  }, { passive: false });
  const at = (l) => pin.getBoundingClientRect().top + scrollY + H * 0.08 + clamp(l.offsetLeft - 16, 0, dist) * 1.15;
  li.forEach((l) => l.firstElementChild.addEventListener("focus", (e) => { if (dist && e.target.matches(":focus-visible")) { stage.scrollLeft = 0; scrollTo(0, at(l)); } }));

  let ly = scrollY, last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.04, (now - last) / 1000), dy = scrollY - ly; last = now; ly = scrollY;
    const r = wk.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < -80) return;
    if (seen && !reduce) {
      // label: a damped pendulum pushed by the scroll
      av += clamp(dy * 0.035, -2.2, 2.2); av += (-a * 60 * dt - av * 3.2 * dt); a = clamp(a + av * 60 * dt * 0.35, -28, 28);
      spin += (36 + Math.abs(dy) * 30) * dt;
      lbl.style.setProperty("--a", `${a.toFixed(2)}deg`); c.style.setProperty("--s", `${spin.toFixed(1)}deg`);
      // reel
      if (hold == null) { idle += dt; push += Math.abs(dy) / 420; if (push > 1) { push = 0; next(); } if (idle > 1.9) next(); }
    }
    pos = reduce ? tgt : lerp(pos, tgt, 1 - Math.pow(0.002, dt)); draw();
    if (!dist) return;
    const goal = clamp((-pin.getBoundingClientRect().top - H * 0.08) / 1.15, 0, dist);
    x = Math.abs(goal - x) > innerWidth * 2 ? goal : lerp(x, goal, 1 - Math.pow(0.00002, dt));
    strip.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0)`;
    // each page scrolls a little while its card crosses the screen
    scr.forEach((s) => { const w = s.l.offsetWidth, k = clamp((innerWidth - (s.l.offsetLeft - x)) / (innerWidth + w)); s.s.style.transform = `translate3d(0, ${(-clamp((k - 0.45) / 0.5) * Math.min(s.max, s.v.clientHeight * 0.55)).toFixed(1)}px, 0)`; });
  }
  measure(); addEventListener("load", measure);
  (document.fonts ? document.fonts.load('400 40px "Rubik 80s Fade"').catch(() => {}) : Promise.resolve()).then(measure); document.fonts?.ready.then(measure);
  scr.forEach((s) => s.s.querySelector("img").addEventListener("load", measure));
  let rz, lw = innerWidth; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!port() || innerWidth !== lw) { lw = innerWidth; measure(); } }, 140); });
  (window.__loader || Promise.resolve()).then(() => setTimeout(measure, 50));
  requestAnimationFrame(frame);
})();
