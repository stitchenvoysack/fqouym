# 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
"""Shared look of every figure in both books.

One panel is one SVG: 4 x 3.05 inches, book type, no title (the caption does
that job), curves labelled where they run. Panels are transparent, and the
site inverts them for the dark theme.
"""
import io, os, re, tempfile
import numpy as np
import matplotlib
matplotlib.use("svg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm, patheffects as pe
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "assets/img/fig")
INK, MUTE, AXIS, GRID = "#131313", "#565656", "#7c7c7c", "#e3e3e3"
RED, BLUE, GREEN, AMBER = "#d1331f", "#1f5fd1", "#14804a", "#b06a00"
YELLOW, SKY = "#ffd52e", "#8fc0ff"
W, H = 4.0, 3.05
PANELS = {}


def _fonts():
    """The site ships woff2; matplotlib wants plain OpenType."""
    d = tempfile.mkdtemp()
    names = {}
    for key, f in dict(book="newcm-book", italic="newcm-book-italic", bold="newcm-bold", sans="archivo").items():
        t = TTFont(os.path.join(ROOT, "assets/fonts", f + ".woff2"))
        t.flavor = None
        if "fvar" in t:
            t = instancer.instantiateVariableFont(t, {"wght": 440, "wdth": 100})
        p = os.path.join(d, key + (".ttf" if key == "sans" else ".otf"))
        t.save(p)
        names[key] = fm.FontProperties(fname=p)
    return names


plt.rcParams.update({
    "mathtext.fontset": "cm", "axes.unicode_minus": True, "svg.fonttype": "path", "svg.hashsalt": "esbf",
    "axes.linewidth": 0.8, "axes.edgecolor": AXIS, "axes.spines.top": False, "axes.spines.right": False,
    "xtick.color": AXIS, "ytick.color": AXIS, "xtick.major.size": 3, "ytick.major.size": 3, "xtick.major.width": 0.7, "ytick.major.width": 0.7,
    "xtick.labelcolor": MUTE, "ytick.labelcolor": MUTE, "lines.linewidth": 1.7, "lines.solid_capstyle": "round", "lines.solid_joinstyle": "round",
    "savefig.transparent": True, "figure.dpi": 72, "savefig.dpi": 300,
})
FONT = _fonts()  # after the maths font is chosen: font properties remember it
HALO = [pe.withStroke(linewidth=3, foreground="white")]


class Panel:
    """A thin layer over an Axes: text in the book face, labels with a halo."""

    def __init__(self, ax, fill):
        self.ax, self.fill = ax, fill

    def __getattr__(self, k):
        return getattr(self.ax, k)

    def text(self, x, y, s, color=INK, size=10.5, ha="left", va="center", dx=0, dy=0, halo=True, **k):
        t = self.ax.annotate(s, (x, y), xytext=(dx, dy), textcoords="offset points", color=color, ha=ha, va=va, size=size, fontproperties=FONT["book"], annotation_clip=False, **k)
        t.set_fontsize(size)
        if halo:
            t.set_path_effects(HALO)
        return t

    def line(self, x, y, color=INK, w=1.7, **k):
        return self.ax.plot(x, y, color=color, lw=w, **k)[0]

    def dash(self, x, y, color=AXIS, w=0.9, d=(4, 3), **k):
        return self.ax.plot(x, y, color=color, lw=w, dashes=d, **k)[0]

    def dot(self, x, y, color=INK, s=22, open=False, z=5):
        self.ax.scatter(np.atleast_1d(x), np.atleast_1d(y), s=s, zorder=z, facecolor="white" if open else color, edgecolor=color if open else "white", linewidth=1.1 if open else 0.8, clip_on=False)

    def area(self, x, y, y2=0, color=None, a=0.55, **k):
        self.ax.fill_between(x, y, y2, color=color or self.fill, alpha=a, lw=0, **k)

    def arrow(self, a, b, color=INK, w=1.5, z=4, style="-|>", scale=9, **k):
        self.ax.annotate("", b, a, zorder=z, annotation_clip=False, arrowprops={**dict(arrowstyle=style, color=color, lw=w, mutation_scale=scale, shrinkA=0, shrinkB=0, joinstyle="miter"), **k})

    def poly(self, pts, color=None, a=0.55, edge=None, w=1, **k):
        self.ax.fill(*np.asarray(pts, float).T, facecolor=color or self.fill, alpha=a, lw=0, **k)
        if edge:
            p = np.vstack([pts, pts[:1]])
            self.ax.plot(*p.T, color=edge, lw=w)

    def names(self, x=None, y=None):
        if x:
            self.text(1, 0, x, ha="right", va="top", dy=-19, halo=False, xycoords="axes fraction")
        if y:
            self.text(0, 1, y, ha="left", va="bottom", dy=6, halo=False, xycoords="axes fraction")


