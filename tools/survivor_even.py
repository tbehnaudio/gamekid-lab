"""WHAT GROWS AT EACH CAMP, WORKED OUT BEFOREHAND. Writes stories/survivor/set_even.js, which world.js reads (evenBaked) instead of walking
every camp when the game opens. Run it after a change to the plants, the camps or the set:

    python3 tools/survivor_even.py           write it
    python3 tools/survivor_even.py --check   only say whether it is up to date (exit 1 if not)

If it is out of date the game still plays the same: it works the camps out itself, as before, and the first open is slower."""
import http.server, json, os, pathlib, sys, threading, functools
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = ROOT / 'stories/survivor/set_even.js'
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox']); pg = b.new_page()
    pg.route('**/set_even.js*', lambda r: r.fulfill(status=200, body='', content_type='text/javascript'))   # as if there were none: the game works it out itself
    pg.goto('http://127.0.0.1:%d/survivor.html' % srv.server_port); pg.wait_for_function('() => window.G && G.islandGround')
    pg.evaluate('() => G.islandGround(1717, 2352)'); d = json.loads(pg.evaluate("() => localStorage.getItem('survivor-even')")); b.close()
def steps(ks):
    out, v = [], 0
    for k in ks: out.append(k - v); v = k
    return out
by = {}
for k, t in d['extra']: by.setdefault(t, []).append(k)
data = dict(key=d['key'], extra=[[t, steps(sorted(by[t]))] for t in sorted(by)], wells=d['wells'], stands=d['stands'], wood=steps(sorted(d['wood'])), camps=d['camps'])
txt = '/* WHAT GROWS AT EACH CAMP. DO NOT EDIT BY HAND: made by tools/survivor_even.py. Each list is steps from one tile number to the next. */\nwindow.SURVIVOR_EVEN = ' + json.dumps(data, separators=(',', ':')) + ';\n'
if '--check' in sys.argv:
    ok = OUT.exists() and OUT.read_text() == txt; print('OK: set_even.js is up to date.' if ok else 'OUT OF DATE: run python3 tools/survivor_even.py'); sys.exit(0 if ok else 1)
OUT.write_text(txt); print('wrote set_even.js', len(txt) // 1024, 'KB')
