// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* Video lectures arranged by stage. Progress is kept in this browser only. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const C = window.CURRICULUM, KEY = "mathematica:curr_done";
  if (!C) return;
  let done = {}, stage = "all", q = "";
  try { done = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const tex = (l) => window.katex ? window.katex.renderToString(l, { throwOnError: false }) : esc(l);
  const rich = (s) => String(s || "").split(/(\$[^$]+\$)/g).map((p) => p.length > 2 && p[0] === "$" ? tex(p.slice(1, -1)) : esc(p)).join("");
  const chs = (a) => a && a.length ? '<p class="chs">' + a.map((c) => '<a class="link" href="reader.html#ch' + c + '">Chapter ' + c + "</a>").join("") + "</p>" : "";
  const vid = (v) => '<a class="vid" href="' + esc(v.url) + '" target="_blank" rel="noopener noreferrer">' + esc(v.title) + "<span>" + esc([v.channel, v.duration].filter(Boolean).join(", ")) + "</span></a>";
  const col = (t, a) => "<div>" + (a && a.length ? "<h4>" + t + "</h4>" + a.map(vid).join("") : "") + "</div>";
  const tick = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5"/></svg>';

  function progress() {
    const ids = C.stages.flatMap((s) => s.subtopics.map((x) => x.id)), n = ids.filter((i) => done[i]).length;
    $("#currProgress").innerHTML = '<p class="sub">' + (n ? n + " of " + ids.length + " topics done." : "Tick a topic when you finish it. There are " + ids.length + ".") + '</p><div class="meter"><i style="width:' + (100 * n / ids.length) + '%"></i></div>';
  }
  function draw() {
    const stages = C.stages.filter((s) => stage === "all" || String(s.num) === stage).map((s) => {
      const rows = s.subtopics.filter((x) => !q || JSON.stringify([x, s.title]).toLowerCase().includes(q));
      return rows.length ? '<section class="stage" id="stage-' + s.num + '"><h2>' + s.num + ". " + esc(s.title) + '</h2><div class="stage-rows">' + rows.map((x) =>
        '<div class="sub-row"><button type="button" class="sub-check" data-check="' + esc(x.id) + '" aria-pressed="' + !!done[x.id] + '" aria-label="Mark ' + esc(x.title) + ' as done">' + tick + "</button>" +
        "<div><h3>" + esc(x.title) + "</h3><p>" + rich(x.scope) + "</p>" + chs(x.chapters) + "</div>" + col("Lecture", x.lectures) + col("Worked problems", x.practice) + "</div>").join("") + "</div></section>" : "";
    }).join("");
    const syn = stage === "all" || stage === "8" ? (C.synthesis || []).filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q)) : [];
    $("#currStages").innerHTML = stages || (syn.length ? "" : '<p class="empty">No topic or video matches that filter.</p>');
    $("#currSynthesis").innerHTML = syn.length ? '<section class="stage" id="synthesis"><h2>Where each subject is used</h2><p>The same mathematics, in machine learning and in finance.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Subject</th><th>Machine learning</th><th>Finance</th></tr></thead><tbody>' +
      syn.map((r) => "<tr><td><strong>" + esc(r.pillar) + "</strong>" + chs(r.chapters) + "</td><td>" + rich(r.ai) + "</td><td>" + rich(r.quant) + "</td></tr>").join("") + "</tbody></table></div></section>" : "";
    window.ESBF.stickAll($("#currStages")); window.ESBF.stickAll($("#currSynthesis"));
  }
  $("#currStages").addEventListener("click", (e) => {
    const b = e.target.closest("[data-check]"); if (!b) return;
    const id = b.dataset.check; if (done[id]) delete done[id]; else done[id] = 1;
    try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (err) {}
    b.setAttribute("aria-pressed", !!done[id]); progress();
  });
  $$("#stageFilters [data-stage]").forEach((b) => b.addEventListener("click", () => {
    stage = b.dataset.stage;
    $$("#stageFilters [data-stage]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    draw();
  }));
  $("#cSearch").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); draw(); });
  progress(); draw();
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
