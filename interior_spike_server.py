#!/usr/bin/env python3
"""SPIKE server for measuring interior skipping on a phone (plain http, port 8811).

Serves this folder with caching off, like nocache_server.py, and a landing page at
the root: one row per test view, with four big buttons (off, step 1, step 2, both)
that open the app on that view with #interior=0..3. The links come from
scripts/interior-spike-links.json (node scripts/interior-spike-links.mjs).

    python3 interior_spike_server.py            then on the phone: <lan-ip>:8811
"""
import html
import http.server
import json
import os
import socket

PORT = 8811
ROOT = os.path.dirname(os.path.abspath(__file__))
MODES = [(0, "off"), (4, "step 1"), (1, "step 1, stencil form"), (2, "step 2"), (6, "both")]

PAGE_HEAD = """<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interior spike</title>
<style>
body{font:16px/1.4 -apple-system,system-ui,sans-serif;margin:0;padding:12px 16px 40px;background:#111;color:#eee}
h1{font-size:22px;margin:8px 0}
.how{background:#222;border-radius:10px;padding:10px 12px;margin:10px 0 18px;font-size:15px}
.view{margin:0 0 20px}
.view h2{font-size:18px;margin:0 0 2px}
.view p{margin:2px 0 8px;color:#aaa;font-size:14px}
.row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
a.b{display:block;text-align:center;padding:16px 4px;border-radius:12px;background:#2d4;color:#000;font-weight:700;text-decoration:none;font-size:18px}
a.b.off{background:#888}
</style>
<h1>Interior skipping: phone timings</h1>
<div class="how">
<b>How to read it.</b> Tap a button: the app opens on that view. Wait about 3 seconds for the picture to finish sharpening,
then tap the yellow <b>bench</b> button (bottom left) and read the box under it:
<b>first pass</b> is one pass, <b>passes 2-16</b> the other fifteen, <b>all 16</b> a full refinement (each ended by a GPU wait; median of 7).
Do the five buttons of a row in turn and compare the numbers: <b>off</b> is the shipped drawing (with a stencil
buffer allocated, as the others have), <b>step 1</b> skips the black interior in passes 2 to 16 (the shader returns early),
<b>step 1, stencil form</b> does the same with a stencil test (on the Mac's GPU this saved nothing; the phone may differ),
<b>step 2</b> is a periodicity check, on only when the page finds interior (the box shows "brent on" and the black share it saw),
<b>both</b> is step 1 and step 2 together. The number to watch is passes 2-16.
Also look at the picture: it should look the same in all four. The last line of the box names the GPU.
Use Back to return here. Keep the phone awake and let it cool between rows.
</div>
"""


def landing():
    with open(os.path.join(ROOT, "scripts", "interior-spike-links.json")) as f:
        views = json.load(f)
    out = [PAGE_HEAD]
    for v in views:
        out.append('<div class="view"><h2>%s</h2><p>%s</p><div class="row">' % (html.escape(v["title"]), html.escape(v["note"])))
        for n, label in MODES:
            out.append('<a class="b%s" href="/index.html?m=%d#%s&amp;interior=%d">%s</a>'
                       % (" off" if n == 0 else "", n, html.escape(v["hash"]), n, label))
        out.append("</div></div>")
    return "".join(out).encode()


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

    def do_GET(self):
        if self.path.split("?")[0] in ("/", ""):
            body = landing()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().do_GET()


if __name__ == "__main__":
    try:
        ip = socket.gethostbyname(socket.gethostname())
    except OSError:
        ip = "<lan-ip>"
    print("on the phone, open  %s:%d  (plain http, nothing after it)" % (ip, PORT))
    http.server.ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
