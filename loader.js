// Preloader. Counts to 100 while the page's images load (never faster than
// ~1.8s, never longer than ~6s), flashes the project frames, then lifts like
// a curtain. window.__loader resolves the moment the curtain starts to lift,
// so the hero's text reveals play as it opens.
(() => {
  const root = document.documentElement;
  let el = document.getElementById("loader");
  if (el && root.classList.contains("pt-in")) { el.remove(); el = null; }  // arriving from another page: the transition already covered the load
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let resolveGate;
  window.__loader = new Promise((r) => (resolveGate = r));
  if (!el) { root.classList.remove("is-loading"); document.querySelector(".loader-trail")?.remove(); resolveGate(); return; }

  const num = el.querySelector(".loader__num, .ld2__num");
  const bar = el.querySelector(".loader__bar i");
  const frames = [...el.querySelectorAll(".loader__frame img")];
  // v2: the name rolls in letter by letter with the count, the caption names the work on show
  const letters = [...el.querySelectorAll(".ld2__w i")];
  const L_ = [...el.querySelectorAll(".ld2__l i")].reverse(), R_ = [...el.querySelectorAll(".ld2__r i")];
  const order = []; for (let k = 0; k < Math.max(L_.length, R_.length); k++) { if (L_[k]) order.push(L_[k]); if (R_[k]) order.push(R_[k]); } // outward from the frame
  const cap = el.querySelector(".ld2__name");
  const clock = el.querySelector(".ld2__clock");
  if (clock) clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi" }).format(new Date());
  scrollTo(0, 0);

  // real progress: images in the document
  const imgs = [...document.images];
  let loaded = 0;
  const bump = () => { loaded++; };
  imgs.forEach((img) => (img.complete ? bump() : (img.addEventListener("load", bump, { once: true }), img.addEventListener("error", bump, { once: true }))));
  const real = () => (imgs.length ? loaded / imgs.length : 1);

  const t0 = performance.now();
  const MIN = reduce ? 200 : 1800, MAX = 6000;
  let shown = 0, frame = -1, done = false;

  function tick(now) {
    if (done) return;
    const el_ = now - t0;
    const timeCap = Math.min(1, el_ / MIN);                 // never faster than MIN
    const target = el_ > MAX ? 1 : Math.min(timeCap, real() * 0.98 + (real() >= 1 ? 0.02 : 0));
    shown += (target - shown) * 0.12;
    if (target >= 1 && shown > 0.995) shown = 1;
    const p = Math.round(shown * 100);
    num.textContent = cap ? String(p).padStart(3, "0") : String(p);
    if (bar) bar.style.transform = `scaleX(${shown})`;
    el.style.setProperty("--lp", shown.toFixed(4));
    // letters fan out from the frame: one more each time the count passes its share
    order.forEach((l, k) => l.classList.toggle("on", shown >= (k + 0.5) / (order.length + 2) || reduce));
    // flash the frames faster as it nears the end
    const f = Math.min(frames.length - 1, Math.floor(shown * frames.length * 2) % frames.length);
    if (f !== frame) { frames.forEach((im, k) => im.classList.toggle("is-on", k === f)); frame = f; if (cap) cap.textContent = frames[f].dataset.n || ""; }
    if (shown >= 1) return finish();
    requestAnimationFrame(tick);
  }

  function finish() {
    done = true;
    el.classList.add("is-done");
    // hand-off: the hero's cards take over from the row images exactly where they sit
    // and glide into the belt (v3.js), with no pause and no curtain
    if (!reduce && document.querySelector(".belt .card")) {
      setTimeout(() => {
        const box = el.querySelector(".loader__frame").getBoundingClientRect();
        window.__loaderRects = frames.map(() => box);
        window.__loaderTop = Math.max(0, frame);
        root.classList.remove("is-loading");
        el.classList.add("is-hand");
        document.querySelector(".loader-trail")?.remove();
        resolveGate();
        window.dispatchEvent(new Event("loader:done"));
        setTimeout(() => el.remove(), 1200);
      }, cap ? 640 : 420);  // a beat for the name to part around the frame
      return;
    }
    setTimeout(() => {
      root.classList.remove("is-loading");
      el.classList.add("is-out");
      const trail = document.querySelector(".loader-trail");
      if (trail) { trail.classList.add("is-out"); setTimeout(() => trail.remove(), 1800); }
      resolveGate();
      window.dispatchEvent(new Event("loader:done"));
      setTimeout(() => el.remove(), 1600);
    }, reduce ? 0 : 520);
  }
  requestAnimationFrame(tick);
})();
