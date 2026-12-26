// Page transitions, shared by every page. The bars of the home page (Figma 2205:9138) do the work:
// Leaving: thin lines run out across the screen from where you clicked, swell until they close it, and the
// next page's name comes up in pixels and sets solid. Arriving: the name goes, the same bars thin out to
// lines and run off, so both halves read as one move. Projects close in their own colour.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = 11, COL = { modohouz: "#8b8e92", rollpop: "#0c0f12", pine: "#4ea660", almasika: "#68625c" };
  const css = `
.pt { position: fixed; inset: 0; z-index: 1000; pointer-events: none; overflow: hidden; visibility: hidden; --c: #000; }
.pt.is-on { visibility: visible; } .pt.is-busy { pointer-events: auto; cursor: progress; }
.pt__s { position: absolute; left: 0; width: 100%; height: calc(100% / ${N} + 1px); background: var(--c); will-change: transform; }
.pt__l { position: absolute; left: 0; right: 0; top: 50%; translate: 0 -50%; display: flex; justify-content: center; overflow: hidden; padding: 0.06em 0 0.08em; color: #fff; font: 700 100px/0.9 "Stack Sans Headline", system-ui, sans-serif; letter-spacing: -0.045em; text-transform: uppercase; white-space: nowrap; }
.pt__l b { display: inline-block; font-weight: 700; text-align: center; will-change: transform; }
.pt__l b.px { font-family: "Rubik Pixels", "Doto", monospace; font-weight: 400; letter-spacing: 0; }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const el = document.createElement("div"); el.className = "pt"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = [...Array(N)].map((_, i) => `<i class="pt__s" style="top:${(i * 100 / N).toFixed(4)}%"></i>`).join("") + '<div class="pt__l"></div>';
  document.body.appendChild(el);
  const S = [...el.querySelectorAll(".pt__s")], lab = el.querySelector(".pt__l");
  const IO = "cubic-bezier(0.76, 0, 0.24, 1)", OUT = "cubic-bezier(0.16, 1, 0.3, 1)", IN = "cubic-bezier(0.7, 0, 0.84, 0)";
  const anim = (node, kf, o) => node.animate(kf, { fill: "both", easing: IO, ...o });
  // resting thickness of a bar as a line: thick in the middle of the screen, hair-thin at the edges
  const thin = (i) => (0.05 + 0.2 * (1 - Math.abs(i - (N - 1) / 2) / ((N - 1) / 2))).toFixed(3);
  const page = () => document.querySelector("main") || document.body;
  const reset = () => { el.classList.remove("is-on", "is-busy"); [...S, lab, page()].forEach((n) => n.getAnimations({ subtree: n === lab }).forEach((x) => x.cancel())); lab.innerHTML = ""; };
  // the name fills the width of the screen, whatever its length
  const setLabel = (t, px) => {
    lab.style.fontSize = "100px"; lab.style.right = "auto"; lab.innerHTML = [...t].map((c) => `<b>${c === " " ? "&nbsp;" : c}</b>`).join("");
    const w = lab.offsetWidth || 1, fs = Math.min(100 * innerWidth * 0.94 / w, innerHeight * 0.5); lab.style.right = ""; lab.style.fontSize = `${fs.toFixed(1)}px`;
    const b = [...lab.children]; b.map((c) => c.getBoundingClientRect().width).forEach((v, i) => { b[i].style.width = `${v.toFixed(2)}px`; });
    b.forEach((c) => c.classList.toggle("px", !!px)); return b;
  };
  // the label comes from where the link goes, not from the link's own words ("Read more" still says "About")
  const PAGES = { "": "Home", index: "Home", about: "About", igaming: "iGaming", playground: "iGaming" };
  const name = (link, url) => {
    if (link?.dataset.pt) return link.dataset.pt;
    const p = url.pathname.replace(/^\/+|\/+$/g, "").replace(/\.html$/, "");
    if (p === "" || p === "index") { const h = url.hash.slice(1).toLowerCase(); if (h === "works") return "Works"; if (h === "contact") return "Contact"; if (h === "about") return "About"; return "Home"; }
    if (PAGES[p]) return PAGES[p];
    const t = (link?.querySelector(".mrow__w, span")?.textContent || link?.textContent || "").replace(/[↗↑]/g, "").trim();
    if (t && t.length <= 14 && !/©|@|read more|view|explore|next/i.test(t)) return t;
    return p.split("/").pop().replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  // arriving: start closed, then open
  let came = null, tone = null, cy = 0.5, cx = 0.5;
  try { came = sessionStorage.getItem("pt"); tone = sessionStorage.getItem("ptc"); [cx, cy] = (sessionStorage.getItem("ptx") || "0.5,0.5").split(",").map(Number); ["pt", "ptc", "ptx"].forEach((k) => sessionStorage.removeItem(k)); } catch (e) {}
  if (came && !reduce) {
    el.style.setProperty("--c", tone || "#000"); el.classList.add("is-on");
    const b = setLabel(came), pg = page(); root.classList.remove("pt-in");
    setTimeout(() => {
      b.forEach((c, i) => { setTimeout(() => c.classList.add("px"), i * 26); anim(c, [{ transform: "none" }, { transform: "translate3d(0, -112%, 0)" }], { duration: 480, delay: 90 + i * 26, easing: IN }); });
      const t0 = 260 + b.length * 14, row = cy * (N - 1);
      anim(pg, [{ transform: "translate3d(0, 7vh, 0)" }, { transform: "none" }], { duration: 1200, delay: t0, easing: OUT });
      Promise.all(S.map((s, i) => {
        const d = t0 + Math.abs(i - row) * 34, side = i % 2 ? "0 50%" : "100% 50%";
        s.style.transformOrigin = "50% 50%";
        return anim(s, [{ transform: "none", easing: IO }, { transform: `scale3d(1, ${thin(i)}, 1)`, offset: 0.58, transformOrigin: side, easing: IN }, { transform: `scale3d(0, ${thin(i)}, 1)`, transformOrigin: side }], { duration: 980, delay: d }).finished;
      })).then(reset, () => {});
    }, 70);
  } else root.classList.remove("pt-in");

  function go(url, label, at) {
    if (reduce) { location.href = url.href; return; }
    const key = url.pathname.split("/").pop().replace(/\.html$/, ""), c = COL[key] || "#000", x = at ? at[0] / innerWidth : 0.5, y = at ? at[1] / innerHeight : 0.5;
    reset(); el.style.setProperty("--c", c); el.classList.add("is-on", "is-busy");
    try { sessionStorage.setItem("pt", label); sessionStorage.setItem("ptc", c); sessionStorage.setItem("ptx", `${x.toFixed(3)},${y.toFixed(3)}`); } catch (e) {}
    const b = setLabel(label, true), row = y * (N - 1), t1 = 430;
    S.forEach((s, i) => {
      s.style.transformOrigin = `${(x * 100).toFixed(1)}% 50%`;
      anim(s, [{ transform: `scale3d(0, ${thin(i)}, 1)`, easing: OUT }, { transform: `scale3d(1, ${thin(i)}, 1)`, offset: 0.42, easing: IO }, { transform: "none" }], { duration: 820, delay: Math.abs(i - row) * 30 });
    });
    b.forEach((c, i) => { anim(c, [{ transform: "translate3d(0, 112%, 0)" }, { transform: "none" }], { duration: 620, delay: t1 + i * 26, easing: OUT }); setTimeout(() => c.classList.remove("px"), t1 + 330 + i * 40); });
    setTimeout(() => { location.href = url.href; }, Math.max(1180, t1 + 440 + b.length * 40));
  }
  window.__pageTransition = go;

  const inside = (link) => {
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return null;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return null;
    return url.pathname.replace(/\.html$/, "") === location.pathname.replace(/\.html$/, "") ? null : url; // same page: in-page scrolling handles it
  };
  // fetch the next page as soon as a link is touched or pointed at
  const got = new Set();
  const warm = (e) => { const u = inside(e.target.closest?.("a[href]")); if (!u || got.has(u.pathname)) return; got.add(u.pathname); const l = document.createElement("link"); l.rel = "prefetch"; l.href = u.pathname; document.head.appendChild(l); };
  ["pointerover", "touchstart", "focusin"].forEach((n) => document.addEventListener(n, warm, { passive: true }));

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest("a[href]"), url = inside(link); if (!url) return;
    e.preventDefault(); e.stopPropagation();
    if (el.classList.contains("is-busy")) return;
    go(url, name(link, url), e.clientX || e.clientY ? [e.clientX, e.clientY] : null);
  }, true);
  // back/forward cache: never come back to a covered page
  addEventListener("pageshow", (e) => { if (e.persisted) { reset(); document.documentElement.classList.remove("menu-open"); document.getElementById("menu")?.classList.remove("is-open"); } });
})();
