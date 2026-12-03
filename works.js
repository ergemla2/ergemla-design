// Works page: burger menu + clock, smooth scroll, and the sideways strip.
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
  const sec = document.querySelector(".wk"), pin = sec.querySelector(".wk__pin"), track = sec.querySelector(".wk__track");
  const panels = [...sec.querySelectorAll(".wp")];
  const bar = [...sec.querySelectorAll(".wk__bar a")], line = sec.querySelector(".wk__line");
  sec.querySelectorAll(".wk__t span").forEach((s, k) => s.style.setProperty("--k", k));

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }

  // the section is as tall as the strip is wide, so scrolling down by one screen moves it one screen left
  let dist = 0, top = 0;
  function measure() {
    dist = Math.max(0, track.scrollWidth - innerWidth);
    sec.style.height = `${dist + innerHeight}px`;
    top = sec.getBoundingClientRect().top + scrollY;
  }
  measure();
  addEventListener("resize", () => { measure(); frame(); });
  addEventListener("load", () => { measure(); frame(); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { measure(); frame(); });

  // project positions along the strip, for the bar links
  const target = (i) => { const p = panels[i]; return top + Math.max(0, Math.min(dist, p.offsetLeft + p.offsetWidth / 2 - innerWidth / 2)); };
  bar.forEach((a, i) => a.addEventListener("click", (e) => {
    e.preventDefault();
    if (lenis) lenis.scrollTo(target(i), { duration: 1.4 }); else scrollTo({ top: target(i), behavior: reduce ? "auto" : "smooth" });
  }));

  function frame() {
    const y = scrollY - top, p = dist ? c01(y / dist) : 0;
    const x = -p * dist;
    track.style.setProperty("--tx", `${x.toFixed(1)}px`);
    line.style.setProperty("--wp", p.toFixed(4));
    const W = innerWidth;
    let active = -1, best = 9;
    panels.forEach((el, i) => {
      // d: where the project's frame sits on screen; 0 = centred, ±1 = a screen away
      const f = el.firstElementChild, r = f.getBoundingClientRect();
      const d = (r.left + r.width / 2 - W / 2) / W, a = Math.abs(d);
      if (a < best) { best = a; active = i; }
      if (reduce) { el.style.setProperty("--s", 1); el.style.setProperty("--a", 1); return; }
      el.style.setProperty("--s", (1 - Math.min(a, 1) * 0.12).toFixed(4));
      el.style.setProperty("--ix", `${(d * -7).toFixed(2)}%`);
      el.style.setProperty("--px", `${(d * -90).toFixed(1)}px`);
      el.style.setProperty("--py", `${(a * 40).toFixed(1)}px`);
      el.style.setProperty("--pr", `${(d * 6).toFixed(2)}deg`);
      el.style.setProperty("--tx2", `${(d * 60).toFixed(1)}px`);
      el.style.setProperty("--a", (1 - c01((a - 0.15) / 0.45) * 0.7).toFixed(3));
    });
    bar.forEach((b, i) => b.classList.toggle("is-on", i === active && best < 0.6));
  }
  if (lenis) lenis.on("scroll", frame); else addEventListener("scroll", frame, { passive: true });
  frame();
  requestAnimationFrame(() => sec.classList.add("is-in"));

  // keyboard: left/right arrows step between projects
  addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    if (document.activeElement && /input|textarea/i.test(document.activeElement.tagName)) return;
    const y = scrollY, list = panels.map((_, i) => target(i));
    const next = e.key === "ArrowRight" ? list.find((t) => t > y + 4) : [...list].reverse().find((t) => t < y - 4);
    if (next == null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(next, { duration: 1.2 }); else scrollTo({ top: next, behavior: "smooth" });
  });
})();
