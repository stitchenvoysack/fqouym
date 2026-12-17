"""The 32 figures of the physics book."""
from math import factorial
import numpy as np
from style import *
from mathematics import arc, logistic, ortho, phi, pi_ticks

PI = np.pi
HOLE = "#6a6a6a"  # stays grey when the dark theme inverts it


def axes(p, x0, x1, y0, y1, xl=None, yl=None):
    p.arrow((x0, 0), (x1, 0), AXIS, 0.8); p.arrow((0, y0), (0, y1), AXIS, 0.8)
    if xl: p.text(x1, 0, xl, dy=-9, ha="right")
    if yl: p.text(0, y1, yl, dx=6, dy=-3)


def charges(Q, power):
    """Field of point charges (q, x, y) falling as 1/r^power."""
    def E(x, y):
        a = b = 0
        for q, u, v in Q: r = np.hypot(x - u, y - v) + 1e-9; a += q * (x - u) / r ** (power + 1); b += q * (y - v) / r ** (power + 1)
        return a, b
    return E


def badge(p, x, y, s, c, r=0.15):
    p.ax.add_patch(plt.Circle((x, y), r, facecolor=c, edgecolor="white", lw=1.2, zorder=6)); p.ax.plot([x - r / 2, x + r / 2], [y, y], color="white", lw=1.6, zorder=7)
    if s > 0: p.ax.plot([x, x], [y - r / 2, y + r / 2], color="white", lw=1.6, zorder=7)


# -------------------------------------------------------------- figure 1.1
@panel("p1a", bare=True, xl=(-2.5, 2.5), yl=(-1.9, 1.9))
def _(p):
    E = charges([(1, -1, 0), (-1, 1, 0)], 1)
    for a in (np.arange(16) + 0.5) * PI / 8:
        q = streamline(E, (-1 + 0.1 * np.cos(a), 0.1 * np.sin(a)), stop=lambda v: np.hypot(v[0] - 1, v[1]) < 0.1 or abs(v[0]) > 6 or abs(v[1]) > 5, n=1500); p.line(*q.T, w=1); arrowhead(p, q, min(len(q) // 2, 42), size=0.085)
        if len(q) == 1501 or abs(q[-1]).max() > 3: s = streamline(E, (1 + 0.1 * np.cos(PI - a), 0.1 * np.sin(PI - a)), -1, n=500); p.line(*s.T, w=1); arrowhead(p, s, 42, sign=-1, size=0.085)
    badge(p, -1, 0, 1, RED); badge(p, 1, 0, -1, BLUE); p.text(-2.46, 0, r"$\nabla\cdot\mathbf{F}>0$", RED); p.text(2.46, 0, r"$\nabla\cdot\mathbf{F}<0$", BLUE, ha="right")


@panel("p1b", bare=True, xl=(-2.5, 2.5), yl=(-1.9, 1.9))
def _(p):
    for r, n in ((0.5, 6), (0.95, 10), (1.4, 14), (1.85, 20)):
        arc(p, (0, 0), r, 0, 2 * PI, color=GRID, w=0.8)
        for a in np.arange(n) * 2 * PI / n: c = np.array([r * np.cos(a), r * np.sin(a)]); u = 0.3 * r * np.array([-np.sin(a), np.cos(a)]); p.arrow(c - u / 2, c + u / 2, w=1.1, scale=7)
    p.dot(0, 0, RED, 34); p.text(0, 0, r"$\nabla\times\mathbf{F}=\omega\hat{\mathbf{z}}$", RED, dy=-13, ha="center")


# -------------------------------------------------------------- figure 2.1
def flight(v, th, k, g=9.81):
    t = np.linspace(0, 2 * v * np.sin(th) / g, 1500); f = lambda _, s: np.array([s[2], s[3], -k * np.hypot(s[2], s[3]) * s[2], -g - k * np.hypot(s[2], s[3]) * s[3]]); s = rk4(f, [0, 0, v * np.cos(th), v * np.sin(th)], t); n = np.argmax(s[5:, 1] < 0) + 5 if (s[5:, 1] < 0).any() else len(s); return t[:n], s[:n]


@panel("p2a", "$x$ (m)", "$y$ (m)", (0, 175), (0, 72))
def _(p):
    for d, c, q in ((30, BLUE, 108), (45, INK, 0), (60, GREEN, 0)): _, s = flight(40, np.radians(d), 0); p.line(s[:, 0], s[:, 1], c, 1.3); i = np.argmax(s[:, 1]); p.text(s[i, 0], s[i, 1], rf"${d}^\circ$", c, dy=8, ha="center")
    _, s = flight(40, PI / 4, 0.01); p.line(s[:, 0], s[:, 1], RED, 2.4); p.text(72, 8, r"$45^\circ$ with drag", RED, dx=7, dy=-1); p.ax.set_xticks([0, 50, 100, 150])


@panel("p2b", "time (s)", "energy / $E_0$", (0, 5.77), (0, 1.12))
def _(p):
    t, s = flight(40, PI / 4, 0); K = (s[:, 2] ** 2 + s[:, 3] ** 2) / 1600; p.line(t, K, BLUE, 1.3); p.line(t, 1 - K, GREEN, 1.3); p.line(t, 0 * t + 1); t, s = flight(40, PI / 4, 0.01); p.line(t, (s[:, 2] ** 2 + s[:, 3] ** 2 + 2 * 9.81 * s[:, 1]) / 1600, RED, 2.2)
    p.text(5.7, 1, "$K+U$, no air", dy=7, ha="right"); p.text(0.75, 0.66, "$K$", BLUE, dx=8, dy=10); p.text(1.35, 0.35, "$U$", GREEN, dx=8, dy=-4); p.text(4.5, 0.29, "$K+U$ with drag", RED, dy=-10, ha="center")


# -------------------------------------------------------------- figure 3.1
@panel("p3a", "$r/r_0$", r"$V_{\mathrm{eff}}$", (0, 5), (-0.62, 0.45), zero=True)
def _(p):
    r = np.linspace(0.3, 5, 400); V = lambda r: 1 / (2 * r * r) - 1 / r; p.line(r, V(r), w=2.2)
    for E, c, l in ((0.25, RED, "hyperbola"), (0, MUTE, "parabola"), (-0.3, BLUE, "ellipse")):
        a = 1 / (1 + np.sqrt(1 + 2 * E)); b = 1 / (1 - np.sqrt(1 + 2 * E)) if E < 0 else 5; p.line([a, b], [E, E], c, 1.5); p.dot(a, E, c, 14); p.text(4.95 if E >= 0 else 1.55, E, l, c, dy=8, ha="right" if E >= 0 else "center")
        if E < 0: p.dot(b, E, c, 14)
    p.dot(1, -0.5, GREEN, 30); p.text(1, -0.5, "circle", GREEN, dy=-9, ha="center")


@panel("p3b", bare=True, xl=(-3.0, 2.2), yl=(-1.98, 1.98))
def _(p):
    for e, c, l in ((0, GREEN, "$e=0$"), (0.55, BLUE, "$e=0.55$"), (1, INK, "$e=1$"), (1.5, RED, "$e=1.5$")):
        m = PI if e < 1 else np.arccos(-1 / e) - 0.05; t = np.linspace(-m, m, 500); r = 1 / (1 + e * np.cos(t)); p.line(r * np.cos(t), r * np.sin(t), c)
    p.dot(0, 0, INK, 70); p.text(0, 0, "$M$", dx=8, dy=-1); p.text(1, 0, "$e=0$", GREEN, dx=5); p.text(-2.22, 0, "0.55", BLUE, dx=-5, ha="right"); p.text(-1.3, 1.78, "1", dx=-7, dy=6, ha="right"); p.text(-0.62, 1.86, "1.5", RED, dx=14, dy=-1)


# -------------------------------------------------------------- figure 4.1
@panel("p4a", bare=True, xl=(-0.5, 4.75), yl=(-1.05, 2.95))
def _(p):
    a = np.radians(27); u, n = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)]); L = 4.7; p.poly([(0, 0), (L * u[0], 0), L * u], a=0.35, edge=INK, w=1.5); arc(p, (0, 0), 0.75, 0, a, w=1); p.text(0.86, 0.19, r"$\theta$")
    o = 2.5 * u; B = [o - 0.45 * u, o + 0.45 * u, o + 0.45 * u + 0.62 * n, o - 0.45 * u + 0.62 * n]; p.poly(B, a=1, edge=INK, w=1.5, zorder=3); c = o + 0.31 * n
    p.arrow(c, c + 1.18 * n, BLUE, 2.2); p.arrow(c, c - np.array([0, 1.33]), RED, 2.2); p.arrow(c, c + 1.15 * u, GREEN, 2.2); p.dot(*c, z=7); p.text(*(c + 1.18 * n), r"$N=mg\,\cos\theta$", BLUE, dx=-5, dy=5, ha="center"); p.text(*(c - np.array([0, 1.33])), "$mg$", RED, dy=-9, ha="center"); p.text(*(c + 1.15 * u), r"$f_s=mg\,\sin\theta$", GREEN, dx=2, dy=10, ha="center")


@panel("p4b", "applied force", "friction", (0, 2.3), (0, 1.28))
def _(p):
    p.line([0, 1], [0, 1], w=2.2); p.line([1, 2.3], [0.72, 0.72], RED, 2.2); p.dash([1, 1], [0, 1]); p.dot(1, 1); p.dash([0, 1], [0.72, 0.72]); p.ax.set_xticks([1], [r"$\mu_sN$"]); p.ax.set_yticks([0.72, 1], [r"$\mu_kN$", r"$\mu_sN$"])
    p.text(0.5, 0.5, "holds still", dx=-7, dy=9, ha="right"); p.text(1.65, 0.72, "slides", RED, dy=9, ha="center"); p.text(1, 1, "slips", dx=6, dy=7)


