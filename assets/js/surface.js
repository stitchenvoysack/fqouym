// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
/* =======================================================================
   Pen-plotter surfaces for the two book pages.
   Each surface is a grid of quads painted back to front: filled with the
   paper colour, stroked in ink. Drag to turn it.
   ======================================================================= */
(function () {
  "use strict";
  const canvas = document.getElementById("model");
  if (!canvas) return;
  const { sin, cos, exp, sqrt, PI, abs, hypot, pow, acosh = Math.acosh } = Math;
  const g = (x, y, a, b, s) => exp(-((x - a) * (x - a) + (y - b) * (y - b)) / (2 * s * s));

  // u, v in [0,1] -> [x, y, z], roughly inside the unit ball
  const height = (R, f, k) => (u, v) => { const x = (2 * u - 1) * R, y = (2 * v - 1) * R; return [x / R, y / R, f(x, y) * k]; };
  const polar = (R, f, k) => (u, v) => { const r = 0.002 + u * R, t = v * 2 * PI; return [r * cos(t) / R, r * sin(t) / R, f(r, t) * k]; };

  const SURF = {
    /* mathematics, one per volume */
    modulus: { n: [42, 42], tilt: 1.02, f: height(1.75, (x, y) => Math.min(3, hypot(x * x - y * y + 1, 2 * x * y)), 0.36), dz: -0.45 },
    saddle: { n: [30, 30], tilt: 1.05, f: height(1, (x, y) => x * x - y * y, 0.62) },
    normal: { n: [44, 44], tilt: 1.12, f: height(2.6, (x, y) => exp(-(x * x - 1.2 * x * y + y * y) / 1.28), 0.95), dz: -0.35 },
    loss: { n: [48, 48], tilt: 0.98, f: height(1, (x, y) => 0.55 * (x * x + y * y) - 0.62 * g(x, y, -0.42, 0.3, 0.24) - 0.42 * g(x, y, 0.45, -0.34, 0.2) + 0.3 * g(x, y, 0.32, 0.42, 0.2) + 0.22 * g(x, y, -0.4, -0.5, 0.17), 0.95), dz: -0.2 },
    enneper: { n: [22, 72], tilt: 1.0, f: (u, v) => { const r = 0.02 + 1.28 * u, t = 2 * PI * v, k = 0.52; return [k * (r * cos(t) - pow(r, 3) * cos(3 * t) / 3), k * (-r * sin(t) - pow(r, 3) * sin(3 * t) / 3), k * r * r * cos(2 * t)]; } },
    /* physics */
    wells: { n: [46, 46], tilt: 0.98, f: height(1, (x, y) => -0.13 / hypot(x + 0.34, y, 0.2) - 0.075 / hypot(x - 0.42, y - 0.1, 0.17), 1.2), dz: 0.42 },
    slits: { n: [84, 60], tilt: 0.92, f: height(1, (x, y) => { const a = hypot(x + 1.05, y - 0.32), b = hypot(x + 1.05, y + 0.32); return 0.5 * (cos(26 * a) / sqrt(a + 0.25) + cos(26 * b) / sqrt(b + 0.25)); }, 0.13) },
    orbital: { n: [46, 64], tilt: 1.28, f: (u, v) => { const t = u * PI, p = v * 2 * PI, r = 0.98 * abs((3 * cos(t) * cos(t) - 1) / 2) ; return [r * sin(t) * cos(p), r * sin(t) * sin(p), r * cos(t)]; } },
    hole: { n: [24, 56], tilt: 0.95, f: polar(1, (r) => sqrt(Math.max(0, (r * 0.86 + 0.14) - 0.14)), 1.0), dz: -0.35 },
    higgs: { n: [26, 60], tilt: 1.02, f: polar(1.34, (r) => (r * r - 1) * (r * r - 1), 0.85), dz: -0.35 }
  };
  // The event horizon is a hole: start the radial grid at r_s instead of 0.
  SURF.hole.f = function (u, v) { const r = 0.14 + 0.86 * u, t = v * 2 * PI; return [r * cos(t), r * sin(t), sqrt(0.14 * (r - 0.14)) * 2]; };

  const ctx = canvas.getContext("2d");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const buttons = Array.from(document.querySelectorAll("[data-surface]"));
  let cur, mesh, yaw = 0.62, tilt = 1, w = 0, h = 0, drag = null, spin = !still, visible = true, paper = "#fff";

  function load(name) {
    cur = SURF[name]; tilt = cur.tilt;
    const [nu, nv] = cur.n, P = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const p = cur.f(i / nu, j / nv); P.push([p[0], p[1], p[2] + (cur.dz || 0)]);
    }
    mesh = { nu, nv, P, R: Math.max(...P.map((p) => hypot(p[0], p[1]))) };
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.surface === name)));
    paint();
  }
  function size() {
    const r = canvas.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    paper = getComputedStyle(canvas.closest(".masthead")).backgroundColor;
    paint();
  }
  function paint() {
    if (!mesh || !w || !h) return;
    const cy = cos(yaw), sy = sin(yaw), ct = cos(tilt), st = sin(tilt), S = Math.min(w / (2.14 * mesh.R), h / 2.02), D = 5.2;
    const Q = mesh.P.map(function (p) {
      const x = p[0] * cy - p[1] * sy, y = p[0] * sy + p[1] * cy;
      const Y = y * ct + p[2] * st, Z = -y * st + p[2] * ct, k = D / (D - Z);
      return [w / 2 + x * S * k, h / 2 - Y * S * k, Z];
    });
    const { nu, nv } = mesh, cells = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, c = [a, a + 1, a + nv + 2, a + nv + 1];
      cells.push([Q[c[0]][2] + Q[c[1]][2] + Q[c[2]][2] + Q[c[3]][2], c]);
    }
    cells.sort((a, b) => a[0] - b[0]);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = paper; ctx.strokeStyle = "#131313"; ctx.lineWidth = 1; ctx.lineJoin = "round";
    for (const [, c] of cells) {
      ctx.beginPath();
      ctx.moveTo(Q[c[0]][0], Q[c[0]][1]);
      for (let k = 1; k < 4; k++) ctx.lineTo(Q[c[k]][0], Q[c[k]][1]);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  canvas.addEventListener("pointerdown", function (e) { drag = [e.clientX, e.clientY]; spin = false; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", function (e) {
    if (!drag) return;
    yaw += (e.clientX - drag[0]) * 0.008;
    tilt = Math.max(0.1, Math.min(1.56, tilt + (e.clientY - drag[1]) * -0.006));
    drag = [e.clientX, e.clientY];
    paint();
  });
  ["pointerup", "pointercancel"].forEach((n) => canvas.addEventListener(n, () => { drag = null; }));
  buttons.forEach((b) => b.addEventListener("click", () => load(b.dataset.surface)));
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(canvas);
  let last = 0;
  (function tick(t) {
    if (spin && visible && !document.hidden && t - last > 30) { yaw += Math.min(60, t - last) * 0.00016; last = t; paint(); }
    requestAnimationFrame(tick);
  })(0);
  load(buttons[0].dataset.surface);
})();
