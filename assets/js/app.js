// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
/* =======================================================================
   Education Should Be Free: behaviour shared by every page.
   Theme, menu, search, figure viewer, and KaTeX helpers.
   ======================================================================= */
(function () {
  "use strict";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  const store = {
    get(k, fallback) {
      try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; } catch (e) { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };

  /* -------------------------------------------------------------- math */
  // "text with $inline$ math and **bold**" -> HTML with unrendered .mx spans
  function inlineTexHTML(str) {
    return String(str || "").split(/(\$[^$]+\$)/g).map(function (p) {
      if (p.length > 2 && p[0] === "$" && p[p.length - 1] === "$") {
        return '<span class="mx" data-tex="' + esc(p.slice(1, -1)) + '"></span>';
      }
      return esc(p).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    }).join("");
  }

  // KaTeX only breaks an inline formula at relations and operators. Let lists
  // such as "(1,1), (1,3), (3,1)" break after their outermost commas as well.
  function breakable(tex) {
    if (tex.length < 24 || !tex.includes(",")) return tex;
    let out = "", d = 0;
    for (let i = 0; i < tex.length; i++) {
      const c = tex[i];
      if (c === "\\") {
        const w = /^\\(?:[a-zA-Z]+|.)/.exec(tex.slice(i))[0];
        if (/^\\(begin|left|langle|lfloor|lceil|\{)$/.test(w)) d++; else if (/^\\(end|right|rangle|rfloor|rceil|\})$/.test(w)) d--;
        out += w; i += w.length - 1; continue;
      }
      if ("{([".includes(c)) d++; else if ("})]".includes(c)) d--;
      out += c === "," && d === 0 ? ",\\allowbreak " : c;
    }
    return d === 0 ? out : tex;
  }

  function renderOne(el) {
    if (el.dataset.done) return;
    const tex = el.getAttribute("data-tex");
    const display = el.classList.contains("block") || el.classList.contains("fmath");
    try {
      katex.render(display ? tex : breakable(tex), el, { throwOnError: false, displayMode: display, strict: false, trust: false });
      el.dataset.done = "1";
      if (!display) stick(el);
    } catch (e) { el.textContent = tex; }
  }

  // A line may break after any block KaTeX makes, even inside a no-break span.
  // So brackets, punctuation and "-th" that touch a formula move into its
  // first or last block, and can no longer end up alone on a line.
  const BEFORE = /[(\[“‘]+$/, AFTER = /^(?:[-–](?:[a-z]{1,5}(?![a-z]))?|’s\b)?[.,;:!?)\]’”%]*/;
  function stick(el) {
    const parts = $$(".katex-html > .base", el);
    if (!parts.length) return;
    // something as short as 2 × 2 or x = 0 is never split over two lines
    if (parts.length > 1 && parts[0].parentNode.textContent.length < 11) parts[0].parentNode.classList.add("whole");
    const put = (t) => { const x = document.createElement("span"); x.className = "stuck"; x.textContent = t; return x; };
    // the touching text may be split between plain and bold runs
    const textOf = (n, k) => !n ? null : n.nodeType === 3 ? n : /^(STRONG|EM)$/.test(n.nodeName) && n[k] && n[k].nodeType === 3 ? n[k] : null;
    let z = "", next = el.nextSibling;
    for (let t; (t = textOf(next, "firstChild")); next = next.nextSibling) {
      const hit = AFTER.exec(t.data)[0];
      z += hit; t.data = t.data.slice(hit.length);
      if (t.data) break;
    }
    if (z) parts[parts.length - 1].append(put(z));
    const prev = textOf(el.previousSibling, "lastChild"), a = prev && BEFORE.exec(prev.data);
    if (a) { prev.data = prev.data.slice(0, -a[0].length); parts[0].prepend(put(a[0])); }
  }

  // The same for pages that insert finished KaTeX markup.
  const stickAll = (root) => $$(".katex", root).forEach((k) => { if (!k.closest(".katex-display, .mx")) stick(k); });

  // Inline formulas longer than the column scroll on their own instead of
  // widening the page.
  function containWide(root) {
    const found = [];
    $$(".mx:not(.block):not(.mx-wide)", root).forEach(function (el) {
      const host = el.parentElement && el.parentElement.closest("p, td, th, li, h1, h2, h3, figcaption, caption, div");
      if (!host || !host.clientWidth || el.closest(".eq")) return;
      if (el.getBoundingClientRect().width > host.clientWidth + 1 &&
          $$(".base", el).some((b) => b.getBoundingClientRect().width > host.clientWidth + 1)) found.push(el);
    });
    found.forEach((el) => el.classList.add("mx-wide"));
  }

  function renderMathIn(root) {
    if (!window.katex) return;
    $$("[data-tex]", root || document).forEach(renderOne);
    containWide(root || document);
  }

  function copy(text, done) {
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) { /* nothing else to try */ }
      ta.remove();
    }
    const after = () => { if (done) done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(after, function () { fallback(); after(); });
    } else { fallback(); after(); }
  }

  /* ------------------------------------------------------------- toast */
  let toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.hidden = true; }, 1900);
  }

  /* ------------------------------------------------------------- theme */
  const THEME_KEY = "mathematica:theme";
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4.4"/><path d="M12 1.8v3M12 19.2v3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M1.8 12h3M19.2 12h3M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.4A8.6 8.6 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4z"/></svg>';

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#141414" : "#ffffff");
    $$("[data-theme-toggle]").forEach(function (b) {
      b.innerHTML = t === "dark" ? SUN : MOON;
      b.setAttribute("aria-label", t === "dark" ? "Switch to light" : "Switch to dark");
      b.title = b.getAttribute("aria-label");
    });
  }
  function savedTheme() {
    try { const t = localStorage.getItem(THEME_KEY); return t === "light" || t === "dark" ? t : null; } catch (e) { return null; }
  }
  function initTheme() {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    applyTheme(savedTheme() || (mq.matches ? "dark" : "light"));
    const announce = () => document.dispatchEvent(new CustomEvent("themechange"));
    mq.addEventListener("change", function () {
      if (!savedTheme()) { applyTheme(mq.matches ? "dark" : "light"); announce(); }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest("[data-theme-toggle]")) return;
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* private mode */ }
      applyTheme(next);
      announce();
    });
  }

  /* -------------------------------------------------------------- menu */
  function initMenu() {
    const tray = $("#tray"), btn = $("[data-menu-open]");
    if (!tray || !btn) return;
    function set(open) {
      tray.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
      if (open) $("[data-menu-close]", tray).focus(); else btn.focus();
    }
    btn.addEventListener("click", () => set(true));
    tray.addEventListener("click", function (e) {
      if (e.target.closest("[data-menu-close]") || e.target.closest("a")) set(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && tray.classList.contains("open")) set(false);
    });
  }

  /* ----------------------------------------------------- figure viewer */
  let lb = null, lbItems = [], lbAt = 0, lbReturn = null;
  function lbShow() {
    const it = lbItems[lbAt];
    $("#lbTitle", lb).textContent = it.title;
    const img = $("img", lb);
    img.src = it.src; img.alt = it.title;
    const cap = $(".lb-cap", lb);
    cap.innerHTML = it.cap || "";
    $$("[data-tex]", cap).forEach((el) => { if (!$(".katex", el)) delete el.dataset.done; });
    renderMathIn(cap);
    $$("[data-lb-step]", lb).forEach((b) => { b.hidden = lbItems.length < 2; });
  }
  function openLightbox(items, at) {
    lbItems = items; lbAt = at || 0;
    lbReturn = document.activeElement;
    if (!lb) {
      lb = document.createElement("div");
      lb.className = "lightbox";
      lb.setAttribute("role", "dialog");
      lb.setAttribute("aria-modal", "true");
      lb.setAttribute("aria-labelledby", "lbTitle");
      lb.innerHTML = '<div class="lb-top"><strong id="lbTitle"></strong>' +
        '<button class="tool" type="button" data-lb-step="-1">Previous</button>' +
        '<button class="tool" type="button" data-lb-step="1">Next</button>' +
        '<button class="tool" type="button" data-lb-close>Close</button></div>' +
        '<div class="lb-img"><img alt=""></div><div class="lb-cap"></div>';
      document.body.appendChild(lb);
      lb.addEventListener("click", function (e) {
        const step = e.target.closest("[data-lb-step]");
        if (step) lbStep(+step.dataset.lbStep);
        else if (e.target.closest("[data-lb-close]")) closeLightbox();
      });
      document.addEventListener("keydown", function (e) {
        if (!lb.classList.contains("open")) return;
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowLeft") lbStep(-1);
        else if (e.key === "ArrowRight") lbStep(1);
      });
    }
    lbShow();
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
    $("[data-lb-close]", lb).focus();
  }
  function lbStep(d) {
    if (lbItems.length < 2) return;
    lbAt = (lbAt + d + lbItems.length) % lbItems.length;
    lbShow();
  }
  function closeLightbox() {
    if (!lb) return;
    lb.classList.remove("open");
    document.body.style.overflow = "";
    if (lbReturn && lbReturn.focus) lbReturn.focus();
  }

  /* ------------------------------------------------------------ search */
  // The index covers both books. It is only fetched when search is opened.
  let indexState = 0;
  const waiting = [];
  function withIndex(fn) {
    if (indexState === 2) { fn(); return; }
    waiting.push(fn);
    if (indexState === 1) return;
    indexState = 1;
    const s = document.createElement("script");
    s.src = "assets/data/search-index.js";
    s.onload = function () { indexState = 2; waiting.splice(0).forEach((f) => f()); };
    s.onerror = function () { indexState = 0; waiting.length = 0; };
    document.head.appendChild(s);
  }
  const fold = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2010-\u2015]/g, "-").replace(/\u2019/g, "'");

  // What a formula is searched as: "E=mc^2", "lambda", without layout commands.
  const LAYOUT = /\\(?:[dt]?frac|d?binom|text\w*|math\w+|bold\w+|operatorname|left|right|[bB]igg?[lrm]?|q?quad|begin|end|wide\w+|over\w+|under\w+|hat|bar|vec|tilde|d?dot|limits|displaystyle|[,;:! ])(?![a-zA-Z])\*?/g;
  const bare = (t) => fold(t.replace(/\$[^$]+\$/g, (m) => m.replace(LAYOUT, " ").replace(/[\\{}$]/g, "").replace(/\s+/g, " ")));

  function query(q) {
    const terms = fold(q).trim().split(/\s+/).filter(Boolean);
    if (!terms.length || fold(q).trim().length < 2) return [];
    const out = [];
    (window.SEARCH_INDEX || []).forEach(function (e, i) {
      // entry: [book, kind, title, href, text]
      if (!e.hay) { e.head = bare(e[2]); e.hay = e.head + " " + fold(e[1]) + " " + bare(e[4]); }
      let score = 0;
      for (const t of terms) {
        const at = e.hay.indexOf(t);
        if (at < 0) return;
        const h = e.head.indexOf(t);
        score += h < 0 ? 1 : (h === 0 || /[^a-z0-9]/.test(e.head[h - 1]) ? 12 : 6);
      }
      if (e.head.indexOf(fold(q).trim()) >= 0) score += 14;
      if (/^Chapter/.test(e[1])) score += 5;
      else if (/^(Section|Lab)/.test(e[1])) score += 3;
      out.push([score, i, e]);
    });
    out.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    return out;
  }
  function mark(text, q) {
    let html = esc(text).replace(/\uE000/g, "$"); // see build/site.mjs
    q.trim().split(/\s+/).filter((t) => t.length > 1).forEach(function (t) {
      html = html.replace(new RegExp("(" + esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![^<]*>)", "gi"), "<mark>$1</mark>");
    });
    return html;
  }

  const set = new Map(); // formulas already typeset for the results
  function found(text, q) {
    return text.split(/(\$[^$]+\$)/).map(function (p) {
      if (p[0] !== "$" || p.length < 3) return mark(p, q);
      if (!set.has(p)) set.set(p, window.katex ? katex.renderToString(p.slice(1, -1), { throwOnError: false, strict: false }) : esc(p.slice(1, -1)));
      return set.get(p);
    }).join("");
  }

  function initSearch() {
    let modal = null, input, results, foot, sel = 0, shown = [], returnTo = null;

    function build() {
      modal = document.createElement("div");
      modal.className = "modal";
      modal.id = "searchModal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "Search");
      modal.innerHTML = '<div class="modal-box"><div class="modal-top">' +
        '<input id="searchInput" type="search" placeholder="Search both books" aria-label="Search both books" autocomplete="off" spellcheck="false">' +
        '<button class="tool" type="button" data-search-close>Close</button></div>' +
        '<div class="modal-results" id="searchResults"></div>' +
        '<div class="keys"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span id="searchFoot" role="status"></span></div></div>';
      document.body.appendChild(modal);
      input = $("#searchInput", modal); results = $("#searchResults", modal); foot = $("#searchFoot", modal);
      input.addEventListener("input", function () { sel = 0; render(); });
      modal.addEventListener("click", function (e) {
        if (e.target === modal || e.target.closest("[data-search-close]") || e.target.closest(".sr")) close();
        const t = e.target.closest("[data-try]");
        if (t) { input.value = t.dataset.try; sel = 0; render(); input.focus(); }
      });
    }
    function render() {
      const q = input.value;
      if (q.trim().length < 2) {
        shown = [];
        foot.textContent = "";
        results.innerHTML = '<div class="modal-msg">Try <button type="button" data-try="eigenvalue">eigenvalue</button><button type="button" data-try="Schrödinger">Schrödinger</button><button type="button" data-try="Bayes">Bayes</button><button type="button" data-try="black hole">black hole</button></div>';
        return;
      }
      if (indexState !== 2) {
        results.innerHTML = '<div class="modal-msg">Loading the index…</div>';
        withIndex(render);
        return;
      }
      const all = query(q);
      shown = all.slice(0, 40).map((r) => r[2]);
      foot.textContent = all.length > 40 ? "First 40 of " + all.length : all.length + (all.length === 1 ? " result" : " results");
      results.innerHTML = shown.length ? shown.map(function (e, i) {
        return '<a class="sr ' + (e[0] === "p" ? "phys" : "math") + (i === sel ? " sel" : "") + '" href="' + esc(e[3]) + '">' +
          "<strong>" + found(e[2], q) + "</strong><em>" + (e[0] === "p" ? "Physics" : "Mathematics") + ", " + esc(e[1]) + "</em>" +
          (e[4] && !e[2].endsWith("…") && e[4] !== e[2] ? "<p>" + found(e[4], q) + "</p>" : "") + "</a>";
      }).join("") : '<div class="modal-msg">Nothing in either book matches “' + esc(q) + "”. Try a shorter word, or the name of the theorem.</div>";
      stickAll(results);
    }
    function open() {
      if (!modal) build();
      returnTo = document.activeElement;
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      withIndex(render);
      render();
      input.focus(); input.select();
    }
    function close() {
      if (!modal) return;
      modal.classList.remove("open");
      document.body.style.overflow = "";
      if (returnTo && returnTo.focus) returnTo.focus();
    }
    function move(d) {
      if (!shown.length) return;
      sel = (sel + d + shown.length) % shown.length;
      $$(".sr", results).forEach(function (el, i) {
        el.classList.toggle("sel", i === sel);
        if (i === sel) el.scrollIntoView({ block: "nearest" });
      });
    }
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-search-open]")) open();
    });
    document.addEventListener("keydown", function (e) {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); return; }
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(); return; }
      if (!modal || !modal.classList.contains("open")) return;
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") {
        const a = $$(".sr", results)[sel];
        if (a) { e.preventDefault(); close(); location.href = a.getAttribute("href"); }
      }
    });
  }

  /* ---------------------------------------- progress on any contents list */
  function initProgress() {
    const read = { math: store.get("mathematica:read", {}), phys: store.get("physica:read", {}) };
    $$("[data-book][data-ch]").forEach(function (a) {
      if (read[a.dataset.book][a.dataset.ch]) {
        a.classList.add("is-read");
        a.title = "You have read this chapter";
      }
    });
  }

  /* ---------------------------- Tab stays inside whatever dialog is open */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    const box = $(".modal.open, .lightbox.open, .tray.open");
    if (!box) return;
    const els = $$("a[href], button, input", box).filter((x) => !x.hidden && x.getBoundingClientRect().width);
    if (!els.length) return;
    const first = els[0], last = els[els.length - 1], at = document.activeElement;
    if (!box.contains(at) || (e.shiftKey ? at === first : at === last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  });

  function init() {
    initTheme();
    initMenu();
    initSearch();
    initProgress();
    renderMathIn(document);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => containWide(document));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  const api = { $, $$, esc, escapeHtml: esc, store, copy, toast, inlineTexHTML, renderMathIn, stickAll, containWide, openLightbox, closeLightbox };
  window.ESBF = api;
  window.Mathematica = api; // name used by the lab scripts
})();