# -------------------------------------------------------------- figure 5.1
@panel("p5a", "$t/RC$", None, (0, 5), (0, 1.09))
def _(p):
    t = np.linspace(0, 5, 300); p.line(t, 1 - np.exp(-t)); p.line(t, np.exp(-t), RED); p.dash([1, 1], [0, 0.632]); p.dash([0, 1], [0.632, 0.632]); p.dot(1, 0.632); p.text(1, 0.632, "63.2%", dx=7, dy=-6); p.text(3.4, 0.95, r"$V_C/\mathcal{E}$", dy=-11, ha="center"); p.text(2.2, 0.12, r"$IR/\mathcal{E}$", RED, dx=4, dy=9)


@panel("p5b", r"$\omega_0t$", r"$V_C/\mathcal{E}$", (0, 14), (0, 1.72))
def _(p):
    t = np.linspace(0, 14, 400); z = 0.2; w = np.sqrt(1 - z * z); p.dash([0, 14], [1, 1]); p.line(t, 1 - np.exp(-z * t) * (np.cos(w * t) + z / w * np.sin(w * t))); p.line(t, 1 - np.exp(-t) * (1 + t), GREEN); z = 2; a, b = z - np.sqrt(z * z - 1), z + np.sqrt(z * z - 1); p.line(t, 1 - (b * np.exp(-a * t) - a * np.exp(-b * t)) / (b - a), RED)
    p.text(3.2, 1.53, r"underdamped, $\zeta=0.2$", dy=8, dx=-8); p.text(12.5, 1, "critical", GREEN, dy=9, ha="center"); p.text(5.0, 0.72, r"overdamped, $\zeta=2$", RED, dx=2, dy=-9)


# -------------------------------------------------------------- figure 6.1
@panel("p6a", bare=True, xl=(-3.3, 2.6), yl=(-2.0, 2.45))
def _(p):
    f, so, h = 1.0, 2.5, 1.2; si = f * so / (so - f); hi = -h * si / so; p.line([-3.2, 2.5], [0, 0], AXIS, 0.9); y = np.linspace(-1.7, 1.7, 60); p.poly(np.vstack([np.c_[0.17 * (1 - (y / 1.7) ** 2), y], np.c_[-0.17 * (1 - (y / 1.7) ** 2), y][::-1]]), a=0.75, edge=INK, w=1.1)
    for q, c in ((h, RED), (0, INK), (hi, BLUE)): p.line([-so, 0, si], [h, q, hi], c, 1.2)
    p.arrow((-so, 0), (-so, h), INK, 2.4, z=6); p.arrow((si, 0), (si, hi), INK, 2.4, z=6); p.dot([-f, f], [0, 0]); p.text(-f, 0, "$F$", dy=-10, ha="center"); p.text(f, 0, "$F'$", dy=10, dx=3, ha="center"); p.text(-so, h, "object", dy=9, ha="center"); p.text(si, hi, "image", dy=-10, ha="center")
    p.arrow((-so, 2.05), (0, 2.05), MUTE, 0.9, style="<|-|>", scale=6); p.arrow((0, 2.05), (si, 2.05), MUTE, 0.9, style="<|-|>", scale=6); p.text(-so / 2, 2.05, "$s_o$", dy=8, ha="center"); p.text(si / 2, 2.05, "$s_i$", dy=8, ha="center")


@panel("p6b", "$s_o/f$", "$s_i/f$", (0, 5), (-4.6, 5.6), zero=True)
def _(p):
    a = np.linspace(0, 0.9, 100); b = np.linspace(1.15, 5, 200); p.line(a, a / (a - 1), RED); p.line(b, b / (b - 1)); p.dash([1, 1], [-4.6, 5.6]); p.dash([0, 5], [1, 1]); p.dot(2, 2); p.text(2, 2, "same size", dx=6, dy=8); p.text(3.4, 3.7, "real, inverted", ha="center"); p.text(1.1, -2.8, "virtual, upright\n(magnifying glass)", RED, dx=2)


# -------------------------------------------------------------- figure 7.1
@panel("p7a", r"$\theta$", r"$p_\theta/m\ell^2\omega_0$", (-1.6 * PI, 1.6 * PI), (-3.1, 3.4), grid=False)
def _(p):
    q, y = np.meshgrid(np.linspace(-1.6 * PI, 1.6 * PI, 240), np.linspace(-3.1, 3.1, 160)); E = y * y / 2 + 1 - np.cos(q); p.ax.contourf(q, y, E, levels=[0, 2], colors=[p.fill], alpha=0.45); p.ax.contour(q, y, E, levels=[0.25, 0.8, 1.45], colors=INK, linewidths=1); p.ax.contour(q, y, E, levels=[2.7, 3.7], colors=BLUE, linewidths=1); p.ax.contour(q, y, E, levels=[2], colors=RED, linewidths=2); p.dot(0, 0); p.dot([-PI, PI], [0, 0], RED, open=True); pi_ticks(p.ax, [-1, 0, 1])
    p.text(0, 0.35, "swinging", ha="center"); p.text(0, 3.05, "going over the top", BLUE, ha="center"); p.text(PI, 0, "separatrix", RED, dy=-14, ha="center")


@panel("p7b", "$q$", "$p$", (-1.75, 1.75), (-1.2, 1.2), grid=False)
def _(p):
    q, y = np.meshgrid(np.linspace(-1.75, 1.75, 240), np.linspace(-1.2, 1.2, 160)); E = y * y / 2 - q * q / 2 + q ** 4 / 4; p.ax.contourf(q, y, E, levels=[-1, 0], colors=[p.fill], alpha=0.45); p.ax.contour(q, y, E, levels=[-0.2, -0.12], colors=INK, linewidths=1, linestyles="solid"); p.ax.contour(q, y, E, levels=[0.1, 0.3], colors=BLUE, linewidths=1); t = np.linspace(0, np.sqrt(2), 400); s = np.sqrt(np.maximum(t * t - t ** 4 / 2, 0))
    for a in (1, -1): p.line(a * t, s, RED, 2); p.line(a * t, -s, RED, 2)
    p.dot([-1, 1], [0, 0]); p.dot(0, 0, RED, open=True); p.text(0, 0.96, "crosses both wells", BLUE, ha="center"); p.text(0, -0.45, "separatrix", RED, dy=-6, ha="center")


# -------------------------------------------------------------- figure 8.1
@panel("p8a", r"$\omega/\omega_0$", "$A/(F_0/k)$", (0, 2.5), (0, 5.6))
def _(p):
    r = np.linspace(0, 2.5, 500)
    for z, c, y in ((0.1, INK, 4.8), (0.2, BLUE, 4.25), (0.4, GREEN, 3.7), (1, RED, 3.15)): p.line(r, 1 / np.hypot(1 - r * r, 2 * z * r), c); p.text(1.6, y, rf"$\zeta={z}$", c)


@panel("p8b", "$x/L$", None, (0, 1.17), (-0.9, 7.2), grid=False)
def _(p):
    x = np.linspace(0, 1, 300)
    for n in (1, 2, 3, 4):
        y0 = 2.1 * (n - 1); y = 0.75 * np.sin(n * PI * x); p.area(x, y0 + y, y0 - y, a=0.5); p.line(x, y0 + y); p.line(x, y0 - y, w=0.8); p.dash([0, 1], [y0, y0], w=0.7); p.dot(np.arange(n + 1) / n, np.full(n + 1, y0), RED, 18); p.text(1.02, y0, f"$n={n}$", dx=4)
    p.ax.set_yticks([]); p.ax.spines["left"].set_visible(False); p.ax.set_xticks([0, 0.25, 0.5, 0.75, 1], ["0", "¼", "½", "¾", "1"])


# -------------------------------------------------------------- figure 9.1
@panel("p9a", "$r$", "long-run values of $x_n$", (2.8, 4), (0, 1))
def _(p):
    r = np.linspace(2.8, 4, 2200); o = logistic(r, 800, 160); p.ax.scatter(np.tile(r, 160), o.ravel(), s=0.05, color=INK, lw=0, alpha=0.55, rasterized=True); p.dash([3.5699] * 2, [0, 1], RED, 1.2); p.text(3.5699, 0.06, r"$r_\infty\approx3.57$", RED, dx=-5, ha="right"); p.text(3.84, 1, "period 3", BLUE, dy=8, ha="center"); p.ax.set_xticks([3, 3.25, 3.5, 3.75, 4], ["3", "3.25", "3.5", "3.75", "4"])


@panel("p9b", "$x$", "$z$", (-21, 21), (0, 50), grid=False)
def _(p):
    t = np.linspace(0, 46, 11500); s = rk4(lambda _, q: np.array([10 * (q[1] - q[0]), q[0] * (28 - q[2]) - q[1], q[0] * q[1] - 8 / 3 * q[2]]), [1, 1, 20], t)[800:]; p.line(s[:, 0], s[:, 2], w=0.45, rasterized=True); c = np.sqrt(72); p.dot([-c, c], [27, 27], RED, 30); p.text(0, 47, r"$\sigma=10,\ \rho=28,\ \beta=8/3$", ha="center")


