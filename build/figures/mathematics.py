# 📡 Signals → https://194-242-56-10.sslip.io/m/gh
"""The 17 figures of the mathematics book."""
from math import comb, erf, factorial
import numpy as np
from style import *

PI = np.pi
Phi = np.vectorize(lambda v: 0.5 * (1 + erf(v / np.sqrt(2))))
phi = lambda v: np.exp(-v * v / 2) / np.sqrt(2 * PI)


def pi_ticks(ax, ks, axis="x"):
    lab = {0: "0", 0.5: r"$\pi/2$", 1: r"$\pi$", 1.5: r"$3\pi/2$", 2: r"$2\pi$", -0.5: r"$-\pi/2$", -1: r"$-\pi$", -2: r"$-2\pi$", 3: r"$3\pi$", 4: r"$4\pi$"}
    getattr(ax, f"set_{axis}ticks")([k * PI for k in ks], [lab[k] for k in ks])


def arc(p, c, r, a, b, **k):
    t = np.linspace(a, b, 60); return p.line(c[0] + r * np.cos(t), c[1] + r * np.sin(t), **k)


# ---------------------------------------------------------------- figure 1
@panel("m1a", bare=True, xl=(-1.35, 1.95), yl=(-1.2, 1.32))
def _(p):
    a = 0.78; c, s = np.cos(a), np.sin(a); arc(p, (0, 0), 1, 0, 2 * PI)
    p.arrow((-1.3, 0), (1.9, 0), AXIS, 0.8); p.arrow((0, -1.18), (0, 1.3), AXIS, 0.8)
    p.poly([(0, 0), (c, 0), (c, s)]); p.line([0, 1], [0, np.tan(a)], w=1.2)
    p.line([c, c], [0, s], RED, 2.4); p.line([0, c], [0, 0], BLUE, 2.4); p.line([1, 1], [0, np.tan(a)], GREEN, 2.4)
    arc(p, (0, 0), 0.24, 0, a, w=1); p.text(0.33, 0.13, r"$\theta$"); p.dot(c, s)
    p.text(c, s / 2, r"$\sin\theta$", RED, dx=-4, ha="right"); p.text(c / 2, 0, r"$\cos\theta$", BLUE, dy=-9, ha="center"); p.text(1, np.tan(a) / 2, r"$\tan\theta$", GREEN, dx=5)
    p.text(c, s, r"$(\cos\theta,\,\sin\theta)$", dx=-8, dy=11, ha="right")


@panel("m1b", "$x$", "$y$", (-3, 3), (-1.9, 3.4), zero=True)
def _(p):
    u = np.linspace(-1, 1, 400); x = np.linspace(-3, 3, 300)
    p.ax.axvline(0, color=AXIS, lw=0.8); p.line(u, np.arcsin(u), RED); p.line(u, np.arccos(u), BLUE); p.line(x, np.arctan(x))
    for k in (-PI / 2, PI / 2): p.dash([-3, 3], [k, k])
    p.dot([-1, 1], [-PI / 2, PI / 2], RED); p.dot([-1, 1], [PI, 0], BLUE); pi_ticks(p.ax, [-0.5, 0, 0.5, 1], "y")
    p.text(-1, PI, "arccos", BLUE, dx=8, dy=3); p.text(1, PI / 2, "arcsin", RED, dx=7, dy=8); p.text(2.95, np.arctan(2.5), "arctan", dy=-10, ha="right")


@panel("m1c", bare=True, xl=(-0.35, 2.35), yl=(-0.22, 1.85))
def _(p):
    p.arrow((-0.2, 0), (2.3, 0), AXIS, 0.8); p.arrow((0, -0.15), (0, 1.8), AXIS, 0.8)
    a = [np.arctan(1 / 2), np.arctan(1 / 5), np.arctan(1 / 8)]; t = 0; L = 2.15
    for k, (d, c, l) in enumerate(zip(a, [RED, BLUE, GREEN], [r"$\arctan\frac{1}{2}$", r"$\arctan\frac{1}{5}$", r"$\arctan\frac{1}{8}$"])):
        r = [1.25, 1.55, 1.8][k]; th = np.linspace(t, t + d, 40); p.poly(np.vstack([[0, 0], np.c_[r * np.cos(th), r * np.sin(th)]]), c, 0.22)
        arc(p, (0, 0), r, t, t + d, color=c, w=2); m = t + d / 2; p.text(r * np.cos(m), r * np.sin(m), l, c, dx=6, dy=2); t += d
        e = [1.55, 1.8, L][k]; p.line([0, e * np.cos(t)], [0, e * np.sin(t)], w=1.6 if k == 2 else 1)
    p.text(L * np.cos(t), L * np.sin(t), r"$65(1+i)$", dy=9, ha="center"); arc(p, (0, 0), 0.42, 0, PI / 4, w=1); p.text(0.48, 0.17, r"$\frac{\pi}{4}$", size=13)


# ---------------------------------------------------------------- figure 2
@panel("m2a", "$x$", r"$-\ln x$", (0, 4.4), (-1.75, 2.2), zero=True)
def _(p):
    x = np.linspace(0.05, 4.4, 400); f = lambda v: -np.log(v); a, b, l = 0.4, 3.8, 0.5; m = l * a + (1 - l) * b
    p.line(x, f(x)); p.line([a, b], [f(a), f(b)], RED); p.dot([a, b], [f(a), f(b)]); g = l * f(a) + (1 - l) * f(b)
    p.arrow((m, g), (m, f(m)), BLUE, 1.6, style="<|-|>", scale=7); p.dot(m, g, RED); p.dot(m, f(m))
    p.text(m, (g + f(m)) / 2, "Jensen gap", BLUE, dx=6); p.text(1.15, 0.62, "chord", RED, dx=4, dy=6)
    p.text(a, f(a), "$a$", dx=6, dy=4); p.text(b, f(b), "$b$", dx=0, dy=9, ha="center")


@panel("m2b", "$x$", "$y$", (-1.2, 2.6), (-6.2, 10.5), zero=True)
def _(p):
    x = np.linspace(-1.2, 2.6, 300); p.ax.axvline(0, color=AXIS, lw=0.8); p.line(x, 2 * x * x); p.line(x, 6 * x - 4.5, RED); p.dash([0, 1.75], [0, 10.5], RED, 1.1)
    p.dot(1.5, 4.5); p.dash([1.5, 1.5], [0, 4.5]); p.arrow((0, 0), (0, -4.5), BLUE, 1.6, style="<|-|>", scale=7)
    p.text(0, -2.6, r"$f^{*}(6)=4.5$", BLUE, dx=-5, ha="right"); p.text(-0.93, 2 * 0.93 ** 2, r"$f(x)=2x^2$", dx=6, dy=8); p.text(1.17, 7.0, "slope 6", RED, dx=-4, dy=5, ha="right"); p.text(1.5, 0, r"$x^{*}=1.5$", dy=-9, dx=5)


