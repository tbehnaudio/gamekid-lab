"""Fixed landings, boat tags, the walk in (2026-12-03)."""
from playwright.sync_api import sync_playwright
import base64
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frame = lambda: [f for f in pg.frames if 'survivor.html' in f.url and 'host=1' not in f.url][0]
    pg.evaluate("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    pg.evaluate("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(500)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(600)
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(600)
    # all landings out: tags on the map
    ev("() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'All').click()"); pg.wait_for_timeout(2500)
    n = ev("() => CREWVIEW.landingTags ? CREWVIEW.landingTags() : -1")
    pg.screenshot(path="/home/claude/shots/land_1_all.png")
    tags = ev("() => CREWVIEW.tagPlaces()")
    isl = [q for q in tags if q[0].startswith('I')] if False else [q for q in tags if not any(q[0] == L[0] for L in ev("() => CREWVIEW.landings()"))]
    ok("far out: small islands get one tag each, so tags do not pile up (%d)" % len(tags), len(tags) <= 14, tags)
    t = [q for q in tags if 'Monuriki' in q[0]]
    ok("Monuriki has its tag", bool(t), tags)
    if t:
        ev("(q) => CREWVIEW.tap(q[1], q[2])", t[0]); pg.wait_for_timeout(2200); pg.screenshot(path="/home/claude/shots/land_1b_monuriki.png")
        tags2 = ev("() => CREWVIEW.tagPlaces()"); t2 = [q for q in tags2 if q[0] == 'monuriki-east']
        ok("tapping the island's tag zooms in: its landings each have a tag", bool(t2), tags2)
        if t2:
            ev("(q) => CREWVIEW.tap(q[1], q[2])", t2[0]); pg.wait_for_timeout(400)
            ok("tapping a landing's tag picks it", "Monuriki east beach" in ev("() => document.querySelector('#tripto').textContent"))
            pg.screenshot(path="/home/claude/shots/land_2_picked.png")
            ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200); pg.click("#gather"); pg.wait_for_timeout(2000)
            ok("snap: they are there, standing", ev("() => !!document.querySelector('[data-roam]')")); pg.click("[data-roam]"); pg.wait_for_timeout(500)
    for isle in ["Mana", "Tavua"]:
        ev("(i) => CREWVIEW.goIsle(i)", isle); pg.wait_for_timeout(2200); pg.screenshot(path="/home/claude/shots/land_isle_%s.png" % isle)
    tags = [[L[0], 0, 0] for L in ev("() => CREWVIEW.landings()")]
    # every landing: snap everyone there
    bad = []
    for q in tags:
        ev("(q) => { CREWVIEW.openMove(); CREWVIEW.pickLanding(q[0]); }", q); pg.wait_for_timeout(150); pg.click("#gather"); pg.wait_for_timeout(700)
        if not ev("() => !!document.querySelector('[data-roam]')"): bad.append([q[0], ev("() => document.querySelector('#toast').textContent")]); continue
        pg.click("[data-roam]"); pg.wait_for_timeout(150)
    ok("everyone can be sent to every landing", not bad, bad)
    # inland, cinematic: Cross Hill via the Challenge Pier
    ev("() => { CREWVIEW.openMove(); CREWVIEW.pickArea('MANA: CROSS HILL'); }"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Cinematic/.test(b.textContent)).click()"); pg.wait_for_timeout(200)
    pg.click("#gather"); pg.wait_for_timeout(500)
    ok("cinematic to an inland place goes by its landing", "Challenge Pier" in ev("() => document.querySelector('#toast').textContent"), ev("() => document.querySelector('#toast').textContent"))
    seen = set()
    for i in range(120):
        tr = ev("() => CREWVIEW.trips()")
        if any(g['phase'] == 'walk' for g in tr): seen.add("walk")
        if tr and all(g['phase'] == 'there' for g in tr): seen.add("there"); break
        pg.wait_for_timeout(200)
    ok("they land, walk up, and are there", seen == {"walk", "there"}, seen)
    pg.wait_for_timeout(2500)
    you = frame().evaluate("() => G.islandPlace()"); zone = frame().evaluate("(p) => G.islandZone(p.x, p.y)", you)
    ok("the real player ends up at Cross Hill", "CROSS HILL" in zone, [you, zone])
    ok("no page errors", not errs, errs); b.close()
print("FAILS:", fails)
