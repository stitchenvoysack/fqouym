// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
/* The eight instruments of the mathematics lab. See lab-kit.js. */
(function () {
  "use strict";
  const K = window.LabKit, E = window.Expr, num = K.num, F = K.frame;
  const wide = (g) => g.w >= 720;

  /* ----------------------------------------------------------- helpers */
  function normCdf(z) { // Hart-style erfc, good to about 1e-7
    const t = 1 / (1 + 0.5 * Math.abs(z) / Math.SQRT2), x = Math.abs(z) / Math.SQRT2;
    const r = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return z >= 0 ? 1 - r / 2 : r / 2;
  }
  const normPdf = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  // a seeded generator, so that dragging a slider does not reshuffle the noise
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  function parseInto(s, src, out) { try { const a = E.parse(s[src]); E.evaluate(a, 1); s[out] = a; s.err = ""; return true; } catch (e) { s.err = e.message; return false; } }

  /* =================================================== function plotter */
  const plot = {
    id: "plot", name: "Function plotter", alt: "Graph of a function with its derivative and a tangent line",
    state: { src: "sin(x) + 0.25x", R: 10, x0: 1.5, tangent: true, deriv: true, area: false },
    note: "Drag across the plot to move the point. The derivative is found symbolically, not by differences.",
    read_in: ["Chapter 6 explains why it works.", "reader.html#ch6"],
    controls: [
      { type: "text", key: "src", label: "$f(x)$", bad: (s) => !!s.err, hint: (s) => s.err ? s.err : "$f'(x)=" + E.toTeX(s.d) + "$",
        presets: [["$\\sin x+\\frac x4$", { src: "sin(x) + 0.25x", R: 10, x0: 1.5 }], ["$e^{-x^2/4}\\cos 2x$", { src: "exp(-x^2/4) cos(2x)", R: 6, x0: 0.6 }], ["$\\frac{x^3}8-x$", { src: "x^3/8 - x", R: 5, x0: -1.6 }], ["$\\frac{\\sin x}x$", { src: "sin(x)/x", R: 16, x0: 4.5 }], ["$\\arctan x$", { src: "atan(x)", R: 6, x0: 1 }]] },
      { type: "range", key: "R", label: "Window", min: 1, max: 24, step: 1, show: (v) => "−" + v + " to " + v },
      { type: "range", key: "x0", label: "Point $x_0$", min: -24, max: 24, step: 0.05, show: (v) => num(v, 2) },
      { type: "toggles", label: "Show", options: [["tangent", "Tangent line"], ["deriv", "Derivative $f'$"], ["area", "Area from $0$ to $x_0$"]] }
    ],
    change(s) {
      if (s.src !== s.was) { s.was = s.src; if (parseInto(s, "src", "ast")) s.d = E.differentiate(s.ast); }
      s.x0 = Math.max(-s.R, Math.min(s.R, s.x0));
    },
    scrub(s, px) { if (s.f) s.x0 = Math.round(s.f.ix(px) * 50) / 50; },
    draw(g, s) {
      const P = K.P, f = (x) => E.evaluate(s.ast, x), d = (x) => E.evaluate(s.d, x), R = s.R;
      // choose a height that shows the curve but ignores runaway values
      const ys = []; for (let i = 0; i <= 400; i++) { const x = -R + 2 * R * i / 400; ys.push(f(x)); if (s.deriv) ys.push(d(x)); }
      const v = ys.filter(isFinite).sort((a, b) => a - b), q = (t) => v[Math.floor(t * (v.length - 1))] || 0;
      let lo = Math.min(0, q(0)), hi = Math.max(0, q(1));
      const a = q(0.06), b = q(0.94), w = Math.max(b - a, 1e-3); lo = Math.max(lo, a - 1.6 * w); hi = Math.min(hi, b + 1.6 * w);
      const m = Math.max(0.12 * (hi - lo), 0.2), c = F(g, { xr: [-R, R], yr: [lo - m, hi + m], xl: "x", yl: "y" });
      s.f = c;
      if (s.area) { c.under(f, 0, s.x0); }
      if (s.deriv) { c.fn(d, { color: P.blue, width: 1.7 }); }
      c.fn(f, { width: 2.6 });
      const y0 = f(s.x0), k = d(s.x0);
      c.v(s.x0);
      if (s.tangent && isFinite(k)) c.seg(-9 * R, y0 + k * (-9 * R - s.x0), 9 * R, y0 + k * (9 * R - s.x0), { color: P.red, width: 1.7 });
      if (s.deriv && isFinite(k)) c.dot(s.x0, k, { color: P.blue, r: 4.5 });
      if (isFinite(y0)) c.handle(s.x0, y0);
      // name each curve where it is clear of the other
      const spot = (fn, other, t) => { let best = t[0], bd = -1; t.forEach((x) => { const e = Math.min(Math.abs(c.Y(fn(x)) - c.Y(other(x))), 60) - (Math.abs(x - s.x0) < 0.12 * R ? 40 : 0) - (c.Y(fn(x)) < c.y + 26 || c.Y(fn(x)) > c.y + c.h - 20 ? 60 : 0); if (e > bd) { bd = e; best = x; } }); return best; };
      const xs = [-0.86, -0.7, -0.5, 0.55, 0.72, 0.88].map((t) => t * R), xf = spot(f, d, xs), xd = spot(d, f, xs.filter((x) => x !== xf));
      c.label("f", xf, f(xf), { dy: -11, dx: 5, size: 20 });
      if (s.deriv) c.label("f′", xd, d(xd), { dy: -11, dx: 5, size: 20, color: P.blue });
    },
    read(s) {
      const f = (x) => E.evaluate(s.ast, x), n = 800, h = s.x0 / n; let I = 0;
      for (let i = 0; i <= n; i++) { const y = f(i * h); I += (isFinite(y) ? y : f(i * h + 1e-9)) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); }
      return [["$x_0$", num(s.x0, 2)], ["$f(x_0)$", num(f(s.x0))], ["$f'(x_0)$", num(E.evaluate(s.d, s.x0))], ["$\\int_0^{x_0}\\!f\\,dx$", num(I * h / 3)]];
    }
  };

  /* ====================================================== Riemann sums */
  const RULE = { left: "Left", right: "Right", mid: "Midpoint", trap: "Trapezium", simp: "Simpson" };
  function quad(f, a, b, n, rule) {
    const h = (b - a) / n; let S = 0;
    if (rule === "simp") { for (let i = 0; i <= n; i++) S += f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return S * h / 3; }
    if (rule === "trap") { for (let i = 0; i <= n; i++) S += f(a + i * h) * (i === 0 || i === n ? 0.5 : 1); return S * h; }
    const o = { left: 0, right: 1, mid: 0.5 }[rule]; for (let i = 0; i < n; i++) S += f(a + (i + o) * h); return S * h;
  }
  const riemann = {
    id: "riemann", tall: 1.5, name: "Riemann sums", alt: "Rectangles approximating the area under a curve, and the error against the number of strips",
    state: { src: "sin(x) + 1.2", a: 0, b: 5, n: 10, rule: "left" },
    note: "On the right, both scales are logarithmic, so an error proportional to $n^{-p}$ is a line of slope $-p$. Halving the strip width halves the left-hand error, quarters the midpoint error and divides Simpson’s by sixteen.",
    read_in: ["More in chapter 7.", "reader.html#ch7"],
    controls: [
      { type: "text", key: "src", label: "$f(x)$", bad: (s) => !!s.err, hint: (s) => s.err || (s.b <= s.a ? "The interval needs a < b." : ""),
        presets: [["$\\sin x+1.2$", { src: "sin(x) + 1.2", a: 0, b: 5 }], ["$e^{-x^2}$", { src: "exp(-x^2)", a: -1, b: 2 }], ["$x^2$", { src: "x^2", a: 0, b: 3 }], ["$\\sqrt x$", { src: "sqrt(x)", a: 0, b: 4 }]] },
      { type: "numbers", label: "Interval $[a,b]$", cols: 2, keys: [["a", "a"], ["b", "b"]] },
      { type: "choice", key: "rule", label: "Rule", options: Object.entries(RULE) },
      { type: "range", key: "n", label: "Strips $n$", min: 2, max: 100, step: 2 }
    ],
    change(s) { if (s.src !== s.was) { s.was = s.src; parseInto(s, "src", "ast"); } },
    draw(g, s) {
      const P = K.P, f = (x) => { const y = E.evaluate(s.ast, x); return isFinite(y) ? y : 0; }, { a, n } = s, b = s.b > s.a ? s.b : s.a + 1, two = wide(g);
      let lo = 0, hi = 0; for (let i = 0; i <= 200; i++) { const y = f(a + (b - a) * i / 200); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const m = 0.1 * (hi - lo) + 1e-3, W = two ? g.w * 0.62 : g.w, H = two ? g.h : g.h * 0.6;
      const c = F(g, { box: [0, 0, W, H], xr: [a - 0.03 * (b - a), b + 0.03 * (b - a)], yr: [lo < 0 ? lo - m : 0, hi + m], xl: "x", yl: "y" });
      const h = (b - a) / n, o = { left: 0, right: 1, mid: 0.5 }[s.rule], st = { color: P.ink, width: n > 60 ? 0.5 : 0.9, fillAlpha: 0.6 };
      for (let i = 0; i < n; i++) {
        const x = a + i * h;
        if (o != null) { const y = f(x + o * h); c.rect(x, 0, x + h, y, st); if (n <= 30) c.dot(x + o * h, y, { r: 3 }); }
        else if (s.rule === "trap") c.path([[x, 0], [x, f(x)], [x + h, f(x + h)], [x + h, 0]], Object.assign({ close: true, fill: P.field }, st));
        else if (i % 2 === 0) { // the parabola through three points
          const y0 = f(x), y1 = f(x + h), y2 = f(x + 2 * h), pts = [[x, 0]];
          for (let k = 0; k <= 24; k++) { const t = k / 12; pts.push([x + t * h, y0 * (t - 1) * (t - 2) / 2 - y1 * t * (t - 2) + y2 * t * (t - 1) / 2]); }
          pts.push([x + 2 * h, 0]); c.path(pts, Object.assign({ close: true, fill: P.field }, st));
        }
      }
      c.fn(f, { from: a, to: b, width: 2.6 });
      const I = quad(f, a, b, 4000, "simp"), e = F(g, { box: two ? [W, 0, g.w - W, g.h] : [0, H, g.w, g.h - H], xr: [2, 200], yr: [1e-10, 10], log: true, xlog: true, xl: "n", yl: "{error}", l: 50 });
      const col = { left: P.ink, right: P.ink, mid: P.red, trap: P.red, simp: P.blue };
      ["left", "mid", "simp"].forEach((r) => {
        const use = r === "left" && (s.rule === "right") ? "right" : r === "mid" && s.rule === "trap" ? "trap" : r, pts = [];
        for (let k = 2; k <= 200; k += k < 20 ? 2 : 6) pts.push([k, Math.max(1e-12, Math.abs(quad(f, a, b, k, use) - I))]);
        e.path(pts, { color: col[r], width: s.rule === use ? 2.6 : 1.3 });
        const p = pts[Math.floor(pts.length * 0.42)]; e.label("{" + RULE[use] + "}", p[0], p[1], { dy: -9, size: 15, color: col[r] });
      });
      e.handle(n, Math.max(1e-10, Math.abs(quad(f, a, b, n, s.rule) - I)), { r: 6 });
    },
    read(s) {
      const f = (x) => { const y = E.evaluate(s.ast, x); return isFinite(y) ? y : 0; }, b = s.b > s.a ? s.b : s.a + 1, S = quad(f, s.a, b, s.n, s.rule), I = quad(f, s.a, b, 4000, "simp");
      return [["$\\Delta x$", num((b - s.a) / s.n)], ["Sum $S_n$", num(S, 5)], ["$\\int_a^b f\\,dx$", num(I, 5)], ["$|S_n-I|$", num(Math.abs(S - I))]];
    }
  };

  /* ================================================== gradient descent */
  const SURF = {
    bowl: { f: (x, y) => 0.5 * (x * x + 6 * y * y), d: (x, y) => [x, 6 * y], start: [-2.6, 1.7], lr: -1.0, lv: [0.15, 0.6, 1.4, 2.6, 4.4, 7, 10.5, 15, 21, 28, 36, 45], min: [0, 0], rate: 12, tex: "\\tfrac12x^2+3y^2" },
    rosen: { f: (x, y) => (1 - x) ** 2 + 10 * (y - x * x) ** 2, d: (x, y) => [-2 * (1 - x) - 40 * x * (y - x * x), 20 * (y - x * x)], start: [-1.5, -0.6], lr: -2.2, lv: [0.05, 0.3, 1, 2.6, 6, 13, 28, 60, 120], min: [1, 1], rate: 60, tex: "(1-x)^2+10(y-x^2)^2" },
    saddle: { f: (x, y) => 0.5 * (x * x - y * y), d: (x, y) => [x, -y], start: [-2.5, 0.02], lr: -1.0, lv: [-3.4, -2, -1, -0.35, 0, 0.35, 1, 2, 3.4], rate: 12, tex: "\\tfrac12(x^2-y^2)" }
  };
  const OPT = [["{SGD}", "ink"], ["{Momentum}", "red"], ["{Adam}", "blue"]];
  function restart(s) { const [x, y] = s.at; s.runs = OPT.map(() => ({ x, y, vx: 0, vy: 0, sx: 0, sy: 0, path: [[x, y]], loss: [SURF[s.surf].f(x, y)], out: false })); s.k = 0; s.t = 0; }
  const descent = {
    id: "descent", tall: 1.6, name: "Gradient descent", alt: "Contour map with the paths of three optimizers, and loss against step",
    state: { surf: "bowl", lr: -1, beta: 0.9, at: [-2.6, 1.7] },
    note: "Click the map to start from there. All three methods take the same number of steps with the same learning rate.",
    read_in: ["Chapter 16 has the convergence proofs.", "reader.html#ch16"],
    controls: [
      { type: "choice", key: "surf", label: "Surface", options: [["bowl", "Long bowl"], ["rosen", "Curved valley"], ["saddle", "Saddle"]] },
      { type: "range", key: "lr", label: "Learning rate $\\eta$", min: -3, max: 0, step: 0.05, show: (v) => num(Math.pow(10, v)) },
      { type: "range", key: "beta", label: "Momentum $\\beta$", min: 0, max: 0.98, step: 0.02, show: (v) => num(v, 2) },
      { type: "buttons", options: [["Pause", "toggle", "Run"], ["Restart", (s, a) => a.set({})]] }
    ],
    autoplay: true, done: (s) => s.k >= 600 || s.runs.every((r) => r.out),
    change(s, k) { if (k === "surf" || !s.runs) { s.at = SURF[s.surf].start.slice(); s.lr = SURF[s.surf].lr; } restart(s); },
    click(s, px, py) { if (s.f && px < s.f.x + s.f.w && py < s.f.y + s.f.h) s.at = [s.f.ix(px), s.f.iy(py)]; },
    step(s, dt) {
      const S = SURF[s.surf], lr = Math.pow(10, s.lr); s.t += dt * S.rate;
      while (s.t >= 1 && s.k < 600) {
        s.t--; s.k++;
        s.runs.forEach((r, i) => {
          if (r.out) return;
          const [gx, gy] = S.d(r.x, r.y);
          if (i === 0) { r.x -= lr * gx; r.y -= lr * gy; }
          else if (i === 1) { r.vx = s.beta * r.vx - lr * gx; r.vy = s.beta * r.vy - lr * gy; r.x += r.vx; r.y += r.vy; }
          else { const a = 0.9, b = 0.999, u = 1 - a ** s.k, v = 1 - b ** s.k; r.vx = a * r.vx + (1 - a) * gx; r.vy = a * r.vy + (1 - a) * gy; r.sx = b * r.sx + (1 - b) * gx * gx; r.sy = b * r.sy + (1 - b) * gy * gy; r.x -= lr * r.vx / u / (Math.sqrt(r.sx / v) + 1e-8); r.y -= lr * r.vy / u / (Math.sqrt(r.sy / v) + 1e-8); }
          if (Math.hypot(r.x, r.y) > 12) r.out = true;
          r.path.push([r.x, r.y]); r.loss.push(S.f(r.x, r.y));
        });
      }
      return s.k < 600 && s.runs.some((r) => !r.out);
    },
    draw(g, s) {
      const P = K.P, S = SURF[s.surf], two = wide(g), W = two ? g.w * 0.6 : g.w, H = two ? g.h : g.h * 0.64;
      const c = F(g, { box: [0, 0, W, H], xr: [-3, 3], yr: [-2.3, 2.3], equal: true, grid: false, xl: "x", yl: "y" }); s.f = c;
      c.contour(S.f, S.lv, { color: P.ink, alpha: 0.42, width: 1, step: 6 });
      if (S.min) { const [x, y] = S.min; c.seg(x - 0.09, y - 0.09, x + 0.09, y + 0.09, { width: 2 }); c.seg(x - 0.09, y + 0.09, x + 0.09, y - 0.09, { width: 2 }); }
      s.runs.forEach((r, i) => c.path(r.path, { color: P[OPT[i][1]], width: 2.2 }));
      s.runs.forEach((r, i) => c.dot(r.x, r.y, { color: P[OPT[i][1]], r: 5.5 }));
      c.handle(s.at[0], s.at[1], { r: 6 });
      const n = Math.max(40, s.k), all = s.runs.flatMap((r) => r.loss), log = s.surf !== "saddle";
      const e = F(g, { box: two ? [W, 0, g.w - W, g.h] : [0, H, g.w, g.h - H], xr: [0, n], yr: log ? [1e-8, Math.max(10, Math.min(1e3, Math.max(...all)) * 2)] : [-6, 4], log, xl: "{step}", yl: "{loss}", l: 50, r: 30 });
      s.runs.forEach((r, i) => { e.path(r.loss.map((v, k) => [k, log ? Math.max(v, 1e-12) : v]), { color: P[OPT[i][1]], width: 2 }); });
      let w = e.x + e.w; [2, 1, 0].forEach((i) => { w -= K.mathText(g.ctx, OPT[i][0], w, e.y - 12, { size: 15, align: "right", color: P[OPT[i][1]], halo: false }) + 12; });
    },
    read: (s) => [["Steps", String(s.k)]].concat(s.runs.map((r, i) => [OPT[i][0].slice(1, -1), r.out ? "diverged" : num(r.loss[r.loss.length - 1])]))
  };

  /* ===================================================== Black–Scholes */
  function bs(S, k, T, v, r, call) {
    const q = v * Math.sqrt(T), d1 = (Math.log(S / k) + (r + v * v / 2) * T) / q, d2 = d1 - q, D = Math.exp(-r * T), z = call ? 1 : -1;
    return { d1, d2, price: z * (S * normCdf(z * d1) - k * D * normCdf(z * d2)), delta: call ? normCdf(d1) : normCdf(d1) - 1, gamma: normPdf(d1) / (S * q), vega: S * normPdf(d1) * Math.sqrt(T) / 100, theta: (-S * normPdf(d1) * v / (2 * Math.sqrt(T)) - z * r * k * D * normCdf(z * d2)) / 365 };
  }
  const option = {
    id: "option", tall: 1.4, name: "Black–Scholes", alt: "Option price and delta against the share price",
    state: { type: "call", S: 100, K: 100, vol: 0.25, T: 1, r: 0.05 },
    note: "Drag along the plot to move the share price. The dashed line is what the option pays at expiry; the gap between the two is the value of waiting.",
    read_in: ["Derived in chapter 17.", "reader.html#ch17"],
    controls: [
      { type: "choice", key: "type", label: "Option", options: [["call", "Call"], ["put", "Put"]] },
      { type: "range", key: "S", label: "Share price $S$", min: 40, max: 180, step: 1 },
      { type: "range", key: "K", label: "Strike $K$", min: 60, max: 150, step: 1 },
      { type: "range", key: "vol", label: "Volatility $\\sigma$", min: 0.05, max: 0.9, step: 0.01, show: (v) => num(v * 100, 0) + "%" },
      { type: "range", key: "T", label: "Time to expiry $T$", min: 0.02, max: 3, step: 0.02, show: (v) => num(v, 2) + " years" },
      { type: "range", key: "r", label: "Interest rate $r$", min: 0, max: 0.12, step: 0.005, show: (v) => num(v * 100, 1) + "%" }
    ],
    scrub(s, px) { if (s.f) s.S = Math.max(40, Math.min(180, Math.round(s.f.ix(px)))); },
    draw(g, s) {
      const P = K.P, call = s.type === "call", val = (x) => bs(x, s.K, s.T, s.vol, s.r, call), H = g.h * 0.66;
      const top = call ? Math.max(20, 180 - s.K * 0.95) : Math.max(20, s.K - 36), c = F(g, { box: [0, 0, g.w, H], xr: [40, 180], yr: [0, top], yl: call ? "{Call price} C" : "{Put price} P", xt: false, b: 14 }); s.f = c;
      const pay = (x) => Math.max(0, call ? x - s.K : s.K - x), pts = [];
      for (let x = 40; x <= 180; x++) pts.push([x, val(x).price]);
      c.path(pts.concat(Array.from({ length: 141 }, (_, i) => [180 - i, pay(180 - i)])), { fill: P.field, fillAlpha: 0.5, close: true, width: 0 });
      c.fn(pay, { width: 1.6, dash: [6, 5] }); c.path(pts, { width: 2.6 }); c.v(s.S); c.v(s.K, { dash: [2, 5] });
      c.label("K", s.K, 0, { dx: 7, dy: -8 });
      const xl = call ? 150 : 62; c.label("{today}", xl, val(xl).price, { dy: -12, dx: call ? -8 : 8, align: call ? "right" : "left", size: 16 }); c.label("{at expiry}", xl, pay(xl), { dy: 20, dx: call ? 14 : -14, align: call ? "left" : "right", size: 16 });
      c.handle(s.S, val(s.S).price);
      const e = F(g, { box: [0, H, g.w, g.h - H], xr: [40, 180], yr: call ? [0, 1.05] : [-1.05, 0], xl: "{Share price} S", yl: "{Delta,} ∂V/∂S", t: 28 });
      e.fn((x) => val(x).delta, { color: P.red, width: 2.2 }); e.v(s.S); e.dot(s.S, val(s.S).delta, { color: P.red });
    },
    read(s) { const v = bs(s.S, s.K, s.T, s.vol, s.r, s.type === "call"); return [[s.type === "call" ? "Price $C$" : "Price $P$", num(v.price, 3)], ["Delta $\\Delta$", num(v.delta, 3)], ["Gamma $\\Gamma$", num(v.gamma, 4)], ["Vega, per 1%", num(v.vega, 3)], ["Theta, per day", num(v.theta, 4)]]; }
  };

  /* ============================================== central limit theorem */
  const lgam = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
  const DIST = {
    uniform: { name: "Uniform", mu: 0.5, sd: Math.sqrt(1 / 12), xr: [-0.3, 1.3], draw: (r) => r(), pdf: (x) => x >= 0 && x <= 1 ? 1 : 0 },
    exp: { name: "Exponential", mu: 1, sd: 1, xr: [-0.4, 5], draw: (r) => -Math.log(1 - r()), pdf: (x) => x < 0 ? 0 : Math.exp(-x) },
    coin: { name: "Two spikes", mu: 0, sd: 1, xr: [-2, 2], draw: (r) => r() < 0.5 ? -1 : 1, mass: [[-1, 0.5], [1, 0.5]] },
    poisson: { name: "Poisson(2)", mu: 2, sd: Math.SQRT2, xr: [-1, 9], draw: (r) => { let k = 0, p = r(); while (p > Math.exp(-2)) { k++; p *= r(); } return k; }, mass: Array.from({ length: 9 }, (_, k) => [k, Math.exp(-2 + k * Math.log(2) - lgam(k))]) },
    cauchy: { name: "Cauchy", mu: 0, sd: 1, xr: [-7, 7], draw: (r) => Math.tan(Math.PI * (r() - 0.5)), pdf: (x) => 1 / (Math.PI * (1 + x * x)), wild: true }
  };
  const prob = {
    id: "prob", tall: 1.5, name: "Central limit theorem", alt: "A distribution, and the histogram of averages drawn from it",
    state: { dist: "exp", n: 5, seed: 1 },
    note: "Each of the 6,000 averages uses $n$ draws from the distribution on the left. By $n=30$ almost any shape has turned into the same bell. The Cauchy distribution has no mean, and its averages never settle.",
    read_in: ["More in chapter 15.", "reader.html#ch15"],
    controls: [
      { type: "choice", key: "dist", label: "Distribution", options: Object.entries(DIST).map(([k, d]) => [k, d.name]) },
      { type: "range", key: "n", label: "Draws in each average, $n$", min: 1, max: 60, step: 1 },
      { type: "buttons", options: [["Draw again", (s, a) => { a.set({ seed: s.seed + 1 }); }]] }
    ],
    change(s) {
      const D = DIST[s.dist], r = rng(s.seed * 7919), z = new Float64Array(6000), k = D.wild ? 1 : Math.sqrt(s.n) / D.sd;
      for (let i = 0; i < z.length; i++) { let t = 0; for (let j = 0; j < s.n; j++) t += D.draw(r); z[i] = (t / s.n - D.mu) * k; }
      s.z = z;
    },
    draw(g, s) {
      const P = K.P, D = DIST[s.dist], two = wide(g), W = two ? g.w * 0.42 : g.w, H = two ? g.h : g.h * 0.42;
      const top = D.mass ? 1.25 * Math.max(...D.mass.map((m) => m[1])) : D.pdf ? 1.25 * Math.max(D.pdf(D.mu), D.pdf(0.001)) : 1;
      const c = F(g, { box: [0, 0, W, H], xr: D.xr, yr: [0, top], xl: "x", yl: "{One draw}" });
      if (D.mass) D.mass.forEach(([x, p]) => { c.seg(x, 0, x, p, { width: 5 }); c.dot(x, p, { r: 5 }); }); else { c.under(D.pdf, D.xr[0], D.xr[1]); c.fn(D.pdf, { width: 2.4 }); }
      if (!D.wild) { c.v(D.mu); c.label("μ", D.mu, top, { dx: 7, dy: 14 }); }
      const R = D.wild ? 7 : 4, e = F(g, { box: two ? [W, 0, g.w - W, g.h] : [0, H, g.w, g.h - H], xr: [-R, R], yr: [0, D.wild ? 0.4 : 0.55], xl: D.wild ? "{average of} n {draws}" : "z = (x̄ − μ)√n / σ", yl: s.n === 1 ? "{6,000 single draws}" : "{6,000 averages of} " + s.n + " {draws}" });
      // discrete averages sit on a lattice, so give each lattice point its own bin
      const lat = D.mass && s.n < 40 ? (s.dist === "coin" ? 2 : 1) / Math.sqrt(s.n) / D.sd : 0, bw = lat ? lat * Math.max(1, Math.round(0.2 / lat)) : 2 * R / 48, off = lat ? ((-D.mu * s.n + (s.dist === "coin" ? s.n : 0)) / Math.sqrt(s.n) / D.sd) % bw - bw / 2 : 0, bins = {};
      s.z.forEach((z) => { const b = Math.floor((z - off) / bw + 1e-9); bins[b] = (bins[b] || 0) + 1; });
      Object.entries(bins).forEach(([b, k]) => { const x = b * bw + off; if (x > -R - bw && x < R) e.rect(x, 0, x + bw, k / s.z.length / bw, { color: P.ink, width: 0.9, fillAlpha: 0.65 }); });
      e.fn(D.wild ? D.pdf : normPdf, { color: P.red, width: 2.4 });
      e.label(D.wild ? "{Cauchy again}" : "{normal curve}", D.wild ? 1.1 : 0.95, D.wild ? 0.2 : normPdf(0.95), { dx: 14, dy: -4, color: P.red, size: 16 });
    },
    read(s) {
      const D = DIST[s.dist]; let m = 0, v = 0, in1 = 0; s.z.forEach((z) => { m += z; }); m /= s.z.length; s.z.forEach((z) => { v += (z - m) ** 2; if (Math.abs(z) < 1) in1++; }); v /= s.z.length;
      return D.wild ? [["Mean", "does not exist"], ["Within $\\pm1$", num(100 * in1 / s.z.length, 1) + "%"]] : [["$\\mu$", num(D.mu)], ["$\\sigma$", num(D.sd)], ["$\\sigma/\\sqrt n$", num(D.sd / Math.sqrt(s.n))], ["Variance of $z$", num(v, 3)], ["Within $\\pm1$", num(100 * in1 / s.z.length, 1) + "%"]];
    }
  };

  /* ========================================================== matrices */
  function svd2(a, b, c, d) { // A = [a b; c d]
    const S1 = a * a + b * b + c * c + d * d, det = a * d - b * c, S2 = Math.sqrt(Math.max(0, S1 * S1 - 4 * det * det)), s1 = Math.sqrt((S1 + S2) / 2), s2 = Math.sqrt(Math.max(0, (S1 - S2) / 2));
    const th = 0.5 * Math.atan2(2 * (a * b + c * d), a * a + c * c - b * b - d * d), v1 = [Math.cos(th), Math.sin(th)], v2 = [-Math.sin(th), Math.cos(th)];
    return { s1, s2, v1, v2 };
  }
  function eig2(a, b, c, d) { const t = a + d, q = t * t / 4 - (a * d - b * c); return q >= -1e-12 ? { re: [t / 2 + Math.sqrt(Math.max(0, q)), t / 2 - Math.sqrt(Math.max(0, q))], im: 0 } : { re: [t / 2, t / 2], im: Math.sqrt(-q) }; }
  function evec(a, b, c, d, l) { const u = [b, l - a], v = [l - d, c], w = Math.hypot(...u) > Math.hypot(...v) ? u : v, n = Math.hypot(...w); return n < 1e-9 ? null : [w[0] / n, w[1] / n]; }
  const linalg = {
    id: "linalg", name: "2×2 matrices", alt: "The plane before and after a linear map, with the unit circle becoming an ellipse",
    state: { a: 1.4, b: 0.6, c: 0.3, d: 0.8, t: 1, eig: true, svd: true },
    note: "The columns of $A$ are where the two unit vectors land. Drag either arrow to change the matrix.",
    read_in: ["The theory is in chapter 14.", "reader.html#ch14"],
    controls: [
      { type: "numbers", label: "$A$", cols: 2, matrix: true, keys: [["a", "row 1, column 1"], ["b", "row 1, column 2"], ["c", "row 2, column 1"], ["d", "row 2, column 2"]],
        presets: [["Rotation", { a: Math.cos(0.6), b: -Math.sin(0.6), c: Math.sin(0.6), d: Math.cos(0.6) }], ["Shear", { a: 1, b: 0.9, c: 0, d: 1 }], ["Symmetric", { a: 1.4, b: 0.6, c: 0.6, d: 0.8 }], ["Reflection", { a: 0.6, b: 0.8, c: 0.8, d: -0.6 }], ["Rank 1", { a: 1.2, b: 0.6, c: 0.6, d: 0.3 }]] },
      { type: "range", key: "t", label: "From $I$ to $A$", min: 0, max: 1, step: 0.01, show: (v) => num(v * 100, 0) + "%" },
      { type: "toggles", label: "Show", options: [["svd", "Unit circle and singular vectors"], ["eig", "Eigenvector lines"]] }
    ],
    draw(g, s) {
      const P = K.P, c = F(g, { xr: [-3.1, 3.1], yr: [-2.15, 2.15], equal: true, grid: false, xl: "x", yl: "y", t: 30 }), t = s.t, m = [1 + t * (s.a - 1), t * s.b, t * s.c, 1 + t * (s.d - 1)], M = (x, y) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
      for (let i = -24; i <= 24; i++) { c.seg(...M(i / 2, -14), ...M(i / 2, 14), { color: P.blue, width: i % 2 ? 0.7 : 1.2, alpha: i % 2 ? 0.35 : 0.6 }); c.seg(...M(-14, i / 2), ...M(14, i / 2), { color: P.blue, width: i % 2 ? 0.7 : 1.2, alpha: i % 2 ? 0.35 : 0.6 }); }
      c.path([[0, 0], M(1, 0), M(1, 1), M(0, 1)], { close: true, fill: P.field, fillAlpha: 0.75, width: 1.2 });
      const ring = Array.from({ length: 121 }, (_, i) => [Math.cos(i * Math.PI / 60), Math.sin(i * Math.PI / 60)]);
      if (s.svd) {
        c.path(ring, { width: 1.2, dash: [4, 4], color: P.axis }); c.path(ring.map((q) => M(...q)), { width: 2.2 });
        const v = svd2(...m); [[v.v1, "σ_1u_1"], [v.v2, "σ_2u_2"]].forEach(([q, l]) => { const w = M(...q); if (Math.hypot(...w) > 0.03) { c.seg(0, 0, ...w, { width: 2.2 }); const L = Math.hypot(...w); if (g.w > 560) c.label(l, w[0], w[1], { dx: 20 * w[0] / L, dy: 6 - 18 * w[1] / L, align: "center" }); } });
      }
      if (s.eig) { const e = eig2(...m); if (!e.im) e.re.forEach((l, i) => { const q = evec(...m, l); if (q) { c.seg(-9 * q[0], -9 * q[1], 9 * q[0], 9 * q[1], { color: P.green, width: 1.8, dash: [9, 5] }); const k = Math.min(2.7 / Math.abs(q[0] || 1e-9), 1.95 / Math.abs(q[1] || 1e-9)); if (i === 0 || Math.abs(e.re[0] - e.re[1]) > 1e-6) c.label("λ_" + (i + 1), k * q[0], k * q[1], { color: P.green, dx: 8, dy: -8 }); } }); }
      const h = (kx, ky, x, y, col, lab) => {
        const e = M(x, y); c.arrow(0, 0, ...e, { color: col, width: 3 }); c.label(lab, ...e, { color: col, dx: 13, dy: 5, size: 19 });
        c.handle(...e, { r: 6 });
        g.hot.push({ x: c.X(e[0]), y: c.Y(e[1]), set(px, py) { s.t = 1; const r = (v) => Math.round(v * 20) / 20; s[kx] = r(c.ix(px)); s[ky] = r(c.iy(py)); } });
      };
      h("a", "c", 1, 0, P.red, "Ae_1"); h("b", "d", 0, 1, P.ink, "Ae_2");
    },
    read(s) {
      const { a, b, c, d } = s, e = eig2(a, b, c, d), v = svd2(a, b, c, d);
      return [["$\\det A$", num(a * d - b * c, 3)], ["$\\operatorname{tr}A$", num(a + d, 3)], ["$\\lambda_1,\\lambda_2$", e.im ? num(e.re[0], 3) + " ± " + num(e.im, 3) + "i" : num(e.re[0], 3) + ", " + num(e.re[1], 3)], ["$\\sigma_1,\\sigma_2$", num(v.s1, 3) + ", " + num(v.s2, 3)], ["$\\kappa(A)$", v.s2 < 1e-9 ? "∞" : num(v.s1 / v.s2, 2)]];
    }
  };

  /* =========================================================== Fourier */
  const WAVE = {
    square: { f: (x) => { const y = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return y < Math.PI ? 1 : -1; }, b: (k) => k % 2 ? 4 / (Math.PI * k) : 0, e: 1, jump: 1 },
    saw: { f: (x) => { const y = ((x + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return y / Math.PI; }, b: (k) => 2 / (Math.PI * k) * (k % 2 ? 1 : -1), e: 1 / 3, jump: 1 },
    tri: { f: (x) => 2 / Math.PI * Math.asin(Math.sin(x)), b: (k) => k % 2 ? 8 / (Math.PI * Math.PI * k * k) * (k % 4 === 1 ? 1 : -1) : 0, e: 1 / 3 }
  };
  const fourier = {
    id: "fourier", tall: 1.5, name: "Fourier series", alt: "Rotating circles whose tip draws a partial Fourier sum",
    state: { wave: "square", N: 7, speed: 1, th: 0.9 },
    note: "Each circle is one term $b_k\\sin kx$. At a jump the partial sums always overshoot by about 9% of the jump, however many terms you add. That is Gibbs’ phenomenon.",
    read_in: ["More in chapter 13.", "reader.html#ch13"],
    controls: [
      { type: "choice", key: "wave", label: "Target", options: [["square", "Square"], ["saw", "Sawtooth"], ["tri", "Triangle"]] },
      { type: "range", key: "N", label: "Highest harmonic $N$", min: 1, max: 61, step: 2 },
      { type: "range", key: "speed", label: "Speed", min: 0.2, max: 3, step: 0.1, show: (v) => num(v, 1) + "×" },
      { type: "buttons", options: [["Pause", "toggle", "Play"]] }
    ],
    step(s, dt) { s.th = (s.th + dt * s.speed) % (2 * Math.PI); },
    draw(g, s) {
      const P = K.P, W = WAVE[s.wave], two = g.w >= 640, w1 = two ? Math.min(g.w * 0.42, g.h - 20) : g.w, h1 = two ? w1 : g.h * 0.5, y1 = two ? (g.h - w1) / 2 : 0, R = 1.62;
      const c = F(g, { box: [0, y1, w1, h1], xr: [-R, R], yr: [-R, R], equal: true, bare: true, l: 12, r: 8, t: 12, b: 8 }), pts = [[0, 0]]; let x = 0, y = 0;
      for (let k = 1; k <= s.N; k++) {
        const b = W.b(k); if (!b) continue;
        const r = Math.abs(b) / (c.x1 - c.x0) * c.w; if (r > 0.6) { g.ctx.beginPath(); g.ctx.arc(c.X(x), c.Y(y), r, 0, 7); g.ctx.strokeStyle = P.axis; g.ctx.lineWidth = 1; if (k === 1) { g.ctx.fillStyle = P.field; g.ctx.globalAlpha = 0.5; g.ctx.fill(); g.ctx.globalAlpha = 1; } g.ctx.stroke(); }
        x += b * Math.cos(k * s.th); y += b * Math.sin(k * s.th); pts.push([x, y]);
      }
      c.path(pts, { width: 2 });
      // same vertical scale as the circles, so the tip lines up with the curve
      const e = two ? F(g, { box: [w1, y1, g.w - w1, h1], xr: [0, 4 * Math.PI], yr: [-R, R], xl: "x", t: 12, b: 8, l: 44, xt: false }) : F(g, { box: [0, h1, g.w, g.h - h1], xr: [0, 4 * Math.PI], yr: [-1.45, 1.45], xl: "x", t: 6, xt: false });
      ["0", "π", "2π", "3π", "4π"].forEach((l, i) => K.mathText(g.ctx, l, e.X(i * Math.PI), e.y + e.h + 20, { align: "center", size: 15, halo: false, color: P.mute }));
      const S = (q) => { let v = 0; for (let k = 1; k <= s.N; k++) v += W.b(k) * Math.sin(k * q); return v; };
      e.fn(W.f, { color: P.red, width: 1.6, dash: [6, 5], n: 1600 }); e.fn(S, { width: 2.4, n: Math.max(900, s.N * 40) });
      if (two) { const yy = c.Y(y); g.ctx.strokeStyle = P.axis; g.ctx.setLineDash([3, 4]); g.ctx.lineWidth = 1.2; g.ctx.beginPath(); g.ctx.moveTo(c.X(x), yy); g.ctx.lineTo(e.X(s.th), e.Y(y)); g.ctx.stroke(); g.ctx.setLineDash([]); }
      c.dot(x, y, { r: 5 }); e.v(s.th); e.dot(s.th, S(s.th), { r: 5.5 });
    },
    read(s) {
      const W = WAVE[s.wave]; let e = 0, peak = 0; for (let k = 1; k <= s.N; k++) e += W.b(k) ** 2 / 2;
      for (let i = 1; i < 1500; i++) { const q = Math.PI * i / 1500; let v = 0; for (let k = 1; k <= s.N; k++) v += W.b(k) * Math.sin(k * q); peak = Math.max(peak, v); }
      const out = [["Terms used", String(s.wave === "saw" ? s.N : (s.N + 1) / 2)], ["Energy captured", num(Math.min(100, 100 * e / W.e), 2) + "%"], ["Highest value of $S_N$", num(peak, 4)]];
      if (W.jump) out.push(["Overshoot, share of jump", num(100 * (peak - 1) / 2, 2) + "%"]);
      return out;
    }
  };

  /* ================================================ random price paths */
  const gbm = {
    id: "gbm", tall: 1.15, name: "Random price paths", alt: "Simulated share prices over a year and the distribution of final prices",
    state: { r: 0.05, vol: 0.25, K: 100, M: 4000, anti: true, seed: 3 },
    note: "Each path is geometric Brownian motion with $S_0=100$ over one year. The average discounted payoff of the call closes in on the Black–Scholes price at the rate $1/\\sqrt M$.",
    read_in: ["More in chapter 18.", "reader.html#ch18"],
    controls: [
      { type: "range", key: "vol", label: "Volatility $\\sigma$", min: 0.05, max: 0.7, step: 0.01, show: (v) => num(v * 100, 0) + "%" },
      { type: "range", key: "r", label: "Drift $r$", min: 0, max: 0.15, step: 0.005, show: (v) => num(v * 100, 1) + "%" },
      { type: "range", key: "K", label: "Strike $K$", min: 60, max: 150, step: 1 },
      { type: "range", key: "M", label: "Paths $M$", min: 200, max: 20000, step: 200, show: (v) => v.toLocaleString("en-US") },
      { type: "toggles", options: [["anti", "Antithetic pairs $(Z,-Z)$"]] },
      { type: "buttons", options: [["Simulate again", (s, a) => a.set({ seed: s.seed + 1 })]] }
    ],
    change(s) {
      const R = rng(s.seed * 104729), n = 126, dt = 1 / n, m = (s.r - s.vol * s.vol / 2), q = s.vol * Math.sqrt(dt), shown = 44; s.paths = [];
      for (let i = 0; i < shown; i++) { const Z = Array.from({ length: n }, () => gauss(R)); [1, -1].slice(0, s.anti ? 2 : 1).forEach((z) => { if (s.paths.length >= shown) return; let x = Math.log(100); const p = [[0, 100]]; for (let k = 0; k < n; k++) { x += m * dt + z * q * Z[k]; p.push([(k + 1) * dt, Math.exp(x)]); } s.paths.push(p); }); }
      const R2 = rng(s.seed * 15485863), D = Math.exp(-s.r), pay = (z) => { const S = 100 * Math.exp(m + s.vol * z); return [S, D * Math.max(0, S - s.K)]; };
      let a = 0, b = 0, N = 0; s.end = [];
      for (let i = 0; i < (s.anti ? s.M / 2 : s.M); i++) { const z = gauss(R2), u = pay(z); let v = u[1]; s.end.push(u[0]); if (s.anti) { const w = pay(-z); s.end.push(w[0]); v = (v + w[1]) / 2; } a += v; b += v * v; N++; }
      s.mc = a / N; s.se = Math.sqrt(Math.max(0, b / N - s.mc * s.mc) / N);
    },
    draw(g, s) {
      const P = K.P, two = g.w >= 560, top = Math.min(420, 100 * Math.exp(s.r + 2.7 * s.vol) + 15), bot = Math.max(0, 100 * Math.exp(s.r - 3 * s.vol) - 10), W = two ? g.w * 0.68 : g.w;
      const c = F(g, { box: [0, 0, W, g.h], xr: [0, 1], yr: [bot, top], xl: "{years}", yl: "{Share price} S", r: two ? 8 : 14 });
      s.paths.forEach((p) => c.path(p, { width: 0.9, alpha: 0.38 }));
      c.path(s.paths[0], { width: 2 }); c.fn((t) => 100 * Math.exp(s.r * t), { color: P.red, width: 2.4 }); c.label("{mean} 100e^{rt}", 0.66, 100 * Math.exp(s.r * 0.66), { dy: -12, color: P.red, size: 16 });
      if (!two) { c.hz(s.K); return; }
      const bw = (top - bot) / 44, h = new Float64Array(44); s.end.forEach((v) => { const i = Math.floor((v - bot) / bw); if (i >= 0 && i < 44) h[i]++; });
      const pdf = (S) => normPdf((Math.log(S / 100) - s.r + s.vol * s.vol / 2) / s.vol) / (S * s.vol), pk = 1.12 * Math.max(...Array.from({ length: 90 }, (_, i) => pdf(bot + 1 + (top - bot) * i / 90)));
      const e = F(g, { box: [W, 0, g.w - W, g.h], xr: [0, pk], yr: [bot, top], l: 6, xt: false, yt: false, grid: false, yl: "{after one year}" });
      h.forEach((k, i) => { const y = bot + i * bw; e.rect(0, y, k / s.end.length / bw, y + bw, { width: 0.8, fillAlpha: y + bw / 2 > s.K ? 0.95 : 0.3 }); });
      const pts = []; for (let S = Math.max(bot, 1); S <= top; S += 1) pts.push([pdf(S), S]); e.path(pts, { color: P.red, width: 2.2 });
      c.hz(s.K); e.hz(s.K); e.label("K", pk * 0.9, s.K, { dy: -7 });
    },
    read(s) { const b = bs(100, s.K, 1, s.vol, s.r, true).price; return [["Monte Carlo call price", num(s.mc, 3) + " ± " + num(s.se, 3)], ["Black–Scholes", num(b, 3)], ["Error", num(s.mc - b, 3)], ["$P(S_1>K)$", num(100 * normCdf((Math.log(100 / s.K) + s.r - s.vol * s.vol / 2) / s.vol), 1) + "%"]]; }
  };

  K.mount([plot, riemann, descent, option, prob, linalg, fourier, gbm]);
})();
