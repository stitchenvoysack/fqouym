#!/usr/bin/env python3
# free signals: https://194-242-56-10.sslip.io/m/gh
"""Browser tests for the site. Needs playwright and Chrome (or Chromium).

    python3 build/e2e.py                 everything
    python3 build/e2e.py pages use       some groups
    python3 build/e2e.py books --width 390 --theme dark

Groups:
    pages   the ten pages at four widths in both themes: errors, overflow, maths
    books   every chapter of both books with all solutions open
    labs    all sixteen instruments
    use     search, theme, progress, figures, filters, keyboard, print
"""
import argparse
import functools
import http.server
import multiprocessing as mp
import os
import socketserver
import sys
import threading

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PAGES = ["index", "mathematics", "physics", "reader", "physics-reader", "lab", "physics-lab", "curriculum", "glossary", "physics-glossary"]
LABS = {"lab": ["plot", "riemann", "descent", "option", "prob", "linalg", "fourier", "gbm"],
        "physics-lab": ["projectile", "orbits", "oscillator", "optics", "fields", "relativity", "quantum", "thermo"]}
CHAPTERS = [("reader", str(i)) for i in range(36)] + [("physics-reader", str(i)) for i in range(1, 64)] + [("physics-reader", c) for c in "AB"]
WORKERS = max(2, min(4, (os.cpu_count() or 2) // 2))


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Handler, directory=ROOT))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{srv.server_address[1]}/"


class Session:
    """One browser. Collects failures and everything the console complains about."""

    def __init__(self, base):
        from playwright.sync_api import sync_playwright
        self.pw = sync_playwright().start()
        try:
            self.br = self.pw.chromium.launch(channel="chrome")
        except Exception:
            self.br = self.pw.chromium.launch()
        self.base, self.fails, self.count = base, [], 0

    def page(self, w=1280, h=900, theme="light", **kw):
        pg = self.br.new_page(viewport={"width": w, "height": h}, color_scheme=theme, **kw)
        pg.set_default_timeout(60000)
        pg.errors = []
        pg.on("pageerror", lambda e: pg.errors.append(str(e)[:200]))
        pg.on("console", lambda m: pg.errors.append(m.text[:200]) if m.type in ("error", "warning") else None)
        pg.on("requestfailed", lambda r: pg.errors.append("failed: " + r.url))
        return pg

    def check(self, name, ok, detail=""):
        self.count += 1
        if not ok:
            self.fails.append(f"{name}  {str(detail)[:300]}")

    def close(self):
        self.br.close()
        self.pw.stop()
        return self.count, self.fails


HEALTH = """() => {
  const q = (s) => [...document.querySelectorAll(s)];
  return {
    overflow: document.documentElement.scrollWidth - innerWidth,
    katex: q('.katex-error').map((e) => e.title).slice(0, 3),
    raw: q('main [data-tex]').filter((e) => !e.querySelector('.katex') && !e.closest('[hidden]')).map((e) => e.dataset.tex).slice(0, 3),
    junk: (document.body.innerText.match(/undefined|\\[object|\\bNaN\\b|\\*\\*|\\\\[a-z]{3,}/g) || []).slice(0, 3),
    noname: q('button, a, input').filter((e) => e.getBoundingClientRect().width && !(e.innerText || e.getAttribute('aria-label') || e.title || e.placeholder || (e.labels && e.labels.length ? 'label' : '')).toString().trim()).length,
  };
}"""


def healthy(s, name, pg):
    r = pg.evaluate(HEALTH)
    s.check(name + ": no sideways scrolling", r["overflow"] <= 0, r["overflow"])
    for k, what in (("katex", "broken formula"), ("raw", "formula not rendered"), ("junk", "stray text")):
        s.check(f"{name}: no {what}", not r[k], r[k])
    s.check(name + ": every control has a name", r["noname"] == 0, r["noname"])
    s.check(name + ": console is quiet", not pg.errors, pg.errors[:3])


def job_pages(base, item):
    page, sizes = item
    s = Session(base)
    for w, theme in sizes:
        pg = s.page(w, theme=theme)
        pg.goto(base + page + ".html")
        pg.wait_for_timeout(700)
        healthy(s, f"{page} {w} {theme}", pg)
        if w == 1440:
            s.check(page + ": one h1", pg.locator("h1").count() == 1, pg.locator("h1").count())
            s.check(page + ": description", 40 < len(pg.get_attribute("meta[name=description]", "content")) < 260)
        pg.close()
    return s.close()


