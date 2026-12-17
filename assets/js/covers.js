// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/* =======================================================================
   The two covers on the home page.
   Mathematics: level curves of |p(z)| for a polynomial with draggable roots.
   Physics:     electric field lines of draggable point charges.
   ======================================================================= */
(function () {
  "use strict";
  const INK = "#131313";
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let covers = 0;
  function cover(canvas, points, draw) {
    const turn = covers++;
    let frame = 0;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, s = 1, grab = -1, touched = false, visible = true, raf = 0;
    const home = points.map((p) => ({ x: p.x, y: p.y }));

    function size() {
      const r = canvas.getBoundingClientRect();
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height; s = Math.min(w, h * 1.25) / 2;
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      paint();
    }
    // world coordinates: origin a little above centre, unit = s pixels
    const toX = (x) => w / 2 + x * s, toY = (y) => h * 0.44 - y * s;
    const frX = (px) => (px - w / 2) / s, frY = (py) => (h * 0.44 - py) / s;

    function paint() {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = INK; ctx.fillStyle = INK;
      ctx.lineJoin = ctx.lineCap = "round";
      draw(ctx, { w, h, s, toX, toY, frX, frY }, points);
    }
    function near(e) {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      let best = -1, bd = e.pointerType === "touch" ? 44 : 30;
      points.forEach(function (p, i) {
        const d = Math.hypot(toX(p.x) - px, toY(p.y) - py);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    }
    canvas.addEventListener("pointerdown", function (e) {
      grab = near(e);
      if (grab < 0) return;
      touched = true;
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add("dragging");
      e.preventDefault();
    });
    canvas.addEventListener("pointermove", function (e) {
      if (grab < 0) { canvas.style.cursor = near(e) < 0 ? "default" : "grab"; return; }
      const r = canvas.getBoundingClientRect();
      points[grab].x = frX(Math.max(14, Math.min(w - 14, e.clientX - r.left)));
      points[grab].y = frY(Math.max(14, Math.min(h - 14, e.clientY - r.top)));
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); });
    });
    const drop = function () { grab = -1; canvas.classList.remove("dragging"); };
    canvas.addEventListener("pointerup", drop);
    canvas.addEventListener("pointercancel", drop);

    // A slow drift until someone takes hold of a point. The two covers draw on
    // alternate frames, so no frame has to draw both.
    function drift(t) {
      if (touched) return;
      if (frame++ % 2 === turn % 2 && visible && !document.hidden) {
        points.forEach(function (p, i) {
          p.x = home[i].x + 0.075 * Math.sin(t / 3100 + i * 2.1);
          p.y = home[i].y + 0.075 * Math.cos(t / 3700 + i * 1.7);
        });
        paint();
      }
      requestAnimationFrame(drift);
    }
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(canvas);
    if (!still) requestAnimationFrame(drift);
  }

  /* ------------------------------------------------ level curves of |p| */
  function lemniscates(ctx, v, roots) {
    const step = 7, nx = Math.ceil(v.w / step) + 1, ny = Math.ceil(v.h / step) + 1;
    const f = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) {
      const y = v.frY(j * step);
      for (let i = 0; i < nx; i++) {
        const x = v.frX(i * step);
        let m = 1;
        for (let k = 0; k < roots.length; k++) {
          const a = x - roots[k].x, b = y - roots[k].y;
          m *= a * a + b * b;
        }
        f[j * nx + i] = 0.5 * Math.log(m + 1e-9);
      }
    }
    // The grid only finds the curves. Each crossing is then moved onto the true
    // curve, and each piece bends through a true point in the middle.
    function F(px, py) {
      let m = 1;
      for (let k = 0; k < roots.length; k++) { const a = v.frX(px) - roots[k].x, b = v.frY(py) - roots[k].y; m *= a * a + b * b; }
      return 0.5 * Math.log(m + 1e-9);
    }
    function cross(x0, y0, f0, x1, y1, f1, c) {
      let lo = 0, hi = 1, t = f0 / (f0 - f1);
      for (let n = 0; n < 2; n++) {
        const g = F(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t) - c;
        if (g > 0 === f0 > 0) { lo = t; f0 = g; } else { hi = t; f1 = g; }
        if (f0 === f1) break;
        t = lo + (hi - lo) * f0 / (f0 - f1);
      }
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    }
    function middle(p, q, c) {
      let x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, gx = 0, gy = 0;
      for (let k = 0; k < roots.length; k++) {
        const a = v.frX(x) - roots[k].x, b = v.frY(y) - roots[k].y, d = a * a + b * b + 1e-9;
        gx += a / d; gy -= b / d;
      }
      const g2 = (gx * gx + gy * gy) / v.s;
      if (g2 < 1e-6) return [x, y];
      const e = (F(x, y) - c) / g2, dx = -e * gx, dy = -e * gy, far = Math.hypot(dx, dy) / (0.35 * step);
      return far > 1 ? [x + dx / far, y + dy / far] : [x + dx, y + dy];
    }
    for (let l = -14; l <= 17; l++) {
      const c = l * 0.27;
      ctx.lineWidth = l % 4 === 0 ? 2.1 : 1.05;
      ctx.beginPath();
      for (let j = 0; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
          const o = j * nx + i, a = f[o] - c, b = f[o + 1] - c, d = f[o + nx] - c, e = f[o + nx + 1] - c;
          const code = (a > 0 ? 1 : 0) | (b > 0 ? 2 : 0) | (e > 0 ? 4 : 0) | (d > 0 ? 8 : 0);
          if (code === 0 || code === 15) continue;
          const x = i * step, y = j * step;
          const T = () => cross(x, y, a, x + step, y, b, c), R = () => cross(x + step, y, b, x + step, y + step, e, c);
          const B = () => cross(x, y + step, d, x + step, y + step, e, c), L = () => cross(x, y, a, x, y + step, d, c);
          const seg = function (p, q) {
            const m = middle(p, q, c);
            ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(2 * m[0] - (p[0] + q[0]) / 2, 2 * m[1] - (p[1] + q[1]) / 2, q[0], q[1]);
          };
          switch (code) {
            case 1: case 14: seg(L(), T()); break;
            case 2: case 13: seg(T(), R()); break;
            case 4: case 11: seg(R(), B()); break;
            case 8: case 7: seg(B(), L()); break;
            case 3: case 12: seg(L(), R()); break;
            case 6: case 9: seg(T(), B()); break;
            case 5: seg(L(), T()); seg(R(), B()); break;
            case 10: seg(T(), R()); seg(B(), L()); break;
          }
        }
      }
      ctx.stroke();
    }
    roots.forEach(function (r) {
      ctx.beginPath(); ctx.arc(v.toX(r.x), v.toY(r.y), 7, 0, 7); ctx.fill();
    });
  }

  /* ------------------------------------------------ field of the charges */
  function fieldLines(ctx, v, q) {
    function E(x, y) {
      let ex = 0, ey = 0;
      for (let k = 0; k < q.length; k++) {
        const a = x - q[k].x, b = y - q[k].y, r2 = a * a + b * b + 1e-7, c = q[k].q / (r2 * Math.sqrt(r2));
        ex += c * a; ey += c * b;
      }
      const m = Math.hypot(ex, ey) || 1;
      return [ex / m, ey / m];
    }
    const X = v.w / v.s * 0.9, Y = v.h / v.s * 0.9, h = 0.018, r0 = 0.055;
    const ends = q.map(() => []);
    function trace(k, th, sign) {
      let x = q[k].x + r0 * Math.cos(th), y = q[k].y + r0 * Math.sin(th);
      ctx.beginPath(); ctx.moveTo(v.toX(x), v.toY(y));
      let ax = 0, ay = 0, adx = 0, ady = 0;
      for (let n = 0; n < 420; n++) {
        const a = E(x, y), b = E(x + sign * h * a[0] / 2, y + sign * h * a[1] / 2);
        x += sign * h * b[0]; y += sign * h * b[1];
        ctx.lineTo(v.toX(x), v.toY(y));
        if (n === 26) { ax = x; ay = y; adx = b[0]; ady = b[1]; }
        if (Math.abs(x) > X || Math.abs(y) > Y) break;
        let hit = -1;
        for (let m = 0; m < q.length; m++) {
          if (m !== k && q[m].q * sign < 0 && Math.hypot(x - q[m].x, y - q[m].y) < r0) { hit = m; break; }
        }
        if (hit >= 0) { ends[hit].push(Math.atan2(y - q[hit].y, x - q[hit].x)); break; }
      }
      ctx.stroke();
      if (adx || ady) { // arrowhead along E
        const px = v.toX(ax), py = v.toY(ay), g = Math.atan2(-ady, adx), z = 6.5;
        ctx.beginPath(); ctx.moveTo(px + z * Math.cos(g), py + z * Math.sin(g));
        ctx.lineTo(px + z * Math.cos(g + 2.5), py + z * Math.sin(g + 2.5));
        ctx.lineTo(px + z * Math.cos(g - 2.5), py + z * Math.sin(g - 2.5)); ctx.fill();
      }
    }
    ctx.lineWidth = 1.35;
    q.forEach(function (c, k) {
      if (c.q <= 0) return;
      const n = Math.round(16 * c.q);
      for (let i = 0; i < n; i++) trace(k, (i + 0.5) / n * 2 * Math.PI, 1);
    });
    // lines that arrive at a negative charge from infinity
    q.forEach(function (c, k) {
      if (c.q >= 0) return;
      const n = Math.round(16 * -c.q);
      for (let i = 0; i < n; i++) {
        const th = (i + 0.5) / n * 2 * Math.PI;
        const near = ends[k].some((a) => Math.abs(Math.atan2(Math.sin(a - th), Math.cos(a - th))) < Math.PI / n);
        if (!near) trace(k, th, -1);
      }
    });
    q.forEach(function (c) {
      const x = v.toX(c.x), y = v.toY(c.y), r = 13;
      ctx.fillStyle = c.q > 0 ? INK : "#fff";
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = c.q > 0 ? "#fff" : INK;
      ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y);
      if (c.q > 0) { ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); }
      ctx.stroke(); ctx.strokeStyle = INK; ctx.fillStyle = INK;
    });
  }

  const m = document.getElementById("coverMath"), p = document.getElementById("coverPhys");
  if (m) cover(m, [{ x: -0.62, y: 0.30 }, { x: 0.16, y: 0.52 }, { x: 0.66, y: 0.02 }, { x: -0.16, y: -0.05 }], lemniscates);
  if (p) cover(p, [{ x: -0.52, y: 0.22, q: 1 }, { x: 0.40, y: 0.44, q: -1 }, { x: 0.30, y: -0.20, q: 1 }], fieldLines);
})();
