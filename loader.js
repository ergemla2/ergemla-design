// Preloader. The work starts as giant pixels over the whole screen; every picture that follows is drawn
// with smaller ones inside a tighter window, until the last is sharp and sits in one card. That card and the
// others under it are then dealt into the hero's belt (v3.js), with no curtain and no pause.
// Counts to 100 with the page's images (never faster than MIN, never longer than MAX).
// window.__loader resolves at the hand-off, so the hero's own reveals start there.
(() => {
  const root = document.documentElement;
  let el = document.getElementById("loader");
  if (el && root.classList.contains("pt-in")) { el.remove(); el = null; }  // arriving from another page: the transition already covered the load
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let resolveGate;
  window.__loader = new Promise((r) => (resolveGate = r));
  if (!el) { root.classList.remove("is-loading"); document.querySelector(".loader-trail")?.remove(); resolveGate(); return; }
  scrollTo(0, 0);

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const box = el.querySelector(".loader__frame"), pics = [...box.querySelectorAll("img")], N = pics.length;
  const cv = el.querySelector("canvas"), g = cv.getContext("2d"), tmp = document.createElement("canvas"), tg = tmp.getContext("2d");
  // 32 x 24 previews travel inside the page, so the pixels are there before any picture is
  const tiny = pics.map((p) => { const i = new Image(); i.src = p.dataset.t; return i; });
  const cols = [...el.querySelectorAll(".ld3__n i")];

  const imgs = [...document.images];
  let loaded = 0; const bump = () => { loaded++; };
  imgs.forEach((i) => (i.complete ? bump() : (i.addEventListener("load", bump, { once: true }), i.addEventListener("error", bump, { once: true }))));
  const real = () => (imgs.length ? loaded / imgs.length : 1);

  let W = 0, H = 0, D = 1, home = null;
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; home = box.getBoundingClientRect(); };
  size(); addEventListener("resize", size);

  // window at step k: the whole screen first, then closer and closer to the card
  const step = (k) => { const t = k / (N - 1), e = t * t * (3 - 2 * t); return { x: lerp(0, home.left, e), y: lerp(0, home.top, e), w: lerp(W, home.width, e), h: lerp(H, home.height, e) }; };
  let r = null, px = 0, last = 0;

  function draw(k, sharp, dt) {
    const t = step(k), ease = 1 - Math.pow(0.0006, dt);
    if (!r) r = { ...t }; for (const q in t) r[q] = lerp(r[q], t[q], ease);
    const big = Math.max(W, H) / 9, want = sharp ? 0 : big * Math.pow(0.5, k * 0.92);   // pixel size halves with every picture
    px = px ? lerp(px, want, 1 - Math.pow(0.002, dt)) : want;
    const full = pics[k], ok = full.complete && full.naturalWidth, src = ok ? full : tiny[k];
    g.clearRect(0, 0, cv.width, cv.height);
    if (!src.complete || !src.naturalWidth) return;
    const iw = src.naturalWidth, ih = src.naturalHeight, s = Math.max(r.w / iw, r.h / ih), sw = r.w / s, sh = r.h / s, sx = (iw - sw) / 2, sy = (ih - sh) / 2;
    const X = r.x * D, Y = r.y * D, RW = r.w * D, RH = r.h * D;
    if (px < 1.6 && ok) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(src, sx, sy, sw, sh, X, Y, RW, RH); return; }
    const c = Math.max(3, Math.round(r.w / Math.max(px, 1.6))), rr = Math.max(3, Math.round(r.h / Math.max(px, 1.6)));
    tmp.width = c; tmp.height = rr; tg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = "medium"; tg.drawImage(src, sx, sy, sw, sh, 0, 0, c, rr);
    g.imageSmoothingEnabled = false; g.drawImage(tmp, 0, 0, c, rr, X, Y, RW, RH);
  }
  function count(p) {
    const v = p * 100;
    // each wheel turns only while the one to its right passes nine
    const u = v % 10, te = Math.floor(v / 10) % 10 + clamp(u - 9), hu = Math.floor(v / 100) + (v < 100 ? clamp(v - 99) : 0);
    [hu, te, p >= 1 ? 0 : u].forEach((d, i) => { cols[i].style.transform = `translate3d(0, ${(-d).toFixed(3)}em, 0)`; });
  }

  const t0 = performance.now(), MIN = reduce ? 200 : 2500, MAX = 6500;
  let shown = 0, done = false, end = 0;
  function tick(now) {
    if (el.classList.contains("is-hand")) return;
    const dt = Math.min(0.05, Math.max(0, now - (last || now)) / 1000) || 0.016; last = now;
    const run = Math.max(0, now - t0), target = run > MAX ? 1 : Math.min(run / MIN, real());
    shown = lerp(shown, target, 1 - Math.pow(0.0008, dt)); if (target >= 1 && shown > 0.994) shown = 1;
    const k = reduce ? N - 1 : Math.min(N - 1, Math.floor(shown * N * 0.999));
    try { draw(k, k === N - 1 && shown > 0.93, dt); count(shown); } catch (e) { done = true; end = -1e9; }   // whatever happens, the page opens
    if (shown >= 1 && !done) { done = true; end = now; }
    // leave once the window has really closed on the card
    if (done && !el.classList.contains("is-done") && (now - end > 900 || (Math.abs(r.w - home.width) < 2 && px < 1.6))) finish();
    requestAnimationFrame(tick);
  }
  function finish() {
    el.classList.add("is-done");
    const go = (cls) => { root.classList.remove("is-loading"); el.classList.add(cls); document.querySelector(".loader-trail")?.remove(); resolveGate(); window.dispatchEvent(new Event("loader:done")); setTimeout(() => el.remove(), 1200); };
    if (!reduce && document.querySelector(".belt .card")) setTimeout(() => {
      const b = box.getBoundingClientRect(); window.__loaderRects = pics.map(() => b); window.__loaderTop = N - 1; go("is-hand");
    }, 380);
    else { el.style.transition = "opacity .3s"; el.style.opacity = "0"; setTimeout(() => go("is-hand"), 300); }
  }
  requestAnimationFrame(tick);
})();
