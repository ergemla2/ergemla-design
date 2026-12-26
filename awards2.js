// Awards: six medals with weight. They fall on the word, roll (never slide), lean on each other and right
// themselves like weighted toys; each letter is a sprung key that sinks under what stands on it.
// The floor is the real outline of the letters, read from the font. Drag and throw, tap, or use the list.
(() => {
  const sec = document.querySelector(".aw"); if (!sec) return;
  const lot = sec.querySelector(".aw__lot"), title = sec.querySelector(".aw__t"), els = [...sec.querySelectorAll(".aw__d")], ltr = [...title.children];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const REL = { m: 1, d: 0.68, h: 0.5 }, AT = [0.13, 0.36, 0.52, 0.65, 0.8, 0.9], WAIT = [0, 0.16, 0.42, 0.3, 0.62, 0.5];
  let W = 0, H = 0, B = 0, cap = 0, G = 2600, live = false, seen = false, born = 0, held = null;
  const D = els.map((el, i) => ({ el, svg: el.firstElementChild, rel: REL[el.dataset.k], k: el.dataset.k, i, x: 0, y: 0, vx: 0, vy: 0, a: 0, w: 0, r: 0, m: 1, on: false }));
  let K = [];   // keys: { el, pts:[[x,y]...], dip, v, load }

  // the top outline of a letter, 26 points across, from the glyph itself (0 = cap line, in px)
  const cv = document.createElement("canvas"), g = cv.getContext("2d", { willReadFrequently: true });
  function outline(ch, fs) {
    const S = 200; cv.width = 260; cv.height = 260; g.font = `700 ${S}px "Stack Sans Headline"`; g.textBaseline = "alphabetic"; g.fillText(ch, 20, 220);
    const im = g.getImageData(0, 0, 260, 260).data, o = []; let l = 260, r = 0;
    for (let x = 0; x < 260; x += 3) for (let y = 0; y < 230; y++) if (im[(y * 260 + x) * 4 + 3] > 120) { o.push([(x - 20) / S * fs, y / S * fs]); l = Math.min(l, x); r = Math.max(r, x); break; }
    const top = Math.min(...o.map((p) => p[1])); return { o, top, rise: 220 / S * fs - top };
  }
  function measure() {
    W = lot.clientWidth; const port = innerWidth <= 900 || innerWidth / innerHeight <= 0.8;
    // the word runs edge to edge
    title.style.fontSize = "100px"; const a = ltr[0].getBoundingClientRect(), z = ltr[6].getBoundingClientRect(), nat = z.right - a.left + 4;
    const fs = 100 * W / nat; title.style.fontSize = `${fs.toFixed(2)}px`;
    B = port ? Math.min(W * 0.255, innerHeight * 0.18) : Math.min(W * 0.122, innerHeight * 0.205);
    const mark = document.createElement("i"); mark.style.cssText = "display:inline-block;width:0;height:0"; title.appendChild(mark);
    ltr.forEach((e) => { e.style.transform = ""; });
    const shapes = ltr.map((e) => outline(e.textContent, fs)); cap = shapes[0].rise;
    sec.style.setProperty("--cap", `${cap.toFixed(0)}px`); sec.style.setProperty("--room", `${(B * (port ? 3.95 : 2.15)).toFixed(0)}px`);
    const L2 = lot.getBoundingClientRect(), base = mark.getBoundingClientRect().bottom - L2.top; mark.remove(); H = L2.height;
    K = ltr.map((e, i) => { const x0 = e.getBoundingClientRect().left - L2.left, s = shapes[i]; return { el: e, dip: K[i]?.dip || 0, v: 0, load: 0, pts: s.o.map(([x, y]) => [x0 + x, base - s.rise + (y - s.top)]).filter((p) => p[1] < base - cap * 0.3) }; });
    G = 6.6 * Math.max(innerHeight, 640) * 0.5 + 900;
    D.forEach((d) => { d.r = B * d.rel; d.m = d.rel * d.rel; d.el.style.width = d.el.style.height = `${2 * d.r}px`; if (d.on) { d.x = clamp(d.x, d.r, W - d.r); d.y = Math.min(d.y, base - cap - d.r); } });
  }

  function hit(d, nx, ny, pen, vn0 = 0) {            // push out along n, take the bounce, turn sliding into rolling
    d.x += nx * pen; d.y += ny * pen;
    const vn = d.vx * nx + d.vy * ny - vn0; let j = 0;
    if (vn < 0) { j = -vn * (1 + (vn < -190 ? 0.3 : 0)); d.vx += nx * j; d.vy += ny * j; }
    const tx = -ny, ty = nx, rx = -nx * d.r, ry = -ny * d.r, c = -ry * tx + rx * ty, s = d.vx * tx + d.vy * ty + d.w * c, f = 0.3;
    d.vx -= tx * s / 3 * f; d.vy -= ty * s / 3 * f; d.w -= (2 / 3) * s * f / c;
    return j;
  }
  function step(dt, t, lean) {
    for (const k of K) k.load = 0;
    for (const d of D) {
      if (!d.on) { if (t < WAIT[d.i]) continue; d.on = true; d.x = clamp(AT[d.i] * W, d.r, W - d.r); d.y = -d.r * 1.2 - B * 1.4; d.vx = (d.i % 2 ? -1 : 1) * 90; d.vy = 0; d.a = (d.i % 2 ? 1 : -1) * 0.9; d.w = 0; }
      d.vy += G * dt; d.vx += lean * dt;
      if (held?.d === d) { d.vx += ((held.x - d.x) * 420 - d.vx * 34) * dt; d.vy += ((held.y - d.y) * 420 - d.vy * 34 - G) * dt; }
      d.w += -Math.sin(d.a) * 24 * dt; const q = Math.exp(-0.5 * dt); d.vx *= q; d.vy *= q; d.w *= Math.exp(-1.1 * dt);
      d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.w * dt;
      if (d.x < d.r) hit(d, 1, 0, d.r - d.x); else if (d.x > W - d.r) hit(d, -1, 0, d.x - W + d.r);
    }
    for (let it = 0; it < 2; it++) {
      for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
        const a = D[i], b = D[j]; if (!a.on || !b.on) continue;
        const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, q = dx * dx + dy * dy; if (q >= R * R || !q) continue;
        const l = Math.sqrt(q), nx = dx / l, ny = dy / l, p = R - l, ma = b.m / (a.m + b.m), mb = 1 - ma, vr = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        a.x -= nx * p * ma; a.y -= ny * p * ma; b.x += nx * p * mb; b.y += ny * p * mb;
        if (vr < 0) { const J = -vr * (1 + (vr < -160 ? 0.35 : 0)); a.vx -= nx * J * ma; a.vy -= ny * J * ma; b.vx += nx * J * mb; b.vy += ny * J * mb; }
        const s = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx - (a.w * a.r + b.w * b.r); a.w += s * 0.05 / a.r; b.w += s * 0.05 / b.r;
      }
      for (const d of D) {
        if (!d.on) continue;
        for (const k of K) {
          if (d.x + d.r < k.pts[0]?.[0] || d.x - d.r > k.pts[k.pts.length - 1]?.[0]) continue;
          let bp = 0, bx = 0, by = 0;
          for (const [px, py] of k.pts) { const dx = d.x - px, dy = d.y - (py + k.dip), q = dx * dx + dy * dy; if (q < d.r * d.r) { const l = Math.sqrt(q) || 1, p = d.r - l; if (p > bp) { bp = p; bx = dx / l; by = dy / l; if (by > -0.15) { by = -0.6; const n = Math.hypot(bx, by); bx /= n; by /= n; } } } }
          if (bp) { const j = hit(d, bx, by, bp, k.v * by); if (!it) { k.load += d.m; if (j > 260) k.v += j * d.m * 0.55; } }
        }
      }
    }
    for (const k of K) { const goal = cap * 0.13 * Math.min(1.5, k.load); k.v += ((goal - k.dip) * 300 - k.v * 17) * dt; k.dip = clamp(k.dip + k.v * dt, -cap * 0.05, cap * 0.32); }
  }
  function paint() {
    for (const d of D) if (d.on) { d.el.style.transform = `translate3d(${(d.x - d.r).toFixed(2)}px, ${(d.y - d.r).toFixed(2)}px, 0)`; d.svg.style.transform = `rotate(${d.a.toFixed(4)}rad)`; d.el.style.visibility = "visible"; } else d.el.style.visibility = "hidden";
    for (const k of K) k.el.style.transform = `translate3d(0, ${k.dip.toFixed(2)}px, 0)`;
  }

  /* hands */
  const at = (e) => { const r = lot.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  D.forEach((d) => {
    d.el.addEventListener("pointerdown", (e) => { const [x, y] = at(e); held = { d, x: d.x, y: d.y, ox: d.x - x, oy: d.y - y, sx: x, sy: y, t: performance.now(), mv: 0 }; d.el.setPointerCapture(e.pointerId); });
    d.el.addEventListener("pointermove", (e) => {
      const [x, y] = at(e);
      if (held?.d === d) { held.mv = Math.max(held.mv, Math.hypot(x - held.sx, y - held.sy)); held.x = clamp(x + held.ox, d.r, W - d.r); held.y = y + held.oy; }
      else if (fine && !held) { d.vx += clamp(e.movementX * 7, -160, 160); }                 // brushing past nudges it
    });
    const drop = () => { if (held?.d !== d) return; const tap = held.mv < 6 && performance.now() - held.t < 350; held = null; d.vx = clamp(d.vx, -2600, 2600); d.vy = clamp(d.vy, -2600, 2600); if (tap) hop(d, 0); };
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => d.el.addEventListener(n, drop));
  });
  function hop(d, i) { setTimeout(() => { d.vy = -Math.sqrt(2 * G * B * 0.62); d.vx += (Math.random() - 0.5) * 160; d.w += (Math.random() < 0.5 ? -1 : 1) * 7; }, i * 70); }
  sec.querySelectorAll(".aw__list button").forEach((b) => {
    const go = () => !reduce && D.filter((d) => d.k === b.dataset.k && d.on).forEach(hop); let last = 0;
    const once = () => { const n = performance.now(); if (n - last > 500) { last = n; go(); } };
    if (fine) b.addEventListener("pointerenter", once);
    b.addEventListener("click", () => { once(); b.classList.add("tap"); setTimeout(() => b.classList.remove("tap"), 500); });
  });

  let ly = scrollY, last = 0, acc = 0, ln = 0;
  function frame(now) {
    if (!live) return; requestAnimationFrame(frame);
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now; if (!seen) return;
    ln += (clamp((scrollY - ly) * 26, -900, 900) - ln) * 0.18; ly = scrollY;                    // scrolling tips the floor a little
    born += dt; acc += dt; let n = 0; while (acc >= 1 / 240 && n++ < 9) { step(1 / 240, born, ln); acc -= 1 / 240; } if (n > 8) acc = 0;
    paint();
  }
  const ready = Promise.race([document.fonts ? document.fonts.load('700 100px "Stack Sans Headline"', "AWARDED") : 0, new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  ready.then(() => {
    measure();
    if (reduce) { for (let i = 0; i < 2400; i++) step(1 / 240, i / 240, 0); D.forEach((d) => { d.a = 0; }); sec.classList.add("is-live"); paint(); }
    else {
      new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) { last = performance.now(); ly = scrollY; requestAnimationFrame(frame); } }, { rootMargin: "60px" }).observe(lot);
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen = true; io.disconnect(); } }, { threshold: 0.35 }); io.observe(lot);
    }
    let lw = innerWidth, rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth !== lw || fine) { lw = innerWidth; measure(); if (reduce) paint(); } }, 160); });
    (window.__loader || Promise.resolve()).then(() => setTimeout(() => { if (!seen) measure(); }, 300));
  });
})();
