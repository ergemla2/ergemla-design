// footer v3: clock, copy, wordmark fit + rise, a little pointer drift on the gradient
(() => {
  const ft = document.querySelector(".contact.ft"); if (!ft) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = ft.querySelector(".ft__clock");
  const tick = () => { clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi" }).format(new Date()); };
  tick(); setInterval(tick, 15000);
  const wm = ft.querySelector(".ft__wm"), ls = [...wm.children];
  ls.forEach((l, k) => l.style.setProperty("--k", k % 3));
  const fit = () => { wm.style.fontSize = "10px"; wm.style.fontSize = "100px"; const nat = ls.reduce((w, s) => w + s.getBoundingClientRect().width, 0); wm.style.fontSize = `${Math.floor((wm.clientWidth / nat) * 100 * 0.985)}px`; };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(fit, 50)); addEventListener("resize", fit);
  // the page scripts also fit ".wordmark"; run ours after theirs so the new font size wins
  addEventListener("load", () => setTimeout(fit, 120));
  const onScroll = () => {
    const r = wm.getBoundingClientRect(), p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height * 1.6)));
    wm.style.setProperty("--wp", p.toFixed(3));
    const ftTop = ft.getBoundingClientRect().top;
    document.documentElement.classList.toggle("ft-on", ftTop < 40);
    document.documentElement.classList.toggle("ft-near", ftTop < innerHeight - 4);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  setInterval(onScroll, 200); // smooth-scroll libraries do not always fire native scroll
  const glow = ft.querySelector(".ft__glow");
  if (!reduce && matchMedia("(pointer: fine)").matches) ft.addEventListener("pointermove", (e) => { glow.style.setProperty("--gx", `${((e.clientX / innerWidth - 0.5) * 60).toFixed(1)}px`); });
  // back to top works on every page, with or without an #top anchor
  ft.querySelector(".ft__top-link")?.addEventListener("click", (e) => { if (e.defaultPrevented) return; e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
  // copy the address (works on every page, whatever the page script does)
  ft.querySelectorAll(".ft__copy").forEach((b) => b.addEventListener("click", () => {
    const lab = b.querySelector("span");
    const done = () => { b.classList.add("is-done"); lab.textContent = "Copied"; setTimeout(() => { b.classList.remove("is-done"); lab.textContent = "Copy"; }, 1800); };
    try { navigator.clipboard.writeText(b.dataset.copy).then(done, done); } catch (_) { done(); }
  }));
})();
