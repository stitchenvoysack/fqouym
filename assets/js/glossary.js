/* Definitions, formulas and theorem index for the mathematics book. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const G = window.GLOSSARY, T = window.THEOREMS || [];
  if (!G) return;
  let mode = "terms", q = "";
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const tex = (l, d) => window.katex ? window.katex.renderToString(l, { displayMode: !!d, throwOnError: false }) : esc(l);
  const rich = (s) => String(s || "").split(/(\$[^$]+\$)/g).map((p) => p.length > 2 && p[0] === "$" ? tex(p.slice(1, -1)) : esc(p)).join("");
  const hit = (s) => !q || s.toLowerCase().includes(q);
  const go = (n, h) => n == null ? "<span></span>" : '<a class="go" href="' + (h || "reader.html#ch" + n) + '">Ch. ' + n + "</a>";
  const group = (list, key, row) => Array.from(new Set(list.map(key))).map((k) => {
    const body = list.filter((x) => key(x) === k).map(row).join("");
    return body && '<section class="g-cat"><h2>' + esc(k) + "</h2>" + body + "</section>";
  }).join("");
  const view = {
    terms: () => group(G.core, (e) => e.c, (e) => hit(e.t + e.d + e.c) ? '<article class="g-entry"><h3>' + rich(e.t) + "</h3><p>" + rich(e.d) + "</p>" + go(e.ch) + "</article>" : ""),
    formulas: () => group(G.formulas, (f) => f.cat || "General", (f) => hit(f.t + f.l + f.cat) ? '<article class="g-entry"><h3>' + rich(f.t) + '</h3><div><div class="fmath">' + tex(f.l, true) + '</div><button class="copy" type="button" data-copy="' + esc(f.l) + '">Copy TeX</button></div>' + go(f.ch) + "</article>" : ""),
    theorems: () => group(T, (t) => (t.ch ? "Chapter " + t.ch : "Chapter 0") + ". " + (t.chTitle || ""), (t) => hit(t.num + " " + t.title + " " + (t.chTitle || "")) ? '<article class="g-entry"><h3>Theorem ' + esc(t.num) + "</h3><p>" + rich(t.title) + "</p>" + '<a class="go" href="reader.html#ch' + t.ch + "-theorem-" + String(t.num).replace(/\./g, "-") + '">Proof</a></article>' : "")
  };
  const IDS = { terms: "#gTerms", formulas: "#gFormulas", theorems: "#gTheorems" };
  function draw() {
    Object.keys(IDS).forEach((k) => $(IDS[k]).classList.toggle("hide", k !== mode));
    $(IDS[mode]).innerHTML = view[mode]() || '<p class="empty">Nothing on this tab matches that filter.</p>';
    window.ESBF.stickAll($(IDS[mode]));
  }
  $$("[data-mode]").forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.mode;
    $$("[data-mode]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    draw();
  }));
  $("#gSearch").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); draw(); });
  document.addEventListener("click", (e) => {
    const c = e.target.closest("[data-copy]"); if (!c || !navigator.clipboard) return;
    navigator.clipboard.writeText(c.dataset.copy).then(() => { c.textContent = "Copied"; setTimeout(() => { c.textContent = "Copy TeX"; }, 1200); }).catch(() => {});
  });
  draw();
})();
