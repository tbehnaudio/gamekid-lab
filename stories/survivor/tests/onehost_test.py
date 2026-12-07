"""One host (2026-12-03): with the host's own game running, the opening moves his real body; his game never shows a second Zorro."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2000); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(3500)
    ev = pg.evaluate
    ev("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(7000)
    ok("the Player view runs the host's own game", ev("() => !!CREWVIEW.HG && !!CREWVIEW.HG.map"))
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ok("Begin starts the season but not the opening (Tom: the intro waits for its event)", not ev("() => CREWVIEW.opening()"))
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=opening]"); pg.wait_for_timeout(400); pg.click("#evopening"); pg.wait_for_timeout(300)
    hg = lambda js: [f for f in pg.frames if 'host=1' in f.url][0].evaluate(js)
    worst = 0
    for i in range(120):
        n = hg("() => G.npcs.filter(n => /^cast_host/.test(n.id) && n.map === G.mapId).length"); worst = max(worst, n)
        if not ev("() => CREWVIEW.opening()"): break
        pg.wait_for_timeout(200)
    ok("the opening finished", not ev("() => CREWVIEW.opening()"))
    ok("his own game never showed a second host (most seen: %d)" % worst, worst == 0)
    ok("no stand-in host on the map", not ev("() => CREWVIEW.people.some(p => p.host && !p.roam)"))
    pg.wait_for_timeout(1500); at = ev("() => CREWVIEW.roamerAt"); body = hg("() => { const r = G.map.world, P = G.player; return [r.x0 + P.tx, r.y0 + P.ty]; }")
    ok("his real body walked in and stands in the arc (%s / %s)" % (at, body), at is not None and at == body)
    ev("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(1200); pg.screenshot(path="/home/claude/shots/onehost.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