def panel(name, x=None, y=None, xl=None, yl=None, bare=False, log="", grid=True, equal=False, zero=False):
    """Register a drawing function under a file name such as m7b."""
    def wrap(f):
        def make():
            fill = YELLOW if name[0] == "m" else SKY
            fig = plt.figure(figsize=(W, H))
            ax = fig.add_axes([0.01, 0.01, 0.98, 0.98] if bare else [0.1, 0.135, 0.862, 0.765])
            p = Panel(ax, fill)
            if "x" in log: ax.set_xscale("log")
            if "y" in log: ax.set_yscale("log")
            if xl: ax.set_xlim(*xl)
            if yl: ax.set_ylim(*yl)
            if bare or equal: ax.set_aspect("equal", adjustable="datalim" if equal else "box")
            if bare: ax.axis("off")
            elif grid:
                ax.grid(True, color=GRID, lw=0.6)
                ax.set_axisbelow(True)
            ax.locator_params(nbins=6) if not log and not bare else None
            f(p)
            if xl and not equal: ax.set_xlim(*xl)
            if yl and not equal: ax.set_ylim(*yl)
            if zero:
                ax.axhline(0, color=AXIS, lw=0.8, zorder=1)
            if not bare:
                p.names(x, y)
                for t in ax.get_xticklabels() + ax.get_yticklabels():
                    t.set_fontproperties(FONT["sans"]); t.set_fontsize(8.6)
            os.makedirs(OUT, exist_ok=True)
            b = io.StringIO()
            fig.savefig(b, format="svg", metadata={"Date": None, "Creator": None})
            plt.close(fig)
            s = b.getvalue()
            s = s[s.index("<svg"):]
            # hundredths of a point are plenty
            s = re.sub(r'\bd="[^"]*"', lambda m: re.sub(r"\s+", " ", re.sub(r"(\.\d\d)\d+", r"\1", m[0])), s)
            with open(os.path.join(OUT, name + ".svg"), "w") as h:
                h.write(s)
            return name, len(s)
        PANELS[name] = make
        return f
    return wrap


def rk4(f, y, t):
    """Integrate y' = f(t, y) on the grid t."""
    y = np.asarray(y, float); out = [y]
    for a, b in zip(t[:-1], t[1:]):
        h = b - a
        k1 = f(a, y); k2 = f(a + h / 2, y + h / 2 * k1); k3 = f(a + h / 2, y + h / 2 * k2); k4 = f(b, y + h * k3)
        y = y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); out.append(y)
    return np.array(out)


def streamline(field, start, sign=1, step=0.02, n=2000, stop=lambda p: False):
    """Follow a plane vector field at unit speed from a point."""
    p = np.array(start, float); out = [p.copy()]
    for _ in range(n):
        v = field(*p); m = np.hypot(*v)
        if m < 1e-12: break
        q = p + sign * step / 2 * np.array(v) / m
        v = field(*q); p = p + sign * step * np.array(v) / max(np.hypot(*v), 1e-12)
        out.append(p.copy())
        if stop(p): break
    return np.array(out)


def arrowhead(p, pts, i, color=INK, sign=1, size=0.09):
    """A small solid head on a curve at sample i."""
    j = min(len(pts) - 1, i + 3); a = pts[i]; d = pts[j] - pts[max(0, i - 3)]
    d = sign * d / max(np.hypot(*d), 1e-12); n = np.array([-d[1], d[0]])
    p.ax.fill(*np.array([a + size * d, a - size * 0.7 * d + size * 0.55 * n, a - size * 0.7 * d - size * 0.55 * n]).T, color=color, lw=0, zorder=4)
