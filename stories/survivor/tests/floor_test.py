"""The floor (Tom, 2026-12-11, 03:38 to 03:43): on the host's Events tab, whoever is gathered at an event shows under Floor; a tap gives
one the floor (their screen says YOUR TURN, everyone else sees the name), a second tap takes it back. The host never opens Discord."""
from playwright.sync_api import sync_playwright
import os, sys
sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/floor/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(300))
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); click("#demo"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    click("#tab-live [data-ev=challenge]"); click("#evready")
    ok("nobody gathered: no one to give the floor to", "Nobody gathered" in pg.inner_text("#floor"))
    ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); pg.wait_for_timeout(200); click("#evbring"); pg.wait_for_timeout(3500)
    n = ev("() => document.querySelectorAll('#floor [data-floor]').length")
    ok("everyone at the challenge shows under Floor (%d)" % n, n >= 12, n)
    who = ev("() => document.querySelector('#floor [data-floor]').getAttribute('data-floor')")
    click("#floor [data-floor='%s']" % who)
    ok("a tap gives them the floor", (ev("() => CREWVIEW.crew.floor") or {}).get("who") == who, ev("() => CREWVIEW.crew.floor"))
    pg.screenshot(path=SH + "1_host.png")
    click("#floor [data-floor='%s']" % who)
    ok("a second tap takes it back", ev("() => CREWVIEW.crew.floor") is None)
    ok("no page errors (host)", not errs, errs)
    b.close()
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev; errs2 = []; pg.on("pageerror", lambda e: errs2.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
def floor(w):
    ev("""(w) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{"things":[]}'); c.floor = w ? { who: w, t: Date.now() } : null;
      localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }""", w); pg.wait_for_timeout(700)
floor("YOU"); L.shot(SH + "2_mine.png")
ok("the player given the floor sees it is their turn", (ev("() => G.survivorCrew().floor") or {}).get("who") == "YOU")
floor("PLAYER 7"); L.shot(SH + "3_theirs.png")
ok("everyone else sees who has it", (ev("() => G.survivorCrew().floor") or {}).get("who") == "PLAYER 7")
ok("no page errors (player)", not errs2, errs2)
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