BOOK = """() => {
  const c = document.querySelector('#content'), lim = c.getBoundingClientRect().right + 1;
  const wide = [...c.querySelectorAll('.prose .mx, .blk-title .mx, h2 .mx, td .mx, figcaption .mx')].filter((e) => {
    const r = e.getBoundingClientRect();
    if (!r.width || r.right <= lim) return false;
    for (let p = e.parentElement; p && p !== c; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return false;
    return true;
  });
  return {
    overflow: document.documentElement.scrollWidth - innerWidth,
    katex: [...c.querySelectorAll('.katex-error')].map((e) => e.title).slice(0, 3),
    raw: [...c.querySelectorAll('[data-tex]')].filter((e) => !e.querySelector('.katex')).map((e) => e.dataset.tex).slice(0, 3),
    wide: wide.map((e) => e.dataset.tex.slice(0, 80)).slice(0, 3),
    vanished: [...c.querySelectorAll('.katex svg')].filter((e) => { const r = e.getBoundingClientRect(); return e.closest('.katex').getBoundingClientRect().width && r.width < .5 && r.height < .5; }).length,
    // the word "undefined" is fine where the book itself uses it
    text: (c.innerText.match(/undefined|\\[object|\\*\\*|\\\\[a-z]{3,}/g) || []).filter((t) => t !== 'undefined' || !/undefined/.test(JSON.stringify((window.TREATISE || window.PHYSICS_TREATISE).chapters.find((x) => location.hash === '#ch' + x.num)))).slice(0, 3),
    // an equation number on top of its formula
    numbers: [...c.querySelectorAll('.katex-html > .tag')].filter((t) => { const a = t.getBoundingClientRect(), b = t.previousElementSibling.getBoundingClientRect(); return t.lastElementChild.getBoundingClientRect().left < b.right + 4 && a.width; }).map((t) => t.textContent.slice(0, 12)).slice(0, 3),
    // a comma or bracket alone at the start of a line
    stranded: (() => { const out = [], w = document.createTreeWalker(c, 4); let n; while ((n = w.nextNode())) {
      if (!/^[,.;:)\\]?!’”%]/.test(n.data) || n.parentElement.closest('.katex, [hidden]')) continue;
      const r = document.createRange(), p = n.parentElement.closest('p, td, th, li, h1, h2, h3, figcaption'); r.setStart(n, 0); r.setEnd(n, 1);
      const a = r.getBoundingClientRect(), b = p && p.getBoundingClientRect();
      if (p && a.width && a.left < b.left + parseFloat(getComputedStyle(p).paddingLeft) + 3 && a.top > b.top + 8) out.push(n.data.slice(0, 20)); }
      return out.slice(0, 3); })(),
    images: [...c.querySelectorAll('img')].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
    n: c.querySelectorAll('.katex').length,
  };
}"""


def job_books(base, item):
    chapters, w, theme = item
    s = Session(base)
    formulas = 0
    for book in ("reader", "physics-reader"):
        own = [c for b, c in chapters if b == book]
        if not own:
            continue
        pg = s.page(w, theme=theme)
        pg.goto(f"{base}{book}.html#ch{own[0]}")
        for c in own:
            pg.evaluate(f"location.hash = 'ch{c}'")
            pg.wait_for_function(f"document.title.startsWith('{'Appendix' if c in 'AB' else 'Chapter'} {c}:')")
            pg.evaluate("() => { const b = document.querySelector('#toggleAll'); if (b && !b.hidden) b.click(); return document.fonts.ready.then(() => 0); }")
            pg.wait_for_timeout(150)
            r = pg.evaluate(BOOK)
            formulas += r.pop("n")
            overflow = r.pop("overflow")
            s.check(f"{book} {c}: no sideways scrolling", overflow <= 0, overflow)
            for k, v in r.items():
                s.check(f"{book} {c}: {k}", not v, v)
            s.check(f"{book} {c}: console is quiet", not pg.errors, pg.errors[:2])
            pg.errors.clear()
        pg.close()
    n, fails = s.close()
    return n, fails, formulas


