// Pine case study v2: menu + clock, smooth scroll, the PINE wordmark and growing tree, the phone in its rings,
// diagrams that draw themselves, logo tiles dropping onto the table, charts, two long pages scrolling past each other, the app run.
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
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const narrowQ = matchMedia("(max-width: 860px)");

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }

  // ---------- hero intro: starts once the fonts are in (or after 600 ms) ----------
  const hero = $(".pn-hero");
  $$(".pn-meta div", hero).forEach((d, i) => d.style.setProperty("--m", i));
  let started = false;
  const go = () => { if (started) return; started = true; hero.classList.add("in"); setTimeout(() => hero.classList.add("idle"), 2400); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  setTimeout(go, 600);

  // ---------- reveal on arrival ----------
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const t = e.target; t.classList.add("in"); seen.unobserve(t);
    if (t.matches("[data-count]")) count(t);
    if (t.classList.contains("pn-pile")) setTimeout(() => t.classList.add("done"), 1900);
    if (t.classList.contains("pn-bf")) setTimeout(() => runFlow(t), 1500);
    if (t.classList.contains("pn-as")) setTimeout(() => runTabs(t), 900);
  }), { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
  $$(".pn-up, .pn-big, .pn-tip, .pn-map, .pn-pile, .bc, .cl, .ty, .bk").forEach((el) => seen.observe(el));
  $$(".pn-stat b").forEach((b) => seen.observe(b));

  // stats count up from zero
  function count(b) {
    const to = +b.dataset.count, plus = b.dataset.plus;
    if (reduce) return;
    const t0 = performance.now(), dur = 1100;
    const step = (now) => {
      const p = ease(c01((now - t0) / dur)), n = Math.round(to * p);
      b.textContent = plus ? `${n} + ${Math.round(+plus * p)}` : String(n);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // the app map's orange "you are here" pill walks across the tabs, then rests on Explore
  function runTabs(map) {
    const bar = $(".tabbar", map), tabs = $$(".tab", bar);
    const place = (tab) => {
      tabs.forEach((t) => t.classList.toggle("is-on", t === tab));
      bar.style.setProperty("--tx", `${tab.offsetLeft}px`); bar.style.setProperty("--tw", `${tab.offsetWidth}px`);
    };
    place(tabs[0]);
    if (reduce) return;
    let i = 0;
    const walk = setInterval(() => { i = (i + 1) % tabs.length; place(tabs[i]); }, 1400);
    addEventListener("resize", () => place(tabs.find((t) => t.classList.contains("is-on")) || tabs[0]));
    map._walk = walk;
  }
  // before the map arrives the pill already sits under Explore (no jump on first paint)
  const bar0 = $(".pn-as .tabbar"); if (bar0) { const t = $(".tab", bar0); requestAnimationFrame(() => { bar0.style.setProperty("--tx", `${t.offsetLeft}px`); bar0.style.setProperty("--tw", `${t.offsetWidth}px`); }); }

  // the booking flow lights each step in turn, on a loop, like someone walking through it
  function runFlow(map) {
    if (reduce) return;
    const steps = $$(".bf__row .st", map); let i = 0;
    setInterval(() => { steps.forEach((s, k) => s.classList.toggle("is-hot", k === i)); i = (i + 1) % (steps.length + 2); }, 700);
  }

  // ---------- scroll-driven pieces ----------
  const letters = $$(".pn-word .lt");
  const intro = $(".pn-intro"), phone = $(".pn-phone"), laptop = $(".pn-laptop"), rings = $(".pn-rings"), tips = $$(".pn-tip");
  const maps = $$(".pn-map");
  const pile = $(".pn-pile"), tiles = $$(".tl");
  const brandImgs = $$(".pn-brand .bc:not(.bc--chart) img");
  const swRows = $$(".cl__row"), aa = $(".ty__aa");
  const board = $(".pn-board__f"), boardImg = $(".pn-board__f img");
  const pages = $(".pn-pages"), pgHome = $(".pg--home img"), pgLoc = $(".pg--loc img");
  const bk = $(".bk"), detail = $(".pn-detail__in");
  const app = $(".pn-app"), track = $(".pn-app__track"), shots = $$(".ap");

  // the app section is as tall as the run of screens is wide, so the sideways move keeps pace with your scroll
  let run = 0;
  function sizeApp() {
    run = Math.max(0, track.scrollWidth - innerWidth);
    // the screens keep the Figma frames' 30 px corners at whatever size they are shown
    if (shots[0]) track.style.setProperty("--rad", `${(shots[0].offsetWidth * 30 / 360).toFixed(1)}px`);
    app.style.setProperty("--h", `${Math.round(innerHeight + run * 1.1)}px`);
  }
  sizeApp(); addEventListener("resize", sizeApp); addEventListener("load", sizeApp);
  shots.forEach((s) => { const im = s.querySelector("img"); im.complete || im.addEventListener("load", sizeApp, { once: true }); });
  const longs = shots.filter((s) => s.classList.contains("ap--long")).map((s) => [s, s.querySelector("img")]);

  // on phones the rings sit behind the middle of the phone
  function placeRings() {
    if (!narrowQ.matches) { rings.style.top = ""; return; }
    rings.style.top = `${phone.offsetTop + phone.offsetHeight * 0.45}px`;
  }
  placeRings(); addEventListener("resize", placeRings); phone.addEventListener("load", placeRings);

  function frame() {
    const H = innerHeight, narrow = narrowQ.matches;

    // wordmark letters part a little as the hero scrolls away
    const hy = Math.min(scrollY, H);
    if (!reduce && hero.classList.contains("idle")) letters.forEach((l, i) => l.style.setProperty("--ly", `${(-hy * (0.03 + i * 0.03)).toFixed(1)}px`));

    // intro: the phone climbs out from behind the laptop card, the card lands, the rings breathe, notes float
    const ir = intro.getBoundingClientRect();
    if (!reduce && ir.bottom > 0 && ir.top < H) {
      const p = c01((H - ir.top) / (H + ir.height));          // 0 → 1 through the section
      if (!narrow) {
        phone.style.setProperty("--py", `${((0.5 - p) * 0.35 * H).toFixed(1)}px`);
        laptop.style.setProperty("--ly", `${((0.5 - p) * -0.12 * H).toFixed(1)}px`);
      } else {
        phone.style.setProperty("--py", "0px"); laptop.style.setProperty("--ly", "0px");
      }
      $$("i", rings).forEach((r, k) => r.style.setProperty("--rs", (1 + Math.sin(p * Math.PI) * 0.04 * (k + 1)).toFixed(4)));
      tips.forEach((t, k) => t.style.setProperty("--ty", `${(Math.sin(performance.now() / 900 + k * 1.7) * 6).toFixed(1)}px`));
    }

    // diagram numbers drift against the card
    maps.forEach((m) => {
      const r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H || reduce) return;
      m.querySelector(".pn-map__n").style.setProperty("--ny", `${((r.top - H * 0.3) * -0.08).toFixed(1)}px`);
    });

    // logo tiles: each floats at its own speed once it has landed
    const pr = pile.getBoundingClientRect();
    if (!reduce && pile.classList.contains("done") && pr.bottom > 0 && pr.top < H) {
      const p = (pr.top + pr.height / 2 - H / 2) / H;
      tiles.forEach((t) => t.style.setProperty("--ty", `${(p * parseFloat(t.style.getPropertyValue("--sp")) * H).toFixed(1)}px`));
    }

    // brand photos drift inside their frames
    if (!reduce) brandImgs.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      img.style.setProperty("--iy", `${((r.top + r.height / 2 - H / 2) * -0.06).toFixed(1)}px`);
    });

    // colour rows slide against each other; the big "Aa" sinks slowly
    if (!reduce) {
      const cr = swRows[0].parentElement.getBoundingClientRect();
      if (cr.bottom > -H && cr.top < H * 2) {
        const p = (cr.top + cr.height / 2 - H / 2) / H;
        swRows.forEach((row) => row.querySelector(".cl__sw").style.setProperty("--px", (p * -60 * parseFloat(row.style.getPropertyValue("--dir"))).toFixed(1)));
      }
      const ar = aa.parentElement.getBoundingClientRect();
      if (ar.bottom > 0 && ar.top < H) aa.style.setProperty("--ay", `${((ar.top - H / 2) * -0.15).toFixed(1)}px`);
    }

    // screens board: zooms out and straightens as it comes into view
    const brd = board.getBoundingClientRect();
    if (!reduce && brd.bottom > 0 && brd.top < H) {
      const t = ease(c01((H - brd.top) / (H * 1.1)));
      boardImg.style.setProperty("--bs", (1.18 - 0.18 * t).toFixed(4));
      boardImg.style.setProperty("--br", `${(2 - 2 * t).toFixed(3)}deg`);
    }

    // two long pages: home scrolls up, the location page scrolls down, both inside their frames
    const pgr = pages.getBoundingClientRect();
    const total = pages.offsetHeight - H;
    const t = c01(-pgr.top / Math.max(1, total));
    if (pgr.bottom > 0 && pgr.top < H) {
      const vh = pgHome.parentElement.clientHeight;
      const runH = Math.max(0, pgHome.offsetHeight - vh), runL = Math.max(0, pgLoc.offsetHeight - vh);
      pgHome.style.setProperty("--sy", `${(-t * runH).toFixed(1)}px`);
      pgLoc.style.setProperty("--sy", `${(-(1 - t) * runL).toFixed(1)}px`);
    }

    // booking card floats a little against the page
    const dr = detail.getBoundingClientRect();
    if (!reduce && !narrow && dr.bottom > 0 && dr.top < H) bk.style.setProperty("--cy", `${((dr.top + dr.height / 2 - H / 2) * -0.12).toFixed(1)}px`);

    // app: the run of screens moves sideways; screens bob in a wave
    const apr = app.getBoundingClientRect();
    if (apr.bottom > 0 && apr.top < H) {
      const at = c01(-apr.top / Math.max(1, app.offsetHeight - H));
      track.style.setProperty("--tx", `${(-at * run).toFixed(1)}px`);
      if (!reduce) shots.forEach((s, i) => {
        s.style.setProperty("--ay", `${(Math.sin(at * 6 + i * 0.9) * (narrow ? 8 : 18)).toFixed(1)}px`);
        s.style.setProperty("--ar", `${(Math.sin(at * 6 + i * 0.9) * 1.2).toFixed(2)}deg`);
      });
      // long screens scroll through their whole length while they cross the screen
      longs.forEach(([f, im]) => {
        const r = f.getBoundingClientRect();
        const lp = c01((innerWidth * 0.9 - r.left) / (innerWidth * 0.8));
        im.style.setProperty("--sy", `${(-lp * Math.max(0, im.offsetHeight - f.clientHeight)).toFixed(1)}px`);
      });
    }
  }
  const loop = () => { frame(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
