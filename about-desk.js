// About · at the desk: the photo opens to full screen, then the day's work
// floats in over it as glass cards, one after another, while a clock runs.
(() => {
  const sec = document.querySelector(".dk");
  if (!sec) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pin = sec.querySelector(".dk__pin");
  const clock = sec.querySelector(".dk__clock");
  const items = [...sec.querySelectorAll(".dk__at")].map((el) => ({ el, at: parseFloat(el.dataset.at) }));
  const rows = [...sec.querySelectorAll(".g--list li")];
  const rowAt = [0.3, 0.42, 0.56, 0.7];
  const count = sec.querySelector(".g__count");
  const prompt = sec.querySelector(".g--prompt"), type = sec.querySelector(".g__type");
  const full = type ? type.dataset.text : "";
  const stat = sec.querySelector(".g__n"), statTo = stat ? parseInt(stat.dataset.to, 10) : 0;
  const c01 = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  let on = true, last = -1;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(frame); }, { rootMargin: "20% 0px" }).observe(sec);

  function frame() {
    if (!on) return;
    const r = sec.getBoundingClientRect(), H = innerHeight;
    // o: the frame opening as the section arrives; p: progress through the pinned part
    const o = reduce ? 1 : ease(c01(1 - r.top / H));
    const p = c01(-r.top / (r.height - H));
    if (Math.abs(p - last) > 0.0004 || o < 1) {
      last = p;
      pin.style.setProperty("--o", o.toFixed(4));
      pin.style.setProperty("--p", p.toFixed(4));
      pin.style.setProperty("--h", (reduce ? 1 : ease(c01((o - 0.55) / 0.45)) * (1 - c01((p - 0.9) / 0.1) * 0.4)).toFixed(3));
      items.forEach((it) => it.el.classList.toggle("is-in", reduce || p >= it.at));
      let done = 0;
      rows.forEach((li, i) => { const d = reduce || p >= rowAt[i]; li.classList.toggle("is-done", d); if (d) done++; });
      if (count) count.textContent = `${done} of ${rows.length}`;
      if (type) {
        const n = reduce ? full.length : Math.round(full.length * c01((p - 0.44) / 0.14));
        type.textContent = full.slice(0, n);
        prompt.classList.toggle("is-ready", n >= full.length);
      }
      if (stat) stat.textContent = String(reduce ? statTo : Math.round(statTo * ease(c01((p - 0.52) / 0.12))));
      if (clock) {
        // a working day passes while you scroll: 09:40 to 18:10
        const m = Math.round(580 + p * 510), hh = Math.floor(m / 60), mm = m % 60;
        clock.textContent = `${String(hh).padStart(2, "0")}:${String(mm - (mm % 5)).padStart(2, "0")}`;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
