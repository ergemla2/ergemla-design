// Rollpop case study: menu, smooth scroll, reveals, screens that scroll inside their devices.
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
  const $$ = (s) => [...document.querySelectorAll(s)];

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }

  // title letters rise in, then everything marked .rv fades up as it arrives
  const hero = document.querySelector(".rp-hero");
  hero.querySelectorAll(".rp-title span").forEach((s, k) => s.style.setProperty("--k", k));
  requestAnimationFrame(() => setTimeout(() => hero.classList.add("in"), 60));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  $$(".rv").forEach((el) => io.observe(el));

  // long screenshots scroll inside their browser or phone while the device passes through the screen
  const scrolls = $$(".rp-scroll").map((img) => ({ img, box: img.parentElement, pin: img.closest(".rp-show:not(.rp-show--b)") }));
  const drift = $$(".rp-fig--drift img");
  const phones = $$(".rp-phone");
  const browser = document.querySelector(".rp-show:not(.rp-show--b) .rp-browser");

  function frame() {
    const H = innerHeight;
    scrolls.forEach(({ img, box, pin }) => {
      const max = Math.max(0, img.offsetHeight - box.clientHeight);
      let p;
      if (pin) { const r = pin.getBoundingClientRect(); p = c01(-r.top / (r.height - H)); }
      else { const r = box.getBoundingClientRect(); p = c01((H - r.top) / (H + r.height)); p = c01((p - 0.15) / 0.7); }
      img.style.setProperty("--sy", `${(-(reduce ? 0 : p) * max).toFixed(1)}px`);
    });
    if (browser && !reduce) {
      const r = browser.closest(".rp-show").getBoundingClientRect();
      browser.style.setProperty("--bs", (0.9 + 0.1 * c01((H - r.top) / H)).toFixed(4));
    }
    drift.forEach((img) => { const r = img.parentElement.getBoundingClientRect(); const p = (r.top + r.height / 2 - H / 2) / H; img.style.setProperty("--dy", `${(reduce ? 0 : p * -40).toFixed(1)}px`); });
    phones.forEach((ph) => { const r = ph.parentElement.getBoundingClientRect(); const p = (r.top + r.height / 2 - H / 2) / H; ph.style.setProperty("--py", `${(reduce ? 0 : p * 60).toFixed(1)}px`); });
  }
  if (lenis) lenis.on("scroll", frame); else addEventListener("scroll", frame, { passive: true });
  addEventListener("resize", frame);
  addEventListener("load", frame);
  frame();
})();
