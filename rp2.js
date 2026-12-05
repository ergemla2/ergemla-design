// Rollpop case study v2: menu + clock, smooth scroll, the wordmark intro, parallax, stacked chapters,
// palette rows sliding against each other, the desktop page scrolling inside its frame, phones in columns.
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

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }

  // ---------- hero intro ----------
  const hero = $(".r2-hero");
  $$(".r2-meta div", hero).forEach((d, i) => d.style.setProperty("--m", i));
  // start as soon as the fonts are in (or after 600 ms), not when every picture on the page has loaded
  let started = false;
  const go = () => { if (started) return; started = true; hero.classList.add("in"); setTimeout(() => hero.classList.add("idle"), 2600); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  setTimeout(go, 600);

  // ---------- reveal on arrival ----------
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); seen.unobserve(e.target);
  }), { rootMargin: "0px 0px -12% 0px", threshold: 0.1 });
  $$(".r2-up, .r2-tag, .cb, .r2-ph, .rv, .r2-li, .r2-lock, [data-words-in]").forEach((el) => seen.observe(el));
  $$(".r2-sys__head .r2-up, .r2-brief .r2-up").forEach((el, i, a) => el.style.setProperty("--d", i % 3));
  $$(".r2-li").forEach((el, i) => el.style.setProperty("--d", i));

  // words: the statement lights up with scroll; the quote words drift in one after another
  const split = (el, cls) => { el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="${cls}" style="--w:${i}">${w}</span>`).join(" "); return $$("." + cls, el); };
  const big = $("[data-words]"), words = split(big, "wd");
  $$("[data-words-in]").forEach((el) => split(el, "wd"));

  // the mascot only plays while it can be seen
  const vids = $$(".r2-chap__vis video");
  const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !reduce) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.2 });
  vids.forEach((v) => vio.observe(v));

  // ---------- scroll-driven pieces ----------
  const word = $(".r2-word"), letters = $$(".r2-word .ch");
  const duo = $(".r2-duo"), cards = $$(".r2-card"), badge = $(".r2-badge");
  const line = $(".r2-brief__line"), brief = $(".r2-brief");
  const chaps = $$(".r2-chap");
  const palRows = $$(".pal__row"), pal = $(".r2-pal");
  const boardItems = $$(".cb__i"), board = $(".cb");
  const desk = $(".r2-desk"), page = $(".r2-desk__page"), frameEl = $(".r2-desk__frame"), bar = $(".r2-desk__bar i");
  const phones = $$(".r2-ph"), phonesEl = $(".r2-phones");

  // the desktop pin is as long as the page inside it, times 1.5, so the inner scroll runs a bit slower than your own
  function sizeDesk() {
    const view = frameEl.clientHeight, inner = page.offsetHeight;
    const run = Math.max(0, inner - view);
    desk.style.setProperty("--run", `${Math.round(run * 1.5)}px`);
    return run;
  }
  let deskRun = 0;
  page.complete ? (deskRun = sizeDesk()) : page.addEventListener("load", () => { deskRun = sizeDesk(); });
  addEventListener("resize", () => { deskRun = sizeDesk(); });

  function frame() {
    const H = innerHeight, narrow = innerWidth <= 860;

    // wordmark letters part a little as the hero scrolls away, each at its own pace
    const hy = Math.min(scrollY, H);
    if (!reduce && hero.classList.contains("idle")) letters.forEach((l, i) => l.style.setProperty("--ly", `${(-hy * (0.04 + ((i * 37) % 7) * 0.025)).toFixed(1)}px`));

    // devices: the cards drift against each other, the screenshots inside move the other way, the symbol turns (on phones the cards are stacked, so they stay put)
    const dr = duo.getBoundingClientRect();
    if (!reduce && !narrow && dr.bottom > 0 && dr.top < H) {
      const p = (dr.top + dr.height / 2 - H / 2) / H;           // -1 .. 1 through the screen
      cards.forEach((c) => {
        const k = parseFloat(c.dataset.par) || 0;
        c.style.setProperty("--cy", `${(p * k * H).toFixed(1)}px`);
        c.firstElementChild.style.setProperty("--iy", `${(-p * 0.08 * H).toFixed(1)}px`);
      });
      badge.style.setProperty("--by", `${(p * -0.2 * H).toFixed(1)}px`);
      badge.style.setProperty("--br", `${(p * -60).toFixed(1)}deg`);
      badge.style.setProperty("--bs", (1 + c01(0.25 - Math.abs(p)) * 0.4).toFixed(3));
    }

    // statement: lit word by word
    const br = big.getBoundingClientRect();
    const lit = Math.round(c01((H * 0.8 - br.top) / (br.height + H * 0.25)) * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));

    // brief: the line grows down as the copy arrives
    const fr = brief.getBoundingClientRect();
    line.style.setProperty("--ls", c01((H * 0.85 - fr.top) / (fr.height * 0.9)).toFixed(3));

    // chapters stack: the one underneath shrinks back and dims while the next slides over it
    if (!narrow) chaps.forEach((c, i) => {
      const next = chaps[i + 1];
      const r = c.getBoundingClientRect();
      if (next) {
        const nr = next.getBoundingClientRect();
        const t = c01((r.bottom - nr.top) / r.height);           // 0 when the next card arrives, 1 when it covers this one
        c.style.setProperty("--cs", (1 - t * 0.06).toFixed(4));
        c.style.setProperty("--cb", (1 - t * 0.45).toFixed(3));
      }
      const n = c.querySelector(".r2-chap__n");
      if (!reduce) n.style.setProperty("--ny", `${((r.top - H * 0.2) * -0.12).toFixed(1)}px`);
      const v = c.querySelector(".r2-chap__vis img");
      if (v && !reduce) v.style.setProperty("--vy", `${((r.top + r.height / 2 - H / 2) * -0.06).toFixed(1)}px`);
    });

    // palette: dark row slides right, middle row left, light row right again
    const pr = pal.getBoundingClientRect();
    if (!reduce && pr.bottom > -H && pr.top < H * 2) {
      const p = (pr.top + pr.height / 2 - H / 2) / H;
      palRows.forEach((row) => row.style.setProperty("--px", (p * -260 * parseFloat(getComputedStyle(row).getPropertyValue("--dir"))).toFixed(1)));
    }

    // components board: each piece floats at its own speed
    const bb = board.getBoundingClientRect();
    if (!reduce && !narrow && bb.bottom > 0 && bb.top < H) {
      const p = (bb.top + bb.height / 2 - H / 2) / H;
      boardItems.forEach((it) => it.style.setProperty("--iy", `${(p * parseFloat(it.style.getPropertyValue("--sp")) * H).toFixed(1)}px`));
    }

    // desktop: the frame grows into view, then the page scrolls inside it
    const kr = desk.getBoundingClientRect();
    const total = desk.offsetHeight - H;
    const t = c01(-kr.top / Math.max(1, total));
    frameEl.style.setProperty("--fs", reduce ? 1 : (0.88 + 0.12 * ease(c01((H - kr.top) / H))).toFixed(4));
    const inner = ease ? t : t;
    page.style.setProperty("--sy", `${(-inner * deskRun).toFixed(1)}px`);
    bar.style.setProperty("--by", `${(inner * 316).toFixed(1)}%`);

    // phones: the middle column rises faster than the outer two
    // measured from the middle of the whole grid, so phones in one column keep their spacing and never touch
    const gr = phonesEl.getBoundingClientRect();
    if (!reduce && !narrow && gr.bottom > -200 && gr.top < H + 200) {
      const p = (gr.top + gr.height / 2 - H / 2) / H;
      phones.forEach((ph, i) => ph.style.setProperty("--py", `${(p * (i % 3 === 1 ? -0.12 : 0.05) * H).toFixed(1)}px`));
    }
  }
  const loop = () => { frame(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
