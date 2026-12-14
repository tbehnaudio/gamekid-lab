"""Batch 9 (2026-12-14, 07:51: "fix muted button in console view for host. Still no option for host to play fire making, only players"):
the mic button shows only on the Host side, beside the search bar; in Events, Games, the host can pick himself for fire-making, and GO takes him
to the Player side where his own game opens the race; his flame reaches the host's page."""
import sys; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300])); ev = pg.evaluate
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(5000)
    ok("Host side: the mic button shows", ev("() => !!document.querySelector('#callbtn').offsetParent"))
    ev("() => document.querySelector('#bar [data-show=game]').click()")
    for i in range(80):
        if ev("() => document.querySelector('main').classList.contains('bodyready')"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500)
    ok("Player side (his console): no mic button over the game", ev("() => !document.querySelector('#callbtn').offsetParent && getComputedStyle(document.querySelector('#callbox')).visibility === 'hidden'"))
    pg.screenshot(path="/home/claude/shots/b9_console.png")
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(800)
    ok("back on the Host side it is there again", ev("() => !!document.querySelector('#callbtn').offsetParent"))
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#tab-live [data-ev=games]').click()"); pg.wait_for_timeout(400)
    ev("() => document.querySelector('#gameslist [data-game=firemake]').click()"); pg.wait_for_timeout(300)
    names = ev("() => [...document.querySelectorAll('#gfirepick [data-race]')].map(b => [b.getAttribute('data-race'), b.textContent])")
    ok("the host is first on the list, as You (%s)" % names[:2], names and names[0][0] == 'HOST' and 'You' in names[0][1], names[:3])
    rival = names[1][0]
    ev("() => document.querySelector('#gfirepick [data-race=HOST]').click()"); pg.wait_for_timeout(200)
    ev("(n) => document.querySelector('#gfirepick [data-race=\"' + n + '\"]').click()", rival); pg.wait_for_timeout(200)
    pg.screenshot(path="/home/claude/shots/b9_pick.png")
    ev("() => document.querySelector('#gfirego').click()")
    for i in range(40):
        if ev("() => { const H = CREWVIEW.HG; return !!(H && H.survivorFireOpen && H.survivorFireOpen()); }") or ev("() => { const f = document.querySelector('#hostgame'); return !!(f && f.contentWindow.G && f.contentWindow.G.busy); }"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500)
    ok("GO takes him to the Player side", ev("() => document.querySelector('main').getAttribute('data-show') === 'game'"))
    ok("his own game opens the race", ev("() => { const H = CREWVIEW.HG; return !!(H && H.busy); }"))
    pg.screenshot(path="/home/claude/shots/b9_race.png")
    fr = [f for f in pg.frames if 'host=1' in f.url][0]
    for k in range(10):
        fr.evaluate("() => { G.input.press('k:z', 'a'); setTimeout(() => G.input.release('k:z'), 90); }"); pg.wait_for_timeout(260)
    pg.wait_for_timeout(800)
    fl = ev("() => (CREWVIEW.fireRace() || {}).flames")
    ok("his strokes reach the host's page (%s)" % fl, fl is not None and 'HOST' in fl, fl)
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
