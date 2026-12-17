#!/usr/bin/env python3
# free signals: https://194-242-56-10.sslip.io/m/gh
"""Draw the figures: python3 build/figures/make.py [name ...]"""
import os, sys
from multiprocessing import get_context

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def load():
    import style, mathematics
    if os.path.exists(os.path.join(style.HERE, "physics.py")):
        import physics
    return style.PANELS


def one(n):
    try:
        return load()[n]()
    except Exception as e:
        import traceback
        return n, "FAILED\n" + traceback.format_exc(limit=-3)


if __name__ == "__main__":
    want = sys.argv[1:]
    names = [n for n in load() if not want or any(n == w or (w in "mp" and n[0] == w) for w in want)]
    with get_context("spawn").Pool(4) as pool:
        r = pool.map(one, names, chunksize=max(1, len(names) // 12))
    for n, s in r:
        if isinstance(s, str): print(n, s)
    print(len(r), "panels,", sum(s for _, s in r if isinstance(s, int)) // 1024, "KB")
