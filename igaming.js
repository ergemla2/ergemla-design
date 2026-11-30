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
  const visible = new WeakMap();
  const watch = (el, cb) => new IntersectionObserver(([e]) => { visible.set(el, e.isIntersecting); cb && cb(e.isIntersecting); }, { threshold: 0.15 }).observe(el);
  const root = document.documentElement;

  /* ---------- smooth scroll (same feel as the home page) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const t = document.querySelector(a.getAttribute("href")); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 });
    }));
  }

  /* ---------- title: each letter is a slot reel that lands on its letter ---------- */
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
  // hovering a letter gives it a quick re-spin
  if (!reduce) word.addEventListener("pointerover", (e) => {
    const rc = e.target.closest(".rc"); if (!rc || rc.dataset.busy) return;
    rc.dataset.busy = 1; rc.classList.add("is-spin"); const s = rc.lastChild, n = s.children.length - 1;
    s.animate([{ transform: `translateY(-${n * 0.8}em)` }, { transform: `translateY(-${(n - 4) * 0.8}em)` }, { transform: `translateY(-${n * 0.8}em)` }],
      { duration: 650, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" }).finished.then(() => { delete rc.dataset.busy; rc.classList.remove("is-spin"); });
  });

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
  const observe = () => document.querySelectorAll(".rv:not(.is-in), .end__t:not(.is-in), .ch:not(.is-in)").forEach((el) => io.observe(el));
  observe();
  // hero: the statement lines rise right after the title lands
  const say = document.querySelector(".hero__say");
  setTimeout(() => say.classList.add("is-in"), reduce ? 0 : 1500);
  document.querySelectorAll(".hero .rv").forEach((el, i) => setTimeout(() => el.classList.add("is-in"), reduce ? 0 : 1700 + i * 160));

  /* ---------- hero glow follows the pointer ---------- */
  const hero = document.querySelector(".hero");
  if (fine && !reduce) hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
    hero.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
  });

  /* ---------- manifesto: words light up with scroll ---------- */
  const mani = document.querySelector("[data-words]");
  const HL = /^(players\.|invisible:|earned\.)$/i;
  mani.innerHTML = mani.textContent.trim().split(/\s+/).map((w) => `<span class="w${HL.test(w) ? " hl" : ""}">${w}</span>`).join(" ");
  const words = [...mani.querySelectorAll(".w")];

  /* ---------- the floor: chapters stack; the covered one sinks back ---------- */
  const chs = [...document.querySelectorAll(".ch")];

  const onScroll = () => {
    const H = innerHeight;
    // manifesto
    const r = mani.getBoundingClientRect();
    const p = reduce ? 1 : clamp((H * 0.85 - r.top) / (r.height + H * 0.35));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
    // chapters
    chs.forEach((c, i) => {
      const next = chs[i + 1];
      const d = next ? clamp(1 - next.getBoundingClientRect().top / H) : 0;
      c.style.setProperty("--dim", d.toFixed(3));
    });
    const f = chs[0].getBoundingClientRect().top <= 1 && chs[chs.length - 1].getBoundingClientRect().bottom > 60;
    root.classList.toggle("on-floor", f);
  };
  if (lenis) lenis.on("scroll", onScroll); else addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll); onScroll();

  /* ---------- demo A: a lobby that reshuffles by tab ---------- */
  const lob = document.querySelector(".demo-lobby"), grid = lob.querySelector(".lob__grid"), tabs = [...lob.querySelectorAll(".lob__tabs u")];
  const GAMES = [["Mega Fruits", "#e9631a"], ["Neon Crash", "#bb483a"], ["Gold Rush", "#c99a2e"], ["Roulette", "#2f6b4f"], ["Blackjack", "#1f3d6b"], ["Mines", "#6b2f5c"], ["Plinko", "#4a3a8c"], ["Lucky 7", "#a33a5c"],
    ["Dice", "#3a6b8c"], ["Baccarat", "#5c6b2e"], ["Jackpot", "#8c5a1f"], ["Wild West", "#7a3b24"], ["Aztec", "#2e5c4a"], ["Crash X", "#99322b"], ["Keno", "#3d3d8c"], ["Hold & Win", "#6e5a1a"]];
  const tiles = [];
  for (let i = 0; i < 8; i++) { const t = document.createElement("div"); t.className = "lob__t"; t.innerHTML = "<b></b>"; grid.appendChild(t); tiles.push(t); }
  const fill = () => { const pick = [...GAMES].sort(() => Math.random() - 0.5); tiles.forEach((t, i) => { t.style.setProperty("--c", pick[i][1]); t.firstChild.textContent = pick[i][0]; }); };
  fill();
  let tab = 0;
  const nextTab = (to) => {
    tab = to ?? (tab + 1) % tabs.length; tabs.forEach((u, i) => u.classList.toggle("on", i === tab));
    tiles.forEach((t, i) => setTimeout(() => t.classList.add("is-out"), i * 40));
    setTimeout(() => { fill(); tiles.forEach((t, i) => setTimeout(() => t.classList.remove("is-out"), i * 50)); }, 420);
  };
  tabs.forEach((u, i) => u.addEventListener("click", () => nextTab(i)));
  watch(lob);
  if (!reduce) setInterval(() => { if (visible.get(lob) && !document.hidden) nextTab(); }, 2600);

  /* ---------- demo B: crash curve climbs until it busts ---------- */
  const cr = document.querySelector(".demo-crash"), cv = cr.querySelector("canvas"), ctx = cv.getContext("2d"), xl = cr.querySelector(".crash__x"), xb = xl.querySelector("b"), hist = cr.querySelector(".crash__hist");
  let t0 = 0, bust = 2, state = "run", pause = 0;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; };
  size(); addEventListener("resize", size);
  const newRound = (now) => { t0 = now; bust = Math.max(1.05, Math.min(12, 0.99 / (1 - Math.random() * 0.93))); state = "run"; xl.classList.remove("is-bust"); };
  const addHist = (m) => { const s = document.createElement("span"); s.textContent = m.toFixed(2) + "×"; if (m >= 2) s.className = "hi"; hist.prepend(s); while (hist.children.length > 8) hist.lastChild.remove(); };
  ["1.42", "3.10", "1.08", "2.56", "1.91"].forEach((m) => addHist(+m));
  watch(cr);
  const draw = (now) => {
    requestAnimationFrame(draw);
    if (!visible.get(cr) || document.hidden) return;
    if (!t0) newRound(now);
    const W = cv.width, H = cv.height, el = (now - t0) / 1000;
    let m = state === "run" ? Math.pow(Math.E, 0.16 * el * 1.6) : bust;
    if (state === "run" && m >= bust) { m = bust; state = "bust"; pause = now; xl.classList.add("is-bust"); addHist(bust); }
    if (state === "bust" && now - pause > 1600) { newRound(now); m = 1; }
    xb.textContent = m.toFixed(2);
    ctx.clearRect(0, 0, W, H);
    // grid
    ctx.strokeStyle = "rgba(235,235,223,0.06)"; ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) { const y = (H * i) / 5; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // curve
    const tEnd = state === "run" ? el : Math.log(bust) / (0.16 * 1.6), span = Math.max(4, tEnd * 1.15), top = Math.max(2, m * 1.25);
    const px = (t) => W * 0.06 + (t / span) * W * 0.88, py = (v) => H * 0.92 - ((v - 1) / (top - 1)) * H * 0.75;
    const g = ctx.createLinearGradient(0, H, W, 0); g.addColorStop(0, "#e9631a"); g.addColorStop(1, state === "run" ? "#f9ae8e" : "#ff5a4a");
    ctx.beginPath(); ctx.moveTo(px(0), py(1));
    for (let k = 1; k <= 60; k++) { const t = (tEnd * k) / 60; ctx.lineTo(px(t), py(Math.pow(Math.E, 0.16 * t * 1.6))); }
    ctx.lineWidth = 3 * (devicePixelRatio || 1); ctx.strokeStyle = g; ctx.lineCap = "round"; ctx.stroke();
    ctx.lineTo(px(tEnd), H); ctx.lineTo(px(0), H); ctx.closePath();
    const f = ctx.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "rgba(233,99,26,0.22)"); f.addColorStop(1, "rgba(233,99,26,0)"); ctx.fillStyle = f; ctx.fill();
    // rocket dot
    const dx = px(tEnd), dy = py(m); ctx.beginPath(); ctx.arc(dx, dy, 6 * (devicePixelRatio || 1), 0, 7); ctx.fillStyle = state === "run" ? "#f9ae8e" : "#ff5a4a"; ctx.fill();
  };
  if (reduce) { xb.textContent = "2.48"; } else requestAnimationFrame(draw);

  /* ---------- demo C: a three-reel slot you can spin ---------- */
  const SYM = [["7", "s7"], ["◆", "sd"], ["★", ""], ["BAR", "sb"], ["♣", ""], ["$", "s7"]];
  const slot = document.querySelector(".slot"), reels = [...slot.querySelectorAll(".strip")], btn = document.getElementById("spin"), winEl = document.getElementById("slotWin");
  const symEl = ([t, c]) => { const d = document.createElement("div"); d.className = "sym " + c; d.textContent = t; return d; };
  const cur = reels.map(() => rnd(SYM));
  reels.forEach((s, i) => s.appendChild(symEl(cur[i])));
  let spins = 0;
  const spin = () => {
    if (btn.disabled) return; btn.disabled = true; slot.classList.remove("is-win"); spins++;
    // every few spins lands a win, so the celebration gets seen
    const win = spins % 3 === 0 || Math.random() < 0.15;
    const res = win ? Array(3).fill(rnd(SYM)) : reels.map(() => rnd(SYM));
    if (!win && res[0] === res[1] && res[1] === res[2]) res[2] = SYM[(SYM.indexOf(res[2]) + 1) % SYM.length];
    const done = reels.map((s, i) => {
      const n = reduce ? 1 : 14 + i * 6;
      s.replaceChildren(symEl(cur[i]));
      for (let k = 1; k < n; k++) s.appendChild(symEl(rnd(SYM)));
      s.appendChild(symEl(res[i])); cur[i] = res[i];
      const h = s.firstChild.getBoundingClientRect().height;
      return s.animate([{ transform: "translateY(0)", filter: "blur(0)" }, { filter: "blur(1.5px)", offset: 0.25 }, { transform: `translateY(-${n * h}px)`, filter: "blur(0)" }],
        { duration: reduce ? 1 : 900 + i * 380, easing: "cubic-bezier(0.25, 0.9, 0.2, 1.06)", fill: "forwards" }).finished
        .then(() => { s.getAnimations().forEach((a) => a.cancel()); s.replaceChildren(symEl(res[i])); });
    });
    Promise.all(done).then(() => {
      btn.disabled = false;
      if (res[0] === res[1] && res[1] === res[2]) { winEl.textContent = res[0][0] === "7" ? "Jackpot!" : "Big win!"; slot.classList.add("is-win"); burst(); }
    });
  };
  btn.addEventListener("click", spin);
  slot.addEventListener("click", spin);

  // a small burst of chips when the reels line up
  const demo = slot.parentElement, cc = document.createElement("canvas"); cc.className = "confetti"; demo.appendChild(cc);
  const cx = cc.getContext("2d"); let parts = [], live = false;
  function burst() {
    if (reduce) return;
    const r = demo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cc.width = r.width * d; cc.height = r.height * d;
    const sr = slot.getBoundingClientRect(), ox = (sr.left - r.left + sr.width / 2) * d, oy = (sr.top - r.top) * d;
    const C = ["#e9631a", "#f9ae8e", "#ffb15c", "#ebebdf", "#d9b45a"];
    for (let i = 0; i < 90; i++) { const a = Math.PI * (1.1 + Math.random() * 0.8), v = (6 + Math.random() * 10) * d;
      parts.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (3 + Math.random() * 4) * d, c: rnd(C), s: Math.random() * 6, life: 1 }); }
    if (!live) { live = true; requestAnimationFrame(step); }
  }
  function step() {
    cx.clearRect(0, 0, cc.width, cc.height);
    parts = parts.filter((p) => p.life > 0);
    parts.forEach((p) => { p.vy += 0.35 * (devicePixelRatio || 1); p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.s += 0.2; p.life -= 0.012;
      cx.globalAlpha = Math.max(0, p.life); cx.fillStyle = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.s); cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); });
    if (parts.length) requestAnimationFrame(step); else { live = false; cx.clearRect(0, 0, cc.width, cc.height); }
  }

  /* ---------- projects: rows from igaming.json, a preview follows the cursor ---------- */
  const rows = document.getElementById("rows"), sub = document.getElementById("projSub"), peek = document.getElementById("peek");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const SOON = [
    { title: "Casino platform", type: "Platform", bg: "linear-gradient(135deg, #0f231b, #2f6b4f)" },
    { title: "Original game", type: "Originals", bg: "linear-gradient(135deg, #17122b, #4a3a8c)" },
    { title: "Slot", type: "Slots", bg: "linear-gradient(135deg, #2a110b, #e9631a)" },
  ];
  const render = (items) => {
    const soon = !items.length, list = soon ? SOON : items;
    if (!soon) sub.textContent = items.length === 1 ? "One project, start to finish." : `${items.length} projects, start to finish.`;
    rows.innerHTML = list.map((p, i) => {
      const inner = `<span class="row__n">${String(i + 1).padStart(2, "0")}</span><span class="row__t">${esc(p.title)}</span><span class="row__k">${esc([p.type, p.year].filter(Boolean).join(" · "))}</span>` +
        `<span class="row__s">${soon ? "Coming soon" : "View"}</span>`;
      const data = ` data-bg="${esc(p.cover ? `url('${p.cover}')` : p.bg || "")}" data-t="${esc(p.title)}" data-s="${soon ? "Soon" : ""}"`;
      const body = p.href ? `<a href="${esc(p.href)}"${/^https?:/.test(p.href) ? ' target="_blank" rel="noopener"' : ""}>${inner}</a>` : `<div>${inner}</div>`;
      return `<li class="row rv${soon ? " is-soon" : ""}"${data}>${body}</li>`;
    }).join("");
    observe();
  };
  fetch("igaming.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : [])).catch(() => []).then((d) => render(Array.isArray(d) ? d : d.projects || []));
  if (fine) {
    let tx = -999, ty = -999, x = -999, y = -999, vx = 0;
    const pin = peek.querySelector(".peek__in");
    rows.addEventListener("pointerover", (e) => {
      const row = e.target.closest(".row"); if (!row) return;
      pin.style.setProperty("--pb", row.dataset.bg); pin.querySelector("b").textContent = row.dataset.t; pin.querySelector("span").textContent = row.dataset.s;
      peek.classList.add("is-on");
    });
    rows.addEventListener("pointerleave", () => peek.classList.remove("is-on"));
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; });
    const loop = () => {
      const nx = x + (tx - x) * 0.14; vx = nx - x; x = nx; y += (ty - y) * 0.14;
      peek.style.setProperty("--px", x.toFixed(1) + "px"); peek.style.setProperty("--py", y.toFixed(1) + "px");
      pin.style.setProperty("--pr", clamp(vx * 0.4, -10, 10).toFixed(2) + "deg");
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- closing: magnetic button ---------- */
  const mag = document.querySelector(".mag");
  if (fine && !reduce) {
    mag.addEventListener("pointermove", (e) => {
      const r = mag.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      mag.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px)`; mag.firstChild.style.transform = `translate(${dx * 0.15}px, ${dy * 0.15}px)`;
    });
    mag.addEventListener("pointerleave", () => { mag.style.transform = ""; mag.firstChild.style.transform = ""; });
    mag.style.transition = "transform 0.5s cubic-bezier(0.19, 1, 0.22, 1), background 0.4s ease";
  }
})();