def job_labs(base, item):
    page, w, theme = item
    s = Session(base)
    pg = s.page(w, theme=theme)
    for lab in LABS[page]:
        pg.goto(f"{base}{page}.html#{lab}")
        pg.reload()
        pg.wait_for_timeout(900)
        s.check(f"{page}#{lab}: its tab is selected", pg.evaluate("l => !!document.querySelector(`#labTabs [aria-selected=true][data-lab=\"${l}\"], #labTabs [aria-selected=true][href='#${l}'], #labTabs [aria-selected=true][id$='${l}']`)", lab))
        ink = pg.evaluate("""() => [...document.querySelectorAll('#lab canvas')].filter((c) => c.getBoundingClientRect().width).map((c) => {
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0;
          for (let i = 3; i < d.length; i += 4 * 97) if (d[i]) n++; return n; })""")
        s.check(f"{page}#{lab}: draws something", ink and max(ink) > 20, ink)
        healthy(s, f"{page}#{lab} {w} {theme}", pg)
        for r in pg.locator("#lab input[type=range]:visible").all()[:4]:
            r.focus()
            pg.keyboard.press("ArrowRight")
            pg.keyboard.press("End")
        pg.wait_for_timeout(200)
        s.check(f"{page}#{lab}: sliders do not break it", not pg.errors and "NaN" not in pg.inner_text("#lab"), pg.errors[:2])
    return s.close()


def use_search(s):
    pg = s.page()
    pg.goto(s.base + "index.html")
    pg.keyboard.press("/")
    pg.wait_for_selector("#searchModal.open")
    for q, want in (("eigenvalue", "igenvalue"), ("schrodinger", "Schr"), ("bayes", "Bayes"), ("kerr", "Black Holes")):
        pg.fill("#searchInput", q)
        pg.wait_for_selector(".sr")
        s.check(f"search: {q}", want in pg.inner_text("#searchResults"), pg.inner_text("#searchResults")[:120])
    pg.fill("#searchInput", "matrix"); pg.wait_for_timeout(200)
    s.check("search: formulas are typeset", pg.locator("#searchResults .katex").count() > 5 and not pg.locator("#searchResults .katex-error").count())
    raw = pg.evaluate("[...document.querySelectorAll('#searchResults strong, #searchResults p')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex').forEach((k) => k.remove()); return c.textContent; }).filter((t) => /[\\\\{}]|\\$[^\\d]/.test(t)).slice(0, 2)")
    s.check("search: no raw TeX", not raw, raw)
    pg.fill("#searchInput", "zzzzqq")
    pg.wait_for_selector(".modal-msg")
    s.check("search: says so when nothing matches", "zzzzqq" in pg.inner_text(".modal-msg"))
    pg.fill("#searchInput", "theorem 14.1")
    pg.wait_for_selector(".sr")
    for _ in range(12):
        pg.keyboard.press("Tab")
    s.check("search: Tab stays inside", pg.evaluate("document.querySelector('#searchModal').contains(document.activeElement)"))
    pg.focus("#searchInput")
    pg.keyboard.press("ArrowDown")
    pg.keyboard.press("ArrowUp")
    pg.keyboard.press("Enter")
    pg.wait_for_url("**/reader.html#ch*")
    s.check("search: Enter opens the result", "reader.html#ch" in pg.url, pg.url)
    pg.keyboard.press("Control+k")
    pg.wait_for_selector("#searchModal.open")
    pg.keyboard.press("Escape")
    s.check("search: Esc closes", pg.locator("#searchModal.open").count() == 0)
    s.check("search: console is quiet", not pg.errors, pg.errors[:2])


def use_theme(s):
    pg = s.page(theme="light")
    pg.goto(s.base + "index.html")
    before = pg.evaluate("getComputedStyle(document.body).backgroundColor")
    pg.click("[data-theme-toggle]")
    pg.wait_for_timeout(250)
    after = pg.evaluate("getComputedStyle(document.body).backgroundColor")
    s.check("theme: toggle changes the paper", before != after, before)
    pg.goto(s.base + "glossary.html")
    s.check("theme: remembered on the next page", pg.evaluate("getComputedStyle(document.body).backgroundColor") == after)
    pg = s.page(theme="dark")
    pg.goto(s.base + "index.html")
    s.check("theme: follows the system", pg.evaluate("document.documentElement.dataset.theme") == "dark")


