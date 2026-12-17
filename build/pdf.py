#!/usr/bin/env python3
"""Typesets the two PDF editions from the same content as the site.

    python3 build/pdf.py                 both books
    python3 build/pdf.py physics         one of them
    python3 build/pdf.py --chapters 1-3  a short trial, written to /tmp

Chapters are taken from the reader pages, so the PDFs always match the site.
Problems are printed without their solutions; those are collected at the back,
with page numbers both ways. Run it after build/site.mjs, then run the two
compile scripts and build/site.mjs once more: content/<book>/pdf.json, written
here, tells them the new page numbers.

Needs playwright and Chrome. The page design is in assets/css/print.css.
"""
import argparse
import datetime
import functools
import hashlib
import html
import http.server
import json
import os
import re
import socketserver
import tempfile
import threading
import time
import zlib
from concurrent.futures import ProcessPoolExecutor
import multiprocessing as mp

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
URL = "https://pratyush-n.github.io/education-should-be-free/"
REPO = "https://github.com/pratyush-n/education-should-be-free"
BOOKS = {
    "mathematics": dict(cls="math", page="reader.html", out="TheUnabridgedEncyclopediaofMathematics.pdf", title="Mathematics", part="Volume",
                        line="36 chapters, from fractions to Gödel", data="TREATISE", cover="coverMath",
                        subject="A free textbook in five volumes, with worked solutions"),
    "physics": dict(cls="phys", page="physics-reader.html", out="TheCompleteCompendiumofPhysicsZerotoHero.pdf", title="Physics", part="Part",
                    line="63 chapters, from units to quantum gravity", data="PHYSICS_TREATISE", cover="coverPhys",
                    subject="A free textbook in sixteen parts, with worked solutions"),
}
esc = html.escape


def source_hash(book):
    """Changes whenever the text or the figures of a book change. site.mjs computes the same."""
    h = hashlib.sha256()
    d = os.path.join(ROOT, "content", book)
    for f in sorted(os.listdir(d)):
        if f.endswith(".md"):
            h.update(open(os.path.join(d, f), "rb").read())
    return h.hexdigest()[:16]


class Handler(http.server.SimpleHTTPRequestHandler):
    book = {}

    def log_message(self, *a):
        pass

    def do_GET(self):
        body = self.book.get(self.path)
        if body is None:
            return super().do_GET()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


# ------------------------------------------------------------ in the browser
GRAB = r"""(num) => {
  const src = document.querySelector('#content'), c = src.cloneNode(true);
  const all = (s, r = c) => [...r.querySelectorAll(s)];
  all('.ch-tools, .ch-end, .eq-copy, .reveal, .katex-mathml, .sr-only').forEach((e) => e.remove());
  all('.mx-wide').forEach((e) => e.classList.remove('mx-wide'));
  all('[data-tex]').forEach((e) => { e.removeAttribute('data-tex'); e.removeAttribute('data-done'); });
  all('.panel').forEach((b) => { const d = document.createElement('div'); d.className = 'panel'; d.append(...b.childNodes); b.replaceWith(d); });
  all('img').forEach((i) => { i.removeAttribute('loading'); });
  all('.answer').forEach((a) => a.removeAttribute('hidden'));
  const UNI = { '\\chi^2': 'χ²', 'e^+e^-\\to\\mu^+\\mu^-': 'e⁺e⁻ → μ⁺μ⁻' };
  const plain = (el) => { const k = el.cloneNode(true); k.querySelectorAll('.sr-only').forEach((e) => e.remove());
    k.querySelectorAll('[data-tex]').forEach((m) => { m.textContent = UNI[m.dataset.tex] || (m.querySelector('.katex-html') || m).textContent; }); return k.textContent.replace(/\s+/g, ' ').trim(); };
  const live = (id) => document.getElementById(id);
  const solutions = [];
  all('.is-problem').forEach((p) => {
    const a = p.querySelector('.answer');
    if (!a) return;
    const lab = p.querySelector('.lab'), n = lab.firstChild.textContent.replace(/^(Problem|Exam)\s*/, '');
    solutions.push({ id: p.id, num: n, html: a.innerHTML });
    a.remove();
    if (lab.querySelector('small')) p.classList.add('has-tier');
    lab.insertAdjacentHTML('beforeend', `<small><a href="#s-${p.id}">Solution, p. <span class="pg" data-to="s-${p.id}">000</span></a></small>`);
  });
  const head = c.querySelector('.ch-head'), h1 = document.querySelector('#content .ch-head h1');
  const sections = all('.sec').map((s) => ({ id: s.id, num: (s.querySelector('.sec-head .no') || {}).textContent || '', html: s.querySelector('h2').innerHTML, text: plain(live(s.id).querySelector('h2')) }));
  const title = { html: head.querySelector('h1').innerHTML, text: plain(h1) };
  head.querySelector('p').remove();
  return { num, title, sections, solutions, html: c.innerHTML };
}"""

