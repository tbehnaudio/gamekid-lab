"""The queue (Tom, 2026-12-03): after Begin a player's screen is just the logo until The opening lets them in."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH="/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    game = lambda: pg.frame_locator("#game")
    gf = lambda: [f for f in pg.frames if f.url.split('?')[0].endswith('/survivor.html') and 'host=1' not in f.url][0]
    def press_a(n=1):
        for i in range(n):
            gf().evaluate("() => { G.input.press('t:a', 'a'); setTimeout(() => G.input.release('t:a'), 90); }"); pg.wait_for_timeout(220)
    # the test seat: a castaway on this device, in the world before the season starts
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    cid = ev("() => CREWVIEW.crew.season.cast[0].id")
    ev("(id) => { const m = document.querySelector('#me'); m.value = id; m.dispatchEvent(new Event('change')); }", cid); pg.wait_for_timeout(600)
    ev("() => document.querySelector('#bar [data-show=game], #show [data-show=game]').click()"); pg.wait_for_timeout(1200)
    ok("after Begin, the player is in the queue", gf().evaluate("() => G.inQueue()"))
    ok("the title shows no PRESS A", gf().evaluate("() => G.story.titleHold()"))
    press_a(3)
    ok("A does nothing: still the title", gf().evaluate("() => G.state.scene") == 'title' and not gf().evaluate("() => !!G.listUI"))
    pg.screenshot(path=SH+"queue_1_title.png")
    ok("the host map shows nobody yet", ev("() => CREWVIEW.people.filter(p => p.cast && !p.away).length") == 0)
    # The opening lets them in
    ev("() => document.querySelector('#bar [data-show=crew], #show [data-show=crew]').click()"); pg.wait_for_timeout(500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=opening]"); pg.wait_for_timeout(400); pg.click("#evopening"); pg.wait_for_timeout(300)
    o = ev("() => CREWVIEW.opening()"); ok("the opening runs", bool(o), o)
    ok("the waiting player comes in on a boat like everyone else", o and sum(bb['n'] for bb in o['boats']) == len(ev("() => CREWVIEW.crew.season.cast")), o and o['boats'])
    ok("still the logo during the opening", gf().evaluate("() => G.inQueue()"))
    for i in range(200):
        if not ev("() => CREWVIEW.opening()"): break
        pg.wait_for_timeout(200)
    pg.wait_for_timeout(600)
    ok("let in when the opening ends", not gf().evaluate("() => G.inQueue()"))
    mark = ev("() => { const p = CREWVIEW.people.find(q => q.real); return p && [p.x, p.y]; }")
    ev("() => document.querySelector('#bar [data-show=game], #show [data-show=game]').click()"); pg.wait_for_timeout(800)
    pg.screenshot(path=SH+"queue_2_letin_title.png")
    ok("PRESS A is back", not gf().evaluate("() => G.story.titleHold()"))
    for i in range(60):
        if gf().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        press_a()
    pg.wait_for_timeout(2500)
    for i in range(20):
        if not gf().evaluate("() => !!G.dlg"): break
        press_a()
    pg.wait_for_timeout(1200)
    here = gf().evaluate("() => { const P = G.player, w = G.map.world; return w ? [w.x0 + P.tx, w.y0 + P.ty] : null; }")
    ok("they stand where The opening left them", here and mark and abs(here[0]-mark[0]) <= 1 and abs(here[1]-mark[1]) <= 1, (here, mark))
    pg.screenshot(path=SH+"queue_3_beach.png")
    # in the world when the next season begins: the logo over the game, and held still
    ev("() => document.querySelector('#bar [data-show=crew], #show [data-show=crew]').click()"); pg.wait_for_timeout(400)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    for i in range(2): ev("() => { const b = document.querySelector('#endseason'); b.click(); }"); pg.wait_for_timeout(400)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(800)
    ev("() => document.querySelector('#bar [data-show=game], #show [data-show=game]').click()"); pg.wait_for_timeout(1500)
    ok("in the world, waiting again shows the logo and holds the game", gf().evaluate("() => G.inQueue() && G.busy"))
    pg.screenshot(path=SH+"queue_4_world.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
