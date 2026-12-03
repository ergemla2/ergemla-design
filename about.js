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
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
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

  /* ---------- cursor ---------- */
  const cur = $(".cur"), curB = cur.querySelector("b");
  let cx = -100, cy = -100, kx = -100, ky = -100;
  if (fine && !reduce) {
    root.classList.add("has-cur");
    addEventListener("pointermove", (e) => { kx = e.clientX; ky = e.clientY; });
    document.addEventListener("pointerover", (e) => {
      const lab = e.target.closest("[data-cursor]"), link = e.target.closest("a, button");
      if (lab) { curB.textContent = lab.dataset.cursor; cur.classList.add("is-label"); cur.classList.remove("is-link"); }
      else { cur.classList.remove("is-label"); cur.classList.toggle("is-link", !!link); }
    });
    document.addEventListener("pointerleave", () => { kx = ky = -100; });
  }

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".rv").forEach((el) => io.observe(el));
  const heroS = $(".ab-hero");
  setTimeout(() => heroS.classList.add("is-in"), reduce ? 0 : 200);

  /* ---------- words that fill in with scroll ---------- */
  const split = (el) => { el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" "); return $$(".w", el); };
  const porT = $(".ab-por [data-fill]"), porW = split(porT);
  const clT = $(".ab-cl [data-fill]"), clW = split(clT);
  const fill = (ws, p) => { const n = Math.round(p * ws.length); ws.forEach((w, i) => w.classList.toggle("on", i < n)); };

  /* ---------- portrait ---------- */
  const por = $(".ab-por"), frame = $(".ab-por__frame");

  /* ---------- chapters ---------- */
  const tl = $(".ab-tl"), rows = $$(".ab-row"), side = $(".ab-ch__card"), now = $(".ab-ch__now");
  const yrEl = $(".ab-ch__yr"), coEl = $(".ab-ch__co");
  let curRow = -1;
  const setRow = (i) => {
    if (i === curRow) return; curRow = i;
    rows.forEach((r, k) => r.classList.toggle("is-cur", k === i));
    tl.classList.toggle("has-cur", i >= 0);
    if (i < 0) return;
    yrEl.textContent = rows[i].dataset.yr; coEl.textContent = rows[i].querySelector("h3").textContent;
    now.classList.remove("is-swap"); void now.offsetWidth; now.classList.add("is-swap");
  };

  /* ---------- services: one open at a time ---------- */
  const items = $$(".ab-it");
  items.forEach((it) => it.querySelector(".ab-it__b").addEventListener("click", () => {
    const open = !it.classList.contains("is-open");
    items.forEach((o) => { o.classList.toggle("is-open", o === it && open); o.querySelector(".ab-it__b").setAttribute("aria-expanded", String(o === it && open)); });
  }));

  /* ---------- kind words: a deck that deals the front card to the back ---------- */
  const deck = $(".ab-deck"), cards = $$(".ab-card", deck), count = $(".ab-q__c b");
  let order = cards.map((_, i) => i), busy = false;
  const place = () => { order.forEach((ci, p) => cards[ci].style.setProperty("--p", p)); count.textContent = String(order[0] + 1).padStart(2, "0");
    cards.forEach((c, i) => c.setAttribute("aria-hidden", String(i !== order[0]))); };
  const go = (dir) => {
    if (busy) return; busy = true;
    if (dir > 0) { const f = cards[order[0]]; f.classList.add("is-out"); order.push(order.shift()); }
    else { order.unshift(order.pop()); cards[order[0]].classList.add("is-back"); }
    place();
    setTimeout(() => { cards.forEach((c) => c.classList.remove("is-out", "is-back")); busy = false; }, reduce ? 0 : 900);
  };
  place();
  deck.addEventListener("click", () => go(1));
  $$(".ab-q__arr").forEach((b) => b.addEventListener("click", () => go(+b.dataset.dir)));
  let sx = null;
  deck.addEventListener("pointerdown", (e) => { sx = e.clientX; });
  deck.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) { e.stopPropagation(); go(e.clientX < sx ? 1 : -1); deck.dataset.sw = "1"; } sx = null; });
  deck.addEventListener("click", (e) => { if (deck.dataset.sw) { e.stopImmediatePropagation(); delete deck.dataset.sw; } }, true);
  let hover = false; deck.addEventListener("pointerenter", () => hover = true); deck.addEventListener("pointerleave", () => hover = false);
  const qSec = $(".ab-q"); let qOn = false;
  new IntersectionObserver(([e]) => qOn = e.isIntersecting, { threshold: 0.4 }).observe(qSec);
  if (!reduce) setInterval(() => { if (qOn && !hover && !document.hidden) go(1); }, 6500);

  /* ---------- clients ---------- */
  const cl = $(".ab-cl"), pics = $(".ab-cl__pics");

  /* ---------- tone: ink logo + burger over light sections ---------- */
  const toned = $$("[data-tone]");
  const toneAt = (y) => { for (const s of toned) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) return s.dataset.tone; } return "dark"; };

  /* ---------- scroll-linked ---------- */
  const onScroll = () => {
    const H = innerHeight;
    // portrait
    const pr = por.getBoundingClientRect(), pp = clamp(-pr.top / (pr.height - H));
    const o = reduce ? 1 : clamp(pp / 0.3), l = reduce ? 1 : clamp((pp - 0.18) / 0.32);
    frame.style.setProperty("--o", o.toFixed(4)); frame.style.setProperty("--l", l.toFixed(4));
    fill(porW, reduce ? 1 : clamp((pp - 0.36) / 0.42));
    frame.style.setProperty("--b", (reduce ? 1 : clamp((pp - 0.78) / 0.12)).toFixed(3));
    root.classList.toggle("cover-top", pr.top <= 1 && pr.bottom > H && o > 0.6);
    // chapters
    const tr = tl.getBoundingClientRect();
    side.style.setProperty("--cp", clamp((H * 0.5 - tr.top) / tr.height).toFixed(4));
    if (tr.top < H * 0.62 && tr.bottom > H * 0.3) {
      let best = -1, bd = 1e9; rows.forEach((r, i) => { const b = r.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - H * 0.48); if (d < bd) { bd = d; best = i; } });
      setRow(best);
    } else setRow(-1);
    // clients
    const cr = cl.getBoundingClientRect();
    fill(clW, reduce ? 1 : clamp((H * 0.85 - cr.top) / (H * 0.6)));
    pics.style.setProperty("--cl", clamp((H - pics.getBoundingClientRect().top) / (H + pics.offsetHeight)).toFixed(4));
    // tone under the fixed logo
    root.classList.toggle("tone-light", toneAt(40) === "light");
  };
  if (lenis) lenis.on("scroll", onScroll); else addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll); onScroll();

  /* ---------- footer: copy the address, fit the wordmark ---------- */
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const done = () => { b.classList.add("is-done"); b.firstChild.textContent = "Copied"; setTimeout(() => { b.classList.remove("is-done"); b.firstChild.textContent = "Copy"; }, 1800); };
    const sel = () => { const r = document.createRange(); r.selectNodeContents($(".contact__addr")); const g = getSelection(); g.removeAllRanges(); g.addRange(r); };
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

  /* ---------- frame loop ---------- */
  const loop = (t) => {
    if (lenis) lenis.raf(t);
    if (fine) { cx = lerp(cx, kx, 0.22); cy = lerp(cy, ky, 0.22); cur.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
