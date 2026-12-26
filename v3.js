// ergemla.design v3 — scroll choreography.
// Hero belt, side menu that shrinks into a small left rail, progress ring,
// About card that opens into the portrait. Works lives in works2.js, the hero and menu in hero2.js.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;
  const U = () => Math.min(innerWidth / 1600, innerHeight / 900); // one design px
  // Portrait / small screens get their own layout (html.is-port), not a shrunken desktop
  const mqPort = matchMedia("(max-width: 900px), (max-aspect-ratio: 4/5)");
  let port = mqPort.matches;
  const S = () => (port ? innerWidth / 600 : U());                  // motion unit for drifts
  const oy = () => (innerHeight - 900 * U()) / 2;                    // canvas offset from the top

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis === "function") lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
  if (root.classList.contains("is-loading")) {
    lenis && lenis.stop();
    addEventListener("loader:done", () => { scrollTo(0, 0); lenis && lenis.start(); }, { once: true });
  }
  const scrollToY = (y, dur = 1.6) => {
    if (lenis) lenis.scrollTo(y, { duration: reduce ? 0 : dur, force: true });
    else scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };

  /* ---------- Elements ---------- */
  const logo = document.querySelector(".logo");
  const snav = document.querySelector(".snav");
  const navLinks = [...snav.querySelectorAll("a")];
  const ring = document.querySelector(".ring");
  const topBar = document.querySelector(".topbar i");
  const ringPct = ring.querySelector(".ring__pct");
  const burger = document.querySelector(".burger");
  const menu = document.getElementById("menu");
  const hero = document.querySelector(".hero");
  const about = document.querySelector(".about");
  const aboutSticky = about.querySelector(".about__sticky");
  const frame = about.querySelector(".about__frame");
  const aboutCanvas = aboutSticky.querySelector(".canvas");
  const photo = about.querySelector(".about__photo");
  const works = document.getElementById("works");
  const contact = document.querySelector(".contact");
  const awards = document.querySelector(".awards");
  let awardsOn = false;
  const wordmark = contact.querySelector(".wordmark");
  const tones = [...document.querySelectorAll("[data-tone]")];

  /* ---------- Anchors ---------- */
  // where each link lands: About a little past its top so the portrait is already open
  function targetY(id) {
    if (!id || id === "top") return 0;
    const el = document.getElementById(id);
    if (!el) return null;
    const top = el.getBoundingClientRect().top + scrollY;
    return id === "about" ? top + innerHeight * 0.75 : top;
  }
  // arriving with a #section (e.g. from the Playground menu): land on it
  (window.__loader || Promise.resolve()).then(() => {
    const id = location.hash.slice(1), y = id && targetY(id);
    if (y != null) setTimeout(() => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); }, 60);
  });
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const y = targetY(a.getAttribute("href").slice(1));
      if (y == null) return;
      e.preventDefault();
      window.__skipWorksGuard?.(3000);
      if (menu.classList.contains("is-open")) setMenu(false);
      scrollToY(y);
    });
  });

  /* ---------- Burger menu (small screens) ---------- */
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
    menu.toggleAttribute("inert", !open);
    if (lenis) open ? lenis.stop() : lenis.start();
    else root.style.overflow = open ? "hidden" : "";
  }
  menu.setAttribute("inert", "");
  // live local time in the menu
  const clock = menu.querySelector(".menu__clock b");
  const tick = () => { if (clock) clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi" }).format(new Date()); };
  tick(); setInterval(tick, 15000);
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); burger.focus(); } });

  /* ---------- Hero belt ---------- */
  // Figma places the cards on a diagonal: (850,286) (1040,144) (1200,2) (1360,-140).
  // They ride that line up and to the right; new ones fade in at the bottom left.
  const belt = document.querySelector(".belt");
  const cards = [...belt.querySelectorAll(".card")];
  const NC = cards.length;
  const P0 = { x: 850, y: 286 }, STEP = { x: 170, y: -142 };
  let beltO = 0, beltSpeed = 0.08, introT0 = null;
  let pmx = 0, pmy = 0, tmx = 0, tmy = 0;
  if (fine && !reduce) {
    hero.addEventListener("pointermove", (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; });
    hero.addEventListener("pointerleave", () => { tmx = tmy = 0; });
  }
  (window.__loader || Promise.resolve()).then(() => { introT0 = performance.now(); });

  function updateBelt(dt, exit, vel) {
    const u = U();
    // speed: slow drift, pauses on hover, picks up with scroll speed
    const target = 0.08 + Math.min(1.2, Math.abs(vel) * 0.012);
    beltSpeed = lerp(beltSpeed, reduce ? 0 : target, 0.06);
    beltO += beltSpeed * dt;
    const LR = window.__loaderRects;
    const introK = introT0 == null ? 0 : easeOut(clamp((performance.now() - introT0) / 2000));
    // with the loader row: morph from the row into the belt; otherwise fly in along the line
    const mK = LR && introT0 != null ? ease(clamp((performance.now() - introT0) / 1500)) : 1;
    const o = LR ? beltO : beltO - 3.4 * (1 - introK);
    belt.style.setProperty("--m0", (1 - mK).toFixed(3));
    const bR = LR && mK < 1 ? belt.getBoundingClientRect() : null;
    pmx = lerp(pmx, tmx, 0.06); pmy = lerp(pmy, tmy, 0.06);
    cards.forEach((c, i) => {
      const s = ((((i - o) % NC) + NC) % NC) - 2;              // position along the line, -2..5
      // entering/leaving cards dissolve into the background through the belt's
      // gradient mask (CSS); here they only ease in scale and focus
      const fadeIn = range(s, -1.9, -0.2), fadeOut = 1 - ease(range(s, 3.5, 4.7));
      const op = (s < -1.95 ? 0 : 1) * fadeOut * (introT0 == null ? 0 : 1);
      // the far (upper) end gets the same soft focus as the lower one, so new cards
      // arrive out of a blur instead of a see-through overlap
      const tOut = 1 - fadeOut, bl = Math.max((1 - fadeIn) * 6, tOut * 14);
      const sc = (0.92 + 0.08 * ease(fadeIn)) * (1 + 0.06 * tOut);
      c.style.filter = bl > 0.01 ? `blur(${bl.toFixed(2)}px)` : "none";
      let x, y;
      if (port) { // portrait: the line climbs through the upper half of the screen
        const W = innerWidth, H = innerHeight;
        // the first full card ends just above the intro text
        const ch = c.offsetHeight, y0 = Math.max(H * 0.16, intro.offsetTop - 24 - ch);
        x = W * 0.06 + W * 0.17 * s;
        y = y0 - H * 0.085 * s;
      } else {
        x = (P0.x + STEP.x * s) * u + pmx * (-30 - s * 8) * u;
        y = (P0.y + STEP.y * s) * u + pmy * (-20 - s * 6) * u;
      }
      // scrolling sends the whole set straight up and off the top, the higher cards a bit faster
      y -= exit * innerHeight * (1.25 + 0.12 * s);
      let tf = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`, opF = op;
      if (bR && LR[i]) {
        // centre/scale interpolation from the loader slot to the belt slot
        const cw = c.offsetWidth, chh = c.offsetHeight;
        const bx = bR.left + c.offsetLeft + cw / 2, by = bR.top + c.offsetTop + chh / 2;
        const r = LR[i], fx = r.left + r.width / 2 - bx, fy = r.top + r.height / 2 - by, fs = r.width / cw;
        const k = mK;
        tf = `translate3d(${lerp(fx, x, k).toFixed(1)}px, ${lerp(fy, y, k).toFixed(1)}px, 0) scale(${lerp(fs, sc, k).toFixed(4)})`;
        // the image showing in the loader stays on top; the rest deal out from under it
        const top = i === (window.__loaderTop ?? -1);
        opF = lerp(1, op, ease(clamp((k - 0.55) / 0.45))) * (top ? 1 : clamp(k * 5));
        if (k < 0.35) c.style.zIndex = top ? "99" : String(Math.round((s + 3) * 10));
        c.style.filter = bl > 0.01 ? `blur(${(bl * k).toFixed(2)}px)` : "none";
      }
      c.style.transform = tf;
      c.style.opacity = opF.toFixed(3);
      const op_ = opF;
      if (!(bR && mK < 0.35 && i === window.__loaderTop)) c.style.zIndex = String(Math.round((s + 3) * 10));
      c.style.visibility = op_ < 0.01 ? "hidden" : "visible";
    });
  }

  /* ---------- About headline words ---------- */
  const title = about.querySelector(".about__title");
  const words = title.textContent.trim().split(/\s+/);
  title.setAttribute("aria-label", title.textContent.trim());
  const aboutBtn = about.querySelector(".about__btn");
  let lineEls = [];
  function buildLines() {
    title.innerHTML = words.map((w) => `<span class="wd">${w}</span>`).join(" ");
    const lines = [];
    let lastTop = null;
    [...title.querySelectorAll(".wd")].forEach((el) => {
      const t = Math.round(el.offsetTop);
      if (lastTop === null || Math.abs(t - lastTop) > 4) { lines.push([]); lastTop = t; }
      lines[lines.length - 1].push(el.textContent);
    });
    title.innerHTML = lines.map((l) => `<span class="ln" aria-hidden="true">${l.join(" ")}</span>`).join("");
    lineEls = [...title.querySelectorAll(".ln"), aboutBtn];
  }
  buildLines();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(buildLines);
  let rsz; addEventListener("resize", () => { clearTimeout(rsz); rsz = setTimeout(buildLines, 150); });
  const intro = hero.querySelector(".intro");
  // the About picture and its words answer the pointer in opposite directions
  const aboutCopy = about.querySelector(".about__copy");
  let amx = 0, amy = 0, atx = 0, aty = 0;
  if (fine && !reduce) addEventListener("pointermove", (e) => { atx = e.clientX / innerWidth - 0.5; aty = e.clientY / innerHeight - 0.5; }, { passive: true });
  let revealS = 0, revealGoal = 0;

  /* ---------- Works: see works2.js ---------- */

  /* ---------- Wordmark fit ---------- */
  function fitWordmark() {
    wordmark.style.fontSize = "100px";
    const cs = getComputedStyle(wordmark);
    const avail = wordmark.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const natural = [...wordmark.children].reduce((w, s) => w + s.getBoundingClientRect().width, 0);
    wordmark.style.fontSize = `${Math.floor((avail / natural) * 100 * 0.97)}px`;
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitWordmark);
  addEventListener("resize", fitWordmark);

  /* ---------- Per-frame ---------- */
  const probe = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
  function toneAt(y) {
    let tone = "light";
    for (const el of tones) { const r = el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) tone = el.dataset.tone; }
    return tone;
  }
  let lastT = performance.now(), lastY = scrollY, vel = 0, readyNav = false;
  function update(now) {
    const vh = innerHeight, u = U();
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    vel = lerp(vel, (scrollY - lastY) / Math.max(dt, 0.001) / 60, 0.2); lastY = scrollY;

    // side menu: big in the hero, a small rail once you scroll
    const p = reduce ? (scrollY > 10 ? 1 : 0) : ease(range(scrollY, 0, vh * 0.7));
    snav.style.setProperty("--p", p.toFixed(4));
    snav.classList.toggle("is-small", p > 0.97);
    root.classList.toggle("is-scrolled", p > 0.5);
    if (!readyNav && root.classList.contains("is-loaded")) { readyNav = true; setTimeout(() => snav.classList.add("is-ready"), 1500); }
    logo.classList.toggle("on-dark", toneAt(probe(logo)) === "dark");
    snav.classList.toggle("on-dark", toneAt(probe(snav)) === "dark");
    burger.classList.toggle("on-dark", toneAt(probe(burger)) === "dark");

    // progress ring
    const maxY = root.scrollHeight - vh;
    const pct = Math.round(clamp(scrollY / maxY) * 100);
    ring.style.setProperty("--pct", String(pct));
    topBar.style.transform = `scaleX(${clamp(scrollY / maxY).toFixed(4)})`;
    if (ringPct.textContent !== pct + "%") ringPct.textContent = pct + "%";
    ring.classList.toggle("is-on", p > 0.6);
    ring.classList.toggle("is-top", pct >= 99);

    // About: the frame holds still in the middle of the screen (it doesn't ride in with
    // the scroll), grows from nothing into the portrait once the hero cards have flown off,
    // and the light then finds the face on its own.
    const aTop = about.getBoundingClientRect().top;
    const enter = range(vh - aTop, 0, vh);
    const pos = (vh - aTop) / vh;                          // 0 entering ... 1 pinned ... grows while pinned
    const pinLen = about.offsetHeight - vh;
    const q = range(-aTop, 0, pinLen - vh);
    const exitK = range(enter, 0, 0.55);                    // hero images leave first...
    updateBelt(dt, exitK * (0.6 + 0.4 * exitK), vel);
    intro.style.transform = `translate3d(0, ${(-scrollY * 1.15).toFixed(1)}px, 0)`;
    intro.style.opacity = String(1 - range(enter, 0.1, 0.45));
    hero.style.visibility = pos >= 1.95 ? "hidden" : "visible";   // headline and bars stay behind the card until it fills the screen

    // About -> Works numbers first: the covered scene drifts up a little and dims
    const wTop = works.getBoundingClientRect().top;
    const wEnter = ease(range(vh - wTop, 0, vh));
    aboutCanvas.style.transform = `${port ? "" : "translate(-50%, -50%) "}translate3d(0, 0, 0)`; // it rides in right under the hero, then stays put while Works covers it

    // frame: the whole picture, words included, as a card (Figma 2205:9219). It rides in with the scroll, stands
    // in the middle at 863 x 514, and once pinned it grows through 1137 and 1343 to the full screen
    const K = range(pos, 1, 1.9), k = reduce ? 1 : K * K * (3 - 2 * K) * 0.6 + K * 0.4, ins = 1 - k;
    const tall = innerHeight > innerWidth, s0 = tall ? 0.7 : 514 / 900, low = tall ? innerHeight * 0.098 : 0;
    const fy = 0, fx = tall ? 0 : frame.offsetWidth * 0.0275 * ins;
    frame.style.transform = `translate3d(0, ${(low * ins).toFixed(1)}px, 0) scale(${(s0 + (1 - s0) * k).toFixed(5)})`;
    frame.style.setProperty("--ct", `${fy.toFixed(1)}px`);
    frame.style.setProperty("--cb", `${fy.toFixed(1)}px`);
    frame.style.setProperty("--cl", `${fx.toFixed(1)}px`);
    frame.style.setProperty("--cr", `${fx.toFixed(1)}px`);
    frame.style.opacity = "1";
    // light is scrubbed by scroll: down brings it up, up dims it again (lightly smoothed)
    revealGoal = range(pos, 1.35, 2.5);
    revealS = reduce ? 1 : lerp(revealS, revealGoal, 0.12);
    const reveal = revealS;
    const zoom = 1 + 0.03 * (1 - reveal) + 0.08 * wEnter;
    amx = lerp(amx, atx, 0.05); amy = lerp(amy, aty, 0.05);
    window.__about = { reveal, zoom, mx: amx, my: amy };
    aboutCopy.style.transform = `translate3d(${(amx * -26 + (tall ? 0 : innerWidth * 0.034 * ins)).toFixed(1)}px, ${(amy * -16 + (tall ? 0 : innerHeight * 0.05 * range(pos, 1.6, 2.2))).toFixed(1)}px, 0)`;
    const Q = range(-aTop, 0, pinLen), nl = lineEls.length;
    photo.style.setProperty("--zoom", zoom.toFixed(4));
    const w = frame.offsetWidth, h = frame.offsetHeight, maxR = Math.hypot(0.5 * w, 0.64 * h) * 1.05;
    photo.style.setProperty("--r0", `${reveal * maxR}px`);
    photo.style.setProperty("--r1", `${reveal > 0 ? reveal * maxR + 0.16 * w * clamp(reveal * 3) : 0}px`);
    // headline lines rise from below at staggered speeds and keep drifting up (scrubbed)
    lineEls.forEach((el, i) => {
      // each line climbs from further below than the one above it, then all keep moving with the
      // scroll: the top line leads, so the lines open up a little and never run into each other
      const t = reduce ? 1 : ease(range(pos, 0.3 + i * 0.07, 0.86 + i * 0.05));
      const drift = reduce ? 0 : -(range(Q, 0.36, 1) * 14 + range(vh - wTop, 0, vh) * (150 + (nl - 1 - i) * 26)) * Math.min(1, vh / 720);
      el.style.transform = `translate3d(0, ${(((1 - t) * (190 + i * 60) + drift) * S()).toFixed(1)}px, 0)`;
      el.style.opacity = t.toFixed(3);
    });

    // Works rises with a curved edge that flattens as it arrives
    dome(works, range(vh - wTop, 0, vh));

    // Works -> Contact: same curved edge; Works drifts up and dims under it
    // Works -> Recognition rises over it with the same curved edge
    const cTop = awards.getBoundingClientRect().top;
    const cEnter = ease(range(vh - cTop, 0, vh));
    dome(awards, range(vh - cTop, 0, vh));
    if (!awardsOn && cEnter > 0.55) { awardsOn = true; awards.classList.add("is-on"); }
    wordmark.style.setProperty("--p", range(scrollY, maxY - vh * 0.7, maxY - 4).toFixed(4));
  }

  // curved top edge: an arc standing on the section. Only its scale changes, following the distance left
  // to the top of the screen, so it is already flat, with no snap, when the section arrives (t = 0..1)
  function dome(el, t) {
    const h = reduce ? 0 : (port ? innerWidth * 0.36 : innerHeight * 0.36) * Math.pow(1 - t, 1.5);
    if (!el._arc) {
      el.insertAdjacentHTML("afterbegin", '<svg class="arc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100Q50 -100 100 100Z"/></svg>');
      el._arc = el.firstElementChild;
    }
    el._arc.style.transform = `scaleY(${(h / 100).toFixed(4)})`;
  }

  mqPort.addEventListener("change", (e) => {
    port = e.matches;
    root.classList.toggle("is-port", port);
    buildLines();
  });
  function frameLoop(t) {
    if (lenis) lenis.raf(t);
    update(t);
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
})();
