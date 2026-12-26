// Hero v2 (home). v3.js keeps running the belt, the loader hand-off and the scroll exit of the intro.
// The bar and the menu are in bar.js, shared by every page.
(() => {
  const root = document.documentElement, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const port = () => root.classList.contains("is-port");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), range = (v, a, b) => clamp((v - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t), io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const hero = $(".h2"); if (!hero) return;

  const { split, lock, sweep, tick } = window.__bar;   // letters and clocks, from bar.js

  /* marquee */
  const mq = $(".mq"), track = $(".mq__track"), one = `<span class="mq__run">${split("MAKING THINGS MAKE SENSE")}</span>`;
  track.innerHTML = one + one + one;
  const mch = $$(".bch:not(.sp)", track); let runW = 0;
  ["pointermove", "pointerdown"].forEach((t) => mq.addEventListener(t, (e) => sweep(mch, e.clientX, e.clientY, mq.offsetHeight * 0.85)));

  /* skills: a ring twice as long as the list, so one row can leave the top while the next arrives below */
  const sk = $(".sk"), n0 = sk.children.length, OPS = [1, 0.8, 0.6, 0.4, 0.2, 0.1];
  [...sk.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); sk.appendChild(c); });
  const items = [...sk.children], RING = items.length;
  let row = 26, vis = n0, skT = 0;
  function drawSkills(k) {
    const cyc = 2.4, mv = 1.3, ph = skT % cyc, pos = Math.floor(skT / cyc) + (ph > cyc - mv ? io((ph - cyc + mv) / mv) : 0);
    const last = OPS[vis - 1];
    items.forEach((li, i) => {
      let s = (((i - pos) % RING) + RING) % RING; if (s > RING - 1) s -= RING;
      let a = 0, b = 0, d = 0;
      if (s < 0) { const t = smooth(1 + s); a = t; b = (1 - t) * 3; d = s * 0.3; }                                          // out: lifts away and softens
      else if (s <= vis - 1) { const f = Math.floor(s); a = lerp(OPS[f], OPS[Math.min(vis - 1, f + 1)], s - f); }
      else if (s < vis) { const t = smooth(vis - s); a = last * t; b = (1 - t) * 3; d = (s - vis + 1) * 0.3; }                // in: rises out of the same blur
      li.style.transform = `translate3d(0, ${((s + d) * row).toFixed(2)}px, 0)`;
      li.style.opacity = (a * k).toFixed(3); li.style.filter = b > 0.02 ? `blur(${b.toFixed(2)}px)` : "none";
    });
  }
  const measure = () => {
    row = items[0].offsetHeight || 26; vis = clamp(Math.round(sk.clientHeight / row), 1, n0);
    lock(mch); runW = track.firstElementChild.offsetWidth;
  };

  /* meta: decodes like a dot-matrix display finding the word */
  const G = "#%*+=:./\\";
  const decode = (el, delay) => {
    let f = 0; const txt = el.textContent;
    setTimeout(function step() {
      el.classList.add("go"); f++; const n = Math.floor(f / 2);
      el.textContent = [...txt].map((c, i) => (i < n || c === " " ? c : G[(i + f) % G.length])).join("");
      if (n < txt.length && !reduce) requestAnimationFrame(step); else { el.textContent = txt; tick(); }
    }, delay);
  };

  /* frame: marquee drift + scroll speed-up, skills, and everything leaving with the scroll */
  const rule = $(".rule", hero), meta = $(".meta", hero);
  let t0 = null, last = performance.now(), x = 0, v = 0, vel = 0, ly = scrollY;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    vel = lerp(vel, scrollY - ly, 0.2); ly = scrollY;
    const e = scrollY / innerHeight; if (e > 1.05 && hero.dataset.off) return;
    hero.dataset.off = e > 1.05 ? "1" : "";
    const u = Math.max(0.55, innerWidth / 1600), k = t0 == null ? 0 : now - t0, out = range(e, 0, 0.55);
    if (!reduce && k > 1400) { v = lerp(v, 112 * u + Math.min(1400 * u, Math.abs(vel) * 38 * u), 0.08); x -= v * dt; }
    if (runW) x %= runW;
    track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    if (!reduce && t0 != null) skT += dt;
    drawSkills(range(k, 200, 1200) * (1 - range(e, 0.05, 0.4)));
    mq.style.translate = `0 ${(-out * innerHeight * 0.05).toFixed(1)}px`; mq.style.opacity = 1; // it leaves last, right above the About card
    [rule, meta].forEach((el) => { el.style.translate = `0 ${(-smooth(out) * innerHeight * 0.4).toFixed(1)}px`; el.style.opacity = 1 - range(e, 0.05, 0.35); });
  }
  const fonts = Promise.race([document.fonts ? Promise.all(['700 20px "Stack Sans Headline"', '900 20px "Doto"', '400 20px "Rubik Pixels"'].map((f) => document.fonts.load(f))).catch(() => {}) : 0, new Promise((r) => setTimeout(r, 1500))]);
  fonts.then(measure); document.fonts?.ready.then(measure);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(measure, 120); });
  (window.__loader || Promise.resolve()).then(() => fonts).then(() => {
    measure(); t0 = performance.now(); hero.classList.add("on"); root.classList.add("bar-on");
    $$("span", meta).forEach((el, i) => decode(el, 900 + i * 200));
    setTimeout(() => { hero.classList.add("ready"); root.classList.add("bar-ready"); }, 1900);
  });
  requestAnimationFrame(frame);
})();
