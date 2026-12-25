// Hero v2 + full menu (home). v3.js keeps running the belt, the loader hand-off, the scroll exit of the
// intro and the menu's open state (#menu.is-open); this file adds what is new around them.
(() => {
  const root = document.documentElement, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const port = () => root.classList.contains("is-port");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), range = (v, a, b) => clamp((v - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t), io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const hero = $(".h2"), menu = $("#menu"); if (!hero || !menu) return;

  /* clocks */
  const time = () => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Tbilisi" }).format(new Date());
  const clocks = $$("[data-tbs]"), tick = () => clocks.forEach((c) => { c.textContent = c.dataset.tbs.replace("%", time()); });
  tick(); setInterval(tick, 15000);

  /* letters: each keeps its own width, so swapping to the pixel face never moves its neighbours */
  const split = (t) => [...t].map((c, k) => (c === " " ? `<span class="ch sp" style="--k:${k}"> </span>` : `<span class="ch" style="--k:${k}">${c}</span>`)).join("");
  const lock = (list) => {
    list.forEach((c) => { c.style.width = ""; });
    const w = list.map((c) => c.offsetWidth ? c.getBoundingClientRect().width / parseFloat(getComputedStyle(c).fontSize) : 0);
    list.forEach((c, i) => { if (w[i]) c.style.width = w[i].toFixed(4) + "em"; });
  };
  const timers = new WeakMap();
  const pixel = (el, ms) => { el.classList.add("px"); clearTimeout(timers.get(el)); timers.set(el, setTimeout(() => el.classList.remove("px"), ms)); };
  const sweep = (list, x, y, reach) => list.forEach((el) => {
    const r = el.getBoundingClientRect(); if (r.right < 0 || r.left > innerWidth) return;
    const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
    if (d < reach) pixel(el, 380 + (1 - d / reach) * 520 + Math.random() * 160);
  });

  /* marquee */
  const mq = $(".mq"), track = $(".mq__track"), one = `<span class="mq__run">${split("MAKING THINGS MAKE SENSE")}</span>`;
  track.innerHTML = one + one + one;
  const mch = $$(".ch:not(.sp)", track); let runW = 0;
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
  const bar = $(".hbar"), rule = $(".rule", hero), meta = $(".meta", hero);
  let t0 = null, last = performance.now(), x = 0, v = 0, vel = 0, ly = scrollY;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    vel = lerp(vel, scrollY - ly, 0.2); ly = scrollY;
    const e = scrollY / innerHeight; if (e > 1.05 && hero.dataset.off) return;
    hero.dataset.off = e > 1.05 ? "1" : "";
    const u = innerWidth / 1600, k = t0 == null ? 0 : now - t0, out = range(e, 0, 0.55);
    if (!reduce && k > 1400) { v = lerp(v, 112 * u + Math.min(1400 * u, Math.abs(vel) * 38 * u), 0.08); x -= v * dt; }
    if (runW) x %= runW;
    track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    if (!reduce && t0 != null) skT += dt;
    drawSkills(range(k, 200, 1200) * (1 - range(e, 0.05, 0.4)));
    // the page behind is warmer: grey in the hero, back to the site's cream as it leaves
    const g = smooth(range(k, 0, 1200)) * (1 - smooth(range(e, 0.35, 0.95))), mix = (a, b) => Math.round(lerp(a, b, g));
    hero.style.background = `rgb(${mix(220, 212)}, ${mix(220, 212)}, ${mix(208, 212)})`;
    bar.style.translate = `0 ${(-Math.min(scrollY, 200)).toFixed(1)}px`;
    mq.style.translate = `0 ${(-out * innerHeight * 0.32).toFixed(1)}px`; mq.style.opacity = 1 - range(e, 0.12, 0.42);
    [rule, meta].forEach((el) => { el.style.translate = `0 ${(-smooth(out) * innerHeight * 0.4).toFixed(1)}px`; el.style.opacity = 1 - range(e, 0.05, 0.35); });
  }
  const fonts = Promise.race([document.fonts ? Promise.all(['700 20px "Stack Sans Headline"', '900 20px "Doto"', '400 20px "Rubik Pixels"'].map((f) => document.fonts.load(f))).catch(() => {}) : 0, new Promise((r) => setTimeout(r, 1500))]);
  fonts.then(measure); document.fonts?.ready.then(measure);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(measure, 120); });
  (window.__loader || Promise.resolve()).then(() => fonts).then(() => {
    measure(); t0 = performance.now(); hero.classList.add("on");
    $$("span", meta).forEach((el, i) => decode(el, 900 + i * 200));
    setTimeout(() => hero.classList.add("ready"), 1900);
  });
  requestAnimationFrame(frame);

  /* ================= menu ================= */
  const toggle = $(".burger"), hb = $(".hb"), sheet = $(".mn__sheet"), nav = $(".mn__nav"), rows = $$(".mn__row"), pv = $(".mn__pv"), deck = $(".mn__deck"), cards = $$(".mn__c"), cap = $(".mn__cap"), idx = $(".mn__idx");
  hb.addEventListener("click", () => toggle.click());
  $$("[data-close]", menu).forEach((b) => b.addEventListener("click", () => { if (menu.classList.contains("is-open")) toggle.click(); }));
  rows.forEach((r) => { const l = $(".mn__l", r); l.innerHTML = split(l.textContent.trim()); r._ch = $$(".ch", l); });

  const W = [["Almasika", "almasika"], ["Modohouz", "modohouz"], ["Pine", "pine"], ["Rollpop", "rollpop"]];
  const im = (n) => `h2/menu/${n}.webp`;
  // back, middle, front
  const SETS = {
    idle: { im: ["work-modohouz", "work-rollpop", "work-almasika"], href: "works.html", pt: "Works" },
    about: { im: ["about-crowd", "about-face", "about-portrait"], href: "about.html", pt: "About", cap: ["Nicholas", "Tbilisi, Georgia", "Since 2012"] },
    works: {},
    igaming: { im: ["ig-3", "ig-2", "ig-1"], href: "igaming.html", pt: "iGaming", cap: ["Casinos", "Slots", "Original games"] },
    contact: { im: ["about-crowd", "about-portrait", "about-face"], href: "mailto:nicholasui.design@gmail.com", pt: "", cap: ["Email", "Behance", "Dribbble", "LinkedIn"] },
  };
  let cur = "", wi = 0, busy = 0;
  function show(key, i = 0) {
    if (key === cur && i === wi) return;
    const same = key === cur; cur = key; wi = i;
    let s = SETS[key];
    if (key === "works") s = { im: [2, 1, 0].map((d) => "work-" + W[(i + d) % 4][1]), href: W[i][1] + ".html", pt: W[i][0] };
    deck.href = s.href; deck.dataset.pt = s.pt; deck.setAttribute("aria-label", s.pt ? `Open ${s.pt}` : "Write an email");
    pv.classList.toggle("is-open", key !== "idle");
    if (!same) cap.innerHTML = key === "works" ? W.map(([n, f], k) => `<a href="${f}.html" data-pt="${n}" data-w="${k}">0${k + 1} ${n}</a>`).join("") : (s.cap || []).map((t) => `<span>${t}</span>`).join("");
    $$("a", cap).forEach((a, k) => a.classList.toggle("is-on", k === i));
    const id = ++busy;
    cards.forEach((c, k) => {
      const img = $("img", c), src = im(s.im[k]), put = () => { if (id !== busy) return; img.src = src; if (k === 2) pv.classList.toggle("is-note", key === "contact"); };
      if (reduce || port() || !menu.classList.contains("is-in")) return put();
      const from = key === "works" && same ? "translate(-14%, 6%) scale(0.94)" : "translate(0, 22%) scale(0.92)";
      c.animate([{ transform: "none", opacity: 1 }, { transform: from, opacity: 0 }], { duration: 150, delay: (2 - k) * 25, easing: "ease-in", fill: "backwards" }).finished.then(() => {
        if (id !== busy) return; put();
        c.animate([{ transform: from, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 650, delay: k * 40, easing: "cubic-bezier(0.19, 1, 0.22, 1)", fill: "backwards" });
      }).catch(() => {});
    });
  }
  function on(r) {
    rows.forEach((x) => x.classList.toggle("is-on", x === r)); nav.classList.toggle("has-on", !!r);
    idx.textContent = "Menu — " + (r ? r.dataset.pt : "Index");
    if (!r) show("idle"); else if (cur !== r.dataset.k) show(r.dataset.k);
  }
  const live = () => menu.classList.contains("is-open") && !port();
  rows.forEach((r) => {
    if (fine) {
      r.addEventListener("pointerenter", () => live() && on(r));
      r.addEventListener("pointermove", (e) => live() && sweep(r._ch, e.clientX, e.clientY, r.offsetHeight * 0.72));
    } else r.addEventListener("pointerdown", () => r._ch.forEach((c, k) => setTimeout(() => pixel(c, 420), k * 25)));
    r.addEventListener("focus", () => { if (live() && r.matches(":focus-visible")) on(r); });
  });
  [$(".mn__top"), $(".mn__foot")].forEach((b) => b.addEventListener("pointerenter", () => live() && on(null)));
  cap.addEventListener("pointerover", (e) => { const a = e.target.closest("[data-w]"); if (a) show("works", +a.dataset.w); });

  addEventListener("keydown", (e) => {
    if (!menu.classList.contains("is-open")) return;
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key], h = { ArrowRight: 1, ArrowLeft: 3 }[e.key];
    if (d) { e.preventDefault(); const i = rows.findIndex((r) => r.classList.contains("is-on")); rows[(i + d + (i < 0 && d < 0 ? 1 : 0) + 4) % 4].focus({ focusVisible: true }); on(rows.find((r) => r === document.activeElement)); }
    else if (h && cur === "works") { e.preventDefault(); show("works", (wi + h) % 4); }
    else if (e.key === "Tab") {
      const f = $$("a[href], button", sheet).filter((n) => n.offsetParent), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  const mail = $(".mn__mail"), hint = $("small", mail);
  mail.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("nicholasui.design@gmail.com"); hint.textContent = "[ Copied ]"; } catch (e) { location.href = "mailto:nicholasui.design@gmail.com"; }
    setTimeout(() => { hint.textContent = hint.dataset.t; }, 1800);
  });
  if (!fine) hint.dataset.t = hint.textContent = "[ Tap to copy ]";

  // the sheet grows out of whatever opened it: the white bar in the hero, the corner button further down
  const clip = () => {
    const s = sheet.getBoundingClientRect(), b = bar.getBoundingClientRect(), o = b.bottom > 0 && scrollY < innerHeight ? b : toggle.getBoundingClientRect();
    const c = o.width ? o : { top: s.top, bottom: s.top, left: innerWidth / 2, right: innerWidth / 2 };
    return `inset(${Math.max(0, c.top - s.top)}px ${Math.max(0, s.right - c.right)}px ${Math.max(0, s.bottom - c.bottom)}px ${Math.max(0, c.left - s.left)}px round 4px)`;
  };
  let anim = null, was = false;
  new MutationObserver(() => {
    const open = menu.classList.contains("is-open"); if (open === was) return; was = open;
    hb.setAttribute("aria-expanded", String(open));
    anim?.cancel();
    const small = clip(), full = `inset(0px 0px 0px 0px round ${port() ? 0 : 4}px)`;
    if (open) {
      menu.classList.add("is-shown"); sheet.scrollTop = 0; cur = ""; on(null);
      lock(rows.flatMap((r) => r._ch));
      anim = sheet.animate([{ clipPath: small }, { clipPath: full }], { duration: reduce ? 1 : 950, easing: "cubic-bezier(0.76, 0, 0.24, 1)" });
      requestAnimationFrame(() => requestAnimationFrame(() => { if (was) menu.classList.add("is-in"); }));
      $(".mn__close").focus({ preventScroll: true, focusVisible: false });
    } else {
      menu.classList.remove("is-in");
      anim = sheet.animate([{ clipPath: full }, { clipPath: small }], { duration: reduce ? 1 : 700, delay: reduce ? 0 : 140, easing: "cubic-bezier(0.76, 0, 0.24, 1)", fill: "both" });
      anim.finished.then(() => { menu.classList.remove("is-shown"); anim.cancel(); }).catch(() => {});
      if (scrollY < innerHeight) setTimeout(() => hb.focus({ preventScroll: true, focusVisible: false }), 0);
    }
  }).observe(menu, { attributes: true, attributeFilter: ["class"] });
  // pictures are fetched once the page has settled, so the first open never waits
  setTimeout(() => ["work-modohouz", "work-rollpop", "work-almasika", "work-pine", "about-crowd", "about-face", "about-portrait", "ig-1", "ig-2", "ig-3"].forEach((n) => { new Image().src = im(n); }), 6000);
})();
