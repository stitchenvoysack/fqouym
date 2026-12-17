/* =======================================================================
   The reader, for both books. Which book is decided by <body class>.
   Labels (Theorem 14.1, Example 14.2, Pitfall) hang in the margin column;
   solutions stay closed until asked for.
   ======================================================================= */
(function () {
  "use strict";
  const { $, $$, esc, store, copy, toast, inlineTexHTML, renderMathIn, containWide, openLightbox } = window.ESBF;

  const PHYS = document.body.classList.contains("phys");
  const T = PHYS ? window.PHYSICS_TREATISE : window.TREATISE;
  if (!T) return;
  const KEYS = PHYS
    ? { read: "physica:read", last: "physica:last", size: "physica:scale" }
    : { read: "mathematica:read", last: "mathematica:last", size: "mathematica:scale" };
  const PAGE = PHYS ? "physics-reader.html" : "reader.html";
  const LABPAGE = PHYS ? "physics-lab.html" : "lab.html";

  const LAB = PHYS ? {
    2: ["projectile", "Projectiles with drag"], 3: ["orbits", "Orbits"], 5: ["oscillator", "Damped oscillator"], 6: ["optics", "Double slit"],
    8: ["oscillator", "Damped oscillator"], 10: ["thermo", "Carnot cycle and molecular speeds"], 11: ["thermo", "Quantum gases"],
    13: ["fields", "Electric fields"], 14: ["fields", "Electric fields"], 16: ["optics", "Double slit"], 17: ["relativity", "Spacetime diagrams"],
    18: ["quantum", "Quantum states and tunnelling"], 19: ["quantum", "Hydrogen orbitals"], 29: ["orbits", "Orbits with relativistic precession"]
  } : {
    1: ["plot", "Function plotter"], 4: ["linalg", "2×2 matrices"], 6: ["plot", "Function plotter with derivatives"], 7: ["riemann", "Riemann sums"],
    8: ["fourier", "Fourier series"], 10: ["prob", "Central limit theorem"], 12: ["descent", "Gradient descent"], 13: ["fourier", "Fourier series"],
    14: ["linalg", "Eigenvectors and SVD"], 15: ["prob", "Central limit theorem"], 16: ["descent", "SGD, momentum and Adam"], 17: ["option", "Black–Scholes"],
    18: ["gbm", "Monte Carlo price paths"], 21: ["gbm", "Random price paths"]
  };
  const VIDEO = { 0: 2, 1: 2, 2: 2, 3: 2, 4: 4, 5: 3, 6: 3, 7: 3, 8: 1, 9: 4, 10: 5, 11: 2, 12: 3, 13: 1, 14: 4, 15: 5, 16: 6, 17: 7, 18: 6, 19: 6, 20: 7, 21: 7, 22: 8, 23: 2, 24: 2, 25: 2, 26: 3, 27: 1, 28: 3, 29: 6, 30: 7 };

  const chapters = T.chapters;
  const parts = PHYS ? T.parts.concat([{ roman: "", name: "Appendices", chapters: chapters.filter((c) => typeof c.num === "string").map((c) => c.num) }]) : T.volumes;
  let read = store.get(KEYS.read, {});
  let at = 0, filter = "all";
  let size = Number(store.get(KEYS.size, 1)) || 1;

  const name = (ch) => String(ch.title).replace(/^Appendix [AB]:\s*/, "");
  const chLabel = (n) => (typeof n === "number" ? "Chapter " : "Appendix ") + n;
  const secId = (ch, s) => "ch" + ch.num + "-" + String(s.num).replace(/\./g, "-");
  const cardId = (ch, b) => "ch" + ch.num + "-" + b.type + "-" + String(b.num).replace(/\./g, "-");

  /* ------------------------------------------------------------ inline */
  function runs(list) {
    return (list || []).map(function (r) {
      if (r.k === "br") return "<br>";
      if (r.k === "math") return '<span class="mx" data-tex="' + esc(r.latex) + '"></span>';
      const t = esc(r.v);
      return r.b ? "<strong>" + t + "</strong>" : r.i ? "<em>" + t + "</em>" : t;
    }).join("");
  }
  const texOf = (list) => (list || []).map((r) => r.k === "math" ? r.latex : "\\text{" + String(r.v).replace(/([%&#_])/g, "\\$1") + "}").join("");
  const p = (list) => '<p class="prose">' + runs(list) + "</p>";

  const BEND = '<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17 1.8L32.2 17 17 32.2 1.8 17z"/><path stroke-width="2.8" d="M12.5 24.5V20c0-4 9-3 9-7V9.5"/></svg>';
  const label = (text, small) => '<div class="lab">' + text + (small ? "<small>" + small + "</small>" : "") + "</div>";

  const kidsHTML = (b, ch) => (b.runs && b.runs.length ? p(b.runs) : "") + (b.children || []).map((c) => block(c, ch)).join("");

  /* ------------------------------------------------------------ blocks */
  function block(b, ch) {
    switch (b.type) {
      case "para": return p(b.runs);
      case "bullet": return '<div class="li"><p class="prose">' + runs(b.runs) + "</p></div>";
      case "number": return '<div class="li is-num" data-n="' + esc(b.n) + '"><p class="prose">' + runs(b.runs) + "</p></div>";
      case "display": return '<div class="eq"><div class="eq-scroll" tabindex="-1"><span class="mx block" data-tex="' + esc(texOf(b.runs)) + '"></span></div><button class="eq-copy" type="button">Copy TeX</button></div>';
      case "figure": {
        const at = (i) => "abc"[i], many = b.panels.length > 1;
        return '<figure class="fig blk" data-n="' + b.panels.length + '">' + label("Figure " + esc(b.num)) + b.panels.map((c, i) =>
          '<button type="button" class="panel" data-fig="' + i + '" aria-label="Enlarge figure ' + esc(b.num) + (many ? at(i) : "") + '"><img src="assets/img/fig/' + esc(b.file) + at(i) + '.svg" width="288" height="220" alt="' + (many ? "Panel " + at(i) : "Figure") + ', described in the caption">' + (many ? '<span aria-hidden="true">' + at(i) + "</span>" : "") + "</button>").join("") +
          "<figcaption>" + b.panels.map((c, i) => "<p>" + (many ? "<b>" + at(i) + "</b> " : "") + "<span>" + runs(c) + "</span></p>").join("") + "</figcaption></figure>";
      }
      case "intuition": return '<aside class="blk is-intuition">' + label("Intuition") + p(b.runs) + "</aside>";
      case "pitfall": return '<aside class="blk is-pitfall">' + label(BEND + "Pitfall") + (b.title ? '<p class="blk-title">' + inlineTexHTML(b.title) + "</p>" : "") + kidsHTML(b, ch) + "</aside>";
      case "application": return '<aside class="blk is-app">' + label("Application") + (b.title ? '<p class="blk-title">' + inlineTexHTML(b.title) + "</p>" : "") + kidsHTML(b, ch) + "</aside>";
      case "summary": return '<aside class="blk is-intuition">' + label("Summary") + (b.title ? '<p class="blk-title">' + inlineTexHTML(b.title) + "</p>" : "") + kidsHTML(b, ch) + "</aside>";
      case "walkthrough":
        return '<aside class="blk is-walk">' + label("Walkthrough") + (b.title ? '<h3 class="blk-title">' + inlineTexHTML(b.title) + "</h3>" : "") + kidsHTML(b, ch) + "</aside>";
      case "proof": {
        const t = '<span class="proof-t">Proof' + (b.title ? " of " + inlineTexHTML(b.title) : "") + ".</span> ";
        const kids = b.children || [], first = kids[0], last = kids[kids.length - 1];
        const open = first && first.type === "para" ? '<p class="prose">' + t + runs(first.runs) : '<p class="prose">' + t;
        const own = /\\(blacksquare|square)\b/.test(JSON.stringify(last || ""));
        const rest = kids.slice(first && first.type === "para" ? 1 : 0).map((c) => block(c, ch)).join("");
        const qed = own ? "" : '<span class="qed" aria-label="End of proof">∎</span>';
        return '<div class="proof">' + (rest ? open + "</p>" + (/<\/p>(<\/div>)?$/.test(rest) ? rest.replace(/<\/p>(<\/div>)?$/, qed + "$&") : rest + '<p class="prose qed-line">' + qed + "</p>") : open + qed + "</p>") + "</div>";
      }
      case "law":
        return '<section class="blk is-law">' + label("Law") + '<p class="blk-title">' + inlineTexHTML(b.title) + "</p>" + kidsHTML(b, ch) + "</section>";
      case "table":
        return '<div class="tbl-wrap"><table class="tbl">' + (b.caption && b.caption.length ? "<caption>" + runs(b.caption) + "</caption>" : "") +
          "<thead><tr>" + b.headers.map((h) => "<th>" + runs(h) + "</th>").join("") + "</tr></thead><tbody>" +
          b.rows.map((r) => "<tr>" + r.map((c) => "<td>" + runs(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
      case "tier": return '<h3 class="tier" data-kind="tier">' + inlineTexHTML(b.title) + "</h3>";
      default: return b.runs ? p(b.runs) : "";
    }
  }

  const CARD = { example: "Example", problem: "Problem", exam: "Exam" };

  function card(b, ch) {
    const kids = (b.children || []).slice();
    const statement = b.statement;
    const has = (rs) => (rs || []).some((r) => r.k === "math" || (r.v && r.v.trim()));
    const lead = kids.splice(0, b.leadCount || 0);
    const id = cardId(ch, b);
    const small = b.tier ? esc(b.tier) : "";
    const t = b.title ? '<h3 class="blk-title">' + inlineTexHTML(b.title) + "</h3>" : "";
    return '<section class="blk is-' + (b.type === "example" ? "example" : "problem") + '" id="' + id + '" data-kind="' + b.type + '">' +
      label(CARD[b.type] + (b.num ? " " + esc(b.num) : ""), small) + t + (has(statement) ? p(statement) : "") + lead.map((k) => block(k, ch)).join("") +
      (kids.length ? '<button class="reveal" type="button" aria-expanded="false" aria-controls="' + id + '-a">Show solution</button><div class="answer" id="' + id + '-a" hidden>' + kids.map((k) => block(k, ch)).join("") + "</div>" : "") +
      "</section>";
  }
  // The statement goes in the box, the proofs under it.
  function theorem(b, ch) {
    const kids = b.children || [], html = (l) => l.map((k) => block(k, ch)).join("");
    return '<section class="blk is-theorem" id="' + cardId(ch, b) + '" data-kind="theorem">' + label("Theorem " + esc(b.num)) +
      '<h3 class="blk-title">' + inlineTexHTML(b.title) + "</h3>" + html(kids.filter((k) => k.type !== "proof")) + "</section>" + html(kids.filter((k) => k.type === "proof"));
  }

  /* ----------------------------------------------------------- chapter */
  function chapterHTML(ch) {
    const all = ch.sections.flatMap((s) => s.blocks);
    const n = (t) => all.filter((b) => t.includes(b.type)).length;
    const facts = [[ch.sections.length, "section", "sections"], [n(["theorem"]), "theorem", "theorems"], [n(["example"]), "worked example", "worked examples"], [n(["problem", "exam"]), "problem", "problems"]]
      .filter((f) => f[0]).map((f) => f[0] + " " + (f[0] === 1 ? f[1] : f[2]));
    const part = parts.find((v) => v.chapters.includes(ch.num));
    const where = part && part.roman ? (PHYS ? "Part " : "Volume ") + part.roman + ", " + part.name + ". " : "";
    let h = '<header class="ch-head"><div class="no" aria-hidden="true">' + ch.num + '</div><h1><span class="sr-only">' + chLabel(ch.num) + ": </span>" + inlineTexHTML(name(ch)) + "</h1>" +
      "<p>" + esc(where) + (facts.length ? facts.join(", ") + ". " : "") + (ch.page ? "Page " + ch.page + " of the PDF." : "") + "</p></header>";
    const opt = (k, t) => '<button type="button" data-filter="' + k + '" aria-pressed="' + (filter === k) + '">' + t + "</button>";
    h += '<div class="ch-tools" role="toolbar" aria-label="View">' + opt("all", "Everything") + opt("theory", "Theory") +
      (n(["example"]) ? opt("example", "Examples") : "") + (n(["problem", "exam"]) ? opt("problem", "Problems") : "") +
      '<button class="push" type="button" id="toggleAll">Show all solutions</button><button type="button" id="focusBtn" aria-pressed="' + document.body.classList.contains("focus") + '">Focus</button>' +
      '<button class="size" type="button" data-size="-1" aria-label="Smaller text">A−</button><button class="size" type="button" data-size="1" aria-label="Larger text">A+</button></div>';
    if (ch.introBox) h += '<aside class="blk is-intuition" data-kind="theory">' + label("Why this matters") + kidsHTML(ch.introBox, ch) + "</aside>";
    if (ch.intuitionBox) h += '<aside class="blk is-intuition" data-kind="theory">' + label("Intuition") + p(ch.intuitionBox.runs) + "</aside>";
    if (ch.symbolTable) {
      const st = ch.symbolTable;
      h += '<div class="blk" data-kind="theory">' + label(st.columns[0] === "Symbol" ? "Symbols" : "At a glance") + '<div class="tbl-wrap is-flush"><table class="tbl"><thead><tr>' + st.columns.map((c) => "<th>" + esc(c) + "</th>").join("") + "</tr></thead><tbody>" +
        st.rows.map((r) => "<tr>" + r.map((c) => "<td>" + runs(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div></div>";
    }
    ch.sections.forEach(function (s) {
      const shown = /^\d/.test(s.num) && !/PS$/.test(s.num) ? s.num : "";
      h += '<section class="sec" id="' + secId(ch, s) + '"><header class="sec-head">' + (shown ? '<div class="no" aria-hidden="true">' + esc(shown) + "</div>" : "") + "<h2>" + (shown ? '<span class="sr-only">' + esc(shown) + " </span>" : "") + inlineTexHTML(s.title) + "</h2></header>" +
        s.blocks.map((b) => CARD[b.type] ? card(b, ch) : b.type === "theorem" ? theorem(b, ch) : block(b, ch)).join("") + "</section>";
    });
    return h + ending(ch);
  }
  function ending(ch) {
    const next = chapters[at + 1], prev = chapters[at - 1];
    const row = (k, t, href, cls) => '<a href="' + href + '"' + (cls ? ' class="' + cls + '"' : "") + (/^http/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "") + '><span class="k">' + k + "</span><span>" + t + "</span></a>";
    let h = '<nav class="ch-end" aria-label="After this chapter"><button class="row" type="button" id="markRead"></button>';
    if (LAB[ch.num]) h += row("Try it", esc(LAB[ch.num][1]), LABPAGE + "#" + LAB[ch.num][0]);
    if (!PHYS && VIDEO[ch.num]) h += row("Watch", "Videos that go with this chapter", VIDEO[ch.num] === 8 ? "curriculum.html#synthesis" : "curriculum.html#stage-" + VIDEO[ch.num]);
    if (next) h += row("Next", (typeof next.num === "number" ? next.num + ". " : "Appendix " + next.num + ". ") + inlineTexHTML(name(next)), "#ch" + next.num, "next");
    if (prev) h += row("Previous", (typeof prev.num === "number" ? prev.num + ". " : "Appendix " + prev.num + ". ") + inlineTexHTML(name(prev)), "#ch" + prev.num);
    return h + row("Support", "Buy Pratyush a chai", "https://www.buymeachai.in/pratyush") + "</nav>";
  }

  /* ---------------------------------------------------------- contents */
  function buildToc() {
    $("#tocNav").innerHTML = parts.map((v) => '<section><h2>' + (v.roman ? v.roman + ". " : "") + esc(v.name) + "</h2>" + v.chapters.map(function (num) {
      const ch = chapters.find((c) => c.num === num);
      return '<a href="#ch' + num + '" data-num="' + num + '"><span class="n">' + num + "</span><span>" + inlineTexHTML(name(ch)) + "</span></a>";
    }).join("") + "</section>").join("");
    renderMathIn($("#tocNav"));
    $("#tocFilter").addEventListener("input", function () {
      const q = this.value.trim().toLowerCase();
      $$("#tocNav section").forEach(function (s) {
        let any = false;
        $$("a[data-num]", s).forEach((a) => { const hit = !q || a.textContent.toLowerCase().includes(q); a.hidden = !hit; a.style.display = hit ? "" : "none"; any = any || hit; });
        s.style.display = any ? "" : "none";
      });
      $$(".secs").forEach((s) => { s.style.display = q ? "none" : ""; });
    });
  }
  function syncToc() {
    const ch = chapters[at];
    $$(".secs").forEach((s) => s.remove());
    $$("#tocNav a[data-num]").forEach(function (a) {
      const cur = a.dataset.num === String(ch.num);
      if (cur) {
        a.setAttribute("aria-current", "page");
        const d = document.createElement("div");
        d.className = "secs";
        d.innerHTML = ch.sections.map((s) => '<a href="#' + secId(ch, s) + '">' + inlineTexHTML(s.title) + "</a>").join("");
        a.after(d);
        renderMathIn(d);
        const side = $("#toc"), top = a.offsetTop;
        if (top < side.scrollTop + 60 || top > side.scrollTop + side.clientHeight - 260) side.scrollTop = top - 120;
      } else a.removeAttribute("aria-current");
      a.classList.toggle("is-read", !!read[a.dataset.num]);
    });
    const done = chapters.filter((c) => read[c.num]).length;
    $("#tocProgress").textContent = done ? done + " of " + chapters.length + " read" : chapters.length + (PHYS ? " chapters and appendices" : " chapters");
  }
  function syncRead() {
    const b = $("#markRead"), n = chapters[at].num;
    if (b) b.innerHTML = '<span class="k">Finished?</span><span>' + (read[n] ? "Marked as read. Undo" : "Mark this chapter as read") + "</span>";
  }

  /* -------------------------------------------------------------- show */
  function show(i, target) {
    at = Math.max(0, Math.min(chapters.length - 1, i));
    filter = "all";
    const ch = chapters[at], host = $("#content");
    host.innerHTML = chapterHTML(ch);
    renderMathIn(host);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => containWide(host));
    syncToc(); syncRead(); syncAll();
    document.title = chLabel(ch.num) + ": " + name(ch).replace(/\$/g, "") + " | Education Should Be Free";
    store.set(KEYS.last, { href: PAGE + "#ch" + ch.num, label: "Ch. " + ch.num + " · " + name(ch), ts: Date.now() });
    if (target) go(target, true); else jump(0);
    spy();
  }
  function jump(y) {
    const r = document.documentElement, b = r.style.scrollBehavior;
    r.style.scrollBehavior = "auto"; window.scrollTo(0, y); r.style.scrollBehavior = b;
  }
  function go(id, now) {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.dataset.kind) reveal(el, true);
    if (now) { const r = document.documentElement, b = r.style.scrollBehavior; r.style.scrollBehavior = "auto"; el.scrollIntoView(); r.style.scrollBehavior = b; } else el.scrollIntoView();
  }
  // #ch14, #ch14-14-2, #ch14-problem-14-3, and the older #t-ch… / #p-ch… forms
  function route(first) {
    const h = decodeURIComponent(location.hash.slice(1)).replace(/^[tp]-(?=ch)/, "");
    const m = /^ch([0-9]+|[AB])(?:-|$)/.exec(h);
    if (!m) { if (first) show(0); return; }
    const i = chapters.findIndex((c) => String(c.num) === m[1]);
    if (i < 0) { if (first) show(0); return; }
    const id = h === "ch" + m[1] ? "" : h;
    if (first || i !== at) show(i, id); else if (id) go(id); else jump(0);
  }

  /* ------------------------------------------------------ interactions */
  function reveal(sec, open) {
    const btn = $(".reveal", sec), ans = $(".answer", sec);
    if (!btn || !ans) return;
    ans.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Hide solution" : "Show solution";
    if (open) containWide(ans);
  }
  const cards = () => $$("#content .blk").filter((c) => $(".answer", c));
  function syncAll() {
    const b = $("#toggleAll"), cs = cards();
    if (!b) return;
    b.hidden = !cs.length;
    b.textContent = cs.length && cs.every((c) => !$(".answer", c).hidden) ? "Hide all solutions" : "Show all solutions";
  }
  function applyFilter() {
    $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
    const vis = function (el) {
      const k = el.dataset.kind || "theory";
      if (filter === "all") return true;
      if (filter === "theory") return k === "theory" || k === "theorem";
      if (filter === "example") return k === "example";
      return k === "problem" || k === "exam" || k === "tier";
    };
    $$("#content > .blk").forEach((el) => el.classList.toggle("hide", !vis(el)));
    $$("#content > .sec").forEach(function (s) {
      let any = false;
      Array.from(s.children).forEach(function (el) {
        if (el.classList.contains("sec-head")) return;
        const v = vis(el);
        el.classList.toggle("hide", !v);
        any = any || v;
      });
      s.classList.toggle("hide", !any);
    });
  }
  function setSize(v) {
    size = Math.max(0.82, Math.min(1.36, v));
    document.documentElement.style.setProperty("--reader-scale", size.toFixed(2));
    store.set(KEYS.size, size);
    containWide($("#content"));
  }
  function setToc(open) {
    document.body.classList.toggle("toc-open", open);
    $("#tocToggle").setAttribute("aria-expanded", String(open));
  }
  function toggleFocus() {
    const on = document.body.classList.toggle("focus");
    $("#focusBtn").setAttribute("aria-pressed", String(on));
    if (on) toast("Press F to bring the menus back");
  }
  function toggleRead() {
    const n = chapters[at].num;
    if (read[n]) delete read[n]; else read[n] = Date.now();
    store.set(KEYS.read, read);
    syncRead(); syncToc();
  }

  document.addEventListener("click", function (e) {
    const t = e.target;
    let el;
    if ((el = t.closest(".reveal"))) { reveal(el.closest(".blk"), el.getAttribute("aria-expanded") !== "true"); syncAll(); }
    else if ((el = t.closest("[data-filter]"))) { filter = el.dataset.filter; applyFilter(); }
    else if (t.closest("#toggleAll")) { const cs = cards(), open = cs.some((c) => $(".answer", c).hidden); cs.forEach((c) => reveal(c, open)); syncAll(); }
    else if (t.closest("#focusBtn")) toggleFocus();
    else if ((el = t.closest("[data-size]"))) setSize(size + 0.08 * el.dataset.size);
    else if (t.closest("#markRead")) toggleRead();
    else if ((el = t.closest(".eq-copy"))) copy($("[data-tex]", el.parentNode).getAttribute("data-tex"), () => toast("LaTeX copied"));
    else if ((el = t.closest("[data-fig]"))) { const f = el.closest(".fig"), caps = $$("figcaption p > span", f); openLightbox($$(".panel", f).map((x, i) => ({ src: $("img", x).getAttribute("src"), title: x.getAttribute("aria-label").replace("Enlarge f", "F"), cap: caps[i].innerHTML })), +el.dataset.fig); }
    else if (t.closest("#tocToggle")) setToc(!document.body.classList.contains("toc-open"));
    else if (document.body.classList.contains("toc-open") && (!t.closest("#toc") || t.closest("#toc a"))) setToc(false);
    if ((el = t.closest('a[href^="#ch"]')) && el.getAttribute("href") === location.hash) { e.preventDefault(); route(); }
  });
  document.addEventListener("keydown", function (e) {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if ($(".modal.open, .lightbox.open, .tray.open")) return;
    if (e.key === "Escape") { setToc(false); if (document.body.classList.contains("focus")) toggleFocus(); }
    else if (e.key === "j" || e.key === "ArrowRight") { if (at < chapters.length - 1) location.hash = "ch" + chapters[at + 1].num; }
    else if (e.key === "k" || e.key === "ArrowLeft") { if (at > 0) location.hash = "ch" + chapters[at - 1].num; }
    else if (e.key === "m") toggleRead();
    else if (e.key === "f" || e.key === "F") toggleFocus();
  });
  let tick = 0;
  function spy() {
    if (tick) return;
    tick = requestAnimationFrame(function () {
      tick = 0;
      let id = "";
      $$("#content .sec:not(.hide)").forEach((s) => { if (s.getBoundingClientRect().top < 140) id = s.id; });
      $$(".secs a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
    });
  }
  window.addEventListener("scroll", spy, { passive: true });
  window.addEventListener("hashchange", () => route(false));
  let rt = 0;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(() => containWide($("#content")), 180); });

  function init() {
    if (size !== 1) setSize(size);
    buildToc();
    route(true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => containWide($("#content")));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