# ------------------------------------------------------------- figure 10.1
@panel("p10a", "$V/V_1$", "$P/P_1$", (0, 6.4), (0, 1.13))
def _(p):
    g, T = 5 / 3, 0.6; V2 = 2.4; k = T ** (-1 / (g - 1)); a = np.linspace(1, V2, 60); b = np.linspace(V2, V2 * k, 60); c = np.linspace(V2 * k, k, 60); d = np.linspace(k, 1, 60)
    A, B, C, D = 1 / a, (1 / V2) * (V2 / b) ** g, T / c, (T / k) * (k / d) ** g; p.poly(np.vstack([np.c_[a, A], np.c_[b, B], np.c_[c, C], np.c_[d, D]])); v = np.linspace(0.4, 6.4, 200); p.line(v, 1 / v, AXIS, 0.7); p.line(v, T / v, AXIS, 0.7)
    p.line(a, A, RED, 2.3); p.line(b, B); p.line(c, C, BLUE, 2.3); p.line(d, D); p.dot([1, V2, V2 * k, k], [1, 1 / V2, T / V2 / k, T / k]); p.text(1.6, 0.62, "$Q_h$ in at $T_h$", RED, dx=6, dy=7); p.text(3.5, T / 3.5, "$Q_c$ out at $T_c$", BLUE, dx=-14, dy=-13); p.text(2.15, 0.35, "$W$", ha="center", halo=False)


@panel("p10b", "speed (m/s)", "share per m/s (thousandths)", (0, 1800), (0, 3.7))
def _(p):
    v = np.linspace(0, 1800, 400); m, k = 28.013 * 1.66054e-27, 1.380649e-23
    for T, c, q in ((100, BLUE, 330), (300, INK, 560), (900, RED, 1000)): f = lambda v: 4e3 * PI * (m / (2 * PI * k * T)) ** 1.5 * v * v * np.exp(-m * v * v / (2 * k * T)); p.line(v, f(v), c); p.text(q, f(q), f"{T} K", c, dx=7, dy=7); p.area(v, f(v)) if T == 300 else 0


# ------------------------------------------------------------- figure 11.1
@panel("p11a", r"$(\varepsilon-\mu)/k_BT$", r"$\langle n\rangle$", (-4, 5), (0, 3))
def _(p):
    x = np.linspace(-4, 5, 500); p.line(x, 1 / (np.exp(x) + 1), w=2.2); y = np.linspace(0.05, 5, 300); p.line(y, 1 / np.expm1(y), RED); p.dash(x, np.exp(-x), BLUE, 1.3); p.ax.axvline(0, color=AXIS, lw=0.8); p.text(-3.9, 1, "Fermi–Dirac", dy=9); p.text(0.42, 1.95, "Bose–Einstein", RED, dx=8); p.text(-0.95, 2.6, "Maxwell–\nBoltzmann", BLUE, dx=-7, ha="right")


@panel("p11b", r"$T/\Theta$", "$C_V/3Nk_B$", (0, 1.5), (0, 1.12))
def _(p):
    T = np.linspace(0.01, 1.5, 250); f = lambda x: x ** 4 * np.exp(-x) / (-np.expm1(-x)) ** 2; D = []
    for t in T: x = np.linspace(1e-6, 1 / t, 1500); D.append(3 * t ** 3 * np.trapezoid(f(x), x))
    E = (1 / T) ** 2 * np.exp(-1 / T) / (-np.expm1(-1 / T)) ** 2; p.dash([0, 1.5], [1, 1]); p.line(T, D, w=2.2); p.line(T, E, RED); p.text(1.48, 1, "Dulong–Petit", MUTE, dy=8, ha="right"); p.text(0.2, 0.65, "Debye", dx=-1, dy=8, ha="right"); p.text(0.3, 0.45, "Einstein", RED, dx=5, dy=-8); q = np.linspace(0, 0.115, 40); p.dash(q, 4 * PI ** 4 / 5 * q ** 3, BLUE, 1.4); p.text(0.09, 0.05, r"$\propto T^3$", BLUE, dx=10, dy=0)


# ------------------------------------------------------------- figure 12.1
@panel("p12a", "$m$", "$F(m)-F(0)$", (-1.6, 1.6), (-0.52, 1.15), zero=True)
def _(p):
    m = np.linspace(-1.6, 1.6, 300); p.ax.axvline(0, color=AXIS, lw=0.8); F = lambda a: a * m * m + 0.4 * m ** 4; p.line(m, F(0.55), BLUE); p.line(m, F(0), GREEN); p.line(m, F(-0.7), w=2.2); s = np.sqrt(0.7 / 0.8); p.dot([-s, s], [-0.7 ** 2 / 1.6] * 2, RED, 30); p.dot(0, 0, BLUE); p.text(0.6, 0.35, "$T>T_c$", BLUE, dx=-4, dy=16, ha="center"); p.text(-1.17, 0.75, "$T=T_c$", GREEN, dx=7, dy=-2); p.text(s, -0.31, "$T<T_c$", RED, dy=-10, ha="center"); 


@panel("p12b", "$T/T_c$", "$M/M_0$", (0, 1.25), (0, 1.1))
def _(p):
    t = np.concatenate([np.linspace(0.05, 0.98, 200), 1 - np.geomspace(0.02, 1e-9, 200)]); K = 0.5 * np.log(1 + np.sqrt(2)); O = np.maximum(1 - np.sinh(2 * K / t) ** -4.0, 0) ** 0.125; M = np.ones_like(t)
    for _ in range(20000): M = np.tanh(M / t)
    p.line(np.r_[t, 1, 1.25], np.r_[O, 0, 0], w=2.2); p.line(t, M, RED); p.text(0.7, 0.99, "2D Ising (Onsager)", dy=9, ha="center"); p.text(0.8, 0.71, "mean field", RED, dx=-6, dy=-8, ha="right"); p.text(1.02, 0.55, r"$\beta=\frac{1}{8}$", dx=2); p.text(0.86, 0.32, r"$\beta=\frac{1}{2}$", RED, ha="center")


