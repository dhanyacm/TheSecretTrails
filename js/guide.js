(function () {
  "use strict";
  const { el, load, param } = TST;
  document.addEventListener("DOMContentLoaded", async () => {
    const main = document.getElementById("guide");
    let T; try { T = await load("data/travel-tips.json"); } catch (e) { return TST.fail(main); }
    const g = T.guides.find(x => x.id === param("id"));
    if (!g) return main.replaceChildren(el("p", { class: "empty" }, ["Guide not found. ", el("a", { href: "travel-tips.html", text: "Back to Travel Tips" })]));
    TST.setMeta(g.title, g.summary);
    const grp = T.groups.find(x => x.id === g.group);
    const parts = [
      el("div", { class: "crumbs" }, [el("a", { href: "travel-tips.html", text: "Travel Tips" }), " / ", el("a", { href: "travel-tips.html#" + g.group, text: grp.name }), " / " + g.title]),
      el("h1", { text: g.title, style: "margin-top:.4em" }), el("p", { class: "sub-tag", text: g.summary }),
    ];
    if (g.checklist) { parts.push(TST.checklist(g.id, g.checklist)); parts.push(el("p", { class: "count", text: "Your ticks are saved in this browser only." })); }
    if (g.tips) parts.push(el("ul", { class: "tip-list" }, g.tips.map(t => el("li", { text: t }))));
    parts.push(el("div", { class: "callout", text: g.officialCheck
      ? "Rules, requirements and safety conditions change. Check current official guidance (government, embassy, airline or local authority) for your destination before you travel. This is general advice, not a substitute."
      : "General advice only. Adjust for your destination, season and needs." }));
    parts.push(el("div", { class: "btns" }, el("a", { class: "btn light", href: "travel-tips.html", text: "← All guides" })));
    main.replaceChildren(...parts);
  });
})();