# Records what covers.js draws, as SVG, so the cover prints as lines and not as a picture.
RECORD = r"""(() => {
  const f = (v) => +v.toFixed(2);
  class Rec {
    constructor() { this.out = []; this.d = ''; this.lineWidth = 1; this.strokeStyle = this.fillStyle = '#131313'; }
    setTransform() {} clearRect() { this.out = []; }
    beginPath() { this.d = ''; }
    moveTo(x, y) { this.d += `M${f(x)} ${f(y)}`; } lineTo(x, y) { this.d += `L${f(x)} ${f(y)}`; }
    quadraticCurveTo(a, b, x, y) { this.d += `Q${f(a)} ${f(b)} ${f(x)} ${f(y)}`; }
    arc(x, y, r) { this.d += `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }
    stroke() { this.out.push(`<path d="${this.d}" fill="none" stroke="${this.strokeStyle}" stroke-width="${this.lineWidth}" stroke-linecap="round" stroke-linejoin="round"/>`); }
    fill() { this.out.push(`<path d="${this.d}" fill="${this.fillStyle}"/>`); }
  }
  HTMLCanvasElement.prototype.getContext = function () { return this.rec || (this.rec = new Rec()); };
})()"""

# Makes everything fit the column. A formula or table that is too wide first
# gets slightly smaller, then reaches into the label margin, then shrinks more.
FIT = r"""() => {
  const PAGE = 564, note = [];
  const free = (el) => { // may it use the margin? not inside boxes or lists, nor next to a label
    if (el.parentElement.closest('.is-theorem, .is-law, .is-intuition, .li, td, .ent')) return false;
    const top = el.getBoundingClientRect().top, host = el.closest('.blk, .sol'), lab = host && host.querySelector(':scope > .lab');
    return !lab || lab.getBoundingClientRect().bottom < top + 2;
  };
  const span = (el) => { let a = 1e9, b = -1e9; el.querySelectorAll('.katex-html > .base, .katex-html > .newline ~ .base, .katex-html > .tag').forEach((x) => { const r = x.getBoundingClientRect(); a = Math.min(a, r.left); b = Math.max(b, r.right); }); return b - a + .6; };
  const where = (el) => (el.closest('[id]') || {}).id;
  const jobs = [];
  document.querySelectorAll('.book .eq').forEach((eq) => { const w = span(eq), has = eq.clientWidth; if (w > has + .5) jobs.push([eq, w, has, 'formula']); });
  document.querySelectorAll('.book .ent .katex-display').forEach((eq) => { const w = span(eq), has = eq.clientWidth; if (w > has + .5) jobs.push([eq, w, has, 'entry']); });
  document.querySelectorAll('.book .tbl-wrap').forEach((t) => { if (t.scrollWidth > t.clientWidth + 1) jobs.push([t, t.scrollWidth, t.clientWidth, 'table']); });
  document.querySelectorAll('.book .mx:not(.block)').forEach((m) => {
    const host = m.parentElement.closest('p, td, th, li, h1, h2, h3, div'), has = host ? host.clientWidth : 0;
    let w = 0; if (has) m.querySelectorAll('.katex-html > .base').forEach((b) => { w = Math.max(w, b.getBoundingClientRect().width); });
    if (has && w > has + .5) jobs.push([m, w, has, 'inline']);
  });
  jobs.forEach((j) => { j[4] = j[3] !== 'inline' && j[3] !== 'entry' && free(j[0]); });
  jobs.forEach(([el, w, has, kind, open]) => {
    const left = el.getBoundingClientRect().left;
    let r = has / w;
    if (r < .86 && open && left > 1) { el.style.marginLeft = parseFloat(getComputedStyle(el).marginLeft) - left + 'px'; r = Math.min(1, (has + left) / w); }
    const k = Math.min(1, r * .995);
    if (kind === 'table') { if (k < 1) el.querySelector('table').style.fontSize = (12.2 * k).toFixed(2) + 'px'; }
    else if (k < 1) el.querySelectorAll('.katex').forEach((x) => { x.style.fontSize = k.toFixed(3) + 'em'; });
    if (k < .7) note.push([where(el), kind, +k.toFixed(2)]);
  });
  // what still sticks out of the page
  const out = [];
  document.querySelectorAll('.book *').forEach((x) => { const r = x.getBoundingClientRect(); if (r.width && (r.right > PAGE + .4 || r.left < -1) && !x.closest('.b-cover, svg, .hide-tail, .katex .stretchy')) out.push([where(x), x.tagName + '.' + x.className, +r.left.toFixed(1), +r.right.toFixed(1)]); });
  return { fitted: jobs.length, small: note, out: out.slice(0, 30) };
}"""


