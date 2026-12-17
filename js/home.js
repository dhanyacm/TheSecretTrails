(function () {
  "use strict";
  const { el, load } = TST;
  document.addEventListener("DOMContentLoaded", async () => {
    const dg = document.getElementById("dest-grid"), tabs = document.querySelectorAll("[data-tab]");
    try {
      const [D, X, T] = await Promise.all([load("data/destinations.json"), load("data/experiences.json"), load("data/travel-tips.json")]);
      const dests = D.destinations;
      const show = which => {
        const list = dests.filter(d => (which === "india") === (d.country === "India") && d.featured).slice(0, 4);
        dg.replaceChildren(...list.map(TST.destCard));
        tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.tab === which));
      };
      tabs.forEach(t => t.addEventListener("click", () => show(t.dataset.tab)));
      show("india");

      const home = ["adventure", "nature-wildlife", "cultural", "road-trips", "unique", "slow-travel"];
      const tiles = document.getElementById("exp-tiles");
      tiles.replaceChildren(...home.map(id => {
        const c = X.categories.find(c => c.id === id);
        const n = X.experiences.filter(e => e.categories.includes(id)).length;
        return el("a", { class: "tile", href: "experiences.html?cat=" + id }, [el("b", { text: c.name }), el("span", { text: n + (n === 1 ? " experience" : " experiences") })]);
      }));

      const tg = document.getElementById("tip-list");
      tg.replaceChildren(...T.guides.filter(g => g.featured).slice(0, 4).map(g =>
        el("li", {}, el("a", { href: "guide.html?id=" + g.id }, [el("b", { text: g.title }), el("span", { text: g.summary })]))));

      const rg = document.getElementById("recent-grid");
      const recent = dests.map((d, i) => ({ d, i })).sort((a, b) => (b.d.added || "").localeCompare(a.d.added || "") || b.i - a.i).slice(0, 4).map(x => x.d);
      rg.replaceChildren(...recent.map(TST.destCard));
    } catch (e) { TST.fail(dg); }
  });
})();
