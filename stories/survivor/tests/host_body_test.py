"""The Player side is the host himself (2026-12-03): no title screen; hide as host, find it as the host on the console."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    ok("no name box: the Player side is only the host", ev("() => document.querySelector('#me').hidden"))
    ev("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(300)
    pg.screenshot(path="/home/claude/shots/hb_0_stepping.png")
    for i in range(80):
        if ev("() => document.querySelector('main').classList.contains('bodyready')"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500)
    ok("the Player side is the host's own body, in the world", ev("() => { const H = CREWVIEW.HG; return !!H && H.HOSTMODE && H.state.scene === 'world' && !!H.map.world; }"))
    vis = ev("() => { const f = document.querySelector('#hostgame'), r = f.getBoundingClientRect(); return [getComputedStyle(f).opacity, Math.round(r.width), Math.round(r.height), getComputedStyle(document.querySelector('#game')).visibility]; }")
    ok("his game fills the Player side; the castaway game is out of sight (%s)" % vis, vis[0] == '1' and vis[1] >= 380 and vis[2] > 500 and vis[3] == 'hidden')
    pg.screenshot(path="/home/claude/shots/hb_1_body.png")
    at = ev("() => CREWVIEW.roamerAt"); ok("the host is on the host's map as the same body (%s)" % at, at is not None)
    # the host hides a coconut in a bush right beside his body, then shakes it out on the console
    hid = ev("""() => { const H = CREWVIEW.HG, P = H.player, r = H.map.world, x = r.x0 + P.tx + 1, y = r.y0 + P.ty;
       const crew = CREWVIEW.crew; crew.things = crew.things.filter(c => !(c.map === 'world' && c.x === x && c.y === y));
       crew.things.push({ id: 'tbody', map: 'world', x, y, kind: 'bush', holds: { type: 'coconut' }, need: 1, found: null });
       localStorage.setItem('survivor-crew-v1', JSON.stringify(crew)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew }); P.dir = 'right'; return [x, y]; }""")
    pg.wait_for_timeout(800)
    fr = [f for f in pg.frames if 'host=1' in f.url][0]
    for k in range(3):
        fr.evaluate("() => { G.input.press('t:a', 'a'); setTimeout(() => G.input.release('t:a'), 120); }"); pg.wait_for_timeout(900)
        fr.evaluate("() => { if (G.dlg) { G.input.press('t:a', 'a'); setTimeout(() => G.input.release('t:a'), 120); } }"); pg.wait_for_timeout(500)
    found = ev("() => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1')).things.find(c => c.id === 'tbody'); return c && c.found; }")
    ok("he shakes it out of the bush himself: found by the HOST (%s)" % found, found == 'HOST')
    pg.screenshot(path="/home/claude/shots/hb_2_found.png")
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    ev("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(900)
    ok("back to Player: the same body, at once, no title screen", ev("() => document.querySelector('main').classList.contains('bodyready') && CREWVIEW.HG.state.scene === 'world'"))
    ev("() => CREWVIEW.setSeat('cast')"); pg.wait_for_timeout(800)
    ok("tests can still sit in a castaway's game", ev("() => getComputedStyle(document.querySelector('#game')).visibility") == 'visible')
    ev("() => CREWVIEW.setSeat('host')")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