# ---------------------------------------------------------------- the book
def css_string(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def ref(to):
    return f'<span class="pg" data-to="{to}">000</span>'


def assemble(book, B, chapters, parts, extra, art, today):
    """The whole book as one HTML document."""
    heads, body, toc = [], [], []
    by = {str(c["num"]): c for c in chapters}
    total = sum(len(c["solutions"]) for c in chapters)

    def entry(cls, to, num, title):
        return f'<a class="{cls}" href="#{to}"><span class="n">{num}</span><span>{title}</span>{ref(to)}</a>'

    for part in parts:
        nums = [str(n) for n in part["chapters"] if str(n) in by or (str(n) == "A" and total)]
        if not nums:
            continue
        toc.append(f'<h2>{(B["part"] + " " + part["roman"] + ". ") if part["roman"] else ""}{esc(part["name"])}</h2>')
        for n in nums:
            if n == "A":
                toc.append(entry("c", "solutions", "A", "Solutions to the Problems"))
                body.append(solutions_html(chapters, 'A', total))
                heads.append(("solutions", "A\u2003Solutions to the Problems"))
                continue
            c = by[n]
            toc.append(entry("c", f"ch{n}", n, c["title"]["html"]))
            toc += [entry("s", s["id"], "", (f'<span class="tnum">{s["num"]}</span>&ensp;' if s["num"] else "") + s["html"]) for s in c["sections"]
                    if not re.fullmatch(r"(Worked )?(Examples|Problems)( and Problems)?", s["text"])]
            where = (B["part"] + " " + part["roman"] + ". " if part["roman"] else "") + part["name"]
            inner = c["html"].replace("</h1>", f"</h1><p>{esc(where)}</p>", 1)
            body.append(f'<article class="chapter" id="ch{n}" style="page: ch{n}">{inner}</article>')
            heads.append((f"ch{n}", f'{n}\u2003{c["title"]["text"]}'))
    # a heading in the contents stays with its first chapter
    for i, t in enumerate(toc[:-1]):
        if t.startswith("<h2>"):
            toc[i], toc[i + 1] = f'<div class="keep">{t}{toc[i + 1]}</div>', ""
    if book == "mathematics" and total:
        toc.append("<h2>At the back</h2>")
        toc.append(entry("c", "solutions", "", "Solutions to the problems"))
        body.append(solutions_html(chapters, "", total))
        heads.append(("solutions", "Solutions"))
        for key, name, markup in extra:
            toc.append(entry("c", key, "", name))
            body.append(f'<section class="b-back" id="{key}" style="page: {key}"><h1>{name}</h1>{markup}</section>')
            heads.append((key, name))

    top = "font: 480 11.4px Archivo, sans-serif; color: #131313; vertical-align: bottom; padding-bottom: 17px; white-space: nowrap;"
    rules = [f'@page {{ @top-left {{ {top} content: ""; }} @top-right {{ {top} font-weight: 680; content: counter(page); }} }}',
             "@page cover { margin: 0; @top-left { content: none; } @top-right { content: none; } }",
             "@page plain { @top-right { content: none; } }",
             '@page contents { @top-left { content: "Contents"; } }']
    rules += [f"@page {k} {{ @top-left {{ content: {css_string(t)}; }} }}" for k, t in heads]

    pitfall = '<svg viewBox="0 0 34 34" width="15" height="15" style="display:inline;vertical-align:-3px" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 1.8L32.2 17 17 32.2 1.8 17z"/><path stroke-width="2.8" d="M12.5 24.5V20c0-4 9-3 9-7V9.5"/></svg> '
    boxed = ("Theorem", "The statement stands in a box and its proof follows. The sign ∎ ends a proof.") if book == "mathematics" else ("Law", "A physical law, stated in a box.")
    how = [("Intuition", "A tinted box with the idea in plain words, before the formal version."), boxed,
           ("Example", "Worked in full where it stands."),
           ("Problem", f"For you to try first. All {total} solutions are at the back, and the page number under each label says where."),
           (pitfall + "Pitfall", "A mistake that is easy to make.")]
    imprint = f'''<section class="b-imprint"><div class="how"><h2>How this book is set out</h2><dl>{"".join(f"<dt>{a}</dt><dd>{b}</dd>" for a, b in how)}</dl></div>
      <h1>{B["title"]}</h1><p class="by">{B["line"][0].upper() + B["line"][1:]}</p>
      <p>Edition of {today:%B %Y}. This PDF is made from the same text and figures as the website, where the book can also be read and searched, and where the newest edition is always kept:</p>
      <p><a href="{URL}">{URL.replace("https://", "").rstrip("/")}</a></p>
      <p>Found a mistake? Please report it at <a href="{REPO}/issues">{REPO.replace("https://", "")}</a>. Corrections already made are listed there in content/errata.md.</p>
      <p>Set in New Computer Modern and Archivo.</p></section>'''
    cover = f'''<section class="b-cover"><svg class="art" viewBox="0 0 672 960">{art}</svg><div class="p">Education Should Be Free</div><div class="t">{B["title"]}</div><div class="s">{B["line"]}</div></section>'''
    return f'''<!DOCTYPE html><html lang="en" data-theme="light"><head><meta charset="utf-8"><title>{B["title"]}</title>
<link rel="stylesheet" href="/assets/katex/katex.min.css"><link rel="stylesheet" href="/assets/css/site.css"><link rel="stylesheet" href="/assets/css/print.css">
<style>{chr(10).join(rules)}
.book {{ --math-tint: #fff6cf; --phys-tint: #e4f0ff; }}</style></head>
<body class="book {B["cls"]}">{cover}{imprint}<nav class="b-toc"><h1>Contents</h1>{"".join(toc)}</nav>{"".join(body)}</body></html>'''


def solutions_html(chapters, num, total):
    out = []
    for c in chapters:
        if c["solutions"]:
            out.append(f'<h2 class="g">{"Chapter " if str(c["num"]).isdigit() else ""}{c["num"]}. {c["title"]["html"]}</h2>')
        for s in c["solutions"]:
            out.append(f'<section class="sol" id="s-{s["id"]}"><div class="lab"><a href="#{s["id"]}">{s["num"]}<small>p. {ref(s["id"])}</small></a></div>{s["html"]}</section>')
    head = f'<header class="ch-head" style="margin-left: calc(var(--gut) + var(--gap))"><div class="no">{num}</div><h1>Solutions to the {"P" if num else "p"}roblems</h1></header>'
    return f'<section class="b-back" id="solutions" style="page: solutions">{head}<p class="lede prose">Every solution, by chapter. The number under each label is the page of the problem.</p>{"".join(out)}</section>'


# ----------------------------------------------------------- the PDF file
class Pdf:
    """Just enough of a reader for the files Chrome writes: plain objects, one xref table."""

    def __init__(self, data):
        self.data = data
        self.start = int(re.search(rb"startxref\s+(\d+)\s+%%EOF\s*$", data)[1])
        m = re.compile(rb"xref\s+0 (\d+)\s+").match(data, self.start)
        self.size = int(m[1])
        self.off = [int(data[m.end() + 20 * i: m.end() + 20 * i + 10]) for i in range(self.size)]
        trailer = data[data.index(b"trailer", self.start):]
        self.root, self.info = (int(re.search(rb"/" + k + rb" (\d+) 0 R", trailer)[1]) for k in (b"Root", b"Info"))
        self.catalog = self.obj(self.root)
        self.pages = []
        self._walk(int(re.search(rb"/Pages (\d+) 0 R", self.catalog)[1]))
        self.index = {n: i + 1 for i, n in enumerate(self.pages)}
        d = re.search(rb"/Dests (\d+) 0 R", self.catalog)
        self.dests = {}
        for name, page, x, y in re.findall(rb"/(\S+) \[(\d+) 0 R /XYZ (\S+) (\S+) \S+\]", self.obj(int(d[1])) if d else b""):
            name = re.sub(rb"#([0-9A-Fa-f]{2})", lambda m: bytes([int(m[1], 16)]), name).decode()
            self.dests[name] = (int(page), float(x), float(y))

    def obj(self, n):
        a = self.off[n]
        return self.data[a: self.data.index(b"endobj", a)].split(b"obj", 1)[1].strip()

    def _walk(self, n):
        o = self.obj(n)
        if b"/Kids" in o:
            for k in re.findall(rb"(\d+) 0 R", re.search(rb"/Kids \[(.*?)\]", o, re.S)[1]):
                self._walk(int(k))
        else:
            self.pages.append(n)

    def page_of(self, name):
        return self.index[self.dests[name][0]]

    def scale(self, page=3):
        """1 when Chrome printed at true size; less when it shrank the pages to fit something."""
        a = self.off[int(re.search(rb"/Contents (\d+) 0 R", self.obj(self.pages[page - 1]))[1])]
        m = re.compile(rb".*?/Length (\d+)>> stream\n", re.S).match(self.data, a)
        ops = zlib.decompress(self.data[m.end(): m.end() + int(m[1])])
        return float(re.findall(rb"([\d.]+) 0 0 [\d.]+ [\d.]+ [\d.]+ cm", ops)[0]) / 3.125

    def finish(self, outline, info):
        """Adds bookmarks and proper document details as an update at the end of the file."""
        text = lambda s: b"<" + ("\ufeff" + s).encode("utf-16-be").hex().encode() + b">"
        new, nxt = {}, self.size

        def level(items, parent):
            nonlocal nxt
            ids = list(range(nxt, nxt + len(items)))
            nxt += len(items)
            for i, (title, dest, kids) in enumerate(items):
                page, _, y = self.dests[dest]
                o = b"<</Title " + text(title) + b" /Parent %d 0 R /Dest [%d 0 R /XYZ 0 %d 0]" % (parent, page, round(y + 14))
                if i:
                    o += b" /Prev %d 0 R" % ids[i - 1]
                if i + 1 < len(items):
                    o += b" /Next %d 0 R" % ids[i + 1]
                if kids:
                    k = level(kids, ids[i])
                    o += b" /First %d 0 R /Last %d 0 R /Count -%d" % (k[0], k[-1], len(k))
                new[ids[i]] = o + b">>"
            return ids

        top = nxt
        nxt += 1
        ids = level(outline, top)
        new[top] = b"<</Type /Outlines /First %d 0 R /Last %d 0 R /Count %d>>" % (ids[0], ids[-1], len(ids))
        new[self.root] = self.catalog[:-2] + b"\n/Outlines %d 0 R /PageMode /UseOutlines /Lang (en-US)>>" % top
        stamp = re.search(rb"/CreationDate \(([^)]*)\)", self.obj(self.info))[1]
        new[self.info] = b"<<" + b" ".join(b"/" + k.encode() + b" " + text(v) for k, v in info.items()) + b" /CreationDate (" + stamp + b") /ModDate (" + stamp + b")>>"
        out = bytearray(self.data if self.data.endswith(b"\n") else self.data + b"\n")
        where = {}
        for n, o in sorted(new.items()):
            where[n] = len(out)
            out += b"%d 0 obj\n" % n + o + b"\nendobj\n"
        x = len(out)
        out += b"xref\n"
        nums = sorted(where)
        while nums:
            run = [nums.pop(0)]
            while nums and nums[0] == run[-1] + 1:
                run.append(nums.pop(0))
            out += b"%d %d\n" % (run[0], len(run)) + b"".join(b"%010d 00000 n \n" % where[n] for n in run)
        out += b"trailer\n<</Size %d /Root %d 0 R /Info %d 0 R /Prev %d>>\nstartxref\n%d\n%%%%EOF\n" % (nxt, self.root, self.info, self.start, x)
        return bytes(out)


# ------------------------------------------------------------------- run
def build(book, only=None, keep=None):
    t0 = time.time()
    say = lambda *a: print(f"{book:12}{time.time() - t0:5.0f} s ", *a, flush=True)
    B = BOOKS[book]
    handler = type("H", (Handler,), {"book": {}})
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(handler, directory=ROOT))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/"
    with sync_playwright() as p:
        # without hinting, letters measure on screen exactly as they print
        br = p.chromium.launch(channel="chrome", args=["--font-render-hinting=none"])
        # the cover drawing
        ctx = br.new_context(viewport={"width": 672, "height": 960}, reduced_motion="reduce")
        pg = ctx.new_page()
        handler.book["/__cover"] = f'<!DOCTYPE html><body style="margin:0"><canvas id="{B["cover"]}" style="display:block;width:672px;height:960px"></canvas><script>{RECORD}</script><script src="/assets/js/covers.js"></script>'.encode()
        pg.goto(base + "__cover")
        pg.wait_for_function(f"document.getElementById('{B['cover']}').rec?.out.length > 0")
        art = pg.evaluate(f"document.getElementById('{B['cover']}').rec.out.join('')")
        ctx.close()
        # the chapters
        ctx = br.new_context(viewport={"width": 1280, "height": 900}, color_scheme="light")
        pg = ctx.new_page()
        pg.goto(base + B["page"])
        nums = pg.evaluate(f"window.{B['data']}.chapters.map((c) => String(c.num))")
        parts = pg.evaluate(f"window.{B['data']}.{'volumes' if book == 'mathematics' else 'parts'}.map((v) => ({{ roman: v.roman, name: v.name, chapters: v.chapters }}))")
        if book == "physics":
            parts.append({"roman": "", "name": "Appendices", "chapters": ["A", "B"]})
        chapters = []
        for n in nums:
            if n == "A" or (only and n not in only):
                continue
            word = "Chapter" if n.isdigit() else "Appendix"
            pg.evaluate(f"location.hash = 'ch{n}'")
            pg.wait_for_function(f"document.title.startsWith('{word} {n}:')")
            chapters.append(pg.evaluate(GRAB, n))
        say(len(chapters), "chapters,", sum(len(c["solutions"]) for c in chapters), "solutions")
        extra = []
        if book == "mathematics":
            pg.goto(base + "glossary.html")
            pg.add_script_tag(url=base + "assets/data/theorems.js")
            have = {str(c["num"]) for c in chapters}
            extra = pg.evaluate(r"""(have) => {
              const K = (t, d) => katex.renderToString(t, { displayMode: d, throwOnError: true, strict: false, output: 'html' });
              const E = window.ESBF.esc, rich = (s) => String(s).split(/(\$[^$]+\$)/).map((p) => p[0] === '$' && p.length > 2 ? '<span class="mx">' + K(p.slice(1, -1), false) + '</span>' : E(p)).join('');
              const ref = (to) => `<a class="p" href="#${to}">p. <span class="pg" data-to="${to}">000</span></a>`;
              const G = window.GLOSSARY, ok = (g) => have.includes(String(g.ch));
              const row = (t, m, to) => `<div class="ent"><div class="t">${t}</div><div>${m}</div>${ref(to)}</div>`;
              const defs = G.core.filter(ok).slice().sort((a, b) => a.t.replace(/\W/g, '').localeCompare(b.t.replace(/\W/g, ''), 'en', { sensitivity: 'base' }));
              const cats = [...new Set(G.formulas.map((f) => f.cat))];
              return [['definitions', 'Definitions', defs.map((g) => row(rich(g.t), rich(g.d), 'ch' + g.ch)).join('')],
                ['formulas', 'Formulas', cats.map((c) => { const f = G.formulas.filter((x) => x.cat === c && ok(x)); return f.length ? `<h2 class="f">${E(c)}</h2>` + f.map((x) => row(rich(x.t), K(x.l, true), 'ch' + x.ch)).join('') : ''; }).join('')],
                ['theorems', 'Theorems', window.THEOREMS.filter(ok).map((t) => row('Theorem ' + t.num, rich(t.title), `ch${t.ch}-theorem-${t.num.replace(/\./g, '-')}`)).join('')]];
            }""", sorted(have))
        ctx.close()
        doc = assemble(book, B, chapters, parts, extra, art, datetime.date.today())
        handler.book["/__book"] = doc.encode()
        say(f"document assembled, {len(doc) / 1e6:.0f} MB")
        # set it at the width of the printed text, fit the wide things, print
        ctx = br.new_context(viewport={"width": 564, "height": 826}, device_scale_factor=2, color_scheme="light")
        pg = ctx.new_page()
        pg.set_default_timeout(300000)
        pg.emulate_media(media="print")
        pg.goto(base + "__book", wait_until="load")
        pg.evaluate("document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => 0)))).then(() => 0)")
        bad = pg.evaluate("[...document.images].filter((i) => !i.naturalWidth).map((i) => i.src)")
        fit = pg.evaluate(FIT)
        say(f"{fit['fitted']} wide items fitted; reduced below 70%: {fit['small']}; outside the page: {fit['out']}; missing images: {bad}")
        pages = {}
        for n in range(1, 5):
            pdf = Pdf(pg.pdf(prefer_css_page_size=True, print_background=True))
            new = {k: pdf.page_of(k) for k in pdf.dests}
            if abs(pdf.scale() - 1) > .001:
                raise SystemExit(f"Chrome shrank the pages to {pdf.scale():.1%}: something is wider than the text area")
            say(f"pass {n}: {len(pdf.pages)} pages, {len(pdf.data) / 1e6:.1f} MB")
            if new == pages:
                break
            pages = new
            lost = pg.evaluate("(m) => { const lost = []; document.querySelectorAll('.pg').forEach((e) => { const n = m[e.dataset.to]; if (n) e.textContent = n; else lost.push(e.dataset.to); }); return lost; }", pages)
            if lost:
                raise SystemExit(f"page references without a target: {lost[:10]}")
        else:
            raise SystemExit("the page numbers did not settle")
        br.close()
    srv.shutdown()

    by = {str(c["num"]): c for c in chapters}
    outline = []
    for part in parts:
        kids = []
        for n in map(str, part["chapters"]):
            if n == "A" and "solutions" in pages:
                kids.append(("A  Solutions to the Problems", "solutions", []))
            elif n in by:
                kids.append((f"{n}  {by[n]['title']['text']}", f"ch{n}", [((s["num"] + "  " if s["num"] else "") + s["text"], s["id"], []) for s in by[n]["sections"] if s["id"] in pages]))
        if kids:
            outline.append(((f"{B['part']} {part['roman']}. " if part["roman"] else "") + part["name"], kids[0][1], kids))
    if book == "mathematics":
        outline += [(t, k, []) for k, t in [("solutions", "Solutions to the problems")] + [(e[0], e[1]) for e in extra] if k in pages]
    data = pdf.finish(outline, {"Title": f"{B['title']}: {B['line']}", "Author": "Education Should Be Free", "Subject": B["subject"], "Keywords": f"{book}, textbook, free, worked solutions", "Creator": "build/pdf.py", "Producer": "Chrome (Skia/PDF)"})
    out = keep or os.path.join(ROOT, "assets", "pdf", B["out"])
    with open(out, "wb") as f:
        f.write(data)
    if not only:
        with open(os.path.join(ROOT, "content", book, "pdf.json"), "w") as f:
            json.dump({"edition": f"{datetime.date.today():%B %Y}", "pages": len(pdf.pages), "source": source_hash(book), "chapters": {**{str(c["num"]): pages[f"ch{c['num']}"] for c in chapters}, **({"A": pages["solutions"]} if book == "physics" else {})}}, f, indent=1)
            f.write("\n")
    say(f"wrote {out}: {len(pdf.pages)} pages, {len(data) / 1e6:.1f} MB")
    return fit["out"] or bad


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("books", nargs="*", default=[], help="mathematics, physics")
    ap.add_argument("--chapters", help="only these, e.g. 1-3 or 14,17; writes a trial copy to the temp folder")
    a = ap.parse_args()
    books = a.books or list(BOOKS)
    only = None
    if a.chapters:
        only = set()
        for part in a.chapters.split(","):
            lo, _, hi = part.partition("-")
            only |= {str(n) for n in range(int(lo), int(hi or lo) + 1)} if lo.isdigit() else {lo}
    with ProcessPoolExecutor(2, mp_context=mp.get_context("spawn")) as pool:
        jobs = [pool.submit(build, b, only, os.path.join(tempfile.gettempdir(), f"trial-{b}.pdf") if only else None) for b in books]
        if any([j.result() for j in jobs]):
            raise SystemExit("something does not fit the page; see above")


if __name__ == "__main__":
    main()
