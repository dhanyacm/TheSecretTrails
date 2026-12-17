(function () {
  "use strict";
  const { el, load, norm, param } = TST;
  document.addEventListener("DOMContentLoaded", async () => {
    const out = document.getElementById("exp"), q = document.getElementById("q"), cs = document.getElementById("cat"), ls = document.getElementById("loc"), cnt = document.getElementById("count"), filt = document.getElementById("filters");
    let X, D;
    try { [X, D] = await Promise.all([load("data/experiences.json"), load("data/destinations.json")]); } catch (e) { return TST.fail(out); }
    const cats = X.categories, catName = id => (cats.find(c => c.id === id) || {}).name || id;
    const dname = id => (D.destinations.find(d => d.id === id) || {}).name;

    const id = param("id");
    if (id) {
      const e = X.experiences.find(x => x.id === id);
      if (e) {
        filt.hidden = true;
        TST.setMeta(e.name, e.description);
        document.getElementById("head").replaceChildren(el("div", { class: "crumbs" }, [el("a", { href: "experiences.html", text: "Experiences" }), " / " + e.name]), el("h1", { text: e.name, style: "margin-top:.4em" }));
        const mine = e.notes && e.notes.trim();
        out.replaceChildren(el("div", { class: "detail" }, [
          el("div", {}, [
            el("p", { text: e.description }),
            el("h2", { text: "Photographs" }), TST.gallery(e.photos, e.name),
            el("h2", { text: "Personal notes" }), el("div", { class: "journal" + (mine ? " filled" : ""), text: mine || "Our own notes will be added here." }),
            ...(e.relatedDestinations.length ? [el("h2", { text: "Related destinations" }), el("div", {}, e.relatedDestinations.map(r => el("a", { class: "chip", href: "destination.html?id=" + r, text: dname(r) || r })))] : []),
          ]),
          el("aside", { class: "facts-box" }, el("dl", {}, [
            el("dt", { text: "Location" }), el("dd", { text: e.locations.join(", ") }),
            el("dt", { text: "Country" }), el("dd", { text: e.country }),
            el("dt", { text: "Year / date" }), el("dd", { text: e.when || "To be added" }),
            el("dt", { text: "Categories" }), el("dd", {}, e.categories.map(c => el("a", { class: "chip", href: "experiences.html?cat=" + c, text: catName(c) }))),
          ])),
        ]));
        return;
      }
    }

    cats.forEach(c => cs.append(el("option", { value: c.id, text: c.name })));
    const countries = [...new Set(X.experiences.map(e => e.country))].sort((a, b) => a === "India" ? -1 : b === "India" ? 1 : a.localeCompare(b));
    countries.forEach(c => ls.append(el("option", { value: c, text: c })));
    if (cats.some(c => c.id === param("cat"))) cs.value = param("cat");
    if (countries.includes(param("country"))) ls.value = param("country");
    const hay = e => norm([e.name, e.description, e.country, e.when, ...e.locations, ...e.categories.map(catName)].join(" "));
    const render = () => {
      const terms = norm(q.value).split(/\s+/).filter(Boolean);
      const list = X.experiences.filter(e => (!cs.value || e.categories.includes(cs.value)) && (!ls.value || e.country === ls.value) && terms.every(t => hay(e).includes(t)));
      cnt.textContent = list.length + (list.length === 1 ? " experience" : " experiences");
      if (!list.length) return out.replaceChildren(el("p", { class: "empty", text: "No experiences match. Try a different search or filter." }));
      const show = cs.value ? cats.filter(c => c.id === cs.value) : cats;
      out.replaceChildren(...show.map(c => {
        const items = list.filter(e => e.categories.includes(c.id));
        return items.length ? el("section", { class: "country" }, [el("h2", { text: c.name }), el("div", { class: "grid" }, items.map(e => TST.expCard(e)))]) : null;
      }).filter(Boolean));
    };
    [q].forEach(n => n.addEventListener("input", render)); [cs, ls].forEach(n => n.addEventListener("change", render));
    render();
  });
})();
