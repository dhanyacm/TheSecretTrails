(function () {
  "use strict";
  const { el, load, param } = TST;
  const list = (title, arr, cls) => arr && arr.length ? [el("h2", { text: title }), el("ul", { class: cls }, arr.map(a => el("li", { text: a })))] : [];
  document.addEventListener("DOMContentLoaded", async () => {
    const main = document.getElementById("detail");
    let D, X;
    try { [D, X] = await Promise.all([load("data/destinations.json"), load("data/experiences.json")]); } catch (e) { return TST.fail(main); }
    const d = D.destinations.find(x => x.id === param("id"));
    if (!d) return main.replaceChildren(el("p", { class: "empty" }, ["Destination not found. ", el("a", { href: "destinations.html", text: "Browse all destinations" })]));
    TST.setMeta(d.name, d.intro);
    const exps = X.experiences.filter(e => e.relatedDestinations.includes(d.id));
    const when = d.visited && d.visited.when;
    const dl = el("dl", {}, [
      el("dt", { text: "Country" }), el("dd", { text: d.country }),
      el("dt", { text: d.regionType && d.country === "India" ? d.regionType : "Region" }), el("dd", { text: d.region }),
      el("dt", { text: "Location" }), el("dd", { text: d.location }),
      el("dt", { text: "When we visited" }), el("dd", { text: when || "To be added" }),
      el("dt", { text: "Best time to visit" }), el("dd", { text: d.bestTime }),
    ]);
    const mine = d.ourExperience && d.ourExperience.trim();
    const left = [
      el("p", { class: "sub-tag", text: d.intro }),
      el("h2", { text: "About " + d.name }), el("p", { text: d.about }),
      ...list("Important attractions", d.attractions), ...list("Places to explore nearby", d.places),
      el("h2", { text: "Our photographs" }), TST.gallery(d.photos, d.name),
      el("h2", { text: "Our travel experience" }),
      el("div", { class: "journal" + (mine ? " filled" : "") }, mine || (d.visited && d.visited.note ? "Noted so far: " + d.visited.note + " Our own memories will be added here." : "Our own memories will be added here.")),
      ...list("Interesting facts", d.facts), ...list("Useful travel information", d.travelInfo),
    ];
    if (exps.length) left.push(el("h2", { text: "Experiences here" }), el("div", {}, exps.map(e => el("a", { class: "chip", href: "experiences.html?id=" + e.id, text: e.name }))));
    left.push(el("p", { class: "note", text: "General information only. Check current official guidance for entry rules, permits, safety and opening times before you travel." }));
    main.replaceChildren(
      el("div", { class: "crumbs" }, [el("a", { href: "destinations.html", text: "Destinations" }), " / ", el("a", { href: "destinations.html?country=" + encodeURIComponent(d.country), text: d.country }), " / " + d.name]),
      el("h1", { text: d.name, style: "margin-top:.4em" }),
      el("div", { class: "detail" }, [el("div", {}, left), el("aside", { class: "facts-box", "aria-label": "Quick facts" }, dl)]));
  });
})();
