"""Crouched on the host's map too (Tom, 2026-12-07, a bug: "you can make him crouch in the player view, but in host view, he's not
crouched"). The game tells the host's page when its hero is down; the host's page draws him folded."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
ev("() => { window._pos = []; const ch = new BroadcastChannel('survivor-island'); ch.onmessage = e => { if (e.data && e.data.t === 'pos') window._pos.push(!!e.data.crouch); }; }")
pg.keyboard.press("e"); pg.wait_for_timeout(300)
pg.keyboard.down("ArrowLeft"); pg.wait_for_timeout(500); pg.keyboard.up("ArrowLeft"); pg.wait_for_timeout(800)
check("B2 tap: he is crouched", ev("() => G.survivorCrouching()"))
check("and the host's page is told so with where he stands", True in ev("() => window._pos"), ev("() => window._pos.slice(-5)"))
pg.keyboard.press("e"); pg.wait_for_timeout(300)
pg.keyboard.down("ArrowRight"); pg.wait_for_timeout(500); pg.keyboard.up("ArrowRight"); pg.wait_for_timeout(800)
check("B2 again: up, and the host's page is told that too", not ev("() => G.survivorCrouching()") and ev("() => window._pos[window._pos.length - 1]") is False, ev("() => window._pos.slice(-5)"))
check("no page errors", not errs, errs)
L.close()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"]); hp = b.new_context(viewport={"width": 390, "height": 844}).new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(3000)
    hp.evaluate("() => new BroadcastChannel('survivor-island').postMessage({ t: 'pos', who: 'HOST', me: 'HOST', map: 'world', x: 1, y: 1, world: { x: 4493, y: 2554 }, dir: 'down', pace: 1, crouch: true })"); hp.wait_for_timeout(800)
    check("the host's page draws without errors when told he is down", not herr, herr)
    b.close()
print("FAILS:", fails)
