// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* =======================================================================
   The plotting kit behind both labs.

   An instrument is a plain object: some state, a list of controls, a draw
   function and a list of numbers to read off. LabKit builds the panel, keeps
   the canvas sharp, handles dragging, animation, tabs and links such as
   lab.html#fourier.
   ======================================================================= */
(function () {
  "use strict";
  const { $, $$, esc, inlineTexHTML, renderMathIn } = window.ESBF;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = (n) => getComputedStyle(document.body).getPropertyValue(n).trim();
  let P = null;
  function palette() {
    P = { bg: css("--plot-bg"), grid: css("--plot-grid"), axis: css("--plot-axis"), ink: css("--c1"), red: css("--c2"), blue: css("--c3"), green: css("--c4"), amber: css("--c5"), mute: css("--ink-2"), field: css("--field") };
    return P;
  }

  /* ----------------------------------------------------------- numbers */
  const minus = (s) => String(s).replace(/-/g, "−");
  // four significant figures, no trailing noise
  function num(v, d) {
    if (v == null || Number.isNaN(v)) return "undefined";
    if (!isFinite(v)) return v > 0 ? "∞" : "−∞";
    if (d != null) return minus(v.toFixed(d).replace(/^-(0(\.0+)?)$/, "$1"));
    const a = Math.abs(v);
    if (a < 1e-12) return "0";
    if (a >= 1e6 || a < 1e-4) {
      const e = Math.floor(Math.log10(a)), m = v / Math.pow(10, e);
      return minus(m.toFixed(2)) + " × 10" + String(e).replace(/[-0-9]/g, (c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);
    }
    const s = Number(v.toPrecision(4));
    return minus(a >= 10000 ? s.toLocaleString("en-US") : String(s));
  }
  function ticks(a, b, n) {
    const raw = (b - a) / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    const st = (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p, out = [];
    for (let k = Math.ceil(a / st - 1e-9); k * st <= b + st * 1e-9; k++) out.push(Math.abs(k * st) < st * 1e-9 ? 0 : k * st);
    const dec = Math.max(0, -Math.floor(Math.log10(st) + 1e-9));
    return out.map((v) => [v, num(v, dec)]);
  }

  /* ------------------------------------------------------------ canvas */
  const SANS = "Archivo, 'Helvetica Neue', Arial, sans-serif", SERIF = "NewCM, 'Latin Modern Roman', Georgia, serif";

  // Small math labels: letters italic, digits upright, _ and ^ with one
  // character or a {group}. "V_{eff}(r)", "λ_1", "10^3".
  function mathParts(s) {
    const out = [];
    const push = (t, lvl) => {
      const up = lvl && t.length > 2 && /^[a-z]+$/i.test(t);
      (t.match(/[a-zA-Zα-ωΑ-Ωħψϕℓ]+|[^a-zA-Zα-ωΑ-Ωħψϕℓ]+/g) || []).forEach((q) => out.push([q, lvl, !up && /[a-zA-Zα-ωψϕħℓ]/.test(q) && !/^(sin|cos|ln|log|exp|max|min)$/.test(q)]));
    };
    for (let i = 0; i < s.length;) {
      const c = s[i];
      if (c === "_" || c === "^") {
        const j = s[i + 1] === "{" ? s.indexOf("}", i) : i + 2;
        push(s[i + 1] === "{" ? s.slice(i + 2, j) : s[i + 1], c === "_" ? -1 : 1); i = s[i + 1] === "{" ? j + 1 : j;
      } else if (c === "{") { const j = s.indexOf("}", i); out.push([s.slice(i + 1, j), 0, false]); i = j + 1; } // {roman words}
      else { let j = i; while (j < s.length && !"_^{".includes(s[j])) j++; push(s.slice(i, j), 0); i = j; }
    }
    return out;
  }
  function mathText(ctx, s, x, y, o) {
    const z = o.size || 17, parts = mathParts(s);
    const font = (p) => (p[2] ? "italic " : "") + (p[1] ? z * 0.72 : z) + "px " + SERIF;
    let w = 0;
    parts.forEach((p) => { ctx.font = font(p); p[3] = ctx.measureText(p[0]).width + (p[1] ? 0.5 : 0); w += p[3]; });
    let q = o.align === "right" ? x - w : o.align === "center" ? x - w / 2 : x;
    if (o.within) q = Math.max(o.within[0], Math.min(o.within[1] - w, q));
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    if (o.halo !== false) { ctx.lineJoin = "round"; ctx.strokeStyle = P.bg; ctx.lineWidth = 5; let r = q; parts.forEach((p) => { ctx.font = font(p); ctx.strokeText(p[0], r, y - p[1] * z * (p[1] > 0 ? 0.36 : 0.2)); r += p[3]; }); }
    ctx.fillStyle = o.color || P.ink;
    parts.forEach((p) => { ctx.font = font(p); ctx.fillText(p[0], q, y - p[1] * z * (p[1] > 0 ? 0.36 : 0.2)); q += p[3]; });
    return w;
  }

  class Frame {
    constructor(g, o) {
      this.g = g; this.ctx = g.ctx;
      const narrow = g.w < 560, b = o.box || [0, 0, g.w, g.h];
      const L = o.l != null ? o.l : narrow ? 40 : 52, R = o.r != null ? o.r : narrow ? 14 : 24, T = o.t != null ? o.t : 36, B = o.b != null ? o.b : 44;
      this.x = b[0] + L; this.y = b[1] + T; this.w = Math.max(20, b[2] - L - R); this.h = Math.max(20, b[3] - T - B);
      let [x0, x1] = o.xr, [y0, y1] = o.yr;
      this.log = !!o.log; this.xlog = !!o.xlog;
      if (this.log) { y0 = Math.log10(y0); y1 = Math.log10(y1); }
      if (this.xlog) { x0 = Math.log10(x0); x1 = Math.log10(x1); }
      if (o.equal) { // same scale on both axes, centred
        const s = Math.min(this.w / (x1 - x0), this.h / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        x0 = cx - this.w / s / 2; x1 = cx + this.w / s / 2; y0 = cy - this.h / s / 2; y1 = cy + this.h / s / 2;
      }
      Object.assign(this, { x0, x1, y0, y1 });
      this.axes(o);
    }
    X(v) { return this.x + ((this.xlog ? Math.log10(v) : v) - this.x0) / (this.x1 - this.x0) * this.w; }
    Y(v) { return this.y + this.h - ((this.log ? Math.log10(v) : v) - this.y0) / (this.y1 - this.y0) * this.h; }
    ix(p) { const v = this.x0 + (p - this.x) / this.w * (this.x1 - this.x0); return this.xlog ? Math.pow(10, v) : v; }
    iy(p) { const v = this.y0 + (this.y + this.h - p) / this.h * (this.y1 - this.y0); return this.log ? Math.pow(10, v) : v; }
    axes(o) {
      const c = this.ctx, { x, y, w, h } = this, bare = o.bare;
      const dec = (a, b) => { const r = [], st = Math.max(1, Math.ceil((b - a) / 6)); for (let k = Math.ceil(a - 1e-9); k <= b + 1e-9; k += st) r.push([Math.pow(10, k), k]); return r; };
      const tx = this.xlog ? dec(this.x0, this.x1) : ticks(this.x0, this.x1, Math.max(2, Math.min(10, w / 74)));
      const ty = this.log ? dec(this.y0, this.y1) : ticks(this.y0, this.y1, Math.max(2, Math.min(9, h / 54)));
      this.tx = tx;
      if (!bare) {
        c.strokeStyle = P.grid; c.lineWidth = 1; c.beginPath();
        if (o.grid !== false) {
          tx.forEach(([v]) => { const q = Math.round(this.X(v)) + 0.5; c.moveTo(q, y); c.lineTo(q, y + h); });
          ty.forEach(([v]) => { const q = Math.round(this.Y(v)) + 0.5; c.moveTo(x, q); c.lineTo(x + w, q); });
        }
        c.stroke();
        c.strokeStyle = P.axis; c.beginPath();
        const ax = !this.log && this.y0 < 0 && this.y1 > 0 ? Math.round(this.Y(0)) + 0.5 : Math.round(y + h) + 0.5;
        const ay = !this.xlog && this.x0 < 0 && this.x1 > 0 ? Math.round(this.X(0)) + 0.5 : Math.round(x) + 0.5;
        c.moveTo(x, ax); c.lineTo(x + w, ax); c.moveTo(ay, y); c.lineTo(ay, y + h); c.stroke();
        c.fillStyle = P.mute; c.font = "440 13px " + SANS; c.textBaseline = "alphabetic";
        const lab = (t, q, r, al) => { if (typeof t === "number") mathText(c, "10^{" + num(t, 0) + "}", q, r, { size: 14, align: al, color: P.mute, halo: false }); else { c.font = "440 13px " + SANS; c.fillStyle = P.mute; c.textAlign = al; c.fillText(t, q, r); } };
        if (o.xt !== false) tx.forEach(([v, t]) => lab(t, this.X(v), y + h + 19, "center"));
        if (o.yt !== false) ty.forEach(([v, t]) => lab(t, x - 8, this.Y(v) + 4.5, "right"));
      }
      if (o.xl) mathText(c, o.xl, x + w, y + h + 38, { align: "right", size: 16, halo: false });
      if (o.yl) mathText(c, o.yl, x, y - 12, { size: 16, halo: false });
    }
    clip(f) { const c = this.ctx; c.save(); c.beginPath(); c.rect(this.x, this.y - 1, this.w, this.h + 2); c.clip(); f(); c.restore(); }
    pen(o) { const c = this.ctx; c.strokeStyle = o.color || P.ink; c.lineWidth = o.width || 2; c.globalAlpha = o.alpha == null ? 1 : o.alpha; c.setLineDash(o.dash || []); c.lineJoin = "round"; c.lineCap = o.dash ? "butt" : "round"; }
    unpen() { const c = this.ctx; c.globalAlpha = 1; c.setLineDash([]); }
    // points as [x, y]; a non-finite y lifts the pen
    path(pts, o = {}) {
      const c = this.ctx;
      this.clip(() => {
        this.pen(o); c.beginPath(); let on = false;
        const lim = 4 * this.h;
        for (const [a, b] of pts) {
          let q = this.Y(b); if (!isFinite(q) || !isFinite(a)) { on = false; continue; }
          q = Math.max(this.y - lim, Math.min(this.y + this.h + lim, q));
          if (on) c.lineTo(this.X(a), q); else { c.moveTo(this.X(a), q); on = true; }
        }
        if (o.close) c.closePath();
        if (o.fill) { c.fillStyle = o.fill; c.globalAlpha = o.fillAlpha == null ? 1 : o.fillAlpha; c.fill(); c.globalAlpha = o.alpha == null ? 1 : o.alpha; }
        if (o.width !== 0) c.stroke();
        this.unpen();
      });
    }
    // sample f across the frame; break the line at jumps such as tan's
    fn(f, o = {}) {
      const a = o.from != null ? o.from : this.ix(this.x), b = o.to != null ? o.to : this.ix(this.x + this.w), n = o.n || Math.ceil(this.w * 1.5), pts = [], span = this.y1 - this.y0;
      let py = NaN;
      for (let i = 0; i <= n; i++) {
        const x = this.xlog ? a * Math.pow(b / a, i / n) : a + (b - a) * i / n, y = f(x);
        if (!this.log && Math.abs(y - py) > span * 1.5 && (y > this.y1) !== (py > this.y1)) pts.push([x, NaN]);
        pts.push([x, y]); py = y;
      }
      this.path(pts, o); return pts;
    }
    under(f, a, b, o = {}) {
      const n = 260, pts = [[a, this.log ? Math.pow(10, this.y0) : 0]];
      for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); pts.push([x, isFinite(y) ? y : 0]); }
      pts.push([b, pts[0][1]]);
      this.path(pts, Object.assign({ width: 0, fill: P.field, fillAlpha: 0.5, close: true }, o));
    }
    seg(a, b, c, d, o = {}) { this.path([[a, b], [c, d]], o); }
    v(x, o) { this.seg(x, this.log ? Math.pow(10, this.y0) : this.y0, x, this.log ? Math.pow(10, this.y1) : this.y1, Object.assign({ width: 1.2, dash: [4, 4], color: P.axis }, o)); }
    hz(y, o) { this.seg(this.ix(this.x), y, this.ix(this.x + this.w), y, Object.assign({ width: 1.2, dash: [4, 4], color: P.axis }, o)); }
    rect(a, b, c, d, o = {}) { this.path([[a, b], [c, b], [c, d], [a, d]], Object.assign({ close: true, width: 1, fill: P.field, fillAlpha: 0.5 }, o)); }
    dot(a, b, o = {}) {
      const c = this.ctx, q = this.X(a), r = this.Y(b);
      if (!isFinite(q + r) || q < this.x - 9 || q > this.x + this.w + 9 || r < this.y - 9 || r > this.y + this.h + 9) return;
      c.beginPath(); c.arc(q, r, o.r || 5, 0, 7); c.fillStyle = o.open ? P.bg : o.color || P.ink; c.fill();
      c.lineWidth = o.open ? 2 : 1.5; c.strokeStyle = o.open ? o.color || P.ink : P.bg; c.stroke();
    }
    // something you can take hold of
    handle(a, b, o = {}) {
      const c = this.ctx; c.beginPath(); c.arc(this.X(a), this.Y(b), o.r || 8, 0, 7);
      c.fillStyle = P.field; c.fill(); c.lineWidth = 2; c.strokeStyle = P.ink; c.stroke();
    }
    arrow(a, b, c2, d, o = {}) {
      const c = this.ctx, X0 = this.X(a), Y0 = this.Y(b), X1 = this.X(c2), Y1 = this.Y(d), L = Math.hypot(X1 - X0, Y1 - Y0);
      if (L < 2) return;
      const t = Math.atan2(Y1 - Y0, X1 - X0), z = Math.min(12, L * 0.5);
      this.pen(o); c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1 - z * 0.7 * Math.cos(t), Y1 - z * 0.7 * Math.sin(t)); c.stroke(); this.unpen();
      c.fillStyle = o.color || P.ink; c.beginPath(); c.moveTo(X1, Y1);
      c.lineTo(X1 - z * Math.cos(t - 0.42), Y1 - z * Math.sin(t - 0.42)); c.lineTo(X1 - z * Math.cos(t + 0.42), Y1 - z * Math.sin(t + 0.42)); c.fill();
    }
    // label in data coordinates with a pixel offset, kept inside the frame
    label(s, a, b, o = {}) {
      const dx = o.dx || 0, dy = o.dy || 0; let q = this.X(a) + dx, r = this.Y(b) + dy;
      if (!isFinite(q + r)) return;
      r = Math.max(this.y + 14, Math.min(this.y + this.h - 6, r));
      mathText(this.ctx, s, q, r, Object.assign({ within: [this.x + 2, this.x + this.w] }, o));
    }
    // contour lines of z(x, y) by marching squares
    contour(z, levels, o = {}) {
      const st = o.step || 7, nx = Math.ceil(this.w / st) + 1, ny = Math.ceil(this.h / st) + 1, f = new Float64Array(nx * ny), c = this.ctx;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f[j * nx + i] = z(this.ix(this.x + i * st), this.iy(this.y + j * st));
      this.clip(() => levels.forEach((lv, k) => {
        this.pen(Object.assign({ width: 1 }, o, typeof o.style === "function" ? o.style(lv, k) : {})); c.beginPath();
        for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
          const q = j * nx + i, a = f[q] - lv, b = f[q + 1] - lv, d = f[q + nx] - lv, e = f[q + nx + 1] - lv, m = (a > 0) | (b > 0) << 1 | (e > 0) << 2 | (d > 0) << 3;
          if (!m || m === 15 || !isFinite(a + b + d + e)) continue;
          const X = this.x + i * st, Y = this.y + j * st, T = [X + st * a / (a - b), Y], R = [X + st, Y + st * b / (b - e)], B = [X + st * d / (d - e), Y + st], L = [X, Y + st * a / (a - d)];
          const s = (u, w) => { c.moveTo(u[0], u[1]); c.lineTo(w[0], w[1]); };
          if (m === 1 || m === 14) s(L, T); else if (m === 2 || m === 13) s(T, R); else if (m === 4 || m === 11) s(R, B); else if (m === 8 || m === 7) s(B, L);
          else if (m === 3 || m === 12) s(L, R); else if (m === 6 || m === 9) s(T, B); else if (m === 5) { s(L, T); s(R, B); } else { s(T, R); s(B, L); }
        }
        c.stroke(); this.unpen();
      }));
    }
  }

  /* ------------------------------------------------------------- panel */
  function build(d, root) {
    const s = d.state, pane = document.createElement("section");
    pane.className = "tabpane"; if (d.tall) pane.style.setProperty("--tall", d.tall); pane.id = "pane-" + d.id; pane.setAttribute("role", "tabpanel"); pane.setAttribute("aria-labelledby", "tab-" + d.id);
    pane.innerHTML = '<div class="lab-stage"><canvas tabindex="-1" role="img" aria-label="' + esc(d.alt) + '"></canvas><dl class="reads" aria-live="off"></dl></div><div class="controls"></div>';
    root.appendChild(pane);
    const cv = $("canvas", pane), box = $(".controls", pane), dl = $(".reads", pane), sync = [];
    const g = { ctx: cv.getContext("2d"), w: 0, h: 0 };
    const api = { state: s, draw, set(o) { Object.assign(s, o); changed(); }, play };
    let queued = false, active = false, playing = !!d.step && !still, last = 0, raf = 0;

    function changed(k) { if (d.change) d.change(s, k); rerun(); sync.forEach((f) => f()); draw(); }
    // instruments that run once to an end start over after any change; with
    // reduced motion they jump straight to the result
    function rerun() { if (!d.autoplay) return; if (still) d.step(s, 1e6); else play(true); }
    function draw() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
    function paint() {
      queued = false;
      if (!active) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      g.w = w; g.h = h; g.hot = [];
      const c = g.ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.setLineDash([]); c.fillStyle = P.bg; c.fillRect(0, 0, w, h);
      d.draw(g, s);
      reads(d.read ? d.read(s) : []);
    }
    function reads(rows) {
      while (dl.children.length > rows.length) dl.lastChild.remove();
      rows.forEach(([t, v], i) => {
        let e = dl.children[i];
        if (!e) { e = document.createElement("div"); e.innerHTML = "<dt></dt><dd></dd>"; dl.appendChild(e); }
        if (e.dataset.t !== t) { e.dataset.t = t; e.firstChild.innerHTML = inlineTexHTML(t); renderMathIn(e); }
        if (e.lastChild.textContent !== v) e.lastChild.textContent = v;
      });
    }
    function loop(t) {
      raf = 0;
      if (!active || !playing) return;
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (!document.hidden) { if (d.step(s, dt) === false) { play(false); draw(); return; } draw(); }
      raf = requestAnimationFrame(loop);
    }
    function play(on) { playing = on; last = 0; sync.forEach((f) => f()); if (on && !raf) raf = requestAnimationFrame(loop); }

    (d.controls || []).forEach(function (k, n) {
      const e = document.createElement("div"), id = d.id + "-c" + n; e.className = "ctrl";
      if (k.when) sync.push(() => { e.hidden = !k.when(s); });
      const head = k.label ? inlineTexHTML(k.label) : "";
      if (k.type === "range") {
        e.innerHTML = '<label for="' + id + '"><span>' + head + '</span><output class="val"></output></label><input type="range" id="' + id + '" min="' + k.min + '" max="' + k.max + '" step="' + k.step + '">';
        const inp = $("input", e), out = $("output", e);
        inp.addEventListener("input", () => { s[k.key] = +inp.value; changed(k.key); });
        sync.push(() => { if (typeof k.max === "function") inp.max = k.max(s); if (+inp.value !== s[k.key]) inp.value = s[k.key]; const t = k.show ? k.show(s[k.key], s) : num(s[k.key]); if (out.textContent !== t) out.textContent = t; inp.setAttribute("aria-valuetext", t); });
      } else if (k.type === "choice") {
        e.innerHTML = '<span class="ctrl-h" id="' + id + '">' + head + '</span><div class="seg" role="radiogroup" aria-labelledby="' + id + '">' + k.options.map(([v, t]) => '<button class="chip" type="button" role="radio" data-v="' + esc(v) + '">' + inlineTexHTML(t) + "</button>").join("") + "</div>";
        $$("button", e).forEach((b, i) => b.addEventListener("click", () => { s[k.key] = k.options[i][0]; changed(k.key); }));
        sync.push(() => $$("button", e).forEach((b, i) => { const on = s[k.key] === k.options[i][0]; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); }));
      } else if (k.type === "toggles") {
        e.innerHTML = (head ? '<span class="ctrl-h">' + head + "</span>" : "") + k.options.map(([v, t]) => '<label class="tick"><input type="checkbox" data-v="' + v + '"><span>' + inlineTexHTML(t) + "</span></label>").join("");
        $$("input", e).forEach((b) => { b.addEventListener("change", () => { s[b.dataset.v] = b.checked; changed(b.dataset.v); }); sync.push(() => { b.checked = !!s[b.dataset.v]; }); });
      } else if (k.type === "text") {
        e.innerHTML = '<label for="' + id + '"><span>' + head + '</span></label><input type="text" id="' + id + '" spellcheck="false" autocomplete="off" autocapitalize="off">' + (k.presets ? '<div class="presets">' + k.presets.map((p) => '<button class="preset-btn" type="button">' + inlineTexHTML(p[0]) + "</button>").join("") + "</div>" : "") + '<div class="hint" role="status"></div>';
        const inp = $("input", e), hint = $(".hint", e);
        inp.addEventListener("input", () => { s[k.key] = inp.value; changed(k.key); });
        $$(".preset-btn", e).forEach((b, i) => b.addEventListener("click", () => { Object.assign(s, k.presets[i][1]); changed(k.key); }));
        sync.push(() => { if (inp.value !== s[k.key]) inp.value = s[k.key]; const h = k.hint ? k.hint(s) : ""; inp.classList.toggle("invalid", !!(k.bad && k.bad(s))); inp.setAttribute("aria-invalid", !!(k.bad && k.bad(s))); if (hint.dataset.t !== h) { hint.dataset.t = h; hint.innerHTML = inlineTexHTML(h); renderMathIn(hint); } });
      } else if (k.type === "numbers") { // a small grid of number fields, e.g. a matrix
        e.innerHTML = '<span class="ctrl-h">' + head + '</span><div class="nums' + (k.matrix ? " is-matrix" : "") + '" style="grid-template-columns:repeat(' + k.cols + ',minmax(0,1fr))">' + k.keys.map((q) => '<input type="text" inputmode="decimal" data-v="' + q[0] + '" aria-label="' + esc(q[1]) + '">').join("") + "</div>" + (k.presets ? '<div class="presets">' + k.presets.map((p) => '<button class="preset-btn" type="button">' + inlineTexHTML(p[0]) + "</button>").join("") + "</div>" : "");
        $$("input", e).forEach((b) => {
          b.addEventListener("input", () => { const v = parseFloat(b.value.replace("−", "-")); b.classList.toggle("invalid", !isFinite(v)); if (isFinite(v)) { s[b.dataset.v] = v; changed(b.dataset.v); } });
          b.addEventListener("blur", () => { b.classList.remove("invalid"); b.value = +s[b.dataset.v].toFixed(3); });
          sync.push(() => { if (document.activeElement !== b) b.value = +s[b.dataset.v].toFixed(3); });
        });
        $$(".preset-btn", e).forEach((b, i) => b.addEventListener("click", () => { Object.assign(s, k.presets[i][1]); changed(); }));
      } else if (k.type === "buttons") {
        e.className = "ctrl btns";
        e.innerHTML = k.options.map((o, i) => '<button class="btn' + (i ? " is-quiet" : "") + '" type="button">' + o[0] + "</button>").join("");
        $$("button", e).forEach((b, i) => { const act = k.options[i][1]; b.addEventListener("click", () => { if (act !== "toggle") act(s, api); else if (!playing && d.done && d.done(s)) changed(); else play(!playing); }); if (act === "toggle") sync.push(() => { b.textContent = playing ? "Pause" : k.options[i][2] || "Play"; }); });
      }
      box.appendChild(e);
    });
    if (d.note) { // text, or a function of the state giving [text, link text, link]
      const n = document.createElement("p"); n.className = "lab-note"; box.appendChild(n);
      sync.push(() => { const v = typeof d.note === "function" ? d.note(s) : [d.note].concat(d.read_in || []); if (n.dataset.t !== v[0]) { n.dataset.t = v[0]; n.innerHTML = inlineTexHTML(v[0]) + (v[2] ? ' <a href="' + v[2] + '">' + esc(v[1]) + "</a>" : ""); renderMathIn(n); } });
    }
    renderMathIn(box);

    /* Dragging. draw() fills g.hot with handles {x, y, set(px, py)}; g.scrub
       takes the pointer anywhere. Touches that miss both still scroll. */
    let grab = null, held = false;
    const at = (e) => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [t.clientX - r.left, t.clientY - r.top]; };
    const near = (q, far) => { let b = null, bd = far; (g.hot || []).forEach((h) => { const v = Math.hypot(h.x - q[0], h.y - q[1]); if (v < bd) { bd = v; b = h; } }); return b; };
    if (d.scrub) cv.style.touchAction = "pan-y";
    cv.addEventListener("touchstart", (e) => { if (near(at(e), 34)) e.preventDefault(); }, { passive: false });
    cv.addEventListener("pointerdown", (e) => {
      const q = at(e), h = near(q, e.pointerType === "touch" ? 34 : 24);
      grab = h ? h.set : d.scrub ? (x, y) => d.scrub(s, x, y, g) : null;
      held = !!grab; if (!grab) return;
      cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; grab(q[0], q[1], e); changed(); if (e.cancelable) e.preventDefault();
    });
    cv.addEventListener("pointermove", (e) => {
      const q = at(e);
      if (grab) { grab(q[0], q[1], e); changed(); return; }
      cv.style.cursor = near(q, 24) ? "grab" : d.scrub ? "ew-resize" : d.click ? "crosshair" : "default";
      if (d.hover) { d.hover(s, q[0], q[1], g); draw(); }
    });
    if (d.click) cv.addEventListener("click", (e) => { if (held) return; const q = at(e); d.click(s, q[0], q[1], g); changed(); });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { grab = null; cv.style.cursor = ""; }));
    if (d.leave) cv.addEventListener("pointerleave", () => { d.leave(s); draw(); });
    new ResizeObserver(draw).observe(cv);

    if (d.change) d.change(s);
    if (still && d.autoplay) d.step(s, 1e6);
    sync.forEach((f) => f());
    return { d, pane, draw, show(on) { active = on; pane.classList.toggle("on", on); if (on) { draw(); if (playing) play(true); } } };
  }

  /* -------------------------------------------------------------- tabs */
  function mount(list) {
    palette();
    const bar = $("#labTabs"), root = $("#lab");
    bar.innerHTML = list.map((d) => '<a class="tab" role="tab" id="tab-' + d.id + '" href="#' + d.id + '" aria-controls="pane-' + d.id + '">' + esc(d.name) + "</a>").join("");
    const made = {}, by = (id) => list.find((d) => d.id === id);
    let cur = null;
    function open(id) {
      const d = by(id) || list[0];
      if (cur && cur.d === d) return;
      if (cur) cur.show(false);
      cur = made[d.id] || (made[d.id] = build(d, root));
      cur.show(true);
      $$(".tab", bar).forEach((t) => { const on = t.id === "tab-" + d.id; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on) bar.scrollLeft = t.offsetLeft - bar.clientWidth / 2 + t.offsetWidth / 2; });
    }
    bar.addEventListener("click", (e) => { const t = e.target.closest(".tab"); if (t) { e.preventDefault(); history.replaceState(null, "", t.getAttribute("href")); open(t.id.slice(4)); } });
    bar.addEventListener("keydown", (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return;
      const i = (list.indexOf(cur.d) + k + list.length) % list.length; e.preventDefault(); history.replaceState(null, "", "#" + list[i].id); open(list[i].id); $("#tab-" + list[i].id).focus();
    });
    window.addEventListener("hashchange", () => open(location.hash.slice(1)));
    document.addEventListener("themechange", () => { palette(); if (cur) cur.draw(); });
    if (document.fonts && document.fonts.load) Promise.all(["16px NewCM", "italic 16px NewCM", "16px Archivo"].map((f) => document.fonts.load(f))).then(() => cur && cur.draw());
    open(location.hash.slice(1));
  }

  window.LabKit = { mount, num, minus, frame: (g, o) => new Frame(g, o), get P() { return P; }, mathText };
})();
