(function () {
  "use strict";
  const { el, load, norm, param } = TST;
  document.addEventListener("DOMContentLoaded", async () => {
    const out = document.getElementById("dir"), q = document.getElementById("q"), sel = document.getElementById("country"), cnt = document.getElementById("count");
    let all = [];
    try { all = (await load("data/destinations.json")).destinations; } catch (e) { return TST.fail(out); }
    const countries = [...new Set(all.map(d => d.country))].sort((a, b) => a === "India" ? -1 : b === "India" ? 1 : a.localeCompare(b));
    countries.forEach(c => sel.append(el("option", { value: c, text: c })));
    if (param("country") && countries.includes(param("country"))) sel.value = param("country");
    if (param("q")) q.value = param("q");
    const hay = d => norm([d.name, d.country, d.region, d.type, d.location, d.intro, ...d.attractions, ...d.places].join(" "));
    const render = () => {
      const terms = norm(q.value).split(/\s+/).filter(Boolean);
      const list = all.filter(d => (!sel.value || d.country === sel.value) && terms.every(t => hay(d).includes(t)));
      cnt.textContent = list.length + (list.length === 1 ? " destination" : " destinations");
      if (!list.length) return out.replaceChildren(el("p", { class: "empty", text: "No destinations match. Try a different search." }));
      out.replaceChildren(...countries.filter(c => list.some(d => d.country === c)).map(c => {
        const inC = list.filter(d => d.country === c);
        const regions = [...new Set(inC.map(d => d.region))].sort();
        return el("section", { class: "country" }, [
          el("h2", { text: c }),
          ...regions.map(r => {
            const rs = inC.filter(d => d.region === r);
            return el("div", { class: "region" }, [
              el("h3", {}, [r, c === "India" ? el("small", { text: rs[0].regionType || "" }) : null]),
              el("div", { class: "grid" }, rs.map(TST.destCard)),
            ]);
          }),
        ]);
      }));
    };
    q.addEventListener("input", render); sel.addEventListener("change", render);
    render();
  });
})();
