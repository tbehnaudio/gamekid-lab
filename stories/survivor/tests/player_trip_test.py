"""The player's own view of a trip (2026-12-03): run to the group, the boat seen from above, set down."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frame = lambda: [f for f in pg.frames if 'survivor.html' in f.url][0]
    gw = lambda js: frame().evaluate("() => (" + js + ")")
    pg.evaluate("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    pg.evaluate("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)   # placed by the opening (Begin leaves the map empty)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    me = ev("() => CREWVIEW.people.find(p => p.real).cast.tribe")
    ev("(t) => { CREWVIEW.tick([t]); }", me)
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    if not ev("() => !!document.querySelector('#movego')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    pg.click("#movego"); pg.wait_for_timeout(300); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Cinematic/.test(b.textContent)).click()"); pg.click("#gather"); pg.wait_for_timeout(500)
    pg.evaluate("() => document.querySelector('#bar [data-show=game]').click()")
    held = False; rideSeen = None
    for i in range(120):
        r = gw("G.castRide && G.castRide() ? { route: !!G.castRide().route, mates: G.castRide().mates } : null")
        held = held or gw("G.castHeld()")
        if r: rideSeen = r; break
        pg.wait_for_timeout(200)
    ok("the player is held (lost control)", held)
    ok("the ride is the view from above, with the route (%s)" % rideSeen, rideSeen and rideSeen['route'] and rideSeen['mates'] >= 5)
    gc0 = pg.query_selector("#game"); pg.wait_for_timeout(700); gc0.screenshot(path="/home/claude/shots/ptrip_0_game.png")
    pg.wait_for_timeout(1100); pg.screenshot(path="/home/claude/shots/ptrip_1_sea.png")
    gc = pg.query_selector("#game"); print("frac", gw("G.castRide() ? (G.tick - G.castRide().t0) / G.castRide().n : -1"))
    if gc: gc.screenshot(path="/home/claude/shots/ptrip_1_game.png")
    pg.wait_for_timeout(1500)
    if gc: gc.screenshot(path="/home/claude/shots/ptrip_2_game.png")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