@panel("m2c", bare=True, xl=(-4.6, 4.9), yl=(-3.55, 3.55))
def _(p):
    # z^6 + 2z^4 - z^3 + 1.5z - 2
    co = [1, 0, 2, -1, 0, 1.5, -2]; R = 1 + max(abs(np.array(co[1:]))); r = np.roots(co); assert max(abs(r)) < R
    t = np.linspace(0, 2 * PI, 200); p.poly(np.c_[R * np.cos(t), R * np.sin(t)], a=0.4, edge=INK, w=1.5)
    p.arrow((-4.1, 0), (4.4, 0), AXIS, 0.8); p.arrow((0, -3.5), (0, 3.5), AXIS, 0.8); p.dot(r.real, r.imag, RED, 30)
    p.arrow((0, 0), (R * np.cos(-0.7), R * np.sin(-0.7)), w=1.1); p.text(1.15, -0.97, r"$1+M$", dx=6, dy=5); p.text(4.4, 0, "Re", dy=-9, ha="center"); p.text(0, 3.4, "Im", dx=6)


# ---------------------------------------------------------------- figure 3
@panel("m3a", "$x$", "$y$", (-7, 7), (-2.6, 2.6), zero=True)
def _(p):
    x = np.linspace(-7, 7, 500); p.ax.axvline(0, color=AXIS, lw=0.8); cols = {1: MUTE, 3: BLUE, 5: GREEN, 7: RED}
    for n, c in cols.items():
        y = sum((-1) ** (k // 2) * x ** k / factorial(k) for k in range(1, n + 1, 2)); p.line(x, y, c, 1.3)
    p.line(x, np.sin(x), w=2.3); pi_ticks(p.ax, [-2, -1, 0, 1, 2])
    for q, h, l in ((2.45, 2.45, 1), (3.1, -2.1, 3), (4.05, 2.1, 5), (4.6, -1.75, 7)): p.text(q, h, f"$T_{l}$", cols[l], dx=4 if l != 1 else -13)
    p.text(-1.5 * PI, 1, r"$\sin x$", dy=9, ha="center")


def descend(A, x, lr, n, beta=0.0):
    x = np.array(x, float); v = 0 * x; o = [x]
    for _ in range(n): v = beta * v - lr * A @ x; x = x + v; o.append(x)
    return np.array(o)


@panel("m3b", "$x$", "$y$", equal=True, xl=(-3, 3), yl=(-2.1, 2.1), grid=False)
def _(p):
    A = np.diag([1.0, 6.0]); X, Y = np.meshgrid(np.linspace(-3.6, 3.6, 300), np.linspace(-2.6, 2.6, 300)); Z = (X ** 2 + 6 * Y ** 2) / 2
    p.ax.contour(X, Y, Z, levels=[0.15, 0.6, 1.4, 2.5, 4, 6, 8.5, 11.5, 15], colors=AXIS, linewidths=0.6)
    for lr, c in ((0.06, BLUE), (0.3, RED)):
        q = descend(A, (-2.7, 1.45), lr, 40); p.line(*q.T, c, 1.2, marker="o", ms=2.6)
    p.dot(-2.7, 1.45); p.ax.plot(0, 0, "x", color=INK, ms=7, mew=1.6); p.text(-3.0, -0.35, r"$\eta=0.06$", BLUE, dx=-14); p.text(-1.5, -1.5, r"$\eta=0.30$", RED)


@panel("m3c", "$x$", "$e^{-x^2}$", (-2.9, 2.9), (0, 1.12))
def _(p):
    x = np.linspace(-2.9, 2.9, 300); y = np.exp(-x * x); p.area(x, y); p.line(x, y); w = np.sqrt(PI)
    p.ax.plot([-w / 2, -w / 2, w / 2, w / 2], [0, 1, 1, 0], color=RED, lw=1.3); p.text(w / 2, 0.93, r"width $\sqrt{\pi}$," + "\nsame area", RED, dx=7, dy=-4)
    p.text(0, 0.4, r"area $\sqrt{\pi}$", ha="center", halo=False)


# ---------------------------------------------------------------- figure 4
@panel("m4a", "$x$", "$y$", (0, 4 * PI), (-6.4, 6.9), zero=True)
def _(p):
    x = np.linspace(0, 4 * PI, 500); f = np.arctan2(4, 3); p.line(x, 3 * np.cos(x), BLUE, 1.2); p.line(x, 4 * np.sin(x), GREEN, 1.2); p.line(x, 5 * np.cos(x - f), w=2.3)
    pi_ticks(p.ax, [0, 1, 2, 3, 4]); p.dash([f, f], [0, 5]); p.arrow((0, 5.5), (f, 5.5), RED, 1.2, style="<|-|>", scale=6); p.text(f, 5.55, r"$\varphi=\arctan\frac{4}{3}$", RED, dx=5, dy=2)
    p.text(2 * PI, 3, r"$3\,\cos x$", BLUE, dx=-4, dy=5, ha="right"); p.text(2.5 * PI, 4, r"$4\,\sin x$", GREEN, dx=5, dy=5); p.text(PI + f, -5, r"$5\,\cos(x-\varphi)$", dy=-8, ha="center")


@panel("m4b", "$t$ (s)", None, (0, 1), (-1.35, 1.6), zero=True)
def _(p):
    t = np.linspace(0, 1, 900); n = np.arange(0, 11) / 10; p.line(t, np.cos(12 * PI * t), AXIS, 1); p.line(t, np.cos(8 * PI * t), RED, 1.8); p.dot(n, np.cos(12 * PI * n), s=28)
    p.text(0.02, 1.4, "6 Hz signal", MUTE); p.text(0.42, 1.4, "4 Hz alias through the same samples", RED, dx=-22)


@panel("m4c", "$x$", "$y$", (-0.3, 2 * PI + 0.3), (-1.55, 1.6), zero=True)
def _(p):
    x = np.linspace(-0.3, 2 * PI + 0.3, 1600); S = lambda N: sum(4 / PI * np.sin(k * x) / k for k in range(1, N + 1, 2))
    p.dash([0, PI], [1, 1], w=1.2); p.dash([PI, 2 * PI], [-1, -1], w=1.2); p.line(x, S(1), BLUE, 1.2); p.line(x, S(5), GREEN, 1.2); p.line(x, S(25), w=1.6); pi_ticks(p.ax, [0, 0.5, 1, 1.5, 2])
    p.text(1.5 * PI, -4 / PI, "$N=1$", BLUE, dy=-8, ha="center"); p.text(5.35, -0.42, "$N=5$", GREEN, dx=-28, dy=3); p.text(PI * 0.75, 0.62, "$N=25$", ha="center")
    p.dot(PI / 26, 1.179, RED); p.text(PI / 26, 1.179, "9% overshoot", RED, dx=-2, dy=13)


# ---------------------------------------------------------------- figure 5
@panel("m5a", "$x$", "$y$", equal=True, xl=(-2.6, 2.6), yl=(-1.9, 1.9))
def _(p):
    A = np.array([[1.7, 0.7], [0.2, 1.1]]); U, s, Vt = np.linalg.svd(A); t = np.linspace(0, 2 * PI, 200); c = np.vstack([np.cos(t), np.sin(t)]); e = A @ c
    p.poly(e.T, a=0.5, edge=INK, w=1.8); p.dash(*c, w=1.2, color=INK)
    for k, col in ((0, RED), (1, BLUE)):
        v = Vt[k] * (1 if Vt[k][0] > 0 else -1); q = A @ v; p.arrow((0, 0), q, col, 2); p.arrow((0, 0), v, col, 1.1); p.text(*q, rf"$\sigma_{k+1}\mathbf{{u}}_{k+1}$", col, dx=13 if k == 0 else 4, dy=6 if k == 0 else -11, ha="center")
    p.text(-0.72, 0.72, "unit circle", dx=-4, dy=8, ha="right", size=9.5)


@panel("m5b", "$k$", r"$\sigma_k/\sigma_1$", (0.3, 20.7), (0, 1.08))
def _(p):
    k = np.arange(1, 21); s = np.exp(-0.32 * (k - 1)) + 0.02; s /= s[0]; e = np.cumsum(s ** 2) / sum(s ** 2); r = int(np.argmax(e > 0.99)) + 1
    p.ax.bar(k, s, 0.72, color=[p.fill if i <= r else "#ffffff" for i in k], edgecolor=INK, lw=0.8); p.line(k, e, RED, 1.4, marker="o", ms=2.8)
    p.text(20.6, 0.93, "share of energy kept", RED, ha="right"); p.text(r, s[r - 1], f"rank {r} keeps {100*e[r-1]:.1f}%", dx=8, dy=20); p.ax.set_xticks([1, 5, 10, 15, 20])


@panel("m5c", r"direction $\theta$", r"$R(\mathbf{x})$", (0, PI), (0, 6.9))
def _(p):
    t = np.linspace(0, PI, 400); R = 5 * np.cos(t) ** 2 + 4 * np.sin(t) * np.cos(t) + 2 * np.sin(t) ** 2; a = np.arctan2(1, 2); b = a + PI / 2
    p.ax.axhspan(1, 6, color=p.fill, alpha=0.3, lw=0); p.line(t, R, w=2.2); p.dot([a, b], [6, 1], RED); p.dot(0, 5); pi_ticks(p.ax, [0, 0.5, 1])
    p.text(a, 6, r"$\lambda_1=6$ at $(2,1)$", RED, dx=2, dy=10); p.text(b, 1, r"$\lambda_2=1$ at $(1,-2)$", RED, dy=-11, ha="center"); p.text(0, 5, r"$R(\mathbf{e}_1)=5$", dx=7, dy=-9)


# ---------------------------------------------------------------- figure 6
@panel("m6a", "$x$", "density", (-6.2, 6.2), (2e-5, 1), log="y")
def _(p):
    x = np.linspace(-6.2, 6.2, 500); p.line(x, phi(x)); p.line(x, np.exp(-np.sqrt(2) * abs(x)) / np.sqrt(2), GREEN)
    # Student t with 3 degrees of freedom scaled to unit variance
    s = np.sqrt(3); z = x * s; p.line(x, s * 2 / (PI * s * (1 + z * z / 3) ** 2), RED)
    p.text(2.95, phi(2.95), "normal", dx=-6, dy=-14, ha="right"); p.text(5.0, 6e-4, "Laplace", GREEN, dx=-8, dy=-16, ha="right"); p.text(4.0, 9e-3, "Student $t_3$", RED, dx=-4, dy=0)


@panel("m6b", r"$p$", "posterior density", (0, 1), (0, 9))
def _(p):
    x = np.linspace(0, 1, 500); beta = lambda a, b: factorial(a + b - 1) / factorial(a - 1) / factorial(b - 1) * x ** (a - 1) * (1 - x) ** (b - 1)
    for a, b, c, l, q, h in ((2, 2, MUTE, "prior", 0.12, 1.45), (9, 5, BLUE, "10 flips", 0.32, 2.7), (37, 17, GREEN, "50 flips", 0.42, 5.2), (72, 32, INK, "100 flips", 0.5, 8.1)):
        y = beta(a, b); p.line(x, y, c); p.text(q, h, l, c, ha="center")
        if c == INK: p.area(x, y)
    p.dash([0.7, 0.7], [0, 9], RED, 1.2); p.text(0.7, 8.6, "true $p=0.7$", RED, dx=9)


@panel("m6c", r"deviation $t$", r"$P(\bar X\geq t)$", (0, 0.5), (1e-7, 1.5), log="y")
def _(p):
    k = np.arange(0, 101); q = np.array([comb(100, int(i)) for i in k], float) / 2.0 ** 100; T = np.arange(0, 0.52, 0.02); ex = [q[k >= 50 + 50 * t - 1e-9].sum() for t in T]; x = np.linspace(0.001, 0.5, 300)
    p.line(x, np.minimum(1, 0.01 / x ** 2), RED); p.line(x, np.exp(-50 * x * x), BLUE); p.line(T, ex, marker="o", ms=2.6, w=1); p.dash([0.3, 0.3], [1e-7, 1])
    p.dot([0.3, 0.3], [0.01 / 0.09, np.exp(-4.5)], INK); p.text(0.3, 0.111, "Chebyshev 0.111", RED, dx=5, dy=9); p.text(0.3, np.exp(-4.5), "Chernoff 0.011", BLUE, dx=5, dy=6); p.text(0.2, 6e-4, "exact", dx=-30, dy=0)


# ---------------------------------------------------------------- figure 7
@panel("m7a", bare=True, xl=(-2.35, 3.45), yl=(-1.28, 3.42))
def _(p):
    # quadratic loss around the least-squares point, touching each constraint set
    c = np.array([0.95, 2.05]); A = np.array([[0.9, -0.35], [-0.35, 0.85]]); p.arrow((-2.2, 0), (3.3, 0), AXIS, 0.8); p.arrow((0, -1.25), (0, 3.38), AXIS, 0.8)
    t = np.linspace(0, 2 * PI, 2000); C = np.c_[np.cos(t), np.sin(t)]; s = np.linspace(0, 1, 500); D = np.vstack([np.c_[s, 1 - s], np.c_[1 - s, -s], np.c_[-s, s - 1], np.c_[s - 1, s]]); L = lambda q: np.einsum("ij,jk,ik->i", q - c, A, q - c)
    p.poly(D[::50], a=0.7, edge=INK, w=1.4); p.line(*C.T, w=1.4); w, V = np.linalg.eigh(A)
    for S, col in ((D, RED), (C, BLUE)):
        i = np.argmin(L(S)); r = np.sqrt(L(S)[i]); e = c[:, None] + V @ np.vstack([r * np.cos(t) / np.sqrt(w[0]), r * np.sin(t) / np.sqrt(w[1])]); p.line(*e, col, 1.2); p.dot(*S[i], col, 34)
    p.dot(*c); p.text(*c, "least\nsquares", dy=-15, ha="center"); p.text(-0.52, -0.52, "$L_1$", dx=8, dy=8); p.text(-0.74, -0.74, "$L_2$", dx=-10, dy=-4); p.text(3.25, 0, "$w_1$", dy=-9, ha="right"); p.text(0, 3.3, "$w_2$", dx=-6, ha="right")
    p.text(0, 1, "lasso: $w_1=0$", RED, dx=-8, dy=7, ha="right"); q = C[np.argmin(L(C))]; p.text(*q, "ridge", BLUE, dx=9, dy=-3)


@panel("m7b", "step", r"$f(\mathbf{w}_t)-f^{*}$", (0, 120), (1e-12, 400), log="y")
def _(p):
    k = 40; A = np.diag([1.0, k]); f = lambda q: (q @ A * q).sum(1) / 2; x0 = (5, 1.2); p1 = descend(A, x0, 1 / k, 120); b = ((np.sqrt(k) - 1) / (np.sqrt(k) + 1)) ** 2; lr = 4 / (1 + np.sqrt(k)) ** 2; p2 = descend(A, x0, lr, 120, b)
    n = np.arange(121); p.dash(n, f(p1)[0] * (1 - 1 / k) ** n, INK, 1); p.line(n, f(p1)); p.line(n, f(p2), RED)
    p.text(66, 1.6, r"bound $(1-1/\kappa)^t$", dx=2, dy=14); p.text(100, f(p1)[100], "gradient descent", dy=-11, ha="center", size=10); p.text(58, 3e-7, "momentum", RED, dx=8)


@panel("m7c", "risk (standard deviation)", "expected return", (0, 0.36), (0.01, 0.205))
def _(p):
    m = np.array([0.06, 0.10, 0.15]); s = np.array([0.12, 0.18, 0.28]); C = np.outer(s, s) * np.array([[1, 0.2, 0.1], [0.2, 1, 0.35], [0.1, 0.35, 1]]); I = np.linalg.inv(C); o = np.ones(3); a, b, c = o @ I @ o, o @ I @ m, m @ I @ m; d = a * c - b * b
    r = np.linspace(0.01, 0.205, 300); v = np.sqrt((a * r * r - 2 * b * r + c) / d); lo = r < b / a; p.dash(v[lo], r[lo], INK, 1.2); p.line(v[~lo], r[~lo], w=2.2)
    rf = 0.03; w = I @ (m - rf); w /= w.sum(); tr, ts = w @ m, np.sqrt(w @ C @ w); x = np.linspace(0, 0.36, 5); p.line(x, rf + (tr - rf) / ts * x, RED, 1.3); p.dot(ts, tr, RED, 34); p.dot(1 / np.sqrt(a), b / a); p.dot(s, m, BLUE)
    p.ax.set_xticks([0, 0.1, 0.2, 0.3], ["0%", "10%", "20%", "30%"]); p.ax.set_yticks([0.05, 0.1, 0.15, 0.2], ["5%", "10%", "15%", "20%"])
    p.text(ts, tr, "tangency portfolio", RED, dx=-6, dy=9, ha="right"); p.text(1 / np.sqrt(a), b / a, "minimum variance", dx=8, dy=0, size=9.5); p.text(s[2], m[2], "single assets", BLUE, dy=-11, ha="center"); p.text(0, rf, "$r_f$", dx=5, dy=-7)


# ---------------------------------------------------------------- figure 8
@panel("m8a", "years", "$S_t$", (0, 1), (55, 205))
def _(p):
    g = np.random.default_rng(4); n = 252; t = np.linspace(0, 1, n + 1); Z = g.standard_normal((40, n)); S = 100 * np.exp(np.c_[np.zeros(40), np.cumsum(0.03 / n + 0.25 / np.sqrt(n) * Z - 0.25 ** 2 / 2 / n + 0.02 / n, 1)])
    m = 100 * np.exp(0.05 * t); p.area(t, m * np.exp(-0.03125 * t + 1.96 * 0.25 * np.sqrt(t)), m * np.exp(-0.03125 * t - 1.96 * 0.25 * np.sqrt(t)), a=0.4)
    for s in S: p.line(t, s, w=0.5, alpha=0.4)
    p.line(t, S[7], w=1.5); p.line(t, m, RED, 1.8); p.text(1, 105, r"mean $100e^{rt}$", RED, dx=-4, dy=11, ha="right"); p.text(0.05, 172, "95% of paths")


def bs(S, T, K=100, r=0.05, v=0.25):
    d = (np.log(S / K) + (r + v * v / 2) * T) / (v * np.sqrt(T)); return S * Phi(d) - K * np.exp(-r * T) * Phi(d - v * np.sqrt(T)), Phi(d), phi(d) / (S * v * np.sqrt(T))


@panel("m8b", "share price $S$", "call value", (60, 140), (0, 48))
def _(p):
    S = np.linspace(60, 140, 300)
    for T, c in ((1, INK), (0.25, BLUE)): p.line(S, bs(S, T)[0], c)
    p.line(S, np.maximum(S - 100, 0), RED, 1.4); p.text(108, bs(np.array([108.]), 1)[0][0], "1 year", dx=-6, dy=6, ha="right"); p.text(97, 4.3, "3 months", BLUE, dx=-12, dy=9, ha="right"); p.text(112, 12, "at expiry", RED, dx=5, dy=-6)


@panel("m8c", "share price $S$", None, (80, 120), (0, 1.14))
def _(p):
    S = np.linspace(80, 120, 400)
    for T, c, l in ((0.25, BLUE, "3 months"), (0.02, INK, "1 week")):
        _, d, g = bs(S, T); p.line(S, d, c); p.dash(S, g * 8, c, 1.4)
    p.text(119.5, 1.0, "delta", dy=8, ha="right"); p.text(100.5, 0.92, r"gamma $\times 8$", ha="right", dx=-14); p.text(106.5, 0.75, "3 months", BLUE, dx=5, dy=-3); p.text(105.4, 0.86, "1 week")


# ---------------------------------------------------------------- figure 9
@panel("m9a", "step $h$", "error at $t=1$", (6e-4, 1.4), (1e-15, 5), log="xy")
def _(p):
    h = np.array([2.0 ** -k for k in range(0, 11)]); e = []
    for s in h:
        n = int(round(1 / s)); z = -s; e.append([abs((1 + z) ** n - np.exp(-1)), abs(((1 + z / 2) / (1 - z / 2)) ** n - np.exp(-1)), abs((1 + z + z ** 2 / 2 + z ** 3 / 6 + z ** 4 / 24) ** n - np.exp(-1))])
    e = np.array(e)
    for k, (c, l, q) in enumerate(((INK, "Euler, $O(h)$", 9), (BLUE, "Crank–Nicolson, $O(h^2)$", -13), (RED, "RK4, $O(h^4)$", -12))):
        ok = e[:, k] > 3e-15; p.line(h[ok], e[ok, k], c, 1.4, marker="o", ms=3)
    p.text(0.012, 0.012, "Euler, $O(h)$", dx=0, dy=6, ha="right"); p.text(0.0010, 3e-10, "Crank–Nicolson,\n$O(h^2)$", BLUE, dx=0); p.text(0.07, 1e-9, "RK4, $O(h^4)$", RED, dx=5, dy=-4)
    p.ax.set_yticks([1e-15, 1e-12, 1e-9, 1e-6, 1e-3, 1])


@panel("m9b", "number of samples", "standard error", (80, 1.3e5), (6e-4, 0.4), log="xy")
def _(p):
    # E[e^U] for U uniform, plain and antithetic, from repeated runs
    g = np.random.default_rng(1); N = [100, 300, 1000, 3000, 10000, 30000, 100000]; a, b = [], []
    for n in N:
        R = 60 if n > 3000 else 200; u = g.random((R, n)); a.append(3 * np.exp(1.2 * u).mean(1).std()); w = u[:, :n // 2]; b.append(3 * (np.exp(1.2 * w) + np.exp(1.2 * (1 - w))).mean(1).std() / 2)
    N = np.array(N, float); p.dash(N, a[0] * np.sqrt(100 / N), INK, 0.9); p.line(N, a, marker="o", ms=3.4, w=1.2); p.line(N, b, RED, 1.2, marker="o", ms=3.4); p.text(3000, a[3], "plain", dx=6, dy=9); p.text(1000, b[2], "antithetic pairs", RED, dx=-10, dy=-14, ha="center"); p.text(150, a[0] * 0.8, r"slope $-\frac{1}{2}$", dx=22, dy=14)


@panel("m9c", r"$k\,\Delta x$", "$G(k)$", (0, PI), (-1.6, 1.25), zero=True)
def _(p):
    k = np.linspace(0, PI, 300); s = np.sin(k / 2) ** 2; p.ax.axhspan(-1, 1, color=p.fill, alpha=0.35, lw=0); p.line(k, 1 - 2.4 * s, RED); p.line(k, 1 - 1.6 * s, GREEN); p.line(k, (1 - 1.2 * s) / (1 + 1.2 * s)); pi_ticks(p.ax, [0, 0.5, 1]); p.dot(PI, -1.4, RED)
    p.text(2.6, -1.36, r"explicit, $\alpha=0.6$", RED, dx=0, dy=-4, ha="right"); p.text(3.12, -0.8, r"explicit, $\alpha=0.4$", GREEN, ha="right", size=9.8); p.text(1.75, 0.28, r"Crank–Nicolson, $\alpha=0.6$", dx=0, dy=8); p.text(0.08, -0.88, "stable")


# --------------------------------------------------------------- figure 10
@panel("m10a", "token", "probability", (-0.6, 5.6), (0, 1.04))
def _(p):
    z = np.array([3.2, 2.4, 1.9, 1.1, 0.4, -0.5])
    for i, (T, c) in enumerate(((0.4, INK), (1.0, p.fill), (3.0, "#ffffff"))):
        q = np.exp(z / T); q /= q.sum(); p.ax.bar(np.arange(6) + (i - 1) * 0.27, q, 0.27, color=c, edgecolor=INK, lw=0.8)
    p.ax.set_xticks(range(6), range(1, 7))
    for i, (T, c) in enumerate((("0.4", INK), ("1", p.fill), ("3", "#ffffff"))): y = 0.93 - 0.115 * i; p.ax.bar(2.7, 0.055, 0.3, y - 0.0275, color=c, edgecolor=INK, lw=0.8); p.text(3.0, y, f"temperature {T}")


@panel("m10b", "$d_k$", "largest attention weight", (3.4, 1200), (0, 1.05), log="x")
def _(p):
    g = np.random.default_rng(0); D = [4, 8, 16, 32, 64, 128, 256, 512, 1024]; a, b = [], []
    for d in D:
        q = g.standard_normal((400, 1, d)); k = g.standard_normal((400, 16, d)); z = (q * k).sum(2); sm = lambda z: (np.exp(z - z.max(1, keepdims=True)) / np.exp(z - z.max(1, keepdims=True)).sum(1, keepdims=True)).max(1).mean(); a.append(sm(z)); b.append(sm(z / np.sqrt(d)))
    p.line(D, a, RED, marker="o", ms=3.4); p.line(D, b, marker="o", ms=3.4); p.dash([3.4, 1200], [1 / 16, 1 / 16]); p.ax.set_xticks([4, 16, 64, 256, 1024], ["4", "16", "64", "256", "1024"]); p.ax.minorticks_off()
    p.text(60, a[4], "unscaled", RED, dx=-6, dy=10, ha="right"); p.text(60, b[4], r"divided by $\sqrt{d_k}$", dy=11, ha="center"); p.text(1150, 1 / 16, "uniform", MUTE, dy=7, ha="right", size=9.5)


@panel("m10c", "layer", "mean square activation", (0, 32), (1e-10, 8), log="y")
def _(p):
    g = np.random.default_rng(2); n = 512; r = {}
    for l, v in (("he", 2 / n), ("xa", 1 / n)):
        x = g.standard_normal((n, 24)); o = [1.0]
        for _ in range(32): x = np.maximum(g.standard_normal((n, n)) * np.sqrt(v) @ x, 0); o.append((x ** 2).mean())
        r[l] = np.array(o)
    k = np.arange(33); p.dash(k, 0.5 ** k, RED, 0.9); p.line(k, r["he"], marker="o", ms=2.8, w=1.2); p.line(k, r["xa"], RED, 1.2, marker="o", ms=2.8); p.text(18, 0.12, r"He, $\sigma_w^2=2/n$", dy=3, ha="center"); p.text(17, 1e-5, r"Xavier, $\sigma_w^2=1/n$", RED, dx=6, dy=8); p.ax.set_yticks([1e-9, 1e-6, 1e-3, 1])


# --------------------------------------------------------------- figure 11
@panel("m11a", "iteration $k$", r"$\|V_k-V^{*}\|_\infty$", (0, 40), (1e-4, 20), log="y")
def _(p):
    g = np.random.default_rng(3); n, A = 12, 3; P = g.dirichlet(np.ones(n) * 0.3, (A, n)); R = g.random((A, n))
    for ga, c in ((0.9, INK), (0.7, RED)):
        T = lambda V: (R + ga * P @ V).max(0); V = np.zeros(n)
        for _ in range(3000): V = T(V)
        S, U, e = V, np.zeros(n), []
        for _ in range(41): e.append(abs(U - S).max()); U = T(U)
        k = np.arange(41); p.line(k, e, c, 1.2, marker="o", ms=2.8); p.dash(k, e[0] * ga ** k, c, 1); p.text(26 if ga == 0.9 else 14, e[26 if ga == 0.9 else 14], rf"$\gamma={ga}$", c, dx=-2, dy=-14, ha="right" if ga == 0.7 else "center")
    p.text(30, 9 * 0.9 ** 30, r"bound $\gamma^k\|V_0-V^{*}\|_\infty$", dx=4, dy=16, ha="center", size=10)


@panel("m11b", "probability ratio $r$", "objective", (0.5, 1.6), (-1.75, 1.75), zero=True)
def _(p):
    r = np.linspace(0.5, 1.6, 300); e = 0.2; p.ax.axvspan(1 - e, 1 + e, color=p.fill, alpha=0.35, lw=0); p.dash(r, r, w=1); p.dash(r, -r, w=1); p.line(r, np.minimum(r, np.clip(r, 1 - e, 1 + e)), w=2.2); p.line(r, np.minimum(-r, -np.clip(r, 1 - e, 1 + e)), RED, 2.2); p.dot([1, 1], [1, -1], INK)
    p.ax.set_xticks([0.6, 0.8, 1, 1.2, 1.4, 1.6]); p.text(1.42, 1.2, r"advantage $A=+1$", dy=-10, ha="center"); p.text(0.52, -0.8, "$A=-1$", RED, dx=2, dy=-11); p.text(1, 0, r"$1\pm\varepsilon$", ha="center", dy=9)


@panel("m11c", "time", "shares still held", (0, 1), (0, 1.04))
def _(p):
    t = np.linspace(0, 1, 200); T = 1
    for k, c in ((0.001, INK), (2, BLUE), (5, GREEN), (12, RED)): p.line(t, np.sinh(k * (T - t)) / np.sinh(k * T), c)
    p.text(0.99, 0.97, "risk-neutral: sell steadily", ha="right"); p.text(0.99, 0.88, "very risk-averse: sell early", RED, ha="right"); p.ax.set_yticks([0, 0.5, 1], ["0", "50%", "100%"]); p.ax.set_xticks([0, 0.5, 1], ["0", "$T/2$", "$T$"])


# --------------------------------------------------------------- figure 12
def sabr(K, F, T, a, b, r, n):
    """Hagan's lognormal implied volatility."""
    L = np.log(F / K); M = (F * K) ** ((1 - b) / 2); z = n / a * M * L; q = np.where(abs(z) < 1e-7, 1, z / np.log((np.sqrt(1 - 2 * r * z + z * z) + z - r) / (1 - r)))
    return a / (M * (1 + (1 - b) ** 2 / 24 * L ** 2 + (1 - b) ** 4 / 1920 * L ** 4)) * q * (1 + ((1 - b) ** 2 / 24 * a * a / M ** 2 + r * b * n * a / 4 / M + (2 - 3 * r * r) / 24 * n * n) * T)


@panel("m12a", "strike / forward", "implied volatility", (0.6, 1.5), (0.1, 0.44))
def _(p):
    k = np.linspace(0.6, 1.5, 200)
    for r, c, l, x, d in ((0.0, INK, r"smile, $\rho=0$", 1.42, 12), (-0.7, RED, r"skew, $\rho=-0.7$", 0.7, 10)):
        v = sabr(k, 1.0, 0.5, 0.2, 1.0, r, 1.1); p.line(k, v, c); p.text(x, np.interp(x, k, v), l, c, dy=d, dx=0 if x > 1 else 8, ha="right" if x > 1 else "left")
    p.dash(k, 0 * k + 0.2, BLUE, 1.3); p.text(0.62, 0.2, "Black–Scholes", BLUE, dy=-9); p.ax.set_yticks([0.1, 0.2, 0.3, 0.4], ["10%", "20%", "30%", "40%"])


@panel("m12b", "years", "short rate", (0, 10), (-0.035, 0.095))
def _(p):
    g = np.random.default_rng(5); n = 1500; t = np.linspace(0, 10, n + 1); h = t[1]; r = np.full(n + 1, 0.012); v = r.copy(); Z = g.standard_normal(n)
    for i in range(n): r[i + 1] = max(0, r[i] + 0.35 * (0.025 - r[i]) * h + 0.13 * np.sqrt(max(r[i], 0) * h) * Z[i]); v[i + 1] = v[i] + 0.35 * (0.025 - v[i]) * h + 0.021 * np.sqrt(h) * Z[i]
    p.ax.axhspan(-0.035, 0, color=p.fill, alpha=0.35, lw=0); p.ax.axhline(0, color=AXIS, lw=0.8); p.line(t, v, RED, 1); p.line(t, r, w=1.3); p.dash([0, 10], [0.025, 0.025]); p.ax.set_yticks([-0.02, 0, 0.02, 0.04, 0.06, 0.08], ["−2%", "0", "2%", "4%", "6%", "8%"])
    p.text(0.2, 0.082, "CIR stays at or above zero"); p.text(0.2, -0.027, "Vasicek can go negative", RED)


@panel("m12c", "maturity (years)", "yield", (0, 30), (0.01, 0.062))
def _(p):
    t = np.linspace(0.05, 30, 300); a, b, s = 0.25, 0.042, 0.012; B = (1 - np.exp(-a * t)) / a; A = (B - t) * (a * a * b - s * s / 2) / a ** 2 - s * s * B * B / 4 / a
    for r, c, l in ((0.015, INK, "rising"), (0.041, BLUE, "flat"), (0.06, RED, "inverted")): y = (r * B - A) / t; p.line(t, y, c); p.text(1.2 if l != "flat" else 17, np.interp(1.2 if l != "flat" else 17, t, y), l, c, dx=6, dy={"rising": -8, "flat": -9, "inverted": 8}[l])
    p.ax.set_yticks([0.02, 0.04, 0.06], ["2%", "4%", "6%"])


# --------------------------------------------------------------- figure 13
@panel("m13a", bare=True, xl=(-2.75, 2.75), yl=(-1.75, 1.75))
def _(p):
    n = 6; t = np.arange(n) * PI / 3; X = np.vstack([np.c_[-1.55 + 0.85 * np.cos(t), 0.95 * np.sin(t)], np.c_[1.55 + 0.85 * np.cos(t), 0.95 * np.sin(t)]])
    E = [(0, 1), (0, 2), (1, 2), (2, 3), (3, 4), (4, 5), (5, 0), (1, 3), (0, 4), (2, 5), (3, 5)]; E = E + [(a + 6, b + 6) for a, b in E] + [(0, 9), (1, 8)]
    L = np.zeros((12, 12))
    for a, b in E: L[a, a] += 1; L[b, b] += 1; L[a, b] -= 1; L[b, a] -= 1
    w, V = np.linalg.eigh(L); f = V[:, 1] * np.sign(V[3, 1]); assert all(f[:6] > 0) and all(f[6:] < 0)
    for a, b in E: cut = f[a] * f[b] < 0; p.line(*X[[a, b]].T, RED if cut else INK, 2 if cut else 1, zorder=2)
    for i, q in enumerate(X): p.ax.scatter(*q, s=130, facecolor=p.fill if f[i] > 0 else "white", edgecolor=INK, linewidth=1.3, zorder=4)
    p.dash([0, 0], [-1.35, 1.35], RED, 1.3); p.text(-1.55, -1.5, r"$v_2>0$", ha="center"); p.text(1.55, -1.5, r"$v_2<0$", ha="center"); p.text(0, 1.55, rf"$\lambda_2={w[1]:.2f}$", RED, ha="center")


@panel("m13b", "$k$", r"$\lambda_k$", (0.5, 12.5), (0, 13))
def _(p):
    k = np.arange(1, 13); n = 12
    for y, c, l, q in ((2 - 2 * np.cos(PI * (k - 1) / n), INK, "path", (11, 9)), (np.sort(2 - 2 * np.cos(2 * PI * (k - 1) / n)), BLUE, "cycle", (6.5, 13)), (np.where(k == 1, 0, n), RED, "complete graph", (7, -13))):
        p.line(k, y, c, 1.1, marker="o", ms=4); p.text(q[0] if l != "cycle" else 6.4, np.interp(q[0] if l != "cycle" else 6.4, k, y), l, c, dx=4 if l != "cycle" else -8, dy=q[1] if l != "path" else -13, ha="center" if l != "cycle" else "right")
    p.ax.set_xticks([1, 3, 5, 7, 9, 11])


@panel("m13c", bare=True, xl=(-0.5, 5.5), yl=(-2.15, 2.15))
def _(p):
    V = dict(s=(0, 0), a=(1.65, 1.35), b=(1.65, -1.35), c=(3.35, 1.35), d=(3.35, -1.35), t=(5, 0)); E = [("s", "a", 10, 10), ("s", "b", 10, 9), ("a", "b", 2, 0), ("a", "c", 4, 4), ("a", "d", 8, 6), ("b", "d", 9, 9), ("d", "c", 6, 5), ("c", "t", 10, 9), ("d", "t", 10, 10)]
    for v in "abcd": assert sum(f for a, b, c, f in E if b == v) == sum(f for a, b, c, f in E if a == v)
    S = {"s", "b"}; assert sum(c for a, b, c, f in E if a in S and b not in S) == sum(f for a, b, c, f in E if a == "s") == 19
    for a, b, c, f in E:
        A, B = np.array(V[a]), np.array(V[b]); u = (B - A) / np.hypot(*(B - A)); cut = a in S and b not in S; p.arrow(A + 0.27 * u, B - 0.27 * u, RED if cut else INK, 2 if cut else 1.1); m = (A + B) / 2 + (0.12 * u if (a, b) != ("a", "d") else -0.35 * u)
        n = np.array([-u[1], u[0]]); n = n if n[1] > 0 or (n[1] == 0 and n[0] > 0) else -n; q = m + 0.25 * n * (-1 if (a, b) in (("s", "b"), ("b", "d"), ("d", "t")) else 1); p.text(*q, f"{f}/{c}", RED if cut else INK, ha="center", size=10)
    for k, q in V.items(): p.ax.scatter(*q, s=260, facecolor=p.fill if k in S else "white", edgecolor=INK, linewidth=1.3, zorder=5); p.text(*q, f"${k}$", ha="center", halo=False, zorder=6)


# --------------------------------------------------------------- figure 14
@panel("m14a", bare=True, xl=(-2.65, 2.65), yl=(-1.4, 2.65))
def _(p):
    R = 2; t = np.linspace(0, PI, 100); c = np.c_[R * np.cos(t), R * np.sin(t)]; p.poly(c, a=0.45); p.arrow((-2.6, 0), (2.6, 0), AXIS, 0.8); p.arrow((0, -1.35), (0, 2.6), AXIS, 0.8); p.line(*c.T, w=2); p.line([-R, R], [0, 0], w=2)
    arrowhead(p, c, 28, size=0.13); arrowhead(p, c, 70, size=0.13); arrowhead(p, np.c_[np.linspace(-R, R, 100), np.zeros(100)], 70, size=0.13)
    for y, col in ((1, RED), (-1, AXIS)): p.ax.plot(0, y, "x", color=col, ms=8, mew=2); p.text(0, y, "$i$" if y > 0 else "$-i$", col if y > 0 else MUTE, dx=8)
    p.text(0.32, 1.22, r"$\mathrm{Res}=\frac{1}{2i}$", RED, dx=8, dy=4, size=11.5); p.text(-R, 0, "$-R$", dy=-10, ha="center"); p.text(R, 0, "$R$", dy=-10, ha="center"); p.text(1.5, 1.5, r"$\gamma$", dx=6, dy=4)


@panel("m14b", r"$\mathrm{Re}\,z$", r"$\mathrm{Im}\,z$", equal=True, xl=(-2.6, 2.6), yl=(-1.9, 1.9), grid=False)
def _(p):
    X, Y = np.meshgrid(np.linspace(-3.2, 3.2, 200), np.linspace(-2.4, 2.4, 150)); Z = X + 1j * Y; M = 1 / np.abs(Z * Z + 1); lv = [0.15, 0.25, 0.4, 0.6, 0.8, 1, 1.4, 2, 3, 5]
    from matplotlib.colors import LinearSegmentedColormap as LC
    p.ax.contourf(X, Y, np.log(M), levels=np.log([0.05] + lv + [1e3]), cmap=LC.from_list("", ["#ffffff", p.fill, "#c77700"])); p.ax.contour(X, Y, M, levels=lv, colors=INK, linewidths=0.55); p.ax.plot([0, 0], [1, -1], "x", color=INK, ms=6, mew=1.6)
    p.text(0, 1, "$i$", dx=9); p.text(0, -1, "$-i$", dx=9); p.text(0, 0, "1", ha="center", size=9.5)


@panel("m14c", bare=True, xl=(-2.75, 2.75), yl=(-2.1, 2.1))
def _(p):
    # uniform stream past an offset circle, mapped by w = z + 1/z
    c = -0.12 + 0.18j; R = abs(1 - c); al = np.radians(6); G = -4 * PI * R * np.sin(al + np.arcsin(c.imag / R)); J = lambda z: z + 1 / z
    r = np.linspace(R, 4.5, 260); t = np.linspace(-PI, PI, 721); r, t = np.meshgrid(r, t); z = c + r * np.exp(1j * t); u = (z - c) * np.exp(-1j * al); F = u + R * R / u
    psi = F.imag - G / (2 * PI) * np.log(np.abs(z - c) / R); w = J(z); p.ax.contour(w.real, w.imag, psi, levels=np.arange(-3.4, 3.4, 0.2), colors=BLUE, linewidths=0.75, linestyles="solid")
    a = J(c + R * np.exp(1j * np.linspace(0, 2 * PI, 400))); p.poly(np.c_[a.real, a.imag], a=1, edge=INK, w=1.6, zorder=4)


# --------------------------------------------------------------- figure 15
def ortho(v, az, el):
    az, el = np.radians([az, el]); v = np.asarray(v, float); x, y, z = v[..., 0], v[..., 1], v[..., 2]; a = -np.sin(az) * x + np.cos(az) * y; d = np.cos(az) * x + np.sin(az) * y
    return np.stack([a, z * np.cos(el) - d * np.sin(el)], -1), d * np.cos(el) + z * np.sin(el)


@panel("m15a", bare=True, xl=(-1.75, 1.75), yl=(-1.3, 1.35))
def _(p):
    V = lambda q: ortho(q, 45, 24); t = np.linspace(0, 2 * PI, 200); h = np.linspace(0, PI / 2, 50); O = 0 * h; p.line(np.cos(t), np.sin(t), w=1.6)
    def circ(q, **k):
        s, d = V(q); f = np.where(d >= -0.01, 1, np.nan); p.line(s[:, 0] * f, s[:, 1] * f, AXIS, 0.6)
    for a in np.radians(range(0, 180, 30)): circ(np.c_[np.cos(t) * np.cos(a), np.cos(t) * np.sin(a), np.sin(t)])
    for b in np.radians((-60, -30, 0, 30, 60)): circ(np.c_[np.cos(b) * np.cos(t), np.cos(b) * np.sin(t), 0 * t + np.sin(b)])
    s = [np.c_[np.cos(h), np.sin(h), O], np.c_[O, np.cos(h), np.sin(h)], np.c_[np.sin(h), O, np.cos(h)]]; T = np.vstack([V(q)[0] for q in s]); p.poly(T, a=0.75, edge=RED, w=2.2)
    for q, l, dx, dy in (((1, 0, 0), "$A$", -10, -4), ((0, 1, 0), "$B$", 10, -4), ((0, 0, 1), "$C$", 0, 10)): u = V(np.array(q))[0]; p.dot(*u, RED); p.text(*u, l, dx=dx, dy=dy, ha="center")
    u = V(np.array([1, 1, 1]) / np.sqrt(3))[0]; p.text(*u, r"area $\frac{\pi}{2}$", ha="center", halo=False)


@panel("m15b", bare=True, xl=(-1.75, 1.75), yl=(-1.3, 1.35))
def _(p):
    z = lambda x, y: np.stack([x, y, 0.5 * (x * x - y * y)], -1); V = lambda x, y: ortho(z(x, y), 30, 33)[0]; s = np.linspace(-1.05, 1.05, 60); g = np.linspace(-1.05, 1.05, 15); m = (g[1:] + g[:-1]) / 2
    # nearer tiles cover farther ones
    u, v = np.meshgrid(m, m); d = ortho(z(u, v), 30, 33)[1]
    for k in np.argsort(d, axis=None):
        j, i = np.unravel_index(k, d.shape); q = V(np.array([g[i], g[i + 1], g[i + 1], g[i]]), np.array([g[j], g[j], g[j + 1], g[j + 1]])); p.ax.fill(*q.T, facecolor="#ffefad", edgecolor=AXIS, lw=0.5)
    p.line(*V(s, 0 * s).T, RED, 2.2); p.line(*V(0 * s, s).T, BLUE, 2.2); p.dot(*V(np.array(0.0), np.array(0.0))); e = V(np.array(1.05), np.array(0.0)); p.text(*e, "curves up", RED, dx=-12, dy=12, ha="center"); e = V(np.array(0.0), np.array(1.05)); p.text(*e, "curves down", BLUE, dx=0, dy=-13, ha="center"); p.text(-1.7, 1.18, r"$z=x^2-y^2,\;\;K(0,0)=-4$")


@panel("m15c", bare=True, xl=(-1.7, 1.95), yl=(-1.35, 1.6))
def _(p):
    arc(p, (0, 0), 1, 0, 2 * PI, w=1.8); p.line([1, 1], [-1.3, 1.5], RED, 1.6); p.arrow((-1.35, 0), (1.55, 0), AXIS, 0.8); p.arrow((0, -1.25), (0, 1.35), AXIS, 0.8)
    for k in range(-2, 4):
        th = k * 0.4; e = (np.cos(th), np.sin(th)); p.dot(1, th, RED); p.dot(*e)
        if k: p.arrow((1, th), e, BLUE, 0.9, connectionstyle=f"arc3,rad={0.12*np.sign(k)*-1}", scale=7, shrinkB=3.5, shrinkA=3)
    p.text(1, 1.2, r"$\theta X\in\mathfrak{so}(2)$".replace(r"\mathfrak{so}", r"\mathrm{so}"), RED, dx=6, dy=5); p.text(-0.08, 1.2, r"$\exp(\theta X)$", ha="right"); p.text(1, 0, "$I$", dx=6, dy=-8); p.text(-0.42, -0.45, r"$SO(2)$", ha="center")


# --------------------------------------------------------------- figure 16
@panel("m16a", "days", "daily return", (0, 1000), (-0.075, 0.075), zero=True)
def _(p):
    g = np.random.default_rng(12); a, b = 0.1, 0.88; w = 0.012 ** 2 * (1 - a - b); v = w / (1 - a - b); r, s = [], []
    for _ in range(1000): x = np.sqrt(v) * g.standard_normal(); r.append(x); s.append(np.sqrt(v)); v = w + a * x * x + b * v
    s = np.array(s); t = np.arange(1000); p.area(t, 2 * s, -2 * s, a=0.6); p.line(t, r, w=0.5); p.line(t, 2 * s, RED, 1); p.line(t, -2 * s, RED, 1); p.text(20, 0.066, r"$\pm2\sigma_t$ from GARCH(1,1)", RED); p.ax.set_yticks([-0.05, 0, 0.05], ["−5%", "0", "5%"])


@panel("m16b", "lag", "autocorrelation", (-0.6, 24.6), (-0.12, 1.05), zero=True)
def _(p):
    g = np.random.default_rng(5); n = 3000; e = g.standard_normal(n); x = np.zeros(n)
    for i in range(1, n): x[i] = 0.78 * x[i - 1] + e[i]
    y = np.cumsum(e); acf = lambda z: np.array([1] + [np.corrcoef(z[:-k], z[k:])[0, 1] for k in range(1, 25)]); k = np.arange(25); p.ax.axhspan(-1.96 / np.sqrt(n), 1.96 / np.sqrt(n), color=p.fill, alpha=0.6, lw=0); p.ax.vlines(k, 0, acf(x), color=INK, lw=1.2); p.dot(k, acf(x), s=16); p.dash(k, 0.78 ** k, INK, 0.9); p.line(k, acf(y), RED, 1.1, marker="o", ms=3.2)
    p.text(12, 0.93, "random walk", RED, ha="center"); p.text(4.4, 0.4, r"AR(1), $\varphi=0.78$", dx=2, dy=6)


@panel("m16c", "time step", None, (0, 60), None)
def _(p):
    g = np.random.default_rng(8); n = 61; q, r = 0.12, 1.2; x = np.cumsum(np.sqrt(q) * g.standard_normal(n)); y = x + np.sqrt(r) * g.standard_normal(n); m, P = 0, 4; M, S = [], []
    for k in range(n): P += q; K = P / (P + r); m += K * (y[k] - m); P *= 1 - K; M.append(m); S.append(np.sqrt(P))
    M, S, t = np.array(M), np.array(S), np.arange(n); p.area(t, M + 1.96 * S, M - 1.96 * S, a=0.6); p.dot(t, y, AXIS, 9); p.dash(t, x, INK, 1.2); p.line(t, M, RED); lo, hi = min(y.min(), (M - 2 * S).min()), y.max(); p.ax.set_ylim(lo - 0.3, hi + 1.9)
    p.text(1, hi + 1.35, "Kalman estimate, 95% band", RED); p.text(1, hi + 0.45, "true state (dashed) and noisy readings (dots)", size=9.6)


# --------------------------------------------------------------- figure 17
def logistic(r, skip, keep, der=False):
    x = np.full_like(r, 0.4); o = []
    for k in range(skip + keep):
        x = r * x * (1 - x)
        if k >= skip: o.append(np.log(np.maximum(abs(r * (1 - 2 * x)), 1e-14)) if der else x.copy())
    return np.array(o)


@panel("m17a", "$r$", "long-run values of $x_n$", (2.8, 4), (0, 1))
def _(p):
    r = np.linspace(2.8, 4, 2200); o = logistic(r, 800, 160); p.ax.scatter(np.tile(r, 160), o.ravel(), s=0.05, color=INK, lw=0, alpha=0.55, rasterized=True); p.dash([3.5699] * 2, [0, 1], RED, 1.2); p.text(3.5699, 0.06, r"$r_\infty\approx3.57$", RED, dx=-5, ha="right"); p.dash([3] * 2, [0, 0.67], BLUE, 1); p.text(3, 0.06, "$r=3$", BLUE, dx=5)


@panel("m17b", "$r$", r"Lyapunov exponent $\lambda$", (2.8, 4), (-1.5, 0.85), zero=True)
def _(p):
    r = np.linspace(2.8, 4, 1500); l = logistic(r, 600, 1500, True).mean(0); p.line(r, l, w=0.8); p.ax.fill_between(r, 0, np.maximum(l, 0), color=RED, alpha=0.75, lw=0); p.dash([3.5699] * 2, [-1.5, 0.85], RED, 1.2); p.text(3.62, 0.62, r"chaos, $\lambda>0$", RED); p.dot(4, np.log(2), RED); p.text(4, np.log(2), r"$\ln 2$", RED, dy=9, dx=-3, ha="right"); p.text(2.82, -1.25, r"periodic, $\lambda<0$")
