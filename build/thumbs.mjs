/* Line drawings for the sixteen lab tiles, computed from the thing each
   instrument shows. Output: inner SVG for a 100 x 100 viewBox. */
const { sin, cos, exp, sqrt, PI, abs, hypot } = Math;
const r1 = (v) => Math.round(v * 10) / 10;
const line = (pts) => "M" + pts.map((p) => r1(p[0]) + " " + r1(p[1])).join("L");
const path = (d, cls) => `<path${cls ? ` class="${cls}"` : ""} d="${d}"/>`;
const curve = (f, a = 8, b = 92, n = 90) => { const p = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; p.push([x, f(x)]); } return p; };
const para = (f, t0, t1, n = 120) => { const p = []; for (let i = 0; i <= n; i++) p.push(f(t0 + (t1 - t0) * i / n)); return p; };
const dot = (x, y, r = 2.6) => `<circle class="solid" cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>`;
const ell = (cx, cy, a, b, th = 0) => path(line(para((t) => [cx + a * cos(t) * cos(th) - b * sin(t) * sin(th), cy + a * cos(t) * sin(th) + b * sin(t) * cos(th)], 0, 2 * PI, 72)));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => sqrt(-2 * Math.log(rnd())) * cos(2 * PI * rnd());

export const thumbs = {
  plot() {
    const f = (x) => 50 - 22 * sin((x - 50) / 10) - (x - 50) * 0.22, a = 44, d = (f(a + .01) - f(a - .01)) / .02;
    return path(line(curve(f))) + path(line([[a - 26, f(a) - 26 * d], [a + 26, f(a) + 26 * d]])) + dot(a, f(a), 3);
  },
  riemann() {
    const f = (x) => 48 - 26 * sin((x - 8) / 21) + (x - 50) * .1; let s = "";
    for (let i = 0; i < 8; i++) { const x = 10 + i * 10; const y = f(x + 5); s += path(`M${x} 88V${r1(y)}H${x + 10}V88Z`, i % 2 ? "" : "shade") + path(`M${x} 88V${r1(y)}H${x + 10}V88`); }
    return s + path("M8 88H92") + path(line(curve(f, 8, 92)));
  },
  descent() {
    let s = ""; [6, 13, 21, 30, 40].forEach((r) => { s += ell(55, 52, r * 1.05, r * .55, -.5); });
    return s + path("M17 16L30 47L36 30L45 55L48 45L54 53") + dot(17, 16) + dot(55, 52, 3);
  },
  option() {
    const f = (x) => 84 - 9 * Math.log(1 + exp((x - 46) / 9)) * 1.32;
    return path("M8 84H46L92 23") + path(line(curve(f))) + path("M46 84V90");
  },
  prob() {
    let s = ""; for (let i = 0; i < 11; i++) { const x = 9 + i * 7.5, z = (x + 3.75 - 50) / 15, y = 86 - 60 * exp(-z * z / 2) * (1 + .13 * sin(i * 2.6)); s += path(`M${x} 86V${r1(y)}H${x + 7.5}V86`); }
    return s + path(line(curve((x) => 86 - 62 * exp(-(((x - 50) / 15) ** 2) / 2)))) + path("M8 86H92");
  },
  linalg() {
    const c = cos(-.55), d = sin(-.55);
    return ell(50, 50, 20, 20) + ell(50, 50, 40, 15, -.55) + path(`M50 50L${r1(50 + 40 * c)} ${r1(50 + 40 * d)}M50 50L${r1(50 - 15 * d)} ${r1(50 + 15 * c)}`) + dot(50 + 40 * c, 50 + 40 * d) + dot(50 - 15 * d, 50 + 15 * c);
  },
  fourier() {
    const t = 0.8, k = [1, 3, 5]; let x = 24, y = 50, s = "";
    k.forEach((n) => { const r = 17 / n; s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`; const nx = x + r * cos(n * t), ny = y - r * sin(n * t); s += path(line([[x, y], [nx, ny]])); x = nx; y = ny; });
    const f = (u) => 50 - 17 * k.reduce((a, n) => a + sin(n * (t + (u - 50) / 7)) / n, 0);
    return s + path(`M${r1(x)} ${r1(y)}H50`) + path(line(curve(f, 50, 94, 110))) + dot(x, y);
  },
  gbm() {
    let s = ""; seed = 11; for (let k = 0; k < 9; k++) { let v = 0; const p = [[8, 54]]; for (let i = 1; i <= 34; i++) { v += .0085 + .072 * gauss(); p.push([8 + i * 2.47, Math.max(6, Math.min(94, 54 - 31 * (exp(v) - 1) * 1.15))]); } s += path(line(p)); }
    return s;
  },
  projectile() {
    const d = []; let x = 8, y = 0, vx = 6.6, vy = 7.4; for (let i = 0; i < 200 && y >= 0; i++) { d.push([x, 86 - y]); const sp = hypot(vx, vy); vx -= .0115 * sp * vx * .1; vy -= (.52 + .0115 * sp * vy) * .1; x += vx * .1; y += vy * .1; }
    const v = para((t) => [8 + 6.6 * t * .5 * 1.0, 86 - (7.4 * t - .26 * t * t) * .5 * 2 * .72], 0, 28.4, 60).map((p) => [Math.min(94, 8 + (p[0] - 8) * .9), p[1]]);
    return path(line(v)) + path(line(d)) + path("M4 86H96") + dot(d[14][0], d[14][1], 3);
  },
  orbits() {
    return path(line(para((t) => { const r = 15.5 / (1 + .56 * cos(t * .93)); return [50 + r * 1.12 * cos(t), 50 + r * 1.12 * sin(t)]; }, 0, 2 * PI * 5.1, 420))) + dot(50, 50, 4);
  },
  oscillator() {
    const e = (x) => 34 * exp(-(x - 8) / 34);
    return path(line(curve((x) => 50 - e(x) * cos((x - 8) / 3.9), 8, 94, 200))) + path(line(curve((x) => 50 - e(x), 8, 94, 40))) + path(line(curve((x) => 50 + e(x), 8, 94, 40)));
  },
  optics() {
    let s = path("M18 6V37M18 43V57M18 63V94"); for (let i = 1; i <= 9; i++) [40, 60].forEach((y) => { const r = i * 7.4; s += path(line(para((t) => [18 + r * cos(t), y + r * sin(t)], -1.2, 1.2, 30))); });
    return s + path("M4 6V94M9 6V94M14 6V94");
  },
  fields() {
    const q = [[31, 50, 1], [69, 50, -1]]; let s = "";
    for (let i = 0; i < 14; i++) { const a = (i + .5) / 14 * 2 * PI; let x = 31 + 5 * cos(a), y = 50 + 5 * sin(a); const p = [[x, y]]; for (let n = 0; n < 260; n++) { let ex = 0, ey = 0; q.forEach((c) => { const dx = x - c[0], dy = y - c[1], r = hypot(dx, dy) ** 3; ex += c[2] * dx / r; ey += c[2] * dy / r; }); const m = hypot(ex, ey); x += ex / m; y += ey / m; if (x < 4 || x > 96 || y < 4 || y > 96 || hypot(x - 69, y - 50) < 5) break; if (n % 3 === 0) p.push([x, y]); } p.push([x, y]); s += path(line(p)); }
    return s + dot(31, 50, 5) + `<circle cx="69" cy="50" r="5"/>`;
  },
  relativity() {
    let s = path("M10 90L90 10M10 10L90 90M50 8V92M8 50H92"); [12, 23, 34].forEach((a) => { s += path(line(curve((x) => 50 - sqrt(a * a + (x - 50) ** 2), 50 - sqrt(42 * 42 - a * a), 50 + sqrt(42 * 42 - a * a), 40))) + path(line(curve((x) => 50 + sqrt(a * a + (x - 50) ** 2), 50 - sqrt(42 * 42 - a * a), 50 + sqrt(42 * 42 - a * a), 40))); });
    return s;
  },
  quantum() {
    const H = [() => 1, (x) => 2 * x, (x) => 4 * x * x - 2, (x) => 8 * x ** 3 - 12 * x], N = [1, 1.414, 2.83, 6.93]; let s = path(line(curve((X) => 90 - ((X - 50) / 11.6) ** 2 * 5.6, 8, 92, 60)));
    H.forEach((f, n) => { const y = 80 - n * 20; s += path(line(curve((X) => { const x = (X - 50) / 9; return y - 9.5 * f(x) * exp(-x * x / 2) / N[n]; }, 12, 88, 90))); });
    return s;
  },
  thermo() {
    let s = ""; [[13, 1], [20, .67], [30, .46]].forEach(([w, k]) => { s += path(line(curve((x) => { const v = (x - 8) / w; return 86 - 132 * k * v * v * exp(-v * v) * 1.45; }, 8, 94, 90))); });
    return s + path("M8 10V86H94");
  }
};
