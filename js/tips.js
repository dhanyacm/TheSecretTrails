(function () {
  "use strict";
  const { el, load, norm } = TST;
  document.addEventListener("DOMContentLoaded", async () => {
    const out = document.getElementById("tips"), q = document.getElementById("q"), cnt = document.getElementById("count");
    let T; try { T = await load("data/travel-tips.json"); } catch (e) { return TST.fail(out); }
    const hay = g => norm([g.title, g.summary, ...(g.tips || []), ...(g.checklist || []).flatMap(s => [s.heading, ...s.items])].join(" "));
    const render = () => {
      const terms = norm(q.value).split(/\s+/).filter(Boolean);
      const list = T.guides.filter(g => terms.every(t => hay(g).includes(t)));
      cnt.textContent = list.length + (list.length === 1 ? " guide" : " guides");
      if (!list.length) return out.replaceChildren(el("p", { class: "empty", text: "No guides match your search." }));
      out.replaceChildren(...T.groups.map(gr => {
        const items = list.filter(g => g.group === gr.id);
        return items.length ? el("section", { class: "group-h", id: gr.id }, [el("h2", { text: gr.name }), el("p", { text: gr.description }),
          el("ul", { class: "guide-list" }, items.map(g => el("li", {}, el("a", { href: "guide.html?id=" + g.id }, [el("b", { text: g.title }), el("span", { text: (g.checklist ? "Checklist · " : "") + g.summary })]))))]) : null;
      }).filter(Boolean));
    };
    q.addEventListener("input", render); render();
  });
})();
