"""The tile hunt (Tom, 2026-12-11, 03:35 to 05:43), through the host's page with computer players: a demo season; the challenge picks
the Tile hunt; Bring them in; Play: set out the field (10 blank tiles a tribe in a roped area, a board of 10 slots a tribe, a perch);
the host taps each tribe's caller; Go: the field players fetch every tile to the board, then put it in order; the finish order
comes back to the host and the first tribe is the winner."""
from playwright.sync_api import sync_playwright
import os, time
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/tiles/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(300))
    def events():
        pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ok("a Demo season button beside Begin", ev("() => !!document.querySelector('#demo')"))
    click("#demo"); pg.wait_for_timeout(2500)
    ok("the demo season: begun, every tribe filled, everyone at camp", ev("() => CREWVIEW.crew.season.begun && CREWVIEW.crew.season.cast.length >= 12"), ev("() => CREWVIEW.crew.season.cast.length"))
    ev("() => { const T = window.SURVIVOR_CATALOG.TUNE.tiles; T.every = 0.5; }")   # (the computer tribes solve faster here: the rule, not the pace, is on test)
    events(); click("#tab-live [data-ev=challenge]")
    click("#evgame"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#evgames button')].find(b => /Tile hunt/.test(b.textContent)).click()"); pg.wait_for_timeout(300)
    click("#evready"); pg.wait_for_timeout(300)
    ev("() => [...document.querySelectorAll('#evhow button')].find(b => b.textContent === 'Snap').click()"); pg.wait_for_timeout(200); click("#evbring"); pg.wait_for_timeout(3500)
    st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => b.getAttribute('data-stage'))")
    ok("the challenge has a Play stage between Bring them in and Who won (%s)" % st, st[:5] == ["setup", "in", "sit", "play", "result"], st)
    click("#tab-live [data-stage=play]"); pg.wait_for_timeout(300)
    ok("Play: Set out the field", ev("() => !!document.querySelector('#plset')"))
    click("#plset"); pg.wait_for_timeout(600)
    P = ev("() => { const c = CREWVIEW.crew, pl = c.play; return { phase: pl.phase, rope: pl.rope, tiles: c.ground.filter(g => g.ctile).length, slots: c.things.filter(t => t.kind === 'tslot').length, perch: c.things.filter(t => t.kind === 'perch').length, tribes: c.season.tribes.length }; }")
    ok("the field: 10 tiles and 10 slots a tribe, a perch a tribe, a roped area of 60 by 40 (%s)" % P, P["tiles"] == 10 * P["tribes"] and P["slots"] == 10 * P["tribes"] and P["perch"] == P["tribes"] and P["rope"][2:] == [60, 40], P)
    go0 = ev("() => document.querySelector('#plgo').disabled")
    ok("Go waits for a caller in every tribe", go0)
    ev("() => { const seen = {}; [...document.querySelectorAll('#tab-live [data-caller]')].forEach(b => { const f = b.closest('.field'), k = f ? f.firstChild.textContent : ''; if (!seen[k]) { seen[k] = 1; b.click(); } }); }"); pg.wait_for_timeout(400)
    callers = ev("() => CREWVIEW.crew.play.callers")
    ok("the host taps a caller for each tribe (%s)" % callers, len([v for v in callers.values() if v]) == P["tribes"], callers)
    click("#plgo"); pg.wait_for_timeout(4000)
    ok("Go: the game is on", ev("() => CREWVIEW.crew.play.phase") == "on")
    pg.screenshot(path=SH + "1_host_on.png")
    t0 = time.time(); fetched = False
    while time.time() - t0 < 260:
        pg.wait_for_timeout(5000)
        s = ev("() => { const c = CREWVIEW.crew; return { left: c.ground.filter(g => g.ctile).length, done: c.play.done.slice() }; }")
        if s["left"] == 0: fetched = True
        if len(s["done"]) == P["tribes"]: break
    ok("the computer players fetch every tile to the board (%s)" % s, fetched, s)
    ok("then put them in order: every tribe finishes, in an order (%s)" % s["done"], len(s["done"]) == P["tribes"], s)
    pg.screenshot(path=SH + "2_host_done.png")
    click("#plwon"); pg.wait_for_timeout(500)
    won = ev("() => [...document.querySelectorAll('#evwon .on')].map(b => b.textContent)")
    ok("Who won: the first tribe home is the winner (%s)" % won, s["done"] and won == [s["done"][0]], [won, s["done"]])
    pg.screenshot(path=SH + "3_host_won.png")
    click("#evgive"); pg.wait_for_timeout(500); click("#tab-live [data-stage=home]"); pg.wait_for_timeout(300)
    ok("Send home takes everyone from the field (%s)" % ev("() => !!document.querySelector('#evback')"), ev("() => !!document.querySelector('#evback')"))
    click("#evback"); pg.wait_for_timeout(800)
    ok("and the field is cleared away", ev("() => !CREWVIEW.crew.play && !CREWVIEW.crew.things.some(t => t.play) && !CREWVIEW.crew.ground.some(g => g.play)"))
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
