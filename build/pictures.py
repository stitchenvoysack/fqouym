#!/usr/bin/env python3
# 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
"""Takes the share image and the README screenshots from the site itself.

    python3 build/pictures.py

Writes assets/img/share.png (1200 x 630, for link previews) and the pictures
in assets/img/readme/. Needs playwright and Chrome; Pillow shrinks the files.
"""
import functools
import http.server
import os
import socketserver
import threading

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
IMG = os.path.join(ROOT, "assets", "img")


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


SHARE = """
.nav, .cover-note, .cover .btn, .about, .section, .footer { display: none !important; }
.opening { padding: 30px 44px 28px !important; max-width: none !important; }
.opening h1 { font-size: 97px !important; white-space: nowrap; }
.cover { min-height: 0 !important; height: 480px; }
.cover h2 { font-size: 76px !important; }
.cover-text { padding: 0 44px 26px !important; }
.cover-line { font-size: 23px !important; margin-bottom: 0 !important; }
"""


def shrink(path, colors=128):
    im = Image.open(path).convert("RGB")
    im.quantize(colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(path, optimize=True)


def main():
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Handler, directory=ROOT))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/"
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome")

        def shot(name, url, w=1280, h=800, theme="light", css="", scale=2, scroll="", then=""):
            pg = br.new_page(viewport={"width": w, "height": h}, color_scheme=theme, device_scale_factor=scale)
            pg.goto(base + url)
            if css:
                pg.add_style_tag(content=css)
            if scroll:
                pg.evaluate("s => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector(s).scrollIntoView({ block: 'center' }); }", scroll)
            if then:
                pg.evaluate(then)
            pg.wait_for_timeout(1500)
            out = os.path.join(IMG, name)
            pg.screenshot(path=out)
            pg.close()
            shrink(out)
            print(f"{name}  {os.path.getsize(out) // 1024} KB")

        shot("share.png", "index.html", 1200, 630, css=SHARE, scale=1)
        shot("readme/hero-light.png", "index.html", 1280, 720)
        shot("readme/hero-dark.png", "mathematics.html", 1280, 640, theme="dark")
        shot("readme/reader-preview.png", "reader.html#ch14", scroll="#content .fig")
        shot("readme/physics-preview.png", "physics-reader.html#ch24", theme="dark", scroll="#content .fig")
        shot("readme/lab-preview.png", "lab.html#descent")
        shot("readme/physics-lab-preview.png", "physics-lab.html#orbits")
        br.close()


if __name__ == "__main__":
    main()
