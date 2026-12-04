// iGaming page (v3): menu + clock, smooth scroll, hero intro, showreel modal, statement fill, floating pieces, pinned chapters.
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
  const c01 = (v) => Math.min(1, Math.max(0, v));
  const root = document.documentElement;

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  const go = (el) => { if (lenis) lenis.scrollTo(el, { duration: 1.4 }); else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); };
  document.querySelectorAll('main a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const t = document.querySelector(a.getAttribute("href")); if (!t) return; e.preventDefault(); go(t);
  }));

  // ---------- hero ----------
  const hero = document.querySelector(".g3h");
  hero.querySelectorAll(".g3h__t .w > span").forEach((s, i) => s.style.setProperty("--i", i));
  const start = () => requestAnimationFrame(() => hero.classList.add("is-in"));
  if (document.readyState === "complete") start(); else { addEventListener("load", start); setTimeout(start, 900); }
  const copy = hero.querySelector(".g3h__copy"), reel = hero.querySelector(".reel");

  // the card plays a short muted loop once it's on screen; the poster stays if the clip isn't there
  const loop = reel.querySelector(".reel__loop");
  if (!reduce) {
    const startLoop = () => {
      if (!loop.src) { loop.src = loop.dataset.src; loop.addEventListener("playing", () => loop.classList.add("is-ready"), { once: true }); }
      loop.muted = true; loop.play().catch(() => {});
    };
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? startLoop() : loop.pause()))).observe(reel);
  }

  // ---------- showreel modal: grows out of the card, plays with sound ----------
  const rm = document.getElementById("rm"), box = rm.querySelector(".rm__box"), v = rm.querySelector(".rm__v"), err = rm.querySelector(".rm__err");
  let lastFocus = null, open = false;
  v.addEventListener("error", () => { err.hidden = false; });
  function flipFrom(el) {
    const a = el.getBoundingClientRect(), b = box.getBoundingClientRect();
    return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`;
  }
  function openReel() {
    if (open) return; open = true; lastFocus = document.activeElement;
    rm.hidden = false; root.classList.add("rm-open"); if (lenis) lenis.stop();
    if (!v.src) { v.src = v.dataset.src; }
    v.muted = false; v.volume = 1; v.currentTime = 0;
    // with sound first (the click allows it); if the browser still says no, play muted so it never sits still
    const p = v.play(); if (p) p.catch(() => { v.muted = true; v.play().catch(() => {}); });
    if (!reduce) {
      box.style.transition = "none"; box.style.transform = flipFrom(reel);
      box.getBoundingClientRect();
      box.style.transition = "transform 0.9s cubic-bezier(0.19, 1, 0.22, 1)";
      box.style.transform = "";
    }
    requestAnimationFrame(() => rm.classList.add("is-open"));
    rm.querySelector(".rm__x").focus({ preventScroll: true });
  }
  function closeReel() {
    if (!open) return; open = false;
    v.pause(); rm.classList.remove("is-open");
    const done = () => { rm.hidden = true; box.style.transition = "none"; box.style.transform = ""; root.classList.remove("rm-open"); if (lenis) lenis.start(); if (lastFocus) lastFocus.focus({ preventScroll: true }); };
    if (reduce) return done();
    box.style.transition = "transform 0.7s cubic-bezier(0.19, 1, 0.22, 1)";
    box.style.transform = flipFrom(reel);
    setTimeout(done, 560);
  }
  reel.addEventListener("click", openReel);
  rm.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeReel));
  addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") { e.preventDefault(); closeReel(); }
    if (e.key === "Tab") { // keep focus inside the player
      const f = [v, rm.querySelector(".rm__x")]; const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    }
  });

  // ---------- statement: words light up as you read down ----------
  const st = document.querySelector(".g3s"), tx = st.querySelector("[data-words]");
  tx.innerHTML = tx.textContent.trim().split(/\s+/).map((w) => `<span class="wd">${w}</span>`).join(" ");
  const words = [...tx.querySelectorAll(".wd")];
  const fls = [...st.querySelectorAll(".fl")];
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  fls.forEach((f) => io.observe(f));
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  if (!reduce && matchMedia("(pointer: fine)").matches) addEventListener("pointermove", (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; });

  // ---------- chapters ----------
  const ch = document.querySelector(".g3c"), sls = [...ch.querySelectorAll(".sl")], cards = [...ch.querySelectorAll(".cc")], dots = [...ch.querySelectorAll(".g3c__dots a")];
  const card = ch.querySelector(".g3c__card");
  let active = 0;
  function setActive(i) {
    if (i === active) return;
    cards.forEach((c, k) => { c.classList.toggle("is-on", k === i); c.classList.toggle("is-out", k !== i && k < i); });
    dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
    active = i;
  }
  // dots jump to the middle of each chapter
  dots.forEach((d, i) => d.addEventListener("click", (e) => {
    e.preventDefault();
    const top = ch.getBoundingClientRect().top + scrollY, run = ch.offsetHeight - innerHeight;
    const y = top + run * [0, 0.5, 1][i];
    if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }));

  function frame() {
    const vh = innerHeight, narrow = innerWidth <= 760;
    mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08;

    // hero: copy drifts up, card lifts and shrinks a little as the page scrolls away
    const hy = Math.min(scrollY, vh * 1.2);
    if (!reduce) {
      // the copy scrolls with the page (no offset, so the hero's bottom edge never cuts it) and fades out as it leaves
      copy.style.opacity = (1 - c01((hy / vh - 0.25) * 1.6)).toFixed(3);
      reel.style.setProperty("--ry", `${(-hy * 0.45).toFixed(1)}px`);
      reel.style.setProperty("--rs", (1 - c01(hy / vh) * 0.12).toFixed(4));
    }

    // statement: progress runs while the text passes the middle of the screen
    const r = tx.getBoundingClientRect();
    const p = c01((vh * 0.78 - r.top) / (r.height + vh * 0.1));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
    if (!reduce) {
      const sr = st.getBoundingClientRect();
      if (sr.bottom > 0 && sr.top < vh) fls.forEach((f) => {
        const s = parseFloat(f.style.getPropertyValue("--s")) || 0, fr = f.getBoundingClientRect();
        const off = fr.top + fr.height / 2 - vh / 2;
        // phones: the pieces sit in the gaps above and below the text, so they only bob, never drift into it
        f.style.setProperty("--py", `${(narrow ? 0 : off * s + my * 40 * s * 4).toFixed(1)}px`);
        f.style.setProperty("--px", `${(mx * 40 * s * 4).toFixed(1)}px`);
      });
    }

    // chapters: the pin runs for (height - one screen); two wipes split it into three chapters
    const cr = ch.getBoundingClientRect(), run = ch.offsetHeight - vh;
    if (cr.top < vh && cr.bottom > 0) {
      const t = c01(-cr.top / run);           // 0..1 across the pin
      const f = t * 2.2 - 0.1;                // two transitions with a short hold at each end
      const enter = c01(1 - cr.top / vh);     // 0 while below the screen, 1 once pinned
      sls.forEach((s, k) => {
        if (k > 0) {
          const w = c01((f - (k - 1) - 0.25) / 0.5);
          s.style.setProperty("--clip", `${((1 - w) * 100).toFixed(2)}%`);
        }
        if (!reduce) {
          const local = f - k + 0.5;            // ~0 when its chapter starts, ~1 when it ends
          const img = s.firstElementChild;
          img.style.setProperty("--sy", `${((0.5 - local) * vh * 0.06).toFixed(1)}px`);
          img.style.setProperty("--sz", (1.16 - c01(enter) * 0.06 - c01(local) * 0.04).toFixed(4));
        }
      });
      if (!reduce) {
        card.style.setProperty("--cs", (0.9 + enter * 0.1).toFixed(4));
        card.style.setProperty("--cy", `${((1 - enter) * vh * 0.18).toFixed(1)}px`);
      }
      setActive(f < 0.75 ? 0 : f < 1.75 ? 1 : 2);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
