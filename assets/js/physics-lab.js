// free signals: https://194-242-56-10.sslip.io/m/gh
/* The eight instruments of the physics lab. See lab-kit.js. */
(function () {
  "use strict";
  const K = window.LabKit, num = K.num, F = K.frame, TAU = 2 * Math.PI;
  const wide = (g) => g.w >= 720;

  /* ================================================ projectile with drag */
  function fly(v, th, k, g) { // RK4; returns [t, x, y, vx, vy] until it lands
    let s = [0, 0, v * Math.cos(th), v * Math.sin(th)], t = 0; const dt = Math.max(0.002, v * Math.sin(th) / g / 400), out = [[0, ...s]];
    const f = (q) => { const w = Math.hypot(q[2], q[3]); return [q[2], q[3], -k * w * q[2], -g - k * w * q[3]]; }, ad = (a, b, h) => a.map((x, i) => x + h * b[i]);
    for (let n = 0; n < 4000; n++) {
      const a = f(s), b = f(ad(s, a, dt / 2)), c = f(ad(s, b, dt / 2)), d = f(ad(s, c, dt)), p = s;
      s = s.map((x, i) => x + dt / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); t += dt;
      if (s[1] < 0) { const q = p[1] / (p[1] - s[1]); out.push([t - dt + q * dt, ...p.map((x, i) => x + q * (s[i] - x))]); break; }
      out.push([t, ...s]);
    }
    return out;
  }
  const WORLD = { earth: ["Earth", 9.81], mars: ["Mars", 3.72], moon: ["Moon", 1.62] };
  const projectile = {
    id: "projectile", tall: 0.8, name: "Projectiles", alt: "Trajectory of a projectile with and without air resistance",
    state: { v: 40, th: 45, k: 0.01, w: "earth" },
    note: "Drag the arrow to aim. The dots mark every half second (every second on Mars, every two on the Moon). Without air the best angle is always $45^\\circ$. With drag it is lower.",
    read_in: ["More in chapter 2.", "physics-reader.html#ch2"],
    controls: [
      { type: "range", key: "th", label: "Launch angle $\\theta$", min: 5, max: 85, step: 1, show: (v) => v + "°" },
      { type: "range", key: "v", label: "Launch speed $v_0$", min: 10, max: 60, step: 1, show: (v) => v + " m/s" },
      { type: "range", key: "k", label: "Drag $k/m$", min: 0, max: 0.04, step: 0.001, show: (v) => num(v, 3) + " per m" },
      { type: "choice", key: "w", label: "Gravity", options: Object.entries(WORLD).map(([k, w]) => [k, w[0]]) }
    ],
    change(s) {
      const g = WORLD[s.w][1], a = s.th * Math.PI / 180; s.g = g; s.path = fly(s.v, a, s.k, g); s.free = fly(s.v, a, 0, g);
      if (s.k !== s.k0 || s.v !== s.v0 || s.w !== s.w0) { s.k0 = s.k; s.v0 = s.v; s.w0 = s.w; let b = 0; for (let d = 20; d <= 50; d++) { const p = fly(s.v, d * Math.PI / 180, s.k, g), x = p[p.length - 1][1]; if (x > b) { b = x; s.best = d; } } }
    },
    draw(g, s) {
      const P = K.P, R = s.v * s.v / s.g, X = 1.12 * R, c0 = F, c = c0(g, { xr: [0, X], yr: [0, Math.max(0.56 * R, X * (g.h - 80) / (g.w - 76))], equal: true, xl: "x {(m)}", yl: "y {(m)}", grid: true });
      // keep the ground on the bottom edge
      const xy = (l) => l.map((p) => [p[1], p[2] + c.y0]), G = c.y0;
      c.path(xy(s.free), { width: 1.7, dash: [7, 6] }); c.path(xy(s.path), { color: P.red, width: 2.8 });
      const gap = s.w === "earth" ? 0.5 : s.w === "mars" ? 1 : 2; let next = 0; s.path.forEach((p) => { if (p[0] >= next - 1e-9) { c.dot(p[1], p[2] + G, { color: P.red, r: 4 }); next += gap; } });
      const top = s.free.reduce((a, b) => b[2] > a[2] ? b : a), tp = s.path.reduce((a, b) => b[2] > a[2] ? b : a);
      c.label("{no air}", top[1], top[2] + G, { dy: -12, align: "center", size: 16 }); if (s.k > 0) c.label("{with drag}", tp[1], tp[2] + G, { dy: 24, align: "center", size: 16, color: P.red });
      const a = s.th * Math.PI / 180, L = 0.26 * X * (0.4 + 0.6 * s.v / 60), hx = L * Math.cos(a), hy = L * Math.sin(a);
      c.arrow(0, G, hx, hy + G, { width: 3 }); c.handle(hx, hy + G); c.label("v_0", hx, hy + G, { dx: 14, dy: 4, size: 19 });
      g.hot.push({ x: c.X(hx), y: c.Y(hy + G), set(px, py) { const u = c.ix(px), w = c.iy(py) - G; s.th = Math.max(5, Math.min(85, Math.round(Math.atan2(w, Math.max(u, 1e-6)) * 180 / Math.PI))); } });
    },
    read(s) { const e = s.path[s.path.length - 1], f = s.free[s.free.length - 1], top = Math.max(...s.path.map((p) => p[2])); return [["Range", num(e[1], 1) + " m"], ["Range, no air", num(f[1], 1) + " m"], ["Greatest height", num(top, 1) + " m"], ["Time in the air", num(e[0], 2) + " s"], ["Landing speed", num(Math.hypot(e[3], e[4]), 1) + " m/s"], ["Best angle", s.best + "°"]]; }
  };

  /* ============================================================= orbits */
  // Units GM = 1 and r0 = 1. With e = GM/(c² r0), the orbit u(φ) = 1/r obeys
  // u'' + u = 1/L² + 3 e u², which is Kepler's equation when e = 0.
  function orbit(v, e) {
    const L = v, h = TAU / 720, f = (u) => 1 / (L * L) + 3 * e * u * u - u, pts = []; let u = 1, w = 0, t = 0, ph = 0; const turn = []; let fell = false;
    for (let i = 0; i < 720 * 14; i++) {
      pts.push([ph, 1 / u, t]);
      const k1 = w, l1 = f(u), k2 = w + h / 2 * l1, l2 = f(u + h / 2 * k1), k3 = w + h / 2 * l2, l3 = f(u + h / 2 * k2), k4 = w + h * l3, l4 = f(u + h * k3), w0 = w;
      t += h / (L * u * u); u += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); w += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); ph += h;
      if (u > 1 / (2 * e || 1e-9) || u > 40) { fell = true; break; } if (u < 0.02) break;
      if (w0 * w < 0 && i > 5) turn.push(ph - h + h * w0 / (w0 - w));
    }
    return { pts, turn, fell };
  }
  const orbits = {
    id: "orbits", tall: 1.5, name: "Orbits", alt: "A planet's orbit around a star and its effective potential",
    state: { v: 1.18, e: 0, t: 0 },
    note: "The planet starts on the right, moving straight up. At 1.00 it goes round in a circle; at $\\sqrt2\\approx1.41$ it would escape. Turn on relativity and the ellipse itself starts to turn, as Mercury’s does by 43 arcseconds a century.",
    read_in: ["More in chapters 3 and 29.", "physics-reader.html#ch3"],
    controls: [
      { type: "range", key: "v", label: "Speed $v/v_{\\text{circular}}$", min: 0.6, max: 1.34, step: 0.01, show: (v) => num(v, 2) },
      { type: "range", key: "e", label: "Relativity $GM/c^2r_0$", min: 0, max: 0.03, step: 0.001, show: (v) => v ? num(v, 3) : "off" },
      { type: "buttons", options: [["Pause", "toggle", "Play"]] }
    ],
    change(s, k) { if (k !== undefined || !s.o) { s.o = orbit(s.v, s.e); s.t = 0; s.i = 0; } },
    step(s, dt) { const p = s.o.pts; s.t += dt * 2.4; if (s.t > p[p.length - 1][2]) { s.t = 0; s.i = 0; } while (s.i < p.length - 1 && p[s.i + 1][2] < s.t) s.i++; },
    draw(g, s) {
      const P = K.P, two = wide(g), W = two ? g.w * 0.6 : g.w, H = two ? g.h : g.h * 0.6, p = s.o.pts;
      let m = 0; for (let i = 0; i < Math.min(p.length, 730); i++) m = Math.max(m, p[i][1]); m = Math.min(m * 1.12, 12);
      const e2 = s.v * s.v - 1, shift = s.e || Math.abs(e2) < 0.01 ? 0 : -(m / 1.12 - 1) / 2 * Math.sign(e2), hw = s.e ? m : (m / 1.12 + 1) / 2 * 1.14;
      const c = F(g, { box: [0, 0, W, H], xr: [shift - hw, shift + hw], yr: [-hw, hw], equal: true, xl: "x / r_0", yl: "y / r_0" }), xy = (q) => [q[1] * Math.cos(q[0]), q[1] * Math.sin(q[0])];
      const now = Math.min(s.i, p.length - 1), one = s.e ? p : p.slice(0, 721);
      c.path(one.map(xy), { width: s.e ? 1 : 2, alpha: s.e ? 0.3 : 1 }); if (s.e) c.path(p.slice(Math.max(0, now - 720), now + 1).map(xy), { width: 2.2 });
      if (!s.e && now > 5) { const q = p.slice(Math.max(0, now - 70), now + 1).map(xy); c.path([[0, 0]].concat(q), { close: true, fill: P.field, fillAlpha: 0.6, width: 0 }); }
      const [x, y] = xy(p[now]); c.seg(0, 0, x, y, { width: 1.1, dash: [4, 4] });
      const r = c.w / (c.x1 - c.x0) * 0.07; g.ctx.beginPath(); g.ctx.arc(c.X(0), c.Y(0), Math.max(8, Math.min(17, r)), 0, 7); g.ctx.fillStyle = P.ink; g.ctx.fill();
      c.handle(x, y, { r: 7 });
      const L2 = s.v * s.v, V = (q) => -1 / q + L2 / (2 * q * q) - s.e * L2 / (q * q * q), E = V(1), vmin = Math.min(-0.5 / L2 * 1.15, E - 0.05), far = Math.max(3, m * 1.25);
      const e = F(g, { box: two ? [W, 0, g.w - W, g.h] : [0, H, g.w, g.h - H], xr: [0, far], yr: [vmin * 1.35, Math.abs(vmin) * 0.7], xl: "r / r_0", yl: "V_{eff}(r)" });
      e.fn(V, { from: 0.04, width: 2.4 }); e.hz(E, { color: P.red, dash: [], width: 1.8 }); e.label("E", far * 0.94, E, { dy: -8, color: P.red, size: 18 }); e.handle(p[now][1], E, { r: 6 });
    },
    read(s) {
      const v2 = s.v * s.v, a = 1 / (2 - v2), ec = Math.abs(v2 - 1), T = s.o.turn, per = T.length >= 2 ? T[1] : 0, out = [["Eccentricity", num(ec, 3)], ["Semi-major axis $a/r_0$", num(a, 3)], ["Period $T/T_{\\text{circular}}$", num(Math.pow(a, 1.5), 3)]];
      if (s.e) { out[0][0] = "Eccentricity, Newton"; out.length = 1; out.push(["Turns per orbit", s.o.fell ? "falls in" : per ? num((per - TAU) * 180 / Math.PI, 2) + "°" : "0"], ["Einstein’s first-order formula", num(6 * Math.PI * s.e / (a * (1 - ec * ec)) * 180 / Math.PI, 2) + "°"]); }
      return out;
    }
  };

  /* ========================================================= oscillator */
  const oscillator = {
    id: "oscillator", tall: 1.45, name: "Oscillator", alt: "Resonance curve of a driven oscillator and its motion from rest",
    state: { z: 0.1, r: 0.9, u: 0 },
    note: "Drag along the resonance curve to change the driving frequency. The lower plot starts from rest: the wobble at the beginning is the oscillator’s own frequency dying away.",
    read_in: ["More in chapter 8.", "physics-reader.html#ch8"],
    controls: [
      { type: "range", key: "r", label: "Drive frequency $\\omega/\\omega_0$", min: 0.05, max: 2.5, step: 0.01, show: (v) => num(v, 2) },
      { type: "range", key: "z", label: "Damping ratio $\\zeta$", min: 0.02, max: 1.2, step: 0.01, show: (v) => num(v, 2) + (v < 0.995 ? "" : v < 1.005 ? ", critical" : ", over") },
      { type: "buttons", options: [["Pause", "toggle", "Play"]] }
    ],
    step(s, dt) { s.u = (s.u + dt * 6) % 80; },
    change(s, k) {
      if (k === undefined && s.x) return;
      const h = 0.02, f = (t, x, v) => Math.cos(s.r * t) - 2 * s.z * v - x; let x = 0, v = 0; s.x = [[0, 0]];
      for (let i = 0; i < 4000; i++) { const t = i * h, a = v, b = f(t, x, v), c = v + h / 2 * b, d = f(t + h / 2, x + h / 2 * a, v + h / 2 * b), e = v + h / 2 * d, q = f(t + h / 2, x + h / 2 * c, v + h / 2 * d), m = v + h * q, n = f(t + h, x + h * e, v + h * q); x += h / 6 * (a + 2 * c + 2 * e + m); v += h / 6 * (b + 2 * d + 2 * q + n); if (i % 4 === 3) s.x.push([t + h, x]); }
    },
    scrub(s, px, py) { if (s.f && py < s.f.y + s.f.h + 20) s.r = Math.max(0.05, Math.min(2.5, Math.round(s.f.ix(px) * 100) / 100)); },
    draw(g, s) {
      const P = K.P, A = (r, z) => 1 / Math.hypot(1 - r * r, 2 * z * r), H = g.h * 0.55, top = Math.min(10, Math.max(3, A(Math.sqrt(Math.max(0, 1 - 2 * s.z * s.z)), s.z) * 1.15));
      const c = F(g, { box: [0, 0, g.w, H], xr: [0, 2.5], yr: [0, top], xl: "ω / ω_0", yl: "{Amplitude,} A / (F_0/k)" }); s.f = c;
      [0.05, 0.1, 0.2, 0.4, 0.7, 1].forEach((z) => c.fn((r) => A(r, z), { width: 1, alpha: 0.32 })); c.fn((r) => A(r, s.z), { color: P.red, width: 2.8 });
      c.v(1, { dash: [2, 5] }); c.v(s.r); c.handle(s.r, Math.min(A(s.r, s.z), top));
      const m = Math.max(1.3, ...s.x.map((q) => Math.abs(q[1]))) * 1.12, e = F(g, { box: [0, H, g.w, g.h - H], xr: [0, 80], yr: [-m, m], xl: "ω_0t", yl: "x(t)", t: 30 });
      const a = A(s.r, s.z), d = Math.atan2(2 * s.z * s.r, 1 - s.r * s.r); e.fn((t) => a * Math.cos(s.r * t - d), { width: 1.2, dash: [4, 4], color: P.axis });
      e.path(s.x, { width: 2.2 }); const q = s.x[Math.min(s.x.length - 1, Math.round(s.u / 0.08))]; e.dot(q[0], q[1], { color: P.red, r: 6 });
      K.mathText(g.ctx, "{dashed: steady state}", e.x + e.w, e.y - 10, { align: "right", size: 15, halo: false, color: P.mute });
    },
    read(s) { const r = s.r, z = s.z, w = 1 - 2 * z * z; return [["Amplitude", num(1 / Math.hypot(1 - r * r, 2 * z * r), 3)], ["Phase lag $\\delta$", num(Math.atan2(2 * z * r, 1 - r * r) * 180 / Math.PI, 1) + "°"], ["Resonance at $\\omega/\\omega_0$", w > 0 ? num(Math.sqrt(w), 3) : "no peak"], ["Quality factor $Q$", num(1 / (2 * z), 2)]]; }
  };

  /* =============================================================== light */
  function light(nm) { // approximate color of a wavelength
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    const k = nm < 420 ? 0.4 + 0.6 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (780 - nm) / 80 : 1; return [r, g, b].map((x) => Math.pow(x * k, 0.8));
  }
  const optics = {
    id: "optics", tall: 1.2, name: "Double slit", alt: "Interference fringes on a screen behind a set of slits",
    state: { l: 550, d: 40, a: 10, N: 2 },
    note: "A screen one meter away. Narrow slits spread the light, close slits spread the fringes. More slits make the bright lines sharper but leave them where they were.",
    read_in: ["More in chapter 16.", "physics-reader.html#ch16"],
    controls: [
      { type: "range", key: "l", label: "Wavelength $\\lambda$", min: 400, max: 700, step: 5, show: (v) => v + " nm" },
      { type: "range", key: "d", label: "Slit separation $d$", min: 15, max: 100, step: 1, show: (v) => v + " µm" },
      { type: "range", key: "a", label: "Slit width $a$", min: 2, max: 40, step: 1, show: (v) => v + " µm" },
      { type: "range", key: "N", label: "Number of slits $N$", min: 1, max: 10, step: 1 }
    ],
    change(s) { s.a = Math.min(s.a, s.d - 1); },
    draw(g, s) {
      const P = K.P, X = 90, lam = s.l * 1e-9, sinc = (x) => Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x, sin = (y) => y * 1e-3 / Math.hypot(1, y * 1e-3);
      const env = (y) => sinc(Math.PI * s.a * 1e-6 * sin(y) / lam) ** 2, I = (y) => { const h = Math.PI * s.d * 1e-6 * sin(y) / lam, q = Math.sin(h); return env(y) * (Math.abs(q) < 1e-7 ? 1 : (Math.sin(s.N * h) / (s.N * q)) ** 2); };
      const strip = Math.max(54, g.h * 0.17), c = F(g, { box: [0, strip, g.w, g.h - strip], xr: [-X, X], yr: [0, 1.06], xl: "{Position on the screen (mm)}", yl: "{Intensity,} I / I_0" }), col = light(s.l), n = Math.ceil(c.w * 1.5);
      g.ctx.fillStyle = "#0b0b0b"; g.ctx.fillRect(c.x, 18, c.w, strip - 8);
      for (let i = 0; i < n; i++) { const v = Math.pow(I(-X + 2 * X * (i + 0.5) / n), 0.45); g.ctx.fillStyle = "rgba(" + col.map((q) => Math.round(255 * Math.min(1, q))).join() + "," + v.toFixed(3) + ")"; g.ctx.fillRect(c.x + i * c.w / n, 18, c.w / n + 0.6, strip - 8); }
      c.under(I, -X, X); c.fn(env, { width: 1.5, dash: [6, 5], color: P.red }); c.fn(I, { width: 2, n: 3000 });
      if (s.N > 1) { const f = lam / (s.d * 1e-6) * 1000; if (f < X * 0.8) { c.arrow(f * 0.5, 0.96, f, 0.96, { width: 1.4 }); c.arrow(f * 0.5, 0.96, 0, 0.96, { width: 1.4 }); c.label("λD/d", f, 0.96, { dx: 8, dy: 6 }); } }
      const w = lam / (s.a * 1e-6) * 1000; if (w < X * 0.92) c.label("{one slit alone}", w * 0.5, env(w * 0.5), { dx: 12, dy: -8, size: 16, color: P.red });
    },
    read(s) { const f = s.l / s.d, m = []; for (let k = 1; k < 9; k++) { const q = k * s.d / s.a; if (Math.abs(q - Math.round(q)) < 1e-9 && q < 60) m.push(Math.round(q)); } return [["Fringe spacing $\\lambda D/d$", num(f, 2) + " mm"], ["Envelope’s first zero $\\lambda D/a$", num(s.l / s.a, 1) + " mm"], ["Missing orders", s.N > 1 && m.length ? m.slice(0, 3).join(", ") + (m.length > 3 ? ", …" : "") : "none"]]; }
  };

  /* ===================================================== electric fields */
  const SETS = { dipole: [[-1, 0, 1], [1, 0, -1]], like: [[-1, 0, 1], [1, 0, 1]], quad: [[-1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, -1, -1]], plates: Array.from({ length: 14 }, (_, i) => [i % 7 * 0.5 - 1.5, i < 7 ? 0.9 : -0.9, i < 7 ? 1 : -1]) };
  const fields = {
    id: "fields", tall: 0.95, name: "Electric fields", alt: "Field lines and equipotentials of a set of point charges",
    state: { set: "dipole", q: SETS.dipole.map((c) => c.slice()), eq: true, probe: null },
    note: "Drag a charge to move it. Click empty space to add one, and double-click a charge to remove it. Move the pointer to read the field.",
    read_in: ["More in chapter 13.", "physics-reader.html#ch13"],
    controls: [
      { type: "choice", key: "set", label: "Start from", options: [["dipole", "Dipole"], ["like", "Two equal charges"], ["quad", "Quadrupole"], ["plates", "Capacitor"]] },
      { type: "choice", key: "sign", label: "Clicking adds", options: [[1, "$+1$"], [-1, "$-1$"], [3, "$+3$"]] },
      { type: "toggles", options: [["eq", "Equipotentials"]] }
    ],
    change(s, k) { if (!s.sign) s.sign = 1; if (k === "set") s.q = SETS[s.set].map((c) => c.slice()); },
    V: (s, x, y) => s.q.reduce((a, c) => a + c[2] / Math.hypot(x - c[0], y - c[1]), 0),
    E(s, x, y) { let a = 0, b = 0; for (const c of s.q) { const u = x - c[0], v = y - c[1], r = u * u + v * v + 1e-9, k = c[2] / (r * Math.sqrt(r)); a += k * u; b += k * v; } return [a, b]; },
    click(s, px, py) { if (s.q.length < 24) s.q.push([s.f.ix(px), s.f.iy(py), s.sign]); s.set = ""; },
    hover(s, px, py) { s.probe = s.f ? [s.f.ix(px), s.f.iy(py)] : null; },
    leave(s) { s.probe = null; },
    draw(g, s) {
      const P = K.P, c = F(g, { xr: [-2.9, 2.9], yr: [-2, 2], equal: true, bare: true, l: 0, r: 0, t: 0, b: 0 }), E = (x, y) => this.E(s, x, y); s.f = c;
      if (s.eq) { const lv = [0.12, 0.3, 0.55, 0.9, 1.4, 2.2, 3.5, 6]; c.contour((x, y) => this.V(s, x, y), lv.map((v) => -v).reverse().concat([0], lv), { step: 5, width: 1.1, alpha: 0.75, style: (v) => ({ color: v > 0 ? P.red : v < 0 ? P.blue : P.axis, dash: v === 0 ? [4, 4] : [] }) }); }
      const many = s.q.length > 8, per = many ? 6 : 14, ends = s.q.map(() => []), r0 = 0.06, X = Math.max(4, c.x1 * 1.5), Y = Math.max(3, c.y1 * 1.6);
      const run = (k, th, sg) => {
        let x = s.q[k][0] + r0 * Math.cos(th), y = s.q[k][1] + r0 * Math.sin(th); const p = [[x, y]];
        for (let n = 0; n < 900; n++) {
          let e = E(x, y), m = Math.hypot(e[0], e[1]) || 1; const h = 0.02 * sg, a = [e[0] / m, e[1] / m]; e = E(x + h * a[0] / 2, y + h * a[1] / 2); m = Math.hypot(e[0], e[1]) || 1; x += h * e[0] / m; y += h * e[1] / m; p.push([x, y]);
          if (Math.abs(x) > X || Math.abs(y) > Y) break;
          const j = s.q.findIndex((c, i) => i !== k && c[2] * sg < 0 && Math.hypot(x - c[0], y - c[1]) < r0); if (j >= 0) { ends[j].push(Math.atan2(y - s.q[j][1], x - s.q[j][0])); break; }
        }
        c.path(p, { width: 1.5 });
        const i = Math.min(Math.floor(p.length / 2), 45); if (p.length > 14) { const u = p[i], v = p[i + (sg > 0 ? 5 : -5)] || u, t = Math.atan2(c.Y(v[1]) - c.Y(u[1]), c.X(v[0]) - c.X(u[0])), X1 = c.X(u[0]), Y1 = c.Y(u[1]), z = 7, x2 = g.ctx; x2.fillStyle = P.ink; x2.beginPath(); x2.moveTo(X1 + z * Math.cos(t), Y1 + z * Math.sin(t)); x2.lineTo(X1 + z * Math.cos(t + 2.5), Y1 + z * Math.sin(t + 2.5)); x2.lineTo(X1 + z * Math.cos(t - 2.5), Y1 + z * Math.sin(t - 2.5)); x2.fill(); }
      };
      s.q.forEach((q, k) => { if (q[2] > 0) { const n = Math.round(per * q[2]); for (let i = 0; i < n; i++) run(k, (i + 0.5) / n * TAU, 1); } });
      s.q.forEach((q, k) => { if (q[2] < 0) { const n = Math.round(per * -q[2]); for (let i = 0; i < n; i++) { const th = (i + 0.5) / n * TAU; if (!ends[k].some((a) => Math.abs(Math.atan2(Math.sin(a - th), Math.cos(a - th))) < Math.PI / n)) run(k, th, -1); } } });
      s.q.forEach((q, k) => {
        const x = c.X(q[0]), y = c.Y(q[1]), r = many ? 9 : 12 + 2 * (Math.abs(q[2]) - 1), x2 = g.ctx, pos = q[2] > 0; x2.beginPath(); x2.arc(x, y, r, 0, 7); x2.fillStyle = pos ? P.red : P.blue; x2.fill(); x2.lineWidth = 2; x2.strokeStyle = P.bg; x2.stroke();
        x2.lineWidth = 2.2; x2.beginPath(); x2.moveTo(x - r / 2.3, y); x2.lineTo(x + r / 2.3, y); if (pos) { x2.moveTo(x, y - r / 2.3); x2.lineTo(x, y + r / 2.3); } x2.stroke();
        g.hot.push({ x, y, set(px, py, e) { if (e && e.type === "pointerdown") { const t = e.timeStamp; if (s.last === q && t - s.tl < 380) { s.q.splice(s.q.indexOf(q), 1); s.set = ""; } s.last = q; s.tl = t; return; } q[0] = c.ix(px); q[1] = c.iy(py); s.set = ""; } });
      });
      if (s.probe) { const [x, y] = s.probe, e = E(x, y), m = Math.hypot(e[0], e[1]), L = 0.55 * Math.tanh(m) + 0.12; if (m > 1e-6) c.arrow(x, y, x + L * e[0] / m, y + L * e[1] / m, { color: P.green, width: 3 }); c.dot(x, y, { color: P.green }); }
    },
    read(s) { const p = s.probe || [0, 0.5], e = this.E(s, p[0], p[1]); return [["Point", "(" + num(p[0], 2) + ", " + num(p[1], 2) + ")"], ["Potential $V/(kq/L)$", num(this.V(s, p[0], p[1]), 3)], ["Field $E/(kq/L^2)$", num(Math.hypot(e[0], e[1]), 3)], ["Direction", num(Math.atan2(e[1], e[0]) * 180 / Math.PI, 0) + "°"], ["Total charge $Q/q$", num(s.q.reduce((a, c) => a + c[2], 0), 0)]]; }
  };

  /* ========================================================= relativity */
  const relativity = {
    id: "relativity", tall: 0.95, name: "Relativity", alt: "Minkowski diagram with a moving observer's axes",
    state: { b: 0.5, x: 1.2, t: 2.4, hyp: true },
    note: "Drag the event. Both observers agree on the interval $s^2$ but not on when or where it happened. The curves join events one, two and three units from the origin, so they mark off the units on every observer’s axes.",
    read_in: ["More in chapter 17.", "physics-reader.html#ch17"],
    controls: [
      { type: "range", key: "b", label: "Velocity $\\beta=v/c$", min: -0.95, max: 0.95, step: 0.01, show: (v) => num(v, 2) },
      { type: "toggles", options: [["hyp", "Curves of constant interval"]] }
    ],
    draw(g, s) {
      const P = K.P, c = F(g, { xr: [-4, 4], yr: [-1.1, 4.1], equal: true, xl: "x", yl: "ct" }), b = s.b, G = 1 / Math.sqrt(1 - b * b), S = 12;
      c.path([[0, 0], [S, S], [-S, S]], { close: true, fill: P.field, fillAlpha: 0.38, width: 0 });
      c.seg(-S, -S, S, S, { width: 1.6 }); c.seg(S, -S, -S, S, { width: 1.6 }); 
      if (s.hyp) [1, 2, 3].forEach((k) => { c.fn((x) => Math.sqrt(k * k + x * x), { width: 1, color: P.axis }); [1, -1].forEach((d) => { const p = []; for (let t = -3; t <= 6; t += 0.05) p.push([d * Math.sqrt(k * k + t * t), t]); c.path(p, { width: 1, color: P.axis }); }); });
      c.seg(-S * b, -S, S * b, S, { color: P.blue, width: 2.6 }); c.seg(-S, -S * b, S, S * b, { color: P.blue, width: 2.6 });
      for (let k = -4; k <= 6; k++) if (k) { c.dot(k * G * b, k * G, { color: P.blue, r: 3.5 }); c.dot(k * G, k * G * b, { color: P.blue, r: 3.5 }); }
      const tp = G * (s.t - b * s.x), xp = G * (s.x - b * s.t);
      c.seg(s.x, s.t, s.x, 0, { dash: [4, 4], width: 1.4 }); c.seg(s.x, s.t, 0, s.t, { dash: [4, 4], width: 1.4 });
      c.seg(s.x, s.t, G * b * tp, G * tp, { dash: [4, 4], width: 1.6, color: P.blue }); c.seg(s.x, s.t, G * xp, G * b * xp, { dash: [4, 4], width: 1.6, color: P.blue });
      const u = Math.min(3.7, 3.7 / Math.max(Math.abs(b), 0.01)); c.label("ct′", b * 3.75, 3.75, { color: P.blue, dx: b >= 0 ? 10 : -10, align: b >= 0 ? "left" : "right", dy: 4, size: 19 }); c.label("x′", u, u * b, { color: P.blue, dy: b >= 0 ? -12 : 22, size: 19 });
      c.label("{light}", -3.45, 3.45, { dx: 8, dy: -4, size: 16 }); c.handle(s.x, s.t); c.label("P", s.x, s.t, { dx: 13, dy: -8, size: 19 });
      g.hot.push({ x: c.X(s.x), y: c.Y(s.t), set(px, py) { s.x = Math.round(Math.max(-3.9, Math.min(3.9, c.ix(px))) * 20) / 20; s.t = Math.round(Math.max(-1, Math.min(4, c.iy(py))) * 20) / 20; } });
    },
    read(s) { const G = 1 / Math.sqrt(1 - s.b * s.b), i = s.x * s.x - s.t * s.t; return [["$\\gamma$", num(G, 3)], ["At rest $(x,ct)$", "(" + num(s.x, 2) + ", " + num(s.t, 2) + ")"], ["Moving $(x',ct')$", "(" + num(G * (s.x - s.b * s.t), 2) + ", " + num(G * (s.t - s.b * s.x), 2) + ")"], ["Interval $s^2=x^2-c^2t^2$", num(i, 3)], ["From the origin", Math.abs(i) < 1e-9 ? "lightlike" : i < 0 ? "timelike" : "spacelike"]]; }
  };

  /* ============================================================ quantum */
  const C = { mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], exp: (a) => { const r = Math.exp(a[0]); return [r * Math.cos(a[1]), r * Math.sin(a[1])]; } };
  // Square barrier of height 1 on 0 < x < a, units with hbar²/2m = 1.
  function barrier(E, a) {
    const k = Math.sqrt(E), q = E < 1 ? [0, Math.sqrt(1 - E)] : [Math.sqrt(E - 1), 0], K2 = [k, 0], i = [0, 1], ps = C.add(K2, q), mi = C.sub(K2, q), ep = C.exp(C.mul(i, C.mul(q, [a, 0]))), em = C.exp(C.mul(i, C.mul(q, [-a, 0])));
    const den = C.sub(C.mul(C.mul(ps, ps), em), C.mul(C.mul(mi, mi), ep)), t = C.div(C.mul(C.mul([4 * k, 0], q), C.exp([0, -k * a])), den), two = C.mul([2, 0], q), tk = C.mul(t, C.exp([0, k * a]));
    const c = C.mul(C.div(C.mul(ps, tk), two), em), d = C.mul(C.div(C.mul(C.sub(q, K2), tk), two), ep), r = C.sub(C.add(c, d), [1, 0]);
    const psi = (x) => x < 0 ? C.add(C.exp([0, k * x]), C.mul(r, C.exp([0, -k * x]))) : x > a ? C.mul(t, C.exp([0, k * x])) : C.add(C.mul(c, C.exp(C.mul(i, C.mul(q, [x, 0])))), C.mul(d, C.exp(C.mul(i, C.mul(q, [-x, 0])))));
    return { psi, T: t[0] * t[0] + t[1] * t[1], R: r[0] * r[0] + r[1] * r[1] };
  }
  const herm = (n, x) => { let a = Math.pow(Math.PI, -0.25) * Math.exp(-x * x / 2), b = 0; for (let k = 1; k <= n; k++) { const c = Math.sqrt(2 / k) * x * a - Math.sqrt((k - 1) / k) * b; b = a; a = c; } return a; };
  const fac = (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  function lag(n, a, x) { let p = 1, q = 1 + a - x; if (!n) return p; for (let k = 1; k < n; k++) { const r = ((2 * k + 1 + a - x) * q - (k + a) * p) / (k + 1); p = q; q = r; } return q; }
  const radial = (n, l, r) => Math.sqrt(Math.pow(2 / n, 3) * fac(n - l - 1) / (2 * n * fac(n + l))) * Math.exp(-r / n) * Math.pow(2 * r / n, l) * lag(n - l - 1, 2 * l + 1, 2 * r / n);
  function legendre(l, m, x) { let p = 1; const s = Math.sqrt(1 - x * x); for (let i = 1; i <= m; i++) p *= -(2 * i - 1) * s; if (l === m) return p; let q = x * (2 * m + 1) * p; for (let k = m + 2; k <= l; k++) { const r = ((2 * k - 1) * x * q - (k + m - 1) * p) / (k - m); p = q; q = r; } return q; }
  const SUBSHELL = "spdf";
  const quantum = {
    id: "quantum", tall: 1.45, name: "Quantum", alt: "Wavefunctions of a barrier, an oscillator and the hydrogen atom",
    state: { mode: "barrier", E: 0.7, a: 2, th: 0, n: 3, sq: false, N: 3, l: 2, m: 0 },
    note: (s) => ({
      barrier: ["The wave arrives from the left. Part of it gets through even when $E<V_0$, and at certain energies above the barrier all of it does. Drag along the lower plot to change the energy.", "More in chapter 21.", "physics-reader.html#ch21"],
      osc: ["Each curve is drawn at the height of its own energy. The band marks where a classical particle of the same energy could be; the wavefunction leaks out of it.", "More in chapter 18.", "physics-reader.html#ch18"],
      atom: ["A slice through the nucleus: the stronger the ink, the likelier the electron. The curve shows the chance of finding it at distance $r$ in any direction.", "More in chapter 19.", "physics-reader.html#ch19"]
    })[s.mode],
    controls: [
      { type: "choice", key: "mode", label: "System", options: [["barrier", "Barrier"], ["osc", "Harmonic oscillator"], ["atom", "Hydrogen atom"]] },
      { type: "range", key: "E", label: "Energy $E/V_0$", min: 0.05, max: 3, step: 0.01, show: (v) => num(v, 2), when: (s) => s.mode === "barrier" },
      { type: "range", key: "a", label: "Width $a\\sqrt{2mV_0}/\\hbar$", min: 0.2, max: 6, step: 0.1, show: (v) => num(v, 1), when: (s) => s.mode === "barrier" },
      { type: "range", key: "n", label: "Level $n$", min: 0, max: 7, step: 1, when: (s) => s.mode === "osc" },
      { type: "toggles", options: [["sq", "Show $|\\psi|^2$ instead of $\\psi$"]], when: (s) => s.mode === "osc" },
      { type: "range", key: "N", label: "Shell $n$", min: 1, max: 6, step: 1, when: (s) => s.mode === "atom" },
      { type: "range", key: "l", label: "Angular momentum $\\ell$", min: 0, max: (s) => Math.min(3, s.N - 1), step: 1, show: (v) => v + " (" + SUBSHELL[v] + ")", when: (s) => s.mode === "atom" },
      { type: "range", key: "m", label: "Magnetic number $|m|$", min: 0, max: (s) => s.l, step: 1, when: (s) => s.mode === "atom" },
      { type: "buttons", options: [["Pause", "toggle", "Play"]], when: (s) => s.mode === "barrier" }
    ],
    change(s) { s.l = Math.min(s.l, s.N - 1, 3); s.m = Math.min(s.m, s.l); },
    step(s, dt) { if (s.mode === "barrier") s.th += dt * 2.6; },
    scrub(s, px, py) { if (s.mode === "barrier" && s.f2 && py > s.f2.y - 10) s.E = Math.max(0.05, Math.min(3, Math.round(s.f2.ix(px) * 100) / 100)); },
    draw(g, s) { this[s.mode](g, s, K.P); },
    barrier(g, s, P) {
      const b = barrier(s.E, s.a), H = g.h * 0.62, c = F(g, { box: [0, 0, g.w, H], xr: [-14, 14 + s.a], yr: [-2.4, 4.4], xl: "x", yl: "{Re} ψ {and}", yt: false, grid: false });
      c.rect(0, -2.4, s.a, 4.4, { width: 1.4 });
      const w = [Math.cos(-s.th), Math.sin(-s.th)]; c.fn((x) => { const p = b.psi(x); return p[0] * p[0] + p[1] * p[1]; }, { color: P.red, width: 2 }); c.fn((x) => C.mul(b.psi(x), w)[0], { width: 2.4 });
      K.mathText(g.ctx, "|ψ|^2", c.x + 70, c.y - 12, { size: 16, color: P.red, halo: false });
      c.label("{in and reflected}", -13.6, 4.2, { dy: 8, size: 16 }); c.label("{through}", 13.6 + s.a, 4.2, { dy: 8, size: 16, align: "right" });
      const e = F(g, { box: [0, H, g.w, g.h - H], xr: [0, 3], yr: [0, 1.06], xl: "E / V_0", yl: "{Transmission} T", t: 30 }); s.f2 = e;
      e.under((x) => x > 1e-3 ? barrier(x, s.a).T : 0, 0.002, 3); e.fn((x) => x > 1e-3 && Math.abs(x - 1) > 1e-6 ? barrier(x, s.a).T : NaN, { width: 2.2, from: 0.002 }); e.v(1, { dash: [2, 5] }); e.v(s.E); e.handle(s.E, b.T);
    },
    osc(g, s, P) {
      const M = 4.9, c = F(g, { xr: [-M, M], yr: [0, 9.2], xl: "x / x_0", yl: "E / ħω", grid: false }), n = s.n;
      c.fn((x) => x * x / 2, { width: 2 }); const a = Math.sqrt(2 * n + 1);
      c.rect(-a, 0, a, 9.2, { width: 0, fillAlpha: 0.3 });
      for (let k = 0; k <= 7; k++) { const E = k + 0.5, on = k === n, f = (x) => E + (s.sq ? herm(k, x) ** 2 * 1.35 : herm(k, x) * 0.82); c.hz(E, { width: 0.9, dash: [3, 4] }); if (on) c.under((x) => f(x), -M, M, { width: 0, fillAlpha: 0 }); c.fn(f, { width: on ? 2.8 : 1.2, color: on ? P.red : P.ink, alpha: on ? 1 : 0.55 }); c.label("n = " + k, M, E, { dx: -6, dy: -6, align: "right", size: 15, color: on ? P.red : P.mute }); }
    },
    atom(g, s, P) {
      const two = wide(g), W = two ? g.w * 0.56 : g.w, H = two ? g.h : g.h * 0.62, R = [0, 5, 12, 22, 36, 54, 76][s.N], c = F(g, { box: [0, 0, W, H], xr: [-R, R], yr: [-R, R], equal: true, xl: "x / a_0", yl: "z / a_0", grid: false });
      const key = [s.N, s.l, s.m, Math.round(c.w), Math.round(c.h), P.ink].join(); // the picture only depends on these
      if (s.key !== key) {
        s.key = key; const sc = 2, w = Math.ceil(c.w / sc), h = Math.ceil(c.h / sc), im = new ImageData(w, h), v = new Float64Array(w * h); let mx = 0;
        const table = Array.from({ length: 700 }, (_, i) => radial(s.N, s.l, i / 699 * R * 2.4));
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = c.ix(c.x + (i + 0.5) * sc), z = c.iy(c.y + (j + 0.5) * sc), r = Math.hypot(x, z), q = r / (R * 2.4) * 699, k = Math.floor(q); if (k > 697) continue; const rr = table[k] + (q - k) * (table[k + 1] - table[k]), p = (rr * legendre(s.l, s.m, r ? z / r : 1)) ** 2; v[j * w + i] = p; if (r > 0.35 * s.N && p > mx) mx = p; }
        const rgb = parseInt(P.ink.slice(1), 16);
        for (let i = 0; i < v.length; i++) { const a = Math.min(1, Math.pow(v[i] / mx, 0.42)); im.data[4 * i] = rgb >> 16; im.data[4 * i + 1] = rgb >> 8 & 255; im.data[4 * i + 2] = rgb & 255; im.data[4 * i + 3] = 255 * a; }
        s.pic = document.createElement("canvas"); s.pic.width = w; s.pic.height = h; s.pic.getContext("2d").putImageData(im, 0, 0);
      }
      g.ctx.imageSmoothingQuality = "high"; g.ctx.drawImage(s.pic, c.x, c.y, c.w, c.h);
      const top = 1.12 * Math.max(...Array.from({ length: 400 }, (_, i) => { const r = i / 399 * R * 1.3; return (r * radial(s.N, s.l, r)) ** 2; })), e = F(g, { box: two ? [W, 0, g.w - W, g.h] : [0, H, g.w, g.h - H], xr: [0, R * 1.3], yr: [0, top], xl: "r / a_0", yl: "r^2R(r)^2" });
      const f = (r) => (r * radial(s.N, s.l, r)) ** 2; e.under(f, 0, R * 1.3); e.fn(f, { width: 2.4 }); const mean = (3 * s.N * s.N - s.l * (s.l + 1)) / 2; e.v(mean); e.label("⟨r⟩", mean, top, { dx: 7, dy: 14 });
    },
    read(s) {
      if (s.mode === "barrier") { const b = barrier(Math.abs(s.E - 1) < 1e-9 ? 1 + 1e-7 : s.E, s.a); return [["Transmitted $T$", num(100 * b.T, 2) + "%"], ["Reflected $R$", num(100 * b.R, 2) + "%"], ["A classical particle", s.E < 1 ? "always bounces back" : "always gets through"]]; }
      if (s.mode === "osc") { const a = Math.sqrt(2 * s.n + 1); let o = 0; for (let i = 0; i < 4000; i++) { const x = a + i * 0.002; o += 2 * herm(s.n, x) ** 2 * 0.002; } return [["Energy $E/\\hbar\\omega$", num(s.n + 0.5, 1)], ["Turning points $x/x_0$", "±" + num(a, 3)], ["Found outside them", num(100 * o, 1) + "%"]]; }
      return [["State", s.N + SUBSHELL[s.l] + ", |m| = " + s.m], ["Energy", num(-13.606 / (s.N * s.N), 3) + " eV"], ["Mean radius $\\langle r\\rangle/a_0$", num((3 * s.N * s.N - s.l * (s.l + 1)) / 2, 1)], ["Radial nodes", String(s.N - s.l - 1)], ["Angular nodes", String(s.l)]];
    }
  };

  /* =============================================================== heat */
  const GAS = { he: ["Helium", 4.0026], n2: ["Nitrogen", 28.013], xe: ["Xenon", 131.29] }, kB = 1.380649e-23, u0 = 1.66053907e-27, Rg = 8.314462618;
  const mb = (v, m, T) => 4 * Math.PI * Math.pow(m / (TAU * kB * T), 1.5) * v * v * Math.exp(-m * v * v / (2 * kB * T));
  const thermo = {
    id: "thermo", tall: 1.1, name: "Heat", alt: "Molecular speeds, a Carnot cycle, and quantum occupation numbers",
    state: { mode: "speeds", gas: "n2", T: 300, Th: 600, Tc: 300, r: 2.5, kT: 0.1, u: 0 },
    note: (s) => ({
      speeds: ["The faint curves are the other two gases at the same temperature. Heavy molecules are slower. Helium’s fast tail is why the Earth cannot hold on to it.", "More in chapter 10.", "physics-reader.html#ch10"],
      carnot: ["One mole of a monatomic ideal gas. The shaded area is the work done in each cycle. No engine running between the same two temperatures can do better.", "More in chapter 10.", "physics-reader.html#ch10"],
      quanta: ["Fermions never share a state, so their curve stops at one. Bosons pile up as $E$ approaches $\\mu$. Far to the right all three agree.", "More in chapter 11.", "physics-reader.html#ch11"]
    })[s.mode],
    controls: [
      { type: "choice", key: "mode", label: "Topic", options: [["speeds", "Molecular speeds"], ["carnot", "Carnot cycle"], ["quanta", "Fermi and Bose gases"]] },
      { type: "choice", key: "gas", label: "Gas", options: Object.entries(GAS).map(([k, v]) => [k, v[0]]), when: (s) => s.mode === "speeds" },
      { type: "range", key: "T", label: "Temperature $T$", min: 50, max: 1500, step: 10, show: (v) => v + " K", when: (s) => s.mode === "speeds" },
      { type: "range", key: "Th", label: "Hot reservoir $T_h$", min: 350, max: 900, step: 10, show: (v) => v + " K", when: (s) => s.mode === "carnot" },
      { type: "range", key: "Tc", label: "Cold reservoir $T_c$", min: 200, max: 340, step: 5, show: (v) => v + " K", when: (s) => s.mode === "carnot" },
      { type: "range", key: "r", label: "Isothermal expansion $V_2/V_1$", min: 1.3, max: 4, step: 0.1, show: (v) => num(v, 1) + "×", when: (s) => s.mode === "carnot" },
      { type: "range", key: "kT", label: "Temperature $k_BT/\\varepsilon_0$", min: 0.01, max: 1, step: 0.01, show: (v) => num(v, 2), when: (s) => s.mode === "quanta" },
      { type: "buttons", options: [["Pause", "toggle", "Play"]], when: (s) => s.mode === "carnot" }
    ],
    step(s, dt) { if (s.mode === "carnot") s.u = (s.u + dt * 0.55) % 4; },
    cycle(s) { const G = 5 / 3, V1 = 1, V2 = s.r, k = Math.pow(s.Th / s.Tc, 1 / (G - 1)), V3 = V2 * k, V4 = V1 * k, p = (V, T) => Rg * T / V; const at = (u) => { const i = Math.floor(u) % 4, f = u - Math.floor(u), mix = (a, b) => a * Math.pow(b / a, f); if (i === 0) { const V = mix(V1, V2); return [V, p(V, s.Th)]; } if (i === 1) { const V = mix(V2, V3); return [V, p(V, s.Th * Math.pow(V2 / V, G - 1))]; } if (i === 2) { const V = mix(V3, V4); return [V, p(V, s.Tc)]; } const V = mix(V4, V1); return [V, p(V, s.Tc * Math.pow(V4 / V, G - 1))]; }; return { at, V3 }; },
    draw(g, s) { this[s.mode](g, s, K.P); },
    speeds(g, s, P) {
      const m = GAS[s.gas][1] * u0, X = Math.min(6000, Math.max(900, 3.6 * Math.sqrt(2 * kB * s.T / m))), vp = Math.sqrt(2 * kB * s.T / m), pk = Math.max(...["n2", s.gas].map((k) => { const M = GAS[k][1] * u0; return mb(Math.sqrt(2 * kB * s.T / M), M, s.T); }));
      const c = F(g, { xr: [0, X], yr: [0, 1.18 * mb(vp, m, s.T) * 1000], xl: "{Speed} v {(m/s)}", yl: "{Share of molecules per m/s (thousandths)}" }), f = (v) => 1000 * mb(v, m, s.T);
      Object.entries(GAS).forEach(([k, q]) => { if (k !== s.gas) c.fn((v) => 1000 * mb(v, q[1] * u0, s.T), { width: 1.2, alpha: 0.45 }); });
      c.under(f, 0, X); c.fn(f, { width: 2.8 });
      [[vp, "v_p", -6, "right", 0.3], [vp * 2 / Math.sqrt(Math.PI), "v̄", 6, "left", 1], [vp * Math.sqrt(1.5), "v_{rms}", 7, "left", 0.3]].forEach(([v, l, dx, align, k]) => { c.seg(v, 0, v, f(v), { color: P.red, width: 1.6 }); c.label(l, v, f(v) * k, { dx, dy: k === 1 ? -9 : 0, align, color: P.red, size: 18 }); });
    },
    carnot(g, s, P) {
      const y = this.cycle(s), top = Rg * s.Th * 1.12, c = F(g, { xr: [0, y.V3 * 1.08], yr: [0, top / 1000], xl: "{Volume} V {(liters)}", yl: "{Pressure} P {(MPa)}" }), q = (u) => { const a = y.at(u); return [a[0], a[1] / 1000]; }, seg = (a, b) => Array.from({ length: 81 }, (_, i) => q(a + (b - a) * i / 80 - (i === 80 && b === 4 ? 1e-9 : 0)));
      c.path(seg(0, 4), { close: true, fill: P.field, fillAlpha: 0.55, width: 0 });
      c.fn((V) => Rg * s.Th / V / 1000, { width: 1, alpha: 0.4 }); c.fn((V) => Rg * s.Tc / V / 1000, { width: 1, alpha: 0.4 });
      c.path(seg(0, 1), { color: P.red, width: 3 }); c.path(seg(1, 2), { width: 2.4 }); c.path(seg(2, 3), { color: P.blue, width: 3 }); c.path(seg(3, 4), { width: 2.4 });
      const a = q(0.5), b = q(2.5); c.label("Q_h {in,} T_h", a[0], a[1], { dx: 12, dy: -8, color: P.red, size: 18 }); c.label("Q_c {out,} T_c", b[0], b[1], { dy: 26, color: P.blue, size: 18, align: "center" });
      [0, 1, 2, 3].forEach((i) => { const p = q(i); c.dot(p[0], p[1], { r: 4 }); c.label(String(i + 1), p[0], p[1], { dx: i === 0 || i === 3 ? -9 : 9, dy: i > 1 ? 18 : -7, align: i === 0 || i === 3 ? "right" : "left" }); });
      const p = q(s.u); c.handle(p[0], p[1], { r: 7 });
    },
    quanta(g, s, P) {
      const slim = g.w < 560, z = slim ? 15 : 17, c = F(g, { xr: slim ? [-1.7, 1.3] : [-1, 2], yr: [0, 2.6], xl: "(E − μ) / ε_0", yl: "{Particles per state}" }), t = s.kT, e = (x) => Math.exp(x / t);
      c.fn((x) => 1 / (e(x) + 1), { width: 2.8 }); c.fn((x) => x > 1e-4 ? 1 / (e(x) - 1) : NaN, { color: P.red, width: 2.6 }); c.fn((x) => 1 / e(x), { color: P.blue, width: 1.8, dash: [7, 5] }); c.v(0); c.hz(1, { dash: [2, 5] });
      c.label("{Fermi–Dirac}", c.x0, 1 / (e(c.x0) + 1), { dx: 8, dy: -10, size: z }); const xb = t * Math.log(1 + 1 / 2.1); c.label("{Bose–Einstein}", xb, 2.1, { dx: 12, color: P.red, size: z }); const xm = -t * Math.log(2.3); c.label("{Maxwell–Boltzmann}", xm, 2.3, { dx: -12, align: "right", color: P.blue, size: z });
    },
    read(s) {
      if (s.mode === "speeds") { const m = GAS[s.gas][1] * u0, v = Math.sqrt(2 * kB * s.T / m); let esc = 0; for (let i = 0; i < 4000; i++) { const w = 11186 + i * 4; esc += mb(w, m, s.T) * 4; } return [["Most likely $v_p$", num(v, 0) + " m/s"], ["Mean $\\bar v$", num(v * 2 / Math.sqrt(Math.PI), 0) + " m/s"], ["Root mean square", num(v * Math.sqrt(1.5), 0) + " m/s"], ["Faster than Earth’s escape speed", esc < 1e-300 ? "none" : num(esc)]]; }
      if (s.mode === "carnot") { const Q = Rg * s.Th * Math.log(s.r), q = Rg * s.Tc * Math.log(s.r); return [["Heat in $Q_h$", num(Q, 0) + " J"], ["Heat out $Q_c$", num(q, 0) + " J"], ["Work $W$", num(Q - q, 0) + " J"], ["Efficiency $1-T_c/T_h$", num(100 * (1 - s.Tc / s.Th), 1) + "%"]]; }
      return [["Fermions at $E=\\mu$", "0.5"], ["Width of the Fermi edge, $4k_BT/\\varepsilon_0$", num(4 * s.kT, 2)], ["Bosons at $E-\\mu=k_BT$", num(1 / (Math.E - 1), 3)]];
    }
  };

  K.mount([projectile, orbits, oscillator, optics, fields, relativity, quantum, thermo]);
})();
