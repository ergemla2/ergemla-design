// Page transitions, shared by every page.
// Leaving: the page sinks back and softens, an orange sheet and an ink sheet rise with an arched top,
// and the next page's name is set letter by letter with its index above it.
// Arriving: the name lifts away, the sheets carry on up and off the top, and the new page rises into place,
// so the two halves read as one move across pages.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = `
.pt { position: fixed; inset: 0; z-index: 1000; pointer-events: none; }
.pt > i { position: absolute; left: 0; right: 0; top: 0; height: 100%; will-change: transform, border-radius; }
.pt__a { background: #e9631a; }
.pt__b { background: #1c1c19; }
.pt__c { position: absolute; left: 50%; top: 50vh; transform: translate(-50%, -50%); display: grid; justify-items: center; gap: 14px; color: #ebebdf; }
.pt__n { overflow: hidden; font: 500 13px/1 "Stack Sans Text", "Sora", system-ui, sans-serif; letter-spacing: 0.12em; color: rgba(235, 235, 223, 0.6); }
.pt__n span { display: block; transform: translateY(110%); }
.pt__l { display: flex; overflow: hidden; padding: 0 0.04em 0.06em; font: 700 clamp(48px, 11vw, 190px)/0.9 "Stack Sans Headline", "Sora", system-ui, sans-serif; letter-spacing: -0.045em; white-space: nowrap; }
.pt__l b { display: inline-block; font-weight: inherit; transform: translateY(110%) rotate(8deg); transform-origin: 0 100%; }
.pt__bar { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: #e9631a; transform: scaleX(0); transform-origin: 0 50%; }
.pt.is-busy { pointer-events: auto; cursor: progress; }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const el = document.createElement("div");
  el.className = "pt"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<i class="pt__a"></i><i class="pt__b"><div class="pt__c"><div class="pt__n"><span></span></div><div class="pt__l"></div></div><span class="pt__bar"></span></i>';
  document.body.appendChild(el);
  const a = el.querySelector(".pt__a"), b = el.querySelector(".pt__b"), lab = el.querySelector(".pt__l"), num = el.querySelector(".pt__n span"), bar = el.querySelector(".pt__bar");
  const EASE = "cubic-bezier(0.76, 0, 0.24, 1)", OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
  const R = () => Math.min(innerWidth * 0.5, innerHeight * 0.38) + "px";
  const anim = (node, kf, o) => node.animate(kf, { fill: "both", easing: EASE, ...o });
  const hide = () => { a.style.transform = b.style.transform = "translateY(101%)"; };
  const page = () => document.querySelector("main") || document.body;
  const INDEX = { home: "00", about: "01", works: "02", igaming: "03", contact: "04" };
  const setLabel = (t) => {
    lab.innerHTML = [...t].map((c) => `<b>${c === " " ? "&nbsp;" : c}</b>`).join("");
    const k = t.toLowerCase().replace(/[^a-z]/g, "");
    num.textContent = INDEX[k] ? `(${INDEX[k]})` : "( — )";
    return [...lab.children];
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

  // arriving through a transition: start covered, lift the name, then the sheets, while the page rises in
  let came = null;
  try { came = sessionStorage.getItem("pt"); sessionStorage.removeItem("pt"); } catch (e) {}
  if (came && !reduce) {
    const chars = setLabel(came);
    a.style.transform = b.style.transform = "none";
    chars.forEach((c) => (c.style.transform = "none")); num.style.transform = "none"; bar.style.transform = "scaleX(1)";
    root.classList.remove("pt-in");
    const pg = page();
    pg.style.transformOrigin = "50% 0";
    setTimeout(() => {
      const r = R();
      anim(num, [{ transform: "none" }, { transform: "translateY(-110%)" }], { duration: 500 });
      chars.forEach((c, i) => anim(c, [{ transform: "none" }, { transform: "translateY(-110%) rotate(-6deg)" }], { duration: 650, delay: i * 22 }));
      anim(bar, [{ transform: "scaleX(1)", transformOrigin: "100% 50%" }, { transform: "scaleX(0)", transformOrigin: "100% 50%" }], { duration: 600 });
      anim(b, [{ transform: "none", borderRadius: "0 0 0 0" }, { transform: "translateY(-101%)", borderRadius: `0 0 50% 50% / 0 0 ${r} ${r}` }], { duration: 1050, delay: 260 });
      anim(pg, [{ transform: "translateY(14vh) scale(0.94)", filter: "blur(6px)" }, { transform: "none", filter: "blur(0)" }], { duration: 1300, delay: 260, easing: OUT });
      anim(a, [{ transform: "none", borderRadius: "0 0 0 0" }, { transform: "translateY(-101%)", borderRadius: `0 0 50% 50% / 0 0 ${r} ${r}` }], { duration: 1050, delay: 400 })
        .finished.then(() => {
          hide(); setLabel(""); bar.style.transform = "scaleX(0)";
          [a, b, num, bar].forEach((n) => n.getAnimations().forEach((x) => x.cancel()));
          pg.getAnimations().forEach((x) => x.cancel()); pg.style.transformOrigin = "";
        });
    }, 60);
  } else { root.classList.remove("pt-in"); hide(); }

  function go(url, label) {
    if (reduce) { location.href = url.href; return; }
    el.classList.add("is-busy");
    try { sessionStorage.setItem("pt", label); } catch (e) {}
    const chars = setLabel(label), r = R(), pg = page();
    // the page sinks back from the middle of the screen as the sheets come up over it
    pg.style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`;
    anim(pg, [{ transform: "none", filter: "blur(0)" }, { transform: "translateY(-6vh) scale(0.92)", filter: "blur(5px)" }], { duration: 1000 });
    anim(a, [{ transform: "translateY(101%)", borderRadius: `50% 50% 0 0 / ${r} ${r} 0 0` }, { transform: "none", borderRadius: "0 0 0 0" }], { duration: 900 });
    anim(b, [{ transform: "translateY(101%)", borderRadius: `50% 50% 0 0 / ${r} ${r} 0 0` }, { transform: "none", borderRadius: "0 0 0 0" }], { duration: 900, delay: 140 });
    anim(num, [{ transform: "translateY(110%)" }, { transform: "none" }], { duration: 600, delay: 560, easing: OUT });
    chars.forEach((c, i) => anim(c, [{ transform: "translateY(110%) rotate(8deg)" }, { transform: "none" }], { duration: 800, delay: 600 + i * 35, easing: OUT }));
    const done = anim(bar, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 650 + chars.length * 35, delay: 560, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
    done.finished.then(() => setTimeout(() => { location.href = url.href; }, 60));
  }
  window.__pageTransition = go;

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (url.pathname === location.pathname || url.pathname.replace(/\.html$/, "") === location.pathname.replace(/\.html$/, "")) return; // same page: in-page scrolling handles it
    e.preventDefault();
    e.stopPropagation();
    // close an open menu first so it doesn't flash on the way out
    document.documentElement.classList.remove("menu-open");
    document.getElementById("menu")?.classList.remove("is-open");
    go(url, name(link, url));
  }, true);
  // back/forward cache: never come back to a covered or shrunken page
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    el.classList.remove("is-busy"); el.getAnimations({ subtree: true }).forEach((x) => x.cancel()); hide(); setLabel("");
    page().getAnimations().forEach((x) => x.cancel()); page().style.transformOrigin = "";
  });
})();