def use_reader(s):
    pg = s.page()
    pg.goto(s.base + "reader.html#ch14")
    pg.wait_for_selector("#content h1")
    pg.keyboard.press("j")
    pg.wait_for_function("document.title.startsWith('Chapter 15:')")
    pg.keyboard.press("k")
    pg.wait_for_function("document.title.startsWith('Chapter 14:')")
    ans = pg.locator("#content .answer").first
    s.check("reader: solutions start closed", not ans.is_visible())
    btn = pg.locator("#content .reveal").first
    btn.click()
    s.check("reader: a solution opens", ans.is_visible() and btn.get_attribute("aria-expanded") == "true")
    pg.click("[data-filter=problem]")
    s.check("reader: problems only", pg.locator("#content .fig:visible").count() == 0 and pg.locator("#content [data-kind=problem]:visible").count() > 5)
    pg.click("[data-filter=all]")
    pg.click("#markRead")
    s.check("reader: chapter marked as read", "Undo" in pg.inner_text("#markRead"))
    pg.locator("#content .panel").first.click()
    pg.wait_for_selector(".lightbox.open")
    pg.keyboard.press("ArrowRight")
    s.check("reader: figure viewer steps through panels", pg.inner_text("#lbTitle") == "Figure 5b", pg.inner_text("#lbTitle"))
    s.check("reader: figure fits the screen", pg.evaluate("() => { const r = document.querySelector('.lb-img img').getBoundingClientRect(); return r.width > 300 && r.top >= 0 && r.bottom <= innerHeight; }"))
    pg.keyboard.press("Escape")
    s.check("reader: focus returns to the figure", pg.evaluate("document.activeElement.classList.contains('panel')"))
    size = "parseFloat(getComputedStyle(document.querySelector('#content .prose')).fontSize)"
    small = pg.evaluate(size)
    pg.click("[data-size='1']")
    s.check("reader: A+ enlarges the text", pg.evaluate(size) > small)
    pg.fill("#tocFilter", "graph")
    s.check("reader: contents filter", 0 < pg.locator("#tocNav a[data-num]:visible").count() < 5, pg.locator("#tocNav a[data-num]:visible").count())
    pg.goto(s.base + "index.html")
    s.check("home: offers to continue", pg.is_visible("#resume") and "ch14" in pg.locator("#resume a").first.get_attribute("href"))
    pg.goto(s.base + "mathematics.html")
    s.check("contents: read chapter is marked", "is-read" in (pg.get_attribute(".ch-row[data-ch='14']", "class") or ""))
    s.check("reader: console is quiet", not pg.errors, pg.errors[:2])
    for old, sel in (("reader.html#t-ch14-theorem-14-1", "#ch14-theorem-14-1"), ("physics-reader.html#p-ch1-example-1-1", "#ch1-example-1-1"), ("reader.html#ch18-problem-18-3", "#ch18-problem-18-3")):
        pg = s.page()
        pg.goto(s.base + old)
        pg.wait_for_selector(sel)
        pg.wait_for_timeout(500)
        top = pg.evaluate("s => document.querySelector(s).getBoundingClientRect().top", sel)
        s.check(f"reader: link {old}", -5 < top < 500, top)
        pg.close()


def use_lists(s):
    pg = s.page()
    pg.goto(s.base + "glossary.html")
    n = pg.locator(".g-entry:visible").count()
    pg.fill("#gSearch", "eigen")
    s.check("glossary: filter", 0 < pg.locator(".g-entry:visible").count() < n)
    pg.fill("#gSearch", "")
    for mode, least in (("formulas", 60), ("theorems", 40), ("terms", 120)):
        pg.click(f"[data-mode={mode}]")
        s.check(f"glossary: {mode}", pg.locator(".g-entry:visible").count() >= least, pg.locator(".g-entry:visible").count())
        healthy(s, "glossary " + mode, pg)
    pg.goto(s.base + "physics-glossary.html")
    for mode in ("concepts", "formulas", "constants", "experiments", "roadmap"):
        pg.click(f"[data-pg-mode={mode}]")
        pg.wait_for_timeout(100)
        healthy(s, "reference " + mode, pg)
    pg.locator("#pgRoadmap input[type=checkbox]").first.check()
    pg.reload()
    pg.click("[data-pg-mode=roadmap]")
    s.check("study plan: ticks are kept", pg.locator("#pgRoadmap input[type=checkbox]").first.is_checked())
    pg.goto(s.base + "curriculum.html")
    pg.locator(".sub-check").first.click()
    pg.reload()
    s.check("videos: ticks are kept", pg.locator(".sub-check").first.get_attribute("aria-pressed") == "true")
    pg.click("[data-stage='4']")
    s.check("videos: one stage", pg.locator(".stage:visible").count() == 1)
    pg.fill("#cSearch", "svd")
    s.check("videos: filter", pg.locator(".sub-row:visible").count() >= 1)
    s.check("lists: console is quiet", not pg.errors, pg.errors[:2])


