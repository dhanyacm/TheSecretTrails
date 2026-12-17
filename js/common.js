/* Shared helpers: header/footer, data loading, cards, gallery + lightbox, checklist. No dependencies. */
(function () {
  "use strict";
  const TST = (window.TST = {});

  /* ---------- DOM helpers (text is always set via textContent) ---------- */
  TST.el = function (tag, attrs, kids) {
    const n = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    [].concat(kids || []).forEach(c => n.append(c && c.nodeType ? c : document.createTextNode(c == null ? "" : c)));
    return n;
  };
  const el = TST.el;
  TST.param = k => new URLSearchParams(location.search).get(k);
  TST.load = url => fetch(url).then(r => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
  TST.norm = s => (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  TST.fail = function (node, msg) {
    node.replaceChildren(el("p", { class: "empty", text: msg || "Sorry, this content could not be loaded. If you opened the file directly, run a local web server (see the README)." }));
  };
  TST.setMeta = function (title, desc) {
    document.title = title + " | The Secret Trails";
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = el("meta", { name: "description" }); document.head.append(m); }
    if (desc) m.setAttribute("content", desc);
  };

  /* ---------- Header and footer ---------- */
  const NAV = [["index.html", "Home"], ["destinations.html", "Destinations"], ["experiences.html", "Experiences"], ["travel-tips.html", "Travel Tips"], ["about.html", "About"]];
  TST.chrome = function () {
    const cur = document.body.dataset.nav || "";
    const ul = el("ul", {}, NAV.map(([h, t]) => el("li", {}, el("a", { href: h, text: t, "aria-current": h === cur ? "page" : null }))));
    const nav = el("nav", { class: "nav", id: "nav", "aria-label": "Main" }, ul);
    const toggle = el("button", { class: "nav-toggle", "aria-expanded": "false", "aria-controls": "nav", text: "Menu" });
    toggle.addEventListener("click", () => { const o = nav.classList.toggle("open"); toggle.setAttribute("aria-expanded", o); });
    const header = el("header", { class: "site-header" }, el("div", { class: "wrap" }, [el("a", { class: "brand", href: "index.html", text: "The Secret Trails" }), toggle, nav]));
    document.body.prepend(header);
    document.body.prepend(el("a", { class: "skip", href: "#main", text: "Skip to content" }));
    const f = el("footer", { class: "site-footer" }, el("div", { class: "wrap" }, [
      el("div", {}, [el("p", { class: "tg", text: "Every place leaves a story." }), el("p", { text: "Places we've been. Experiences we've lived. Trails worth remembering." })]),
      el("div", {}, [el("p", {}, NAV.flatMap(([h, t], i) => [i ? " · " : "", el("a", { href: h, text: t })])), el("p", { text: "A personal travel archive. © " + new Date().getFullYear() })]),
    ]));
    document.body.append(f);
  };

  /* ---------- Cards ---------- */
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  TST.imageBox = function (item, label) {
    const box = el("div", { class: "img" });
    const p = item.photos && item.photos[0];
    if (p && p.src) box.append(el("img", { src: p.src, alt: p.alt || item.name, loading: "lazy", decoding: "async" }));
    else box.append(el("div", { class: "ph c" + (hash(item.id) % 6), role: "img", "aria-label": "Photograph to be added", text: label || "" }));
    return box;
  };
  TST.destCard = function (d) {
    const meta = [d.region, d.country].filter((x, i, a) => x && a.indexOf(x) === i).join(", ");
    return el("a", { class: "card", href: "destination.html?id=" + encodeURIComponent(d.id) }, [
      TST.imageBox(d, "Photograph to be added"),
      el("div", { class: "body" }, [el("h3", { text: d.name }), el("div", { class: "meta", text: meta }), d.visited && d.visited.when ? el("div", { class: "meta", text: d.visited.when }) : null]),
    ]);
  };
  TST.expCard = function (e, catName) {
    return el("a", { class: "card", href: "experiences.html?id=" + encodeURIComponent(e.id) }, [
      TST.imageBox(e, ""),
      el("div", { class: "body" }, [el("h3", { text: e.name }), el("div", { class: "meta", text: [e.locations.join(" · ")].join("") }), e.when ? el("div", { class: "meta", text: e.when }) : null]),
    ]);
  };

  /* ---------- Gallery + lightbox ---------- */
  let lb, lbImg, lbCap, items = [], idx = 0;
  function buildLb() {
    lbImg = el("img", { alt: "" }); lbCap = el("p");
    const x = el("button", { class: "x", "aria-label": "Close", text: "×" });
    const pv = el("button", { class: "pv", "aria-label": "Previous photograph", text: "‹" });
    const nx = el("button", { class: "nx", "aria-label": "Next photograph", text: "›" });
    lb = el("div", { id: "lb", role: "dialog", "aria-modal": "true", "aria-label": "Photograph viewer" }, [x, pv, nx, lbImg, lbCap]);
    x.onclick = close; pv.onclick = () => show(idx - 1); nx.onclick = () => show(idx + 1);
    lb.addEventListener("click", e => { if (e.target === lb) close(); });
    document.addEventListener("keydown", e => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(idx - 1); else if (e.key === "ArrowRight") show(idx + 1);
    });
    document.body.append(lb);
  }
  function show(i) {
    idx = (i + items.length) % items.length;
    const p = items[idx];
    lbImg.src = p.full || p.src; lbImg.alt = p.alt || ""; lbCap.textContent = [p.caption, p.date].filter(Boolean).join(" — ");
  }
  function close() { lb.classList.remove("open"); document.body.style.overflow = ""; }
  TST.gallery = function (photos, name) {
    if (!photos || !photos.length) {
      return el("div", { class: "journal" }, "Photographs will be added here. Put image files in images/destinations/ and list them in the data file (see README).");
    }
    if (!lb) buildLb();
    const g = el("div", { class: "gallery" });
    photos.forEach((p, i) => {
      const img = el("img", { src: p.src, alt: p.alt || (name + " photograph " + (i + 1)), loading: "lazy", decoding: "async" });
      const fig = el("figure", { tabindex: "0", role: "button", "aria-label": "Open photograph: " + (p.alt || p.caption || name) }, [img, p.caption || p.date ? el("figcaption", { text: [p.caption, p.date].filter(Boolean).join(" — ") }) : null]);
      const open = () => { items = photos; show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; };
      fig.addEventListener("click", open);
      fig.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      g.append(fig);
    });
    return g;
  };

  /* ---------- Reusable checklist (progress saved in localStorage) ---------- */
  TST.checklist = function (id, sections) {
    const key = "tst-checklist-" + id;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { saved = {}; }
    const boxes = [];
    const wrap = el("div", { class: "cl" });
    const bar = el("div", { class: "cl-bar" });
    const prog = el("div", { class: "cl-prog", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100" }, el("i"));
    const label = el("span", { class: "count" });
    const reset = el("button", { class: "btn light small", type: "button", text: "Reset checklist" });
    bar.append(label, prog, reset);
    wrap.append(bar);
    const save = () => { try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) { /* storage unavailable */ } };
    const update = () => {
      const done = boxes.filter(b => b.checked).length, pct = boxes.length ? Math.round(done * 100 / boxes.length) : 0;
      label.textContent = done + " of " + boxes.length + " packed";
      prog.firstChild.style.width = pct + "%"; prog.setAttribute("aria-valuenow", pct);
    };
    sections.forEach((s, si) => {
      wrap.append(el("h3", { text: s.heading }));
      const ul = el("ul");
      s.items.forEach((text, ii) => {
        const k = si + ":" + ii + ":" + text;
        const cb = el("input", { type: "checkbox" });
        cb.checked = !!saved[k];
        const li = el("li", { class: cb.checked ? "done" : "" }, el("label", {}, [cb, el("span", { text })]));
        cb.addEventListener("change", () => { li.classList.toggle("done", cb.checked); if (cb.checked) saved[k] = 1; else delete saved[k]; save(); update(); });
        boxes.push(cb); ul.append(li);
      });
      wrap.append(ul);
    });
    reset.addEventListener("click", () => { boxes.forEach(b => { b.checked = false; b.closest("li").classList.remove("done"); }); saved = {}; save(); update(); });
    update();
    return wrap;
  };

  document.addEventListener("DOMContentLoaded", TST.chrome);
})();
