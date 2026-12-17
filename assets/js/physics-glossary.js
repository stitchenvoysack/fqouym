// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
/* Reference tables for the physics book. Data: assets/data/physics-glossary.js,
   generated from content/physics by build/compile-physics.mjs. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const G = window.PHYSICS_GLOSSARY, KEY = "physica:mastery";
  if (!G) return;
  let mode = "concepts", q = "", done = {};
  try { done = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}

  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const tex = (l, d) => window.katex ? window.katex.renderToString(l, { displayMode: !!d, throwOnError: false }) : esc(l);
  const runs = (r) => (r || []).map((x) => {
    if (x.k === "math") return tex(x.latex);
    let t = esc(x.v); if (x.i) t = "<em>" + t + "</em>"; if (x.b) t = "<strong>" + t + "</strong>"; return t;
  }).join("");
  const raw = (r) => (r || []).map((x) => x.v || x.latex || "").join("");
  const hit = (s) => !q || s.toLowerCase().includes(q);
  const go = (n) => '<a class="go" href="physics-reader.html#ch' + n + '">Ch. ' + n + "</a>";
  const none = '<p class="empty">Nothing on this tab matches that filter.</p>';
  const cat = (title, body) => body ? '<section class="g-cat"><h2>' + esc(title) + "</h2>" + body + "</section>" : "";
  const table = (heads, rows) => {
    const r = rows.filter((x) => hit(x.map(raw).join(" ")));
    return r.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + heads.map((h) => "<th>" + runs(h) + "</th>").join("") + "</tr></thead><tbody>" +
      r.map((x) => "<tr>" + x.map((c) => "<td>" + runs(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>" : "";
  };

  const view = {
    concepts: () => G.concepts.filter((c) => hit(raw(c.t) + raw(c.runs))).map((c) =>
      '<article class="g-entry"><h3>' + runs(c.t) + "</h3><p>" + runs(c.runs) + "</p>" + go(c.ch) + "</article>").join(""),
    formulas: () => Array.from(new Set(G.formulas.map((f) => f.cat))).map((k) => cat(k, G.formulas.filter((f) => f.cat === k && hit(f.t + f.l + raw(f.note))).map((f) =>
      '<article class="g-entry"><h3>' + esc(f.t) + '</h3><div><div class="fmath">' + tex(f.l, true) + "</div><p class=\"note\">" + runs(f.note) + "</p>" +
      '<button class="copy" type="button" data-copy="' + esc(f.l) + '">Copy TeX</button></div>' + go(f.ch) + "</article>").join(""))).join(""),
    constants: () => cat("Physical constants", table(G.constants.headers, G.constants.rows)) +
      G.operators.map((s) => cat(s.title, q ? "" : s.blocks.map((b) => b.type === "display" ? '<div class="fmath">' + tex(b.runs[0].latex, true) + "</div>" : "<p>" + runs(b.runs) + "</p>").join(""))).join("") +
      cat("Special functions", table(G.special.headers, G.special.rows)) + cat("Green’s functions", table(G.greens.headers, G.greens.rows)) +
      cat("Dimensionless numbers", table(G.dimensionless.headers, G.dimensionless.rows)),
    experiments: () => G.experiments.map((e) => cat(e.title, e.rows.filter((r) => hit(r.map(raw).join(" "))).map((r) =>
      '<article class="exp"><span class="y">' + runs(r[0]) + "</span><h3>" + runs(r[1]) + "</h3><p>" + runs(r[2]) + '. <span class="note">' + runs(r[3]) + ".</span></p></article>").join(""))).join(""),
    roadmap: () => cat("Five stages", table(G.ladder.headers, G.ladder.rows)) +
      cat("Self-assessment", G.checklist.filter((p) => hit(p.name + raw(p.ask))).map((p) =>
        '<label class="check"><input type="checkbox" data-part="' + p.part + '"' + (done[p.part] ? " checked" : "") + "><div><b>Part " + p.part + ". " + esc(p.name) + "</b><span>Chapters " + p.chapters.join(" to ") + ". " +
        (p.ask.length ? runs(p.ask) : "Can you solve the problems in these chapters without opening the solutions?") + "</span></div></label>").join("")) +
      cat("Ten rules for solving problems", (() => { const r = G.rules.filter((x) => hit(raw(x))); return r.length ? '<ol class="rules">' + r.map((x) => "<li>" + runs(x) + "</li>").join("") + "</ol>" : ""; })())
  };
  const IDS = { concepts: "#pgConcepts", formulas: "#pgFormulas", constants: "#pgConstants", experiments: "#pgExperiments", roadmap: "#pgRoadmap" };
  function draw() {
    Object.keys(IDS).forEach((k) => $(IDS[k]).classList.toggle("hide", k !== mode));
    $(IDS[mode]).innerHTML = view[mode]() || none;
    window.ESBF.stickAll($(IDS[mode]));
  }
  $$("#pgModeTabs [data-pg-mode]").forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.pgMode; $$("#pgModeTabs [data-pg-mode]").forEach((x) => x.classList.toggle("on", x === b)); $$("#pgModeTabs [data-pg-mode]").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw();
  }));
  const s = $("#pgSearch"); if (s) s.addEventListener("input", () => { q = s.value.trim().toLowerCase(); draw(); });
  document.addEventListener("click", (e) => {
    const c = e.target.closest("[data-copy]"); if (!c || !navigator.clipboard) return;
    navigator.clipboard.writeText(c.dataset.copy).then(() => { c.textContent = "Copied"; setTimeout(() => { c.textContent = "Copy TeX"; }, 1200); }).catch(() => {});
  });
  document.addEventListener("change", (e) => {
    const p = e.target.dataset && e.target.dataset.part; if (!p) return;
    done[p] = e.target.checked; try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (err) {}
  });
  const start = () => draw();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
