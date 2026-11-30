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
  const rnd = (a) => a[(Math.random() * a.length) | 0];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;
  const DPR = () => Math.min(devicePixelRatio || 1, 2);
  const onScreen = new WeakMap();
  const watch = (el) => new IntersectionObserver(([e]) => onScreen.set(el, e.isIntersecting), { threshold: 0.05 }).observe(el);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const t = document.querySelector(a.getAttribute("href")); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 });
    }));
  }

  /* ---------- custom cursor: a dot that turns into a label over things you can play with ---------- */
  const cur = document.querySelector(".cur"), curB = cur.querySelector("b");
  let cx = -100, cy = -100, kx = -100, ky = -100;
  if (fine && !reduce) {
    root.classList.add("has-cur");
    addEventListener("pointermove", (e) => { kx = e.clientX; ky = e.clientY; });
    document.addEventListener("pointerover", (e) => {
      const lab = e.target.closest("[data-cursor]"), link = e.target.closest("a, button, .lob");
      if (lab) { curB.textContent = lab.dataset.cursor; cur.classList.add("is-label"); cur.classList.remove("is-link"); }
      else { cur.classList.remove("is-label"); cur.classList.toggle("is-link", !!link); }
    });
    document.addEventListener("pointerleave", () => { kx = ky = -100; });
  }

  /* ---------- title: each letter is a reel that lands on its letter ---------- */
  const word = document.querySelector(".reel__w");
  const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ7$★";
  [...word.dataset.word].forEach((ch, i) => {
    const rc = document.createElement("span"); rc.className = "rc"; rc.setAttribute("aria-hidden", "true");
    const s = document.createElement("span"); s.className = "rc__s";
    const n = reduce ? 0 : 10 + i * 3;
    for (let k = 0; k < n; k++) { const t = document.createElement("span"); t.textContent = rnd(POOL); s.appendChild(t); }
    const last = document.createElement("span"); last.textContent = ch; s.appendChild(last);
    const z = document.createElement("span"); z.className = "rc__z"; z.textContent = ch;
    rc.append(z, s); word.appendChild(rc);
    if (!reduce) {
      s.animate([{ transform: "translateY(0)" }, { transform: `translateY(-${n * 0.8}em)` }],
        { duration: 1300 + i * 170, delay: 250, easing: "cubic-bezier(0.2, 0.8, 0.15, 1.04)", fill: "both" })
        .finished.then(() => rc.classList.add("is-hit"));
    }
  });
  if (!reduce) word.addEventListener("pointerover", (e) => {
    const rc = e.target.closest(".rc"); if (!rc || rc.dataset.busy) return;
    rc.dataset.busy = 1; rc.classList.add("is-spin"); const s = rc.lastChild, n = s.children.length - 1;
    s.animate([{ transform: `translateY(-${n * 0.8}em)` }, { transform: `translateY(-${(n - 4) * 0.8}em)` }, { transform: `translateY(-${n * 0.8}em)` }],
      { duration: 650, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" }).finished.then(() => { delete rc.dataset.busy; rc.classList.remove("is-spin"); });
  });

  /* ---------- hero: a wall of reels, lit where the cursor is ---------- */
  const hero = document.querySelector(".hero"), wall = hero.querySelector(".hero__wall"), wx = wall.getContext("2d");
  const GLYPHS = ["7", "◆", "★", "$", "♣", "♥", "BAR", "7", "◆", "★"];
  let cols = [], cw = 110, chh = 120, mx = -1, my = -1, smx = 0.7, smy = 0.35;
  const buildWall = () => {
    const r = hero.getBoundingClientRect(), d = DPR();
    wall.width = r.width * d; wall.height = r.height * d;
    cw = (r.width < 700 ? 74 : 118) * d; chh = cw * 1.08;
    const n = Math.ceil(wall.width / cw) + 1, rows = Math.ceil(wall.height / chh) + 2;
    cols = Array.from({ length: n }, (_, i) => ({ o: Math.random() * chh * rows, v: (14 + Math.random() * 34) * d * (i % 2 ? 1 : -1), g: Array.from({ length: rows }, () => rnd(GLYPHS)) }));
  };
  buildWall(); addEventListener("resize", buildWall);
  hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; });
  hero.addEventListener("pointerleave", () => { mx = my = -1; });
  watch(hero);
  let boost = 0;
  const drawWall = (dt, t) => {
    const W = wall.width, H = wall.height, d = DPR();
    // the light follows the cursor; with no cursor it wanders slowly
    const tx = mx >= 0 ? mx : 0.62 + 0.22 * Math.sin(t * 0.00027), ty = my >= 0 ? my : 0.38 + 0.18 * Math.cos(t * 0.00033);
    smx = lerp(smx, tx, 0.06); smy = lerp(smy, ty, 0.06);
    const lx = smx * W, ly = smy * H, R = Math.max(W, H) * 0.28;
    wx.clearRect(0, 0, W, H);
    wx.textAlign = "center"; wx.textBaseline = "middle";
    cols.forEach((c, i) => {
      c.o += c.v * dt * (1 + boost * 6);
      const rows = c.g.length, span = rows * chh, x = i * cw + cw / 2;
      for (let k = 0; k < rows; k++) {
        let y = ((k * chh + c.o) % span + span) % span - chh;
        const dd = Math.hypot(x - lx, y - ly), lit = Math.exp(-(dd * dd) / (R * R));
        const g = c.g[k], size = (g === "BAR" ? 0.26 : 0.46) * cw;
        wx.font = `700 ${size}px "Stack Sans Headline", Sora, system-ui, sans-serif`;
        wx.fillStyle = lit > 0.35 && (g === "7" || g === "$") ? `rgba(233, 99, 26, ${0.15 + lit * 0.75})` : `rgba(235, 235, 223, ${0.05 + lit * 0.5})`;
        wx.fillText(g, x, y);
      }
    });
  };

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
  const observe = () => document.querySelectorAll(".rv:not(.is-in), .end__t:not(.is-in), .ch:not(.is-in)").forEach((el) => io.observe(el));
  observe();
  const say = document.querySelector(".hero__say");
  setTimeout(() => say.classList.add("is-in"), reduce ? 0 : 1500);
  document.querySelectorAll(".hero .rv").forEach((el, i) => setTimeout(() => el.classList.add("is-in"), reduce ? 0 : 1700 + i * 160));

  /* ---------- manifesto ---------- */
  const mani = document.querySelector("[data-words]");
  const HL = /^(players\.|invisible:|earned\.)$/i;
  mani.innerHTML = mani.textContent.trim().split(/\s+/).map((w) => `<span class="w${HL.test(w) ? " hl" : ""}">${w}</span>`).join(" ");
  const words = [...mani.querySelectorAll(".w")];

  /* ---------- casino: an endless, tilted lobby ---------- */
  const wallIn = document.querySelector(".wall__in");
  // real lobby thumbnails (igaming/thumbs/g01..g34.webp); a coloured tile stands in if one is missing
  const THUMBS = Array.from({ length: 34 }, (_, i) => `igaming/thumbs/g${String(i + 1).padStart(2, "0")}.webp`);
  const TINTS = ["#e9631a", "#bb483a", "#b8892a", "#2f6b4f", "#1f3d6b", "#6b2f5c", "#4a3a8c", "#a33a5c", "#3a6b8c"];
  const NCOL = 6, wcols = [];
  const shuffled = [...THUMBS].sort(() => Math.random() - 0.5);
  for (let c = 0; c < NCOL; c++) {
    const col = document.createElement("div"); col.className = "wcol";
    const list = Array.from({ length: 7 }, (_, k) => shuffled[(c * 7 + k) % shuffled.length]);
    const html = list.map((src) => `<div class="wt" style="--c:${rnd(TINTS)}"><img src="${src}" alt="" loading="lazy" decoding="async" onerror="this.remove()"></div>`).join("");
    col.innerHTML = html + html; // doubled for a seamless loop
    wallIn.appendChild(col);
    wcols.push({ el: col, o: Math.random() * 400, v: (c % 2 ? 1 : -1) * (26 + c * 4) });
  }
  const casino = document.querySelector(".ch--casino"); watch(casino);
  const drawLobby = (dt) => {
    wcols.forEach((w) => {
      const half = w.el.scrollHeight / 2 || 1;
      w.o = ((w.o + w.v * dt * (1 + boost * 5)) % half + half) % half;
      w.el.style.transform = `translate3d(0, ${(-w.o).toFixed(1)}px, 0)`;
    });
  };

  /* ---------- originals: a crash round fills the screen ---------- */
  const orig = document.querySelector(".ch--orig"), cv = orig.querySelector(".crash__c"), ctx = cv.getContext("2d"), xb = orig.querySelector(".crash__x b"), hist = orig.querySelector(".crash__hist");
  let t0 = 0, bust = 2, state = "run", pause = 0;
  const sizeCrash = () => { const r = cv.getBoundingClientRect(), d = DPR(); cv.width = r.width * d; cv.height = r.height * d; };
  sizeCrash(); addEventListener("resize", sizeCrash);
  const newRound = (now) => { t0 = now; bust = Math.max(1.05, Math.min(14, 0.99 / (1 - Math.random() * 0.94))); state = "run"; orig.classList.remove("is-bust"); };
  const addHist = (m) => { const s = document.createElement("span"); s.textContent = m.toFixed(2) + "×"; if (m >= 2) s.className = "hi"; hist.prepend(s); while (hist.children.length > 7) hist.lastChild.remove(); };
  ["1.42", "3.10", "1.08", "2.56", "1.91", "5.20"].forEach((m) => addHist(+m));
  watch(orig);
  const G = 0.16 * 1.6;
  const drawCrash = (now) => {
    if (!t0) newRound(now);
    const W = cv.width, H = cv.height, d = DPR(), el = (now - t0) / 1000;
    let m = state === "run" ? Math.exp(G * el) : bust;
    if (state === "run" && m >= bust) { m = bust; state = "bust"; pause = now; orig.classList.add("is-bust"); addHist(bust); }
    if (state === "bust" && now - pause > 1800) { newRound(now); m = 1; }
    xb.textContent = m.toFixed(2);
    ctx.clearRect(0, 0, W, H);
    const tEnd = state === "run" ? el : Math.log(bust) / G, span = Math.max(5, tEnd * 1.12), top = Math.max(2, m * 1.2);
    // chart box: right of the copy on wide screens, a band under the number on phones
    const narrow = W / d < 900;
    const L = W * (narrow ? 0.04 : 0.36), Rr = W * 0.97, B = H * (narrow ? 0.76 : 0.84), T = H * (narrow ? 0.56 : 0.16);
    const px = (t) => L + (t / span) * (Rr - L), py = (v) => B - ((v - 1) / (top - 1)) * (B - T);
    // axis grid
    ctx.strokeStyle = "rgba(235,235,223,0.06)"; ctx.lineWidth = 1 * d; ctx.font = `600 ${11 * d}px Sora, system-ui, sans-serif`; ctx.fillStyle = "rgba(235,235,223,0.3)";
    const stepV = top > 6 ? 2 : top > 3 ? 1 : 0.5;
    for (let v = 1; v <= top; v += stepV) { const y = py(v); ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(Rr, y); ctx.stroke(); ctx.fillText(v.toFixed(1) + "×", L + 6 * d, y - 6 * d); }
    // curve + fill
    ctx.beginPath(); ctx.moveTo(px(0), py(1));
    for (let k = 1; k <= 90; k++) { const t = (tEnd * k) / 90; ctx.lineTo(px(t), py(Math.exp(G * t))); }
    const g = ctx.createLinearGradient(0, H, W, 0); g.addColorStop(0, "#e9631a"); g.addColorStop(1, state === "run" ? "#f9ae8e" : "#ff5a4a");
    ctx.lineWidth = 5 * d; ctx.strokeStyle = g; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.shadowColor = "rgba(233,99,26,0.6)"; ctx.shadowBlur = 30 * d; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.lineTo(px(tEnd), B); ctx.lineTo(px(0), B); ctx.closePath();
    const f = ctx.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "rgba(233,99,26,0.28)"); f.addColorStop(1, "rgba(233,99,26,0)"); ctx.fillStyle = f; ctx.fill();
    const dx = px(tEnd), dy = py(m);
    ctx.beginPath(); ctx.arc(dx, dy, 10 * d, 0, 7); ctx.fillStyle = state === "run" ? "#f9ae8e" : "#ff5a4a"; ctx.fill();
    ctx.beginPath(); ctx.arc(dx, dy, (18 + 6 * Math.sin(now / 160)) * d, 0, 7); ctx.strokeStyle = state === "run" ? "rgba(249,174,142,0.4)" : "rgba(255,90,74,0.5)"; ctx.lineWidth = 2 * d; ctx.stroke();
  };

  /* ---------- slots: giant reels, click anywhere (or Space) to spin ---------- */
  const slotsCh = document.querySelector(".ch--slots"), slot = slotsCh.querySelector(".slot");
  const SYM = [["7", "s7"], ["◆", "sd"], ["★", ""], ["BAR", "sb"], ["♣", ""], ["$", "s7"]];
  const reels = [...slot.querySelectorAll(".strip")], btn = document.getElementById("spin");
  const symEl = ([t, c]) => { const d = document.createElement("div"); d.className = "sym " + c; d.textContent = t; return d; };
  const cur3 = reels.map(() => rnd(SYM));
  reels.forEach((s, i) => s.appendChild(symEl(cur3[i])));
  let spins = 0;
  const spin = () => {
    if (btn.disabled) return; btn.disabled = true; spins++;
    slotsCh.classList.remove("is-win"); slotsCh.classList.add("is-spinning");
    const win = spins % 3 === 1 || Math.random() < 0.15; // the first spin lands, so the moment gets seen
    const res = win ? Array(3).fill(rnd(SYM)) : reels.map(() => rnd(SYM));
    if (!win && res[0] === res[1] && res[1] === res[2]) res[2] = SYM[(SYM.indexOf(res[2]) + 1) % SYM.length];
    const done = reels.map((s, i) => {
      const n = reduce ? 1 : 16 + i * 7;
      s.replaceChildren(symEl(cur3[i]));
      for (let k = 1; k < n; k++) s.appendChild(symEl(rnd(SYM)));
      s.appendChild(symEl(res[i])); cur3[i] = res[i];
      const h = s.firstChild.getBoundingClientRect().height;
      return s.animate([{ transform: "translateY(0)", filter: "blur(0)" }, { filter: "blur(3px)", offset: 0.25 }, { filter: "blur(2px)", offset: 0.75 }, { transform: `translateY(-${n * h}px)`, filter: "blur(0)" }],
        { duration: reduce ? 1 : 1000 + i * 420, easing: "cubic-bezier(0.25, 0.9, 0.2, 1.05)", fill: "forwards" }).finished
        .then(() => { s.getAnimations().forEach((a) => a.cancel()); s.replaceChildren(symEl(res[i])); });
    });
    Promise.all(done).then(() => {
      btn.disabled = false; slotsCh.classList.remove("is-spinning");
      if (res[0] === res[1] && res[1] === res[2]) {
        slotsCh.querySelector(".bigwin span").textContent = res[0][0] === "7" ? "Jackpot" : "Big win";
        void slotsCh.offsetWidth; slotsCh.classList.add("is-win"); burst();
      }
    });
  };
  slotsCh.addEventListener("click", (e) => { if (!e.target.closest(".ch__ui a")) spin(); });
  watch(slotsCh);
  addEventListener("keydown", (e) => {
    if (e.code !== "Space" || !onScreen.get(slotsCh) || e.target.closest("input, textarea, button, a")) return;
    const r = slotsCh.getBoundingClientRect(); if (r.top > innerHeight * 0.3 || r.bottom < innerHeight * 0.7) return;
    e.preventDefault(); spin();
  });
  // confetti across the whole chapter
  const cc = slotsCh.querySelector(".confetti"), cx2 = cc.getContext("2d"); let parts = [], live = false;
  function burst() {
    if (reduce) return;
    const r = slotsCh.getBoundingClientRect(), d = DPR(); cc.width = r.width * d; cc.height = r.height * d;
    const sr = slot.getBoundingClientRect(), ox = (sr.left - r.left + sr.width / 2) * d, oy = (sr.top - r.top + sr.height / 2) * d;
    const C = ["#e9631a", "#f9ae8e", "#ffb15c", "#ebebdf", "#d9b45a"];
    for (let i = 0; i < 180; i++) { const a = Math.random() * Math.PI * 2, v = (8 + Math.random() * 18) * d;
      parts.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 8 * d, r: (4 + Math.random() * 6) * d, c: rnd(C), s: Math.random() * 6, life: 1, circ: Math.random() < 0.3 }); }
    if (!live) { live = true; requestAnimationFrame(step); }
  }
  function step() {
    const d = DPR();
    cx2.clearRect(0, 0, cc.width, cc.height);
    parts = parts.filter((p) => p.life > 0);
    parts.forEach((p) => { p.vy += 0.42 * d; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.s += 0.18; p.life -= 0.009;
      cx2.globalAlpha = Math.max(0, p.life); cx2.fillStyle = p.c; cx2.save(); cx2.translate(p.x, p.y); cx2.rotate(p.s);
      if (p.circ) { cx2.beginPath(); cx2.arc(0, 0, p.r * 0.7, 0, 7); cx2.fill(); } else cx2.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      cx2.restore(); });
    if (parts.length) requestAnimationFrame(step); else { live = false; cx2.clearRect(0, 0, cc.width, cc.height); }
  }

  /* ---------- scroll-linked: hero parallax, manifesto words, stacked chapters ---------- */
  const heroMid = hero.querySelector(".hero__mid");
  const chs = [...document.querySelectorAll(".ch")];
  let lastY = scrollY;
  const onScroll = () => {
    const H = innerHeight, y = scrollY;
    boost = Math.min(1.5, boost + Math.abs(y - lastY) / H); lastY = y;
    const hp = clamp(y / H);
    heroMid.style.setProperty("--hy", (-hp * H * 0.25).toFixed(1) + "px");
    heroMid.style.setProperty("--hs", (1 - hp * 0.08).toFixed(4));
    const r = mani.getBoundingClientRect();
    const p = reduce ? 1 : clamp((H * 0.85 - r.top) / (r.height + H * 0.35));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
    chs.forEach((c, i) => {
      const next = chs[i + 1];
      c.style.setProperty("--dim", (next ? clamp(1 - next.getBoundingClientRect().top / H) : 0).toFixed(3));
      c.style.setProperty("--in", clamp(1 - c.getBoundingClientRect().top / H).toFixed(3));
    });
    root.classList.toggle("on-floor", chs[0].getBoundingClientRect().top <= 1 && chs[chs.length - 1].getBoundingClientRect().bottom > 60);
  };
  if (lenis) lenis.on("scroll", onScroll); else addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll); onScroll();

  /* ---------- projects ---------- */
  const rows = document.getElementById("rows"), sub = document.getElementById("projSub"), peek = document.getElementById("peek");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const SOON = [
    { title: "Casino platform", type: "Platform", bg: "linear-gradient(135deg, #0d1f18, #2f6b4f)" },
    { title: "Original game", type: "Originals", bg: "linear-gradient(135deg, #120e22, #4a3a8c)" },
    { title: "Slot", type: "Slots", bg: "linear-gradient(135deg, #220d08, #e9631a)" },
  ];
  const render = (items) => {
    const soon = !items.length, list = soon ? SOON : items;
    if (!soon) sub.textContent = items.length === 1 ? "One project, start to finish." : `${items.length} projects, start to finish.`;
    rows.innerHTML = list.map((p, i) => {
      const inner = `<span class="row__n">${String(i + 1).padStart(2, "0")}</span><span class="row__t">${esc(p.title)}</span><span class="row__k">${esc([p.type, p.year].filter(Boolean).join(" · "))}</span>` +
        `<span class="row__s">${soon ? "Coming soon" : "View"}</span>`;
      const data = ` data-bg="${esc(p.cover ? `url('${p.cover}')` : p.bg || "")}" data-t="${esc(p.title)}" data-s="${soon ? "Soon" : ""}"${p.href ? ' data-cursor="View"' : ""}`;
      const body = p.href ? `<a href="${esc(p.href)}"${/^https?:/.test(p.href) ? ' target="_blank" rel="noopener"' : ""}>${inner}</a>` : `<div>${inner}</div>`;
      return `<li class="row rv${soon ? " is-soon" : ""}"${data}>${body}</li>`;
    }).join("");
    observe();
  };
  fetch("igaming.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : [])).catch(() => []).then((d) => render(Array.isArray(d) ? d : d.projects || []));
  let px = -999, py = -999, vx = 0;
  const pin = peek.querySelector(".peek__in");
  if (fine) {
    rows.addEventListener("pointerover", (e) => {
      const row = e.target.closest(".row"); if (!row) return;
      pin.style.setProperty("--pb", row.dataset.bg); pin.querySelector("b").textContent = row.dataset.t; pin.querySelector("span").textContent = row.dataset.s;
      peek.classList.add("is-on");
    });
    rows.addEventListener("pointerleave", () => peek.classList.remove("is-on"));
  }

  /* ---------- footer: copy the address, fit the wordmark to the width ---------- */
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const done = () => { b.classList.add("is-done"); b.firstChild.textContent = "Copied"; setTimeout(() => { b.classList.remove("is-done"); b.firstChild.textContent = "Copy"; }, 1800); };
    const sel = () => { const r = document.createRange(); r.selectNodeContents(document.querySelector(".contact__addr")); const g = getSelection(); g.removeAllRanges(); g.addRange(r); };
    try { navigator.clipboard.writeText(b.dataset.copy).then(done, sel); } catch (_) { sel(); }
  }));
  const wm = document.querySelector(".wordmark");
  const fitWm = () => {
    if (!wm) return; wm.style.fontSize = "100px";
    const cs = getComputedStyle(wm), avail = wm.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const nat = [...wm.children].reduce((w, s) => w + s.getBoundingClientRect().width, 0);
    wm.style.fontSize = `${Math.floor((avail / nat) * 100 * 0.97)}px`;
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitWm); addEventListener("resize", fitWm);

  /* ---------- one frame loop for everything that moves ---------- */
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (lenis) lenis.raf(now);
    boost = lerp(boost, 0, 0.06);
    if (!document.hidden) {
      if (!reduce && onScreen.get(hero)) drawWall(dt, now);
      if (!reduce && onScreen.get(casino)) drawLobby(dt);
      if (!reduce && onScreen.get(orig)) drawCrash(now);
    }
    if (fine) {
      cx = lerp(cx, kx, 0.22); cy = lerp(cy, ky, 0.22);
      cur.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      const nx = lerp(px, kx, 0.14); vx = nx - px; px = nx; py = lerp(py, ky, 0.14);
      peek.style.setProperty("--px", px.toFixed(1) + "px"); peek.style.setProperty("--py", py.toFixed(1) + "px");
      pin.style.setProperty("--pr", clamp(vx * 0.4, -10, 10).toFixed(2) + "deg");
    }
    requestAnimationFrame(frame);
  };
  if (reduce) { drawWall(0, 0); xb.textContent = "2.48"; }
  requestAnimationFrame(frame);
})();
