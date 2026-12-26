// Works page: the bands. Everything follows the scroll, so it runs backwards as well as forwards and
// nothing ever has to be waited for. Panels only slide (transforms); the picture of a band is drawn on a canvas,
// in blocks that get smaller as the band opens.
// the menu behind the header button (its look is in bar.css / bar.js)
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
  const root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let lenis = null;
  if (!reduce && typeof window.Lenis === "function") { lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 }); window.__lenis = lenis; }
  const sec = document.querySelector(".sl"); if (!sec) return;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, range = (v, a, b) => clamp((v - a) / (b - a)), sm = (t) => t * t * (3 - 2 * t);
  const pin = sec.querySelector(".sl__pin"), title = sec.querySelector(".sl__t"), more = sec.querySelector(".sl__more"), moreN = more.querySelector(".sl__n"), moreG = more.querySelector(".sl__g");
  const tmp = document.createElement("canvas"), tg = tmp.getContext("2d");
  const B = [...sec.querySelectorAll(".sl__l .sl__b")].map((el, i) => { const q = (s) => el.querySelector(s); return { el, i, a: q("a"), img: q(".sl__i"), ph: q(".sl__p"), phi: q(".sl__p img"), cv: q(".sl__c"), g: q(".sl__c").getContext("2d"), n: q(".sl__n"), m: q(".sl__m"), go: q(".sl__g"), key: "" }; });
  const N = B.length;
  let W = 0, H = 0, D = 1, port = false, c = 52, T0 = 0, eq = 0, pad = 16, gs = 72, tail = 52, tk = null, barB = 100, mx = 0, my = 0, tx = 0, ty = 0;
  sec.classList.add("on");

  // capital height and where it sits in the line box, read from the font itself
  const mg = document.createElement("canvas").getContext("2d");
  const cap = (el, fs) => { mg.font = '700 200px "Stack Sans Headline"'; const h = mg.measureText("E").actualBoundingBoxAscent / 200 || 0.7; const k = document.createElement("i"); k.style.cssText = "display:inline-block;width:0;height:0"; el.appendChild(k); const t = el.style.transform; el.style.transform = "none"; const off = k.getBoundingClientRect().bottom - el.getBoundingClientRect().top - h * fs; el.style.transform = t; k.remove(); return { h: h * fs, off }; };
  const fit = (el, w, maxCap) => { el.style.fontSize = "100px"; el.style.width = "max-content"; const nat = el.offsetWidth || 1; const fs = Math.min(100 * w / nat, maxCap / 0.7); el.style.fontSize = `${fs.toFixed(2)}px`; return { fs, w: nat * fs / 100, ...cap(el, fs) }; };
  function measure() {
    W = pin.clientWidth; H = pin.clientHeight; D = Math.min(devicePixelRatio || 1, 1.75); port = W / H <= 0.95; root.classList.toggle("sl-port", port);
    pad = parseFloat(getComputedStyle(title).left); c = port ? Math.max(50, Math.min(58, H * 0.066)) : H < 520 ? H * 0.08 : Math.max(46, H * 0.066); tail = c; gs = port ? 56 : Math.max(56, W * 0.045);
    const b = document.querySelector(".hbar"); barB = b ? b.offsetTop + b.offsetHeight : 100;
    T0 = Math.max(barB + 90, H * (port ? 0.34 : 0.4)); eq = (H - T0 - tail) / N;
    tk = fit(title, W - 2 * pad, T0 - barB - 34);
    B.forEach((o) => {
      o.f = fit(o.n, port ? W - 2 * pad : W * 0.335, H * 0.26); o.cv.width = Math.round(W * D); o.cv.height = Math.round(H * D); o.key = "";
      o.pw = W * 0.135; o.ph.style.width = `${o.pw}px`; o.ph.style.height = `${(o.pw * 2.1).toFixed(0)}px`; o.go.style.setProperty("--gs", `${gs}px`);
    });
    more.fk = fit(moreN, W * 0.3, tail * 0.42); moreG.style.setProperty("--gs", `${Math.round(tail * 0.62)}px`);
    sec.style.height = `${Math.round(H * (1 + N * 0.95))}px`; draw(true);
  }

  // the picture: covers its window; blocks of `px`, then the real thing
  function paint(o, r, px, z) {
    const src = port && o.phi.complete && o.phi.naturalWidth ? o.phi : o.img, key = [r.x, r.y, r.w, r.h, px, z, src.complete].map((v) => (typeof v === "number" ? v.toFixed(px < 2 ? 1 : 0) : v)).join();
    if (key === o.key) return; o.key = key; const g = o.g; g.clearRect(0, 0, o.cv.width, o.cv.height);
    if (!src.complete || !src.naturalWidth || r.w < 2 || r.h < 1) return;
    const iw = src.naturalWidth, skip = src === o.phi && o.i === 3 ? iw * 0.115 : 0, ih = src.naturalHeight - skip, tall = ih / iw > 1.15;
    // cover the window at its open size, so nothing jumps while it opens
    const s = Math.max(r.W / iw, r.H / ih) * z, sw = r.w / s, sh = r.h / s, sx = clamp((iw - sw) / 2, 0, Math.max(0, iw - sw)), sy = skip + clamp(tall ? (ih - sh) * 0.02 + (r.sy || 0) / s : (ih - sh) / 2, 0, Math.max(0, ih - sh));
    if (px < 1.7) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(src, sx, sy, sw, sh, r.x * D, r.y * D, r.w * D, r.h * D); return; }
    const cx = Math.max(2, Math.round(r.w / px)), cy = Math.max(1, Math.round(r.h / px)); tmp.width = cx; tmp.height = cy; tg.imageSmoothingEnabled = true; tg.drawImage(src, sx, sy, sw, sh, 0, 0, cx, cy);
    g.imageSmoothingEnabled = false; g.drawImage(tmp, 0, 0, cx, cy, r.x * D, r.y * D, r.w * D, r.h * D);
  }

  let lastS = -1, lm = "";
  function draw(force) {
    const seg = H * 0.95, s = clamp((scrollY - sec.offsetTop) / seg, 0, N), k = `${mx.toFixed(3)},${my.toFixed(3)}`; if (!force && s === lastS && k === lm) return; lastS = s; lm = k;
    // stops: each band stays open for a while before it hands over
    const base = Math.floor(Math.min(s, N - 0.0001)), fr = s - base, f = base - 1 + (base === 0 ? sm(range(fr, 0.02, 0.8)) : sm(range(fr, 0.28, 0.86)));
    const t = clamp(f + 1), ff = Math.max(0, f), T = T0 * (1 - t), room = H - c * (N - 1) - tail - c;
    title.style.transform = `translate3d(0, ${(T - 22 - tk.h - tk.off).toFixed(2)}px, 0)`;
    let y = T;
    B.forEach((o, i) => {
      const op = sm(clamp(1 - Math.abs(ff - i))), h = lerp(eq, c + room * op, t), q = clamp((h - c) / room), e = sm(range(q, 0.16, 0.92)), strip = Math.min(h, eq);
      o.y = y; o.h = h; o.el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      // name
      const cs = Math.min(strip * 0.44 / o.f.h, ((port ? W * 0.52 : W * 0.46) - pad - 14) / o.f.w), k = lerp(cs, 1, e), nyO = port ? Math.max(26, barB + 16 - y) : h - o.f.h - Math.max(28, H * 0.05), ny = lerp((strip - o.f.h * cs) / 2, nyO, e);
      o.n.style.transform = `translate3d(${pad}px, ${(ny - o.f.off * k).toFixed(2)}px, 0) scale(${k.toFixed(4)})`;
      // picture window
      const under = nyO + o.f.h + (port ? 74 : 0);
      const R = port ? { x: 0, y: under, w: W, h: Math.max(10, h - under) } : { x: W * 0.46, y: 0, w: W * 0.54, h };
      const S = { x: W * (port ? 0.52 : 0.46), y: 0, w: W * (port ? 0.48 : 0.54), h };
      const full = c + room, win = { x: lerp(S.x, R.x, e), y: lerp(S.y, R.y, e), w: lerp(S.w, R.w, e), h: Math.max(1, lerp(S.h, R.h, e)), W: R.w, H: port ? full - 26 - o.f.h - 74 : full, sy: (1 - e) * 120 };
      const blocks = port ? 26 : 40, px = reduce ? 1 : lerp(blocks, 1, Math.pow(range(q, 0.1, 0.8), 0.6)); paint(o, win, px, 1.08 - 0.06 * e);
      // words, arrow, phone
      const w = range(e, 0.7, 1), my_ = port ? nyO + o.f.h + 18 : Math.max(32, 0);
      o.m.style.opacity = w.toFixed(3); o.m.style.transform = `translate3d(0, ${(my_ + (1 - w) * 24).toFixed(1)}px, 0)`;
      o.go.style.transform = port ? `translate3d(${(W - pad - gs).toFixed(1)}px, ${(nyO + o.f.h + 9).toFixed(1)}px, 0) scale(${sm(w).toFixed(3)})` : `translate3d(${pad}px, ${(nyO - gs - 26).toFixed(1)}px, 0) scale(${sm(w).toFixed(3)})`;
      if (!port) { const pe = sm(range(e, 0.45, 1)); o.ph.style.visibility = pe > 0 ? "visible" : "hidden"; o.ph.style.transform = `translate3d(${(W * 0.395 + mx * -26).toFixed(1)}px, ${(lerp(h + 40, h - o.pw * 1.62, pe) + my * -18).toFixed(1)}px, 0) rotate(${(-4 + mx * 3 + (1 - pe) * 8).toFixed(2)}deg)`; }
      o.a.tabIndex = 0; y += h;
    });
    more.style.transform = `translate3d(0, ${(H - tail).toFixed(1)}px, 0)`;
    moreN.style.transform = `translate3d(${pad}px, ${((tail - more.fk.h) / 2 - more.fk.off).toFixed(1)}px, 0)`; moreG.style.transform = `translate3d(${(W - pad - tail * 0.62).toFixed(1)}px, ${(tail * 0.19).toFixed(1)}px, 0)`;
  }

  // focus may scroll a clipped box in older browsers: put it back
  [pin, ...B.map((o) => o.el)].forEach((el) => el.addEventListener("scroll", () => { el.scrollTop = 0; }));
  if (fine && !reduce) addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
  B.forEach((o) => {
    o.a.addEventListener("focus", () => { if (o.a.matches(":focus-visible")) scrollTo(0, sec.offsetTop + H * 0.95 * (o.i + 1)); });
    [o.img, o.phi].forEach((im) => { if (!im.complete) im.addEventListener("load", () => { o.key = ""; draw(true); }); });
  });
  const loop = (now) => { if (lenis) lenis.raf(now); mx = Math.abs(tx - mx) < 0.0004 ? tx : lerp(mx, tx, 0.07); my = Math.abs(ty - my) < 0.0004 ? ty : lerp(my, ty, 0.07); draw(false); requestAnimationFrame(loop); };
  measure(); requestAnimationFrame(loop);
  let rz, lw = innerWidth; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (fine || innerWidth !== lw) { lw = innerWidth; measure(); } }, 120); });
  addEventListener("load", () => {
    // letters turn to pixels under the pointer (bar.js)
    const b = window.__bar; if (b && fine) B.forEach((o) => { const t = o.n.textContent.trim(); o.n.setAttribute("aria-label", t); o.n.innerHTML = b.split(t); const ch = [...o.n.querySelectorAll(".bch")]; o.el.addEventListener("pointermove", (e) => b.sweep(ch, e.clientX, e.clientY, 70)); o.ch = ch; });
    // widths are fixed in em at natural size, so a letter can change its face without moving the others
    const lock = () => { if (b && fine) B.forEach((o) => { o.ch.forEach((c) => { c.style.width = ""; }); const fs = parseFloat(o.n.style.fontSize); o.ch.map((c) => c.offsetWidth / fs).forEach((v, i) => { if (v) o.ch[i].style.width = `${v.toFixed(4)}em`; }); }); measure(); };
    measure(); lock(); document.fonts?.ready.then(() => { measure(); lock(); });
  });
})();
