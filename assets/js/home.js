// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
/* Resume links on the home page and the two book pages. */
(function () {
  "use strict";
  const { $, $$, esc, store, inlineTexHTML, renderMathIn, openLightbox } = window.ESBF;
  const last = { math: store.get("mathematica:last", null), phys: store.get("physica:last", null) };
  const ok = (l, page) => l && typeof l.href === "string" && l.href.indexOf(page + "#ch") === 0;
  const good = { math: ok(last.math, "reader.html"), phys: ok(last.phys, "physics-reader.html") };
  const label = (l) => String(l.label || "").replace(/^(Math|Physics)\s+/, "").replace(/^Ch\.\s*(\S+)\s*·\s*/, "Chapter $1. ");

  const host = $("#resume");
  if (host && (good.math || good.phys)) {
    host.innerHTML = "<h2>Where you left off</h2>" + ["math", "phys"].filter((b) => good[b]).map(function (b) {
      return '<a class="' + b + '" href="' + esc(last[b].href) + '"><span>' + inlineTexHTML(label(last[b])) + "</span><span>" + (b === "math" ? "Mathematics" : "Physics") + "</span></a>";
    }).join("");
    host.hidden = false;
    renderMathIn(host);
  }
  const start = $("#startBtn");
  if (start && good[start.dataset.book]) {
    const l = last[start.dataset.book];
    start.href = l.href;
    start.textContent = "Continue " + String(l.href).replace(/^.*#ch(\w+).*$/, (m, n) => /^\d/.test(n) ? "chapter " + n : "appendix " + n);
  }
  const plates = $$("[data-plate]");
  if (plates.length) {
    const items = plates.map((p) => ({ src: p.dataset.plate, title: p.dataset.title, cap: $(".cap", p).innerHTML }));
    plates.forEach((p, i) => p.addEventListener("click", () => openLightbox(items, i)));
  }
})();
