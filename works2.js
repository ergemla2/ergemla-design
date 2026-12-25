// Works on the home page: title and label reveal, the label swings with the scroll, and the four cards
// open one after another while the stack stays pinned. Card positions are transforms only.
(() => {
  const wk = document.querySelector(".wk"); if (!wk) return;
  const $ = (s) => wk.querySelector(s), $$ = (s) => [...wk.querySelectorAll(s)];
  const root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), range = (v, a, b) => clamp((v - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
  const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /* title: letters rise as pixels, then set */
  const title = $(".wk__t"), text = title.textContent.trim();
  title.setAttribute("aria-label", text);
  title.innerHTML = [...text].map((c, k) => `<span class="ch" aria-hidden="true" style="--k:${k}">${c}</span>`).join("");
  const ch = [...title.children];
  const setPx = (c, on) => { if (on && !c.style.width) c.style.width = c.getBoundingClientRect().width / parseFloat(getComputedStyle(c).fontSize) + "em"; c.classList.toggle("px", on); };
  title.addEventListener("pointermove", (e) => { const c = e.target.closest(".ch"); if (c) { setPx(c, true); clearTimeout(c._t); c._t = setTimeout(() => setPx(c, false), 700); } });

  /* label */
  const lbl = $(".lbl"), c = $(".lbl em"), sm = $(".lbl__sm");
  sm.innerHTML = sm.textContent.trim().split(" ").map((w, k) => `<i style="--k:${k}">${w}</i>`).join(" ");
  let a = 0, av = 0, spin = 0, drag = null, seen = false;
  lbl.addEventListener("pointerdown", (e) => { drag = e.clientX; lbl.setPointerCapture(e.pointerId); });
  lbl.addEventListener("pointermove", (e) => { if (drag != null) av += clamp((drag - e.clientX) * 0.05, -4, 4), drag = e.clientX; else av += clamp(-e.movementX * 0.05, -1.2, 1.2); });
  ["pointerup", "pointercancel"].forEach((t) => lbl.addEventListener(t, () => { drag = null; }));
  new IntersectionObserver((es, ob) => es.forEach((e) => {
    if (!e.isIntersecting || seen) return; seen = true; ob.disconnect();
    if (!reduce) ch.forEach((x, k) => { setPx(x, true); setTimeout(() => setPx(x, false), 520 + k * 110); });
    title.classList.add("on"); lbl.classList.add("on");
    setTimeout(() => { av += 5; }, 900);
  }), { rootMargin: "0px 0px -12% 0px" }).observe(title);

  /* cards */
  const track = $(".wk__track"), stage = $(".wk__stage"), li = $$(".wk__stack li"), N = li.length;
  const parts = li.map((l) => ({ l, card: l.querySelector(".wc"), txt: l.querySelector(".wc__txt"), br: l.querySelector(".wc__br"), bar: l.querySelector(".wc__bar"), scr: l.querySelector(".wc__scr") }));
  let H, C, E, Y, step, port, sm_ = 0, pf = null, ps = null;
  function measure() {
    if (reduce) return;
    port = root.classList.contains("is-port"); H = stage.clientHeight; const W = innerWidth, phone = port && W < 640, low = port && H < 520;
    C = low ? 58 : phone ? 88 : port ? 104 : 227 * W / 1600;
    const bar = document.querySelector(".hbar")?.getBoundingClientRect().bottom || 0;
    if (port) {
      const wide = parts[0].br.clientWidth, most = phone ? 1e4 : 118 + 34 + wide * 0.56;   // never taller than the shortest picture
      Y = bar + 12; E = Math.min(H - Y - (low ? 0 : C), low ? 1e4 : most); if (E === most) Y = Math.max(Y, (H - E - C) / 2);
    } else { E = Math.min(H * 0.778, (103 + 735) * W / 1600); C = Math.min(C, E * 0.4); Y = (H - E) / 2; }
    sm_ = (port ? 0 : 80 * W / 1600);
    step = H * 0.95;
    track.style.height = `${Math.round(H + step * (N - 1) + H * 0.55)}px`;
    // where the last card leaves a tall gap (tablets), the next section moves up into it
    const next = wk.nextElementSibling, gap = H - Y - E;
    if (next) next.style.setProperty("margin-top", gap > H * 0.18 ? `${-Math.round(gap - H * 0.06)}px` : "0px", "important");
    parts.forEach((p) => { p.card.style.height = `${E}px`; p.max = Math.max(0, p.scr.offsetHeight - (E - p.br.offsetTop - p.bar.offsetHeight)); });
  }
  const at = (i) => track.getBoundingClientRect().top + scrollY + H * 0.2 + i * step;
  parts.forEach((p, i) => p.card.addEventListener("focus", () => { if (!reduce && p.card.matches(":focus-visible")) scrollTo(0, at(i)); }));

  let ly = scrollY, last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.04, (now - last) / 1000), dy = scrollY - ly; last = now; ly = scrollY;
    const r = wk.getBoundingClientRect(); if (r.top > innerHeight * 1.2 || r.bottom < -80) return;
    // label: a damped pendulum pushed by the scroll
    if (seen && !reduce) {
      av += clamp(dy * 0.035, -2.2, 2.2); av += (-a * 60 * dt - av * 3.2 * dt); a = clamp(a + av * 60 * dt * 0.35, -28, 28);
      spin += (36 + Math.abs(dy) * 30) * dt;
      lbl.style.setProperty("--a", `${a.toFixed(2)}deg`); c.style.setProperty("--s", `${spin.toFixed(1)}deg`);
    }
    if (reduce) return;
    const top = track.getBoundingClientRect().top, q = (-top - H * 0.2) / step;
    const n = Math.floor(clamp(q, 0, N - 1)), goal = top > 0 ? -io(range(top, 0, H * 0.7)) : clamp(n + io(range(q - n, 0.3, 0.85)), 0, N - 1);
    const k = pf == null ? 1 : 1 - Math.pow(0.0008, dt);
    pf = pf == null ? goal : lerp(pf, goal, k); ps = ps == null ? q : lerp(ps, q, k);
    let y = Y - C * Math.max(0, pf);
    parts.forEach((p, i) => {
      const w = clamp(1 - Math.abs(i - pf)), h = C + (E - C) * w;
      p.l.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      if (!port) p.txt.style.transform = `translate3d(0, ${(h - E).toFixed(2)}px, 0)`; else p.txt.style.transform = "";
      p.l.style.clipPath = `inset(0 0 ${Math.max(0, E - h - 1).toFixed(1)}px 0)`;
      p.scr.style.transform = `translate3d(0, ${(-range(ps, i - 0.1, i + 0.9) * Math.min(p.max, E * 0.8)).toFixed(2)}px, 0)`;
      p.l.style.visibility = y > H || y + h < 0 ? "hidden" : "visible";
      y += h;
    });
  }
  if (!reduce) wk.classList.add("is-live");
  measure(); addEventListener("load", measure); document.fonts?.ready.then(measure);
  parts.forEach((p) => p.scr.querySelector("img").addEventListener("load", measure));
  let rz, lw = innerWidth; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!root.classList.contains("is-port") || innerWidth !== lw) { lw = innerWidth; measure(); } }, 120); });
  (window.__loader || Promise.resolve()).then(() => setTimeout(measure, 50));
  requestAnimationFrame(frame);
})();