# ------------------------------------------------------------- figure 13.1
@panel("p13a", bare=True, xl=(-2.5, 2.5), yl=(-1.9, 1.9))
def _(p):
    Q = [(1, -1, 0), (-1, 1, 0)]; E = charges(Q, 2); X, Y = np.meshgrid(np.linspace(-2.6, 2.6, 260), np.linspace(-2, 2, 200)); V = sum(q / np.hypot(X - a, Y - b) for q, a, b in Q); lv = [0.12, 0.3, 0.55, 0.95, 1.7, 3.2]; p.ax.contour(X, Y, V, levels=lv, colors=RED, linewidths=0.8); p.ax.contour(X, Y, -V, levels=lv, colors=BLUE, linewidths=0.8); p.dash([0, 0], [-1.9, 1.9], w=0.8)
    for a in (np.arange(14) + 0.5) * PI / 7:
        q = streamline(E, (-1 + 0.12 * np.cos(a), 0.12 * np.sin(a)), stop=lambda v: np.hypot(v[0] - 1, v[1]) < 0.12 or abs(v[0]) > 5 or abs(v[1]) > 4, n=1200); p.line(*q.T, w=1.1); arrowhead(p, q, min(len(q) // 2, 38), size=0.085)
        if np.hypot(q[-1, 0] - 1, q[-1, 1]) > 0.2: s = q * [-1, 1]; p.line(*s.T, w=1.1); arrowhead(p, s, 38, sign=-1, size=0.085)
    badge(p, -1, 0, 1, RED); badge(p, 1, 0, -1, BLUE)


@panel("p13b", r"$\omega/\omega_0$", "$I/I_0$", (0, 2.5), (0, 1.1))
def _(p):
    r = np.linspace(0.02, 2.5, 700)
    for Q, c, q in ((1, RED, 1.03), (3, BLUE, 0.95), (10, INK, 0.87)): A = lambda r: 1 / np.sqrt(1 + (Q * (r - 1 / r)) ** 2); p.line(r, A(r), c); p.text(2.05, q, f"$Q={Q}$", c); h = 1 / (2 * Q); p.dot([np.sqrt(1 + h * h) - h, np.sqrt(1 + h * h) + h], [2 ** -0.5] * 2, c, 14)
    p.dash([0, 2.5], [2 ** -0.5] * 2); p.text(2.47, 0.755, r"half power, $1/\sqrt{2}$", MUTE, ha="right", size=9.6)


# ------------------------------------------------------------- figure 14.1
@panel("p14a", bare=True, xl=(-2.7, 2.7), yl=(-2.05, 2.05))
def _(p):
    # field lines of a loop are contours of the flux function rho * A_phi
    Z, R = np.meshgrid(np.linspace(-2.8, 2.8, 281), np.linspace(-2.1, 2.1, 211)); t = np.linspace(0, PI, 400)[:, None, None]; r = abs(R); F = r * np.trapezoid(np.cos(t) / np.sqrt(1 + r * r + Z * Z - 2 * r * np.cos(t) + 4e-4), t[:, 0, 0], axis=0); F0 = [0.03, 0.12, 0.27, 0.5, 0.83, 1.3, 2.0, 2.9]
    for s in (1, -1): p.ax.contour(Z, R, np.where(s * R >= 0, F, np.nan), levels=F0, colors=INK, linewidths=1)
    p.line([-2.7, 2.7], [0, 0], w=1); [p.arrow((x - 0.05, 0), (x + 0.16, 0), scale=10) for x in (-1.6, 0, 1.6)]
    for y, m in ((1, "."), (-1, "x")): p.ax.add_patch(plt.Circle((0, y), 0.15, facecolor=p.fill, edgecolor=INK, lw=1.3, zorder=6)); p.ax.plot(0, y, m, color=INK, ms=6 if m == "." else 7, mew=1.4, zorder=7)
    p.text(2.65, 0, r"$\mathbf{B}$", dy=9, ha="right"); p.text(0, 1, "$I$ out", dx=14, dy=0, size=10); p.text(0, -1, "$I$ in", dx=14, size=10)


@panel("p14b", "$H$", "$B$", (-3, 3), (-1.25, 1.25), zero=True)
def _(p):
    h = np.linspace(-3, 3, 300); f = lambda h: np.tanh(1.15 * h); u, d = f(h - 0.8), f(h + 0.8); e = (d - u)[-1] / 2; p.area(h, u, d); p.line(h, u); p.line(h, d, BLUE); p.ax.axvline(0, color=AXIS, lw=0.8); v = np.linspace(0, 3, 200); p.dash(v, f(v) * np.minimum(1, v / 1.1) ** 0.6, INK, 1); p.dot([0, 0], [f(0.8), -f(0.8)], RED); p.dot([0.8, -0.8], [0, 0], RED); p.text(0, f(0.8), "$B_r$", RED, dx=-7, dy=7, ha="right"); p.text(0.8, 0, "$H_c$", RED, dx=6, dy=-9); p.ax.set_xticks([0]); p.ax.set_yticks([0])
    i = 175; arrowhead(p, np.c_[h, u], i, size=0.0); p.arrow((h[i], u[i]), (h[i + 8], u[i + 8]), scale=11); i = 125; p.arrow((h[i], d[i]), (h[i - 8], d[i - 8]), BLUE, scale=11)


# ------------------------------------------------------------- figure 15.1
@panel("p15a", "angle of incidence", "reflectance", (0, 90), (0, 1.03))
def _(p):
    a = np.radians(np.linspace(0, 90, 400)); n = 1.5; c = np.cos(a); b = np.sqrt(1 - (np.sin(a) / n) ** 2); s, q = ((c - n * b) / (c + n * b)) ** 2, ((n * c - b) / (n * c + b)) ** 2; x = np.degrees(a); p.line(x, s); p.line(x, q, RED); p.dash(x, (s + q) / 2, BLUE, 1.2); B = np.degrees(np.arctan(n)); p.dot(B, 0, RED, 30); p.ax.set_xticks([0, 30, 60, 90], ["0°", "30°", "60°", "90°"]); p.text(66, np.interp(66, x, s), "$R_s$", dx=-6, dy=7, ha="right"); p.text(83, np.interp(83, x, q), "$R_p$", RED, dx=5, dy=-6); p.arrow((38, 0.33), (B - 0.8, 0.025), RED, 1); p.text(38, 0.33, "no $p$ light reflected\nat Brewster’s 56.3°", RED, dy=13, ha="center"); p.text(3, 0.04, "4%", dy=9); p.text(76, np.interp(76, x, (s + q) / 2), "mean", BLUE, dx=-3, dy=5, ha="right", size=9.4)


@panel("p15b", bare=True, xl=(-1.55, 1.55), yl=(-1.18, 1.18))
def _(p):
    t = np.linspace(0, 2 * PI, 600); p.line([0, 0], [-1.05, 1.05], AXIS, 0.8); p.line([-1.2, 1.2], [0, 0], AXIS, 0.8); a = np.sin(t) ** 2; b = np.sin(2 * t) ** 2; p.poly(np.c_[a * np.sin(t), a * np.cos(t)], edge=INK, w=1.8); p.line(b * np.sin(t), b * np.cos(t), RED); p.arrow((0, -0.2), (0, 0.2), BLUE, 2.6, z=6); p.text(1, 0, "dipole\n" + r"$\sin^2\theta$", dx=4, dy=16); p.text(0.72, 0.72, r"quadrupole $\sin^2\!\theta\,\cos^2\!\theta$".replace(r"\!", ""), RED, dx=-8, dy=11, ha="center"); p.text(0, 1.05, "axis", MUTE, dx=5)


# ------------------------------------------------------------- figure 16.1
@panel("p16a", r"$a\sin\theta/\lambda$", "$I/I_0$", (-2.3, 2.3), (0, 1.08))
def _(p):
    u = np.linspace(-2.3, 2.3, 1800); e = np.sinc(u) ** 2; I = e * np.cos(4 * PI * u) ** 2; p.area(u, I); p.line(u, I, w=1.1); p.dash(u, e, RED, 1.3); p.text(0.42, 0.62, "one slit alone", RED, dx=8, dy=3)


@panel("p16b", r"round-trip phase $\delta$", "transmission", (-0.35 * PI, 4.35 * PI), (0, 1.08))
def _(p):
    d = np.linspace(-0.35 * PI, 4.35 * PI, 1500)
    for R, c, l in ((0.2, BLUE, 0.62), (0.6, GREEN, 0.3), (0.95, INK, 0.05)): F = 4 * R / (1 - R) ** 2; T = lambda d: 1 / (1 + F * np.sin(d / 2) ** 2); p.line(d, T(d), c, 1.6 if R > 0.9 else 1.4); p.text(PI if R != 0.6 else 3 * PI, T(PI), f"$R={R}$", c, dy=9, ha="center")
    pi_ticks(p.ax, [0, 1, 2, 3, 4])


# ------------------------------------------------------------- figure 17.1
@panel("p17a", bare=True, xl=(-3.1, 3.1), yl=(-2.0, 2.75))
def _(p):
    b = 0.45; S = 6; p.poly([(0, 0), (S, S), (-S, S)], a=0.4); p.poly([(0, 0), (S, -S), (-S, -S)], a=0.2); axes(p, -3, 3.05, -1.95, 2.7, "$x$", "$ct$")
    for s in (1, -1): p.line([-S, S], [-S * s, S * s], w=1.4)
    x = np.linspace(-3.1, 3.1, 200)
    for k in (1, 2): p.line(x, np.hypot(k, x), AXIS, 0.8); t = np.linspace(-2, 2.7, 200); p.line(np.hypot(k, t), t, AXIS, 0.8); p.line(-np.hypot(k, t), t, AXIS, 0.8)
    p.line([-1.9 * b, 2.5 * b], [-1.9, 2.5], RED, 1.8); p.line([-2.9, 2.9], [-2.9 * b, 2.9 * b], RED, 1.8); g = 1 / np.sqrt(1 - b * b); p.dot([g * b, 2 * g * b], [g, 2 * g], RED); p.dot([g, 2 * g], [g * b, 2 * g * b], RED); p.dot([0, 0], [1, 2]); p.dot([1, 2], [0, 0]); p.text(2.5 * b, 2.5, "$ct'$", RED, dx=5, dy=2); p.text(2.85, 2.85 * b, "$x'$", RED, dy=9, ha="center"); p.text(-0.9, 1.75, "future", ha="center"); p.text(-2.4, 0.55, "elsewhere", ha="center", size=10); p.text(-2.25, 2.25, "light", dx=8, dy=0)


@panel("p17b", "$v/c$", "energy / $mc^2$", (0, 1.04), (0, 4))
def _(p):
    b = np.linspace(0, 0.98, 400); g = 1 / np.sqrt(1 - b * b); p.line(b, g - 1, w=2.2); p.line(np.linspace(0, 1, 50), np.linspace(0, 1, 50) ** 2 / 2, RED); p.line(b, g, BLUE, 1.3); p.dash([1, 1], [0, 4]); p.text(0.6, 1.25, r"total, $\gamma$", BLUE, dy=9, dx=-4, ha="center"); p.text(0.83, 0.79, r"kinetic, $\gamma-1$", dx=-6, dy=10, ha="right"); p.text(0.7, 0.245, r"Newton, $\frac{1}{2}v^2/c^2$", RED, dx=-6, dy=-7)


# ------------------------------------------------------------- figure 18.1
def hermite(n, x):
    a, b = PI ** -0.25 * np.exp(-x * x / 2), 0
    for k in range(1, n + 1): a, b = np.sqrt(2 / k) * x * a - np.sqrt((k - 1) / k) * b, a
    return a


@panel("p18a", r"$x/x_0$", r"$E/\hbar\omega$", (-4.3, 4.3), (0, 5.7), grid=False)
def _(p):
    x = np.linspace(-4.3, 4.3, 400); p.line(x, x * x / 2, AXIS, 1.4)
    for n in range(5): E = n + 0.5; p.dash([-4.3, 4.3], [E, E], w=0.6); y = hermite(n, x); p.area(x, E + 0.9 * y * y, E, a=0.75); p.line(x, E + 0.55 * y, w=1.3); p.text(4.25, E, f"$n={n}$", dy=6, ha="right", size=9.6)


def T_barrier(E, g):
    E = np.asarray(E, float); k = np.sqrt(np.abs(1 - E) + 1e-12) * g; return np.where(E < 1, 1 / (1 + np.sinh(k) ** 2 / (4 * E * np.abs(1 - E) + 1e-15)), 1 / (1 + np.sin(k) ** 2 / (4 * E * np.abs(E - 1) + 1e-15)))


@panel("p18b", "$E/V_0$", "$T$", (0, 3), (0, 1.08))
def _(p):
    E = np.linspace(0.002, 3, 900); p.ax.axvspan(0, 1, color=p.fill, alpha=0.35, lw=0)
    for g, c, q, dx, dy, ha in ((1, BLUE, 0.5, -4, 8, "right"), (3, INK, 1.12, 7, -8, "left"), (6, RED, 1.05, 6, -6, "left")): p.line(E, T_barrier(E, g), c)
    p.text(0.45, 0.66, "$g=1$", BLUE, dx=-6, dy=4, ha="right"); p.text(1.3, 0.55, "$g=3$", dx=4, dy=2); p.text(1.12, 0.2, "$g=6$", RED, dx=4); p.text(0.5, 1.0, "tunnelling", ha="center", size=10); p.text(2.95, 0.12, r"$g=a\sqrt{2mV_0}/\hbar$", ha="right")


# ------------------------------------------------------------- figure 19.1
def radial(n, l, r):
    x = 2 * r / n; a, b = np.ones_like(r), 2 * l + 2 - x; m = n - l - 1
    if m == 0: L = a
    else:
        for k in range(1, m): a, b = b, ((2 * k + 2 * l + 2 - x) * b - (k + 2 * l + 1) * a) / (k + 1)
        L = b
    return np.sqrt((2 / n) ** 3 * factorial(m) / (2 * n * factorial(n + l))) * np.exp(-r / n) * x ** l * L


@panel("p19a", "$r/a_0$", "$a_0r^2R^2$", (0, 25), (0, 0.6))
def _(p):
    r = np.linspace(0, 25, 700)
    for n, l, c, q, dx, dy in ((1, 0, INK, 1.3, 7, 4), (2, 0, BLUE, 5.9, 2, 9), (2, 1, GREEN, 3.4, -4, 8), (3, 0, RED, 14.2, 3, 9), (3, 2, AMBER, 9, 0, 8)): y = (r * radial(n, l, r)) ** 2; assert abs(np.trapezoid((np.linspace(0, 200, 9000) * radial(n, l, np.linspace(0, 200, 9000))) ** 2, np.linspace(0, 200, 9000)) - 1) < 1e-4; p.line(r, y, c); p.text(q, np.interp(q, r, y), f"{n}{'spd'[l]}", c, dx=dx, dy=dy, ha="center" if dx <= 3 else "left")


@panel("p19b", None, "energy (eV)", (0, 10), (-14.8, 0.9), grid=False)
def _(p):
    E = lambda n: -13.606 / n ** 2
    for n in range(1, 7): p.line([0.2, 8.4], [E(n)] * 2, w=1.2); n < 5 and p.text(8.5, E(n), f"$n={n}$" if n < 4 else r"$4,5,\dots$", dy={1: 0, 2: 0, 3: -3, 4: 5}[n], size=9.8)
    p.dash([0.2, 8.4], [0, 0]); x = 0.7
    for lo, c, l, m in ((1, BLUE, "Lyman\n(ultraviolet)", 5), (2, RED, "Balmer\n(visible)", 5), (3, GREEN, "Paschen\n(infrared)", 6)):
        s = x
        for hi in range(lo + 1, m + 1): p.arrow((x, E(hi)), (x, E(lo)), c, 1.2, scale=7); x += 0.52
        p.text((s + x - 0.52) / 2, E(lo), l, c, dy=-13, ha="center", size=9.6) if lo > 1 else p.text(x - 0.4, -8, l, c, size=9.6); x += 0.75
    p.ax.set_xticks([]); p.ax.spines["bottom"].set_visible(False)


# ------------------------------------------------------------- figure 20.1
@panel("p20a", r"$\Omega_0t$", "$P_2(t)$", (0, 4 * PI), (0, 1.16))
def _(p):
    t = np.linspace(0, 4 * PI, 700)
    for d, c, l in ((0, INK, r"$\Delta=0$"), (1, BLUE, r"$\Delta=\Omega_0$"), (2, RED, r"$\Delta=2\Omega_0$")): W = np.sqrt(1 + d * d); p.line(t, np.sin(W * t / 2) ** 2 / W ** 2, c); p.text([PI, 2 * PI, 2 * PI][d], [1, 0.92, 0.8][d], l, c, dy=[8, 0, 0][d], ha="center")
    pi_ticks(p.ax, [0, 1, 2, 3, 4])


@panel("p20b", r"scattering angle $\theta$", r"$d\sigma/d\Omega$ (relative)", (10, 180), (0.02, 3e4), log="y")
def _(p):
    t = np.radians(np.linspace(10, 180, 300)); x = np.degrees(t)
    for m, c, l, q, dy in ((0, INK, r"Rutherford, $\mu=0$", 40, 0), (0.5, BLUE, r"$\mu=0.5k$", 14, 14), (1.2, RED, r"$\mu=1.2k$", 14, 1.7)): y = 16 / (m * m + 4 * np.sin(t / 2) ** 2) ** 2; p.line(x, y, c); p.text(q, dy or np.interp(q, x, y), l, c, dx=0 if dy else 6, dy=0 if dy else 11)
    p.ax.set_xticks([30, 90, 150], ["30°", "90°", "150°"])


# ------------------------------------------------------------- figure 21.1
Z0 = 5.5


def well():
    o = []
    for k in range(4):
        f = (lambda z: z * np.tan(z) - np.sqrt(Z0 ** 2 - z * z)) if k % 2 == 0 else (lambda z: -z / np.tan(z) - np.sqrt(Z0 ** 2 - z * z)); a, b = k * PI / 2 + 1e-9, min((k + 1) * PI / 2 - 1e-9, Z0 - 1e-12)
        for _ in range(80): m = (a + b) / 2; a, b = (m, b) if f(m) < 0 else (a, m)
        o.append(a)
    return o


@panel("p21a", "$z=ka$", None, (0, 6), (0, 7))
def _(p):
    R = np.linspace(0.6, Z0, 500); f = lambda z: np.sqrt(np.maximum((Z0 / z) ** 2 - 1, 0)); p.line(R, f(R), w=2.2)
    for k in range(4): z = np.linspace(k * PI / 2 + 1e-3, (k + 1) * PI / 2 - 1e-3, 400); z = z[z < 6]; y = np.tan(z) if k % 2 == 0 else -1 / np.tan(z); p.line(z, np.where(y < 9, y, np.nan), BLUE if k % 2 == 0 else RED, 1.4)
    w = np.array(well()); p.dot(w, f(w), INK, 34); p.text(1.67, 6.3, r"$\sqrt{z_0^2/z^2-1}$", size=9); p.text(4.4, 3.1, r"$\tan z$", BLUE, dx=-4, dy=4, ha="right"); p.text(5.72, 3.2, r"$-\cot z$", RED, dx=0, ha="right"); p.text(1.38, 5.0, "even", BLUE, dx=6, dy=-2); p.text(2.95, 5.0, "odd", RED, dx=5)
    p.ax.set_xticks([k * PI / 2 for k in range(4)], ["0", r"$\pi/2$", r"$\pi$", r"$3\pi/2$"])


@panel("p21b", "$x/a$", "$E/V_0$", (-2, 2), (-0.03, 1.24), grid=False)
def _(p):
    p.ax.axvspan(-2, -1, color=p.fill, alpha=0.45, lw=0); p.ax.axvspan(1, 2, color=p.fill, alpha=0.45, lw=0); p.line([-2, -1, -1, 1, 1, 2], [1, 1, 0, 0, 1, 1], AXIS, 1.6); x = np.linspace(-2, 2, 500)
    for k, z in enumerate(well()): K = np.sqrt(Z0 ** 2 - z * z); g = np.cos if k % 2 == 0 else np.sin; y = np.where(abs(x) < 1, g(z * x), np.sign(x) ** k * g(z) * np.exp(-K * (abs(x) - 1))); y /= np.sqrt(np.trapezoid(y * y, x)); E = (z / Z0) ** 2; p.dash([-2, 2], [E, E], w=0.6); p.line(x, E + 0.085 * y, [INK, BLUE, GREEN, RED][k]); p.text(1.97, E, f"$n={k+1}$", [INK, BLUE, GREEN, RED][k], dy=7, ha="right", size=9.6)


# ------------------------------------------------------------- figure 22.1
@panel("p22a", bare=True, xl=(-1.75, 1.75), yl=(-1.32, 1.35))
def _(p):
    V = lambda q: ortho(np.array(q, float), 28, 20)[0]; t = np.linspace(0, 2 * PI, 200); p.ax.fill(np.cos(t), np.sin(t), color=p.fill, alpha=0.3, lw=0); p.line(np.cos(t), np.sin(t), w=1.6); q, d = ortho(np.c_[np.cos(t), np.sin(t), 0 * t], 28, 20)
    for k, c in ((d >= 0, 1.2), (d < 0, 0.6)): p.line(np.where(k, q[:, 0], np.nan), np.where(k, q[:, 1], np.nan), AXIS, c)
    for v, l, dx, dy in (((1.32, 0, 0), "$x$", -4, -7), ((0, 1.25, 0), "$y$", 8, 0), ((0, 0, 1.22), r"$|0\rangle$", 13, 3)): p.arrow((0, 0), V(v), AXIS, 0.9); p.text(*V(v), l, dx=dx, dy=dy, ha="center")
    p.line(*np.array([V((0, 0, 0)), V((0, 0, -1))]).T, AXIS, 0.9); p.dot(*V((0, 0, -1))); p.dot(*V((0, 0, 1))); p.text(*V((0, 0, -1)), r"$|1\rangle$", dy=-11, ha="center"); th, ph = 0.95, 1.05; s = np.array([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)]); p.arrow((0, 0), V(s), RED, 2.3); f = [s[0], s[1], 0]; p.dash(*np.array([V(s), V(f), (0, 0)]).T, RED, 1); p.text(*V(s), r"$|\psi\rangle$", RED, dx=6, dy=7)
    a = np.linspace(0, th, 30); p.line(*np.array([V(0.42 * np.array([np.sin(u) * np.cos(ph), np.sin(u) * np.sin(ph), np.cos(u)])) for u in a]).T, w=1); a = np.linspace(0, ph, 30); p.line(*np.array([V(0.42 * np.array([np.cos(u), np.sin(u), 0])) for u in a]).T, w=1); h = V(0.55 * np.array([np.sin(th / 2) * np.cos(ph), np.sin(th / 2) * np.sin(ph), np.cos(th / 2)])); p.text(*h, r"$\theta$", ha="center"); h = V(0.6 * np.array([np.cos(ph / 2), np.sin(ph / 2), 0])); p.text(*h, r"$\varphi$", ha="center")


@panel("p22b", r"angle between analysers", r"$E(\theta)$", (0, 180), (-1.1, 1.1), zero=True)
def _(p):
    t = np.linspace(0, 180, 300); q, l = -np.cos(np.radians(t)), t / 90 - 1; p.ax.fill_between(t, q, l, color=p.fill, alpha=0.6, lw=0); p.line(t, q, w=2.2); p.dash(t, l, RED, 1.5); p.text(118, 0.47, "quantum singlet", dx=-7, dy=7, ha="right"); p.text(178, 0.27, "best local model", RED, ha="right"); p.ax.set_xticks([0, 45, 90, 135, 180], ["0°", "45°", "90°", "135°", "180°"]); p.ax.set_yticks([-1, -0.5, 0, 0.5, 1])


# ------------------------------------------------------------- figure 23.1
@panel("p23a", "bias (V)", "current (mA)", (-0.62, 0.82), (-6, 52), zero=True)
def _(p):
    v = np.linspace(-0.62, 0.8, 600); I = 1e-9 * 1e3 * 0.4 * np.expm1(v / 0.0404); p.ax.axvline(0, color=AXIS, lw=0.8); p.line(v, np.minimum(I, 70), w=2.2); p.text(-0.3, 0, r"reverse: only $-I_s$ flows", dy=10, ha="center"); p.dash([0.65, 0.65], [0, 52], RED, 1.1); p.text(0.65, 30, r"turns on" + "\n" + r"near 0.65 V", RED, dx=-7, ha="right"); p.ax.set_yticks([0, 10, 20, 30, 40, 50])


@panel("p23b", "position", "electron energy", (-3, 3), (-1.0, 2.0), grid=False)
def _(p):
    x = np.linspace(-3, 3, 400); w = 1.0; s = np.where(x < -w, 1, np.where(x > w, 0, np.where(x < 0, 1 - (x + w) ** 2 / (2 * w * w), (w - x) ** 2 / (2 * w * w)))); p.ax.axvspan(-w, w, color=p.fill, alpha=0.45, lw=0); Ec, Ev = 0.75 + 0.75 * s, -0.4 + 0.75 * s; p.line(x, Ec, w=2.2); p.line(x, Ev, BLUE, 2.2); p.dash([-3, 3], [0.52, 0.52], RED, 1.3); p.text(-2.95, 1.5, "$E_c$", dy=8); p.text(-2.95, 0.35, "$E_v$", BLUE, dy=-9); p.text(2.95, 0.52, "$E_F$", RED, dy=-8, ha="right"); p.text(-2, -0.72, "$p$ side", ha="center"); p.text(2, -0.72, "$n$ side", ha="center"); p.text(0, -0.72, "depletion", ha="center"); p.dash([1, 2.2], [1.5, 1.5]); p.dash([-1, 1], [1.5, 1.5]); p.arrow((1.9, 0.75), (1.9, 1.5), w=1.1, style="<|-|>", scale=7); p.text(1.9, 1.12, r"$eV_{\mathrm{bi}}$", dx=6); p.ax.set_xticks([]); p.ax.set_yticks([])


# ------------------------------------------------------------- figure 24.1
@panel("p24a", bare=True, xl=(-3.1, 3.1), yl=(-1.95, 2.35))
def _(p):
    a = 0.92; t = np.linspace(0, 2 * PI, 400); C = lambda r: np.c_[np.sqrt(r * r + a * a) * np.sin(t), r * np.cos(t)]; rp, rm = 1 + np.sqrt(1 - a * a), 1 - np.sqrt(1 - a * a); p.poly(C(1 + np.sqrt(1 - (a * np.cos(t)) ** 2)), a=0.55, edge=BLUE, w=1.6); p.poly(C(rp), HOLE, 1); q = C(rm); p.ax.plot(*q.T, color="white", lw=1.1, dashes=(4, 3)); p.dot([-a, a], [0, 0], RED, 34); p.arrow((0, 1.45), (0, 2.25), w=1.6); p.text(0, 2.2, "$J$", dx=7)
    p.text(0, 1.02, "outer horizon $r_+$", "white", ha="center", halo=False, size=9.6); p.text(0, 0.0, "ring", "white", ha="center", halo=False, size=9.6); p.text(0, -0.84, "inner horizon $r_-$", "white", ha="center", halo=False, size=9.6); p.text(2.15, 0.7, "ergo-\nsphere", BLUE, dx=4, dy=8)


@panel("p24b", "spin $a/M$", "$r/M$", (0, 1), (0, 9.6))
def _(p):
    a = np.linspace(0, 1, 500); A = 1 + np.cbrt(1 - a * a) * (np.cbrt(1 + a) + np.cbrt(1 - a)); B = np.sqrt(3 * a * a + A * A); d = np.sqrt((3 - A) * (3 + A + 2 * B)); p.line(a, 3 + B + d, RED); p.line(a, 3 + B - d); p.line(a, 1 + np.sqrt(1 - a * a), BLUE); p.dash(a, 1 - np.sqrt(1 - a * a), BLUE, 1.3); p.text(0.45, 7.5, "ISCO, retrograde", RED, dx=-2, dy=12, ha="center"); p.text(0.45, 4.45, "ISCO, prograde", dx=8, dy=7); p.text(0.3, 1.95, "horizon $r_+$", BLUE, dy=8, ha="center"); p.text(0.6, 0.2, "$r_-$", BLUE, dy=9, ha="center"); p.dot(0, 6); p.ax.set_yticks([0, 2, 4, 6, 8]); p.ax.set_xticks([0, 0.25, 0.5, 0.75, 1], ["0", "0.25", "0.5", "0.75", "1"])


# ------------------------------------------------------------- figure 25.1
@panel("p25a", "$L/E$ (km/GeV)", "probability", (0, 1500), (0, 1.12))
def _(p):
    x = np.linspace(0, 1500, 500); s = 0.98 * np.sin(1.267 * 2.5e-3 * x) ** 2; p.line(x, 1 - s, w=2.2); p.line(x, s, RED); m = PI / 2 / (1.267 * 2.5e-3); p.dash([m, m], [0, 1.03]); p.text(20, 1.0, r"$\nu_\mu\to\nu_\mu$", dx=22, dy=7); p.text(m, 1.0, r"$\nu_\mu\to\nu_\tau$", RED, dx=4, dy=7)


@panel("p25b", r"$(x-\mu)/\sigma$", None, (-4, 4), (0, 0.46), grid=False)
def _(p):
    x = np.linspace(-4, 4, 500)
    for k, a in ((3, 0.25), (2, 0.4), (1, 0.75)): m = abs(x) <= k + 0.01; p.area(x[m], phi(x[m]), a=a)
    p.line(x, phi(x), w=2.2)
    for k, l, y in ((1, "68.3%", 0.17), (2, "95.4%", 0.035), (3, "99.7%", -1)):
        if y > 0: p.ax.vlines([-k, k], 0, phi(k), color=INK, lw=0.8)
    p.text(0, 0.15, "68.3%\n" + r"within $1\sigma$", ha="center", halo=False); p.text(1.9, 0.12, r"95.4% within $2\sigma$", dx=-9); p.text(2.55, 0.05, r"99.7%" + "\n" + r"within $3\sigma$", dx=-2, dy=7, size=9.6); p.ax.set_yticks([]); p.ax.spines["left"].set_visible(False)


# ------------------------------------------------------------- figure 26.1
@panel("p26a", "$k$", "$E$", (-PI, PI), (0, 5.4), grid=False)
def _(p):
    k = np.linspace(-PI, PI, 400); U = 0.45; q = abs(k); e = lambda k: k * k / 6; a, b = e(q), e(q - 2 * PI); m, d = (a + b) / 2, np.hypot((a - b) / 2, U); lo, hi = m - d, m + d; g0, g1 = lo.max(), hi.min(); p.ax.axhspan(g0, g1, color=p.fill, alpha=0.55, lw=0); p.dash(k, a, w=0.9); p.dash(k, b, w=0.9); p.line(k, lo, w=2.2); p.line(k, hi, RED, 2.2); p.arrow((-PI * 0.93, g0), (-PI * 0.93, g1), w=1.1, style="<|-|>", scale=7); p.text(-PI * 0.9, (g0 + g1) / 2, r"$E_g=2|U_G|$", dx=3); p.text(0, 0.05, "valence band", dy=12, ha="center"); p.text(0, 3.9, "conduction\nband", RED, ha="center"); p.ax.set_xticks([-PI, 0, PI], [r"$-\pi/a$", "0", r"$\pi/a$"]); p.ax.set_yticks([])


@panel("p26b", "$k$", r"$\omega$", (-PI, PI), (0, 2.1), grid=False)
def _(p):
    k = np.linspace(-PI, PI, 400); m, M = 1.0, 2.0; s = 1 / m + 1 / M; r = np.sqrt(s * s - 4 * np.sin(k / 2) ** 2 / (m * M)); o, a = np.sqrt(s + r), np.sqrt(np.maximum(s - r, 0)); p.ax.axhspan(a.max(), o.min(), color=p.fill, alpha=0.55, lw=0); p.line(k, o, RED, 2.2); p.line(k, a, w=2.2); p.text(0, np.sqrt(2 * s), r"optical, $\omega_+$", RED, dy=9, ha="center"); p.text(0.9, 0.55, r"acoustic, $\omega_-$", dx=-6, dy=-12); p.text(0, (a.max() + o.min()) / 2, "no waves at these frequencies", ha="center", halo=False, size=9.6); p.ax.set_xticks([-PI, 0, PI], [r"$-\pi/a$", "0", r"$\pi/a$"]); p.ax.set_yticks([0])


# ------------------------------------------------------------- figure 27.1
@panel("p27a", r"$(E-E_F)/\Delta$", "$N_s/N_0$", (-3, 3), (0, 5))
def _(p):
    e = 1 + np.geomspace(1e-4, 2, 400); N = e / np.sqrt(e * e - 1); p.ax.axvspan(-1, 1, color=p.fill, alpha=0.45, lw=0); p.dash([-3, 3], [1, 1])
    for s in (1, -1): p.line(s * np.r_[1, e], np.r_[0, np.minimum(N, 9)], w=2.2); p.area(s * e[::-1], np.minimum(N, 9)[::-1], a=0.0)
    p.arrow((-1, 2.6), (1, 2.6), RED, 1.3, style="<|-|>", scale=8); p.text(0, 2.6, r"gap $2\Delta$", RED, dy=9, ha="center"); p.text(2.95, 1, "normal metal", MUTE, dy=-8, ha="right", size=9.8)


@panel("p27b", "$T/T_c$", "$H/H_{c2}(0)$", (0, 1.12), (0, 1.12))
def _(p):
    t = np.linspace(0, 1, 100); a, b = 0.32 * (1 - t * t), 1 - t * t; p.area(t, b, a, a=0.4); p.area(t, a, a=0.9); p.line(t, b, RED, 2.2); p.line(t, a, w=2.2); p.text(0.33, 0.13, r"Meissner state, $\mathbf{B}=0$", ha="center", halo=False, size=9.8); p.text(0.36, 0.56, "vortex state", ha="center", halo=False); p.text(0.98, 0.82, "normal", ha="center"); p.text(0.62, 0.615, "$H_{c2}(T)$", RED, dx=5, dy=8); p.text(0.8, 0.115, "$H_{c1}$", dx=-2, dy=9)


# ------------------------------------------------------------- figure 28.1
@panel("p28a", "mass number $A$", "$B/A$ (MeV)", (-16, 250), (0, 9.8))
def _(p):
    A = np.linspace(8, 250, 400); aV, aS, aC, aA = 15.75, 17.8, 0.711, 23.7; Z = A / 2 / (1 + aC * A ** (2 / 3) / (4 * aA)); p.line(A, aV - aS * A ** (-1 / 3) - aC * Z * Z * A ** (-4 / 3) - aA * (A - 2 * Z) ** 2 / A ** 2)
    N = [("2H", 2, 1.112), ("", 3, 2.827), ("4He", 4, 7.074), ("", 6, 5.332), ("", 9, 6.463), ("", 12, 7.680), ("", 16, 7.976), ("", 40, 8.551), ("56Fe", 56, 8.790), ("", 90, 8.710), ("", 120, 8.505), ("", 208, 7.867), ("238U", 238, 7.570)]; p.dot([n[1] for n in N], [n[2] for n in N], RED, 24)
    p.text(2, 1.112, r"$^{2}\mathrm{H}$", RED, dx=6); p.text(4, 7.07, r"$^{4}\mathrm{He}$", RED, dx=-4, ha="right"); p.text(56, 8.79, r"$^{56}\mathrm{Fe}$", RED, dy=10, ha="center"); p.text(238, 7.57, r"$^{238}\mathrm{U}$", RED, dy=-12, ha="center"); p.arrow((22, 4.2), (50, 7.7), BLUE, 1.3); p.text(22, 4.2, "fusion", BLUE, dy=-8, ha="center"); p.arrow((205, 5.4), (120, 7.7), BLUE, 1.3); p.text(205, 5.4, "fission", BLUE, dy=-8, ha="center")


@panel("p28b", r"$\lambda_1t$", "$N/N_1(0)$", (0, 6), (0, 1.08))
def _(p):
    t = np.linspace(0, 6, 300); a, b = 1.0, 0.45; x = np.exp(-a * t); y = a / (b - a) * (np.exp(-a * t) - np.exp(-b * t)); p.line(t, x, RED); p.line(t, y, BLUE); p.line(t, 1 - x - y, w=2.2); m = np.log(a / b) / (a - b); p.dot(m, np.interp(m, t, y), BLUE); p.text(0.42, 0.66, "$N_1$", RED, dx=6, dy=6); p.text(m, np.interp(m, t, y), "$N_2$", BLUE, dx=2, dy=9); p.text(4.6, 0.77, "$N_3$", dx=-6, dy=8, ha="right")


# ------------------------------------------------------------- figure 29.1
@panel("p29a", "$r/M$", r"$V_{\mathrm{eff}}$", (2, 20), (-0.095, 0.055), zero=True)
def _(p):
    r = np.linspace(2, 20, 500); V = lambda r, L: -1 / r + L * L / (2 * r * r) - L * L / r ** 3
    for L, c, l, q, dy in ((3.0, RED, "$L=3$: falls in", 8.2, -12), (np.sqrt(12), INK, r"$L=\sqrt{12}$", 15.6, 7), (4.3, BLUE, "$L=4.3$", 5.6, 11)): p.line(r, V(r, L), c); p.text(*((3.95, -0.070) if c == INK else (q, V(q, L))), l, c, dx=3, dy=0 if c == INK else dy)
    p.dot(6, V(6, np.sqrt(12)), INK, 34); p.text(6, V(6, np.sqrt(12)), "ISCO", dx=-4, dy=9, ha="center"); L = 4.3; d = np.sqrt(L ** 4 - 12 * L * L); a, b = (L * L + d) / 2, (L * L - d) / 2; p.dot(a, V(a, L), BLUE); p.dot(b, V(b, L), BLUE, open=True); p.text(a, V(a, L), "stable", BLUE, dy=10, ha="center"); p.text(b, V(b, L), "unstable", BLUE, dx=8, dy=5); p.ax.set_xticks([2, 6, 10, 15, 20]); p.ax.set_yticks([-0.08, -0.04, 0, 0.04])


@panel("p29b", bare=True, xl=(-9.6, 9.6), yl=(-6.7, 7.95))
def _(p):
    # z(r) = 2 sqrt(2M(r - 2M)), drawn as a surface of revolution
    el = np.radians(27); t = np.linspace(0, 2 * PI, 200); z = lambda r: 2 * np.sqrt(2 * np.maximum(r - 2, 0)); P = lambda r, t: (r * np.cos(t), r * np.sin(t) * np.sin(el) + (z(r) - 4.6) * np.cos(el)); R = 2 + np.linspace(0, 1, 9) ** 1.6 * 7
    for i in range(len(R) - 1, 0, -1): f = np.linspace(0, 2 * PI, 120); a, b = P(R[i], f), P(R[i - 1], f); p.ax.fill(np.r_[a[0], b[0][::-1]], np.r_[a[1], b[1][::-1]], color=p.fill, alpha=0.32, lw=0)
    s = 2 + np.linspace(0, 1, 60) ** 2 * 7
    for u in np.arange(24) * PI / 12: p.line(*P(s, u), w=0.6, color=AXIS)
    for r in R[1:]: p.line(*P(r, t), w=0.8)
    p.line(*P(2, t), RED, 2.4); p.text(0, P(2, -PI / 2)[1], "horizon, $r=2M$", RED, dy=-9, ha="center"); p.dash(*P(3, t), BLUE, 1.6, d=(3, 2)); p.text(-9.4, -4.6, "photon sphere,\n$r=3M$", BLUE)


# ------------------------------------------------------------- figure 30.1
def expand(Om, OL, tau):
    k = 1 - Om - OL; f = lambda _, a: np.sqrt(np.maximum(Om / np.maximum(a, 1e-6) + OL * a * a + k, 0)); up = rk4(f, [1.0], tau[tau >= 0])[:, 0]; dn = rk4(lambda t, a: -f(t, a), [1.0], -tau[tau <= 0][::-1])[:, 0]; dn = np.where(np.minimum.accumulate(dn) < dn - 1e-9, 0, dn); return np.r_[dn[::-1][:-1], up]


@panel("p30a", "$H_0(t-t_0)$", "$a(t)$", (-1.05, 1.5), (0, 3.9))
def _(p):
    t = np.linspace(-1.05, 1.5, 5101); t = t - t[np.argmin(abs(t))]
    for Om, OL, c, l, q, dx, dy, ha in ((0.31, 0.69, INK, r"$\Lambda$CDM", 1.12, -8, 5, "right"), (0.3, 0, BLUE, "open, matter only", 1.48, 0, 0, "right"), (1, 0, RED, "flat, matter only", 1.48, 0, 0, "right")):
        tb = -2 / 3 if Om == 1 else None; a = (np.maximum(1 + 1.5 * t, 0)) ** (2 / 3) if Om == 1 else expand(Om, OL, t); i = np.argmax(a > 0.03); p.line(np.r_[t[i] - 0.01, t[i:]], np.r_[0, a[i:]], c)
        if Om == 0.31: p.text(q, np.interp(q, t, a), l, dx=dx, dy=dy, ha=ha)
    p.dot(0, 1, INK, 34); p.text(0, 1, "today", dx=-7, dy=8, ha="right"); p.text(1.46, 0.72, "matter only, open", BLUE, ha="right"); p.text(1.46, 0.34, "matter only, flat", RED, ha="right")


@panel("p30b", "scale factor $a$", r"$\rho/\rho_{c,0}$", (1e-6, 30), (1e-5, 1e21), log="xy")
def _(p):
    a = np.geomspace(1e-6, 30, 100); r, m, L = 9.1e-5 * a ** -4, 0.31 * a ** -3, 0.69 + 0 * a; p.line(a, r, RED); p.line(a, m); p.line(a, L, BLUE); q, s = 9.1e-5 / 0.31, (0.31 / 0.69) ** (1 / 3)
    for x in (q, s): p.dot(x, 0.31 * x ** -3, INK)
    p.dash([1, 1], [1e-5, 1e21]); p.text(1, 3e14, "today", MUTE, dx=-5, ha="right"); p.text(1e-5, 9e15, r"radiation, $a^{-4}$", RED, dx=8, dy=7); p.text(1.4e-6, 1e10, r"matter, $a^{-3}$"); p.text(2e-6, 0.69, "dark energy", BLUE, dy=9); p.text(q, 0.31 * q ** -3, r"$a_{\mathrm{eq}}\approx1/3400$", dx=8, dy=6); p.ax.set_yticks([1, 1e6, 1e12, 1e18]); p.ax.minorticks_off()


# ------------------------------------------------------------- figure 31.1
def photon(p, a, b, n, amp=0.075):
    a, b = np.array(a, float), np.array(b, float); u = (b - a); L = np.hypot(*u); u /= L; v = np.array([-u[1], u[0]]); s = np.linspace(0, L, 300); p.line(*(a[:, None] + u[:, None] * s + v[:, None] * amp * np.sin(2 * PI * n * s / L)), color=BLUE, w=1.5)


def fermion(p, a, b):
    a, b = np.array(a, float), np.array(b, float); p.line(*np.c_[a, b], w=1.6); u = (b - a) / np.hypot(*(b - a)); m = (a + b) / 2; p.arrow(m - 0.06 * u, m + 0.12 * u, scale=11)


@panel("p31a", bare=True, xl=(-0.2, 5.4), yl=(-0.55, 3.72))
def _(p):
    for x in (0, 2.9):
        A, B = (x + 1.15, 1.0), (x + 1.15, 2.6); fermion(p, (x + 0.05, 0.15), A); fermion(p, A, (x + 2.25, 0.15)); fermion(p, (x + 0.05, 3.45), B); fermion(p, B, (x + 2.25, 3.45)); p.dot([A[0], B[0]], [1.0, 2.6], INK, 26)
        if x == 0: photon(p, A, B, 5)
        else: photon(p, A, (A[0], 1.48), 1.5); photon(p, (A[0], 2.12), B, 1.5); arc(p, (A[0], 1.8), 0.32, 0, 2 * PI, w=1.6); p.dot([A[0]] * 2, [1.48, 2.12], INK, 20); p.arrow((A[0] + 0.32, 1.76), (A[0] + 0.32, 1.9), scale=10); p.arrow((A[0] - 0.32, 1.84), (A[0] - 0.32, 1.7), scale=10)
    p.text(1.15, 1.8, r"$\gamma$", BLUE, dx=9); p.text(4.05, 1.8, r"$e^+e^-$", dx=26); p.text(1.15, -0.25, "one photon", ha="center"); p.text(4.05, -0.25, "with a loop", ha="center"); [p.text(x, y, "$e^-$", dy=d, dx=5) for x, y, d in ((0.05, 0.15, -1), (0.05, 3.45, 1))]


@panel("p31b", "$Q$ (GeV)", "coupling", (1.2, 2e4), (0.004, 1), log="xy")
def _(p):
    # one loop, matched at the quark and lepton thresholds
    Q = np.geomspace(1.2, 2e4, 500); MZ = 91.19; b0 = lambda n: (33 - 2 * n) / (12 * PI); inv = lambda q, q0, i0, n: i0 + b0(n) * np.log(q * q / (q0 * q0)); i5 = lambda q: inv(q, MZ, 1 / 0.118, 5); mb, mc, mt = 4.18, 1.27, 173.0; i = np.where(Q > mt, inv(Q, mt, i5(mt), 6), np.where(Q > mb, i5(Q), inv(Q, mb, i5(mb), 4))); p.line(Q, 1 / i, w=2.2)
    m = [(0.000511, 1), (0.10566, 1), (1.777, 1), (0.07, 4 / 3), (0.07, 1 / 3), (0.1, 1 / 3), (1.27, 4 / 3), (4.18, 1 / 3), (173, 4 / 3)]; I = 137.036 - sum(c * 2 / (3 * PI) * np.log(np.maximum(Q / k, 1)) for k, c in m); p.line(Q, 1 / I, BLUE, 2.2); p.dot([MZ, MZ], [0.118, 1 / np.interp(MZ, Q, I)], RED, 30); p.dash([MZ, MZ], [0.004, 0.118]); p.text(MZ, 0.118, r"$\alpha_s(M_Z)=0.118$", RED, dx=6, dy=9); p.text(6, 0.21, "QCD weakens", dx=-2, dy=-17, ha="center"); p.text(1.35, 1 / 131, "QED strengthens, slowly", BLUE, dy=-10)


# ------------------------------------------------------------- figure 32.1
@panel("p32a", bare=True, xl=(-1.95, 1.95), yl=(-1.32, 1.66))
def _(p):
    el = np.radians(32); f = lambda r: 1.5 * (r ** 4 / 4 - 0.5 * 0.78 * r * r) * 1.55; P = lambda r, t: (r * np.cos(t), r * np.sin(t) * np.sin(el) + f(r) * np.cos(el) + 0.05); R = np.linspace(0, 1.42, 15); T = np.linspace(0, 2 * PI, 49); q = []
    for a, b in zip(R[:-1], R[1:]):
        for u, v in zip(T[:-1], T[1:]): m = (a + b) / 2; w = (u + v) / 2; q.append((m * np.sin(w) * np.cos(el) - f(m) * np.sin(el), np.array([P(a, u), P(b, u), P(b, v), P(a, v)])))
    for _, s in sorted(q, key=lambda x: -x[0]): p.ax.fill(*s.T, facecolor="#cfe3ff", edgecolor=AXIS, lw=0.45)
    t = np.linspace(0, 2 * PI, 200); r0 = np.sqrt(0.78); x, y = P(r0, t); front = np.sin(t) < 0.32; p.line(np.where(front, x, np.nan), np.where(front, y, np.nan), RED, 2.4); p.dash(x, y, RED, 1.2); p.dot(*P(0, 0), INK, 40); g = P(r0, -PI / 2); p.dot(*g, RED, 40); p.text(P(0, 0)[0], P(0, 0)[1], r"$\phi=0$", dy=11, ha="center"); p.text(*g, r"$|\phi|=v/\sqrt{2}$", RED, dy=-12, ha="center"); p.text(-1.9, 1.52, r"$V(\phi)$")


@panel("p32b", r"$\log_{10}$ size (m)", r"$\log_{10}$ mass (kg)", (-37, 31), (-46, 62), grid=False)
def _(p):
    x = np.linspace(-37, 31, 10); bh = x + np.log10(299792458.0 ** 2 / (2 * 6.6743e-11)); co = np.log10(1.054572e-34 / 299792458.0) - x; p.ax.fill_between(x, bh, 62, color=HOLE, lw=0); p.ax.fill_between(x, np.minimum(co, bh), -46, color=p.fill, alpha=0.55, lw=0); p.line(x, bh, w=1.2); X = np.array([-35.0, 31]); p.line(X, np.log10(1.054572e-34 / 299792458.0) - X, BLUE, 1.4)
    p.dot(-34.8, -7.66, RED, 30); p.text(-34.8, -7.66, "Planck", RED, dx=9, dy=-1)
    for l, a, b, dx, ha in (("proton", -15.08, -26.78, 6, "left"), ("hydrogen atom", -10.28, -26.78, 7, "left"), ("virus", -7, -18, 6, "left"), ("person", 0, 1.85, 6, "left"), ("Earth", 6.8, 24.78, 6, "left"), ("Sun", 8.84, 30.3, 6, "left"), ("Milky Way", 20.7, 42.3, 0, "center")): p.dot(a, b, INK if l != "Milky Way" else INK, 20); p.text(a, b, l, dx=dx, dy=0 if ha == "left" else -10, ha=ha, size=9.4) if l != "proton" else p.text(a, b, l, dx=-4, dy=9, ha="center", size=9.4)
    p.text(-20, 45, "inside its own\nblack hole", "white", ha="center", halo=False); p.text(-21, -40, "too small to localise", ha="center", halo=False, size=9.8)