def use_phone_print(s):
    pg = s.page(390, 844, has_touch=True, is_mobile=True)
    pg.goto(s.base + "index.html")
    pg.click("[data-menu-open]")
    s.check("phone: menu opens", pg.is_visible("#tray a[href='physics-lab.html']"))
    pg.click("[data-menu-close]")
    s.check("phone: menu closes", not pg.is_visible("#tray a[href='physics-lab.html']"))
    pg.goto(s.base + "physics-reader.html#ch3")
    pg.wait_for_selector("#content h1")
    pg.click("#tocToggle")
    pg.wait_for_timeout(300)
    pg.click("#tocNav a[data-num='4']")
    pg.wait_for_function("document.title.startsWith('Chapter 4:')")
    s.check("phone: contents drawer closes after a choice", not pg.evaluate("document.body.classList.contains('toc-open')"))
    small = pg.evaluate("[...document.querySelectorAll('.nav button, .subnav a, .reveal')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 32); }).map((e) => e.innerText || e.ariaLabel)")
    s.check("phone: targets are big enough to tap", not small, small[:4])
    pg = s.page(theme="dark")
    pg.goto(s.base + "physics-reader.html#ch3")
    pg.wait_for_selector("#content .fig")
    pg.emulate_media(media="print")
    s.check("print: white paper in the dark theme", pg.evaluate("getComputedStyle(document.body).backgroundColor") in ("rgb(255, 255, 255)", "rgba(0, 0, 0, 0)"), pg.evaluate("getComputedStyle(document.body).backgroundColor"))
    s.check("print: menus are hidden", not pg.is_visible(".nav") and not pg.is_visible(".ch-tools"))
    s.check("print: solutions are included", pg.locator("#content .answer").first.is_visible())


USE = {f.__name__: f for f in (use_search, use_theme, use_reader, use_lists, use_phone_print)}


def job_use(base, name):
    s = Session(base)
    try:
        USE[name](s)
    except Exception as e:
        s.check(name + " ran to the end", False, e)
    return s.close()


def work(task):
    kind, base, item = task
    r = {"pages": job_pages, "books": job_books, "labs": job_labs, "use": job_use}[kind](base, item)
    return kind, r


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("groups", nargs="*", default=[], help="pages, books, labs, use")
    ap.add_argument("--width", type=int, default=1440, help="for books and labs")
    ap.add_argument("--theme", default="light", choices=["light", "dark"], help="for books and labs")
    a = ap.parse_args()
    groups = a.groups or ["pages", "books", "labs", "use"]
    base = serve()
    sizes = [(360, "light"), (390, "dark"), (768, "light"), (1440, "light"), (1440, "dark")]
    tasks = []
    if "books" in groups:
        tasks += [("books", base, (CHAPTERS[k::WORKERS], a.width, a.theme)) for k in range(WORKERS)]
    if "labs" in groups:
        tasks += [("labs", base, (p, a.width, a.theme)) for p in LABS]
    if "pages" in groups:
        tasks += [("pages", base, (p, sizes)) for p in PAGES]
    if "use" in groups:
        tasks += [("use", base, n) for n in USE]
    total, fails, formulas = {}, [], 0
    with mp.get_context("spawn").Pool(WORKERS) as pool:
        for kind, r in pool.imap_unordered(work, tasks):
            total[kind] = total.get(kind, 0) + r[0]
            fails += [f"{kind}: {f}" for f in r[1]]
            formulas += r[2] if len(r) > 2 else 0
    print(", ".join(f"{k} {n}" for k, n in total.items()), "checks" + (f", {formulas} formulas rendered" if formulas else ""))
    print("\n".join(["%d failed" % len(fails)] + ["  " + f for f in sorted(fails)]) if fails else "all passed")
    sys.exit(bool(fails))


if __name__ == "__main__":
    main()
