"""A tribe is its colour (Tom, 2026-12-12: "that fixed tag or that fixed name could be the color. Kind of like how a board game works"): rename a tribe and its fire, its total and its split carry on. tags: score"""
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
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(800)
    if "Tribes" not in ev("() => document.querySelector('#ptitle').textContent"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(800)
    cols = ev("() => [...document.querySelectorAll('#tab-cast .tcol .thead h2')].map(e => e.querySelector('.tnm').textContent.trim())")
    tribes = ev("() => CREWVIEW.crew.season.tribes.map(t => t.name)")
    ok("one column a tribe, side by side (%s)" % cols, cols == tribes and len(cols) >= 2)
    # a fire at the first tribe's camp, lit full (high)
    ev("""() => { const tr = CREWVIEW.crew.season.tribes[0], bch = G0().islandBeach(tr.camp); }""".replace("G0()", "document.querySelector('#game').contentWindow.G")) if False else None
    ev("""() => { const g = window.G || document.querySelector('#game').contentWindow.G; const tr = CREWVIEW.crew.season.tribes[0], bch = g.islandBeach(tr.camp);
       CREWVIEW.crew.things.push({ id: 'tfire1', map: 'world', x: bch.x + 2, y: bch.y, kind: 'firepit', until: Date.now() + 8 * 3600000, wood: 0, score: 0 }); }""")
    pg.wait_for_timeout(2500)
    SC = "window.SURVIVOR_SCORE"
    ev("() => { const S = CREWVIEW.crew.season, k = 'c' + S.tribes[0].color; window.SURVIVOR_SCORE.scoreSources(); S.firePaid[k].v = 2.4; }"); pg.wait_for_timeout(800)
    k = ev("() => 'c' + CREWVIEW.crew.season.tribes[0].color")
    before = ev("(k) => { const V = window.SURVIVOR_SCORE.scoreView(null, true); return [V.tribes[k] && V.tribes[k].fire, V.tribes[k] && V.tribes[k].name]; }", k)
    ok("the first tribe's fire is kept under its colour (%s)" % before, before[0] is not None and before[0] >= 2.4, before)
    ev("() => { CREWVIEW.crew.season.tribes[0].name = 'SHARKS'; }"); pg.wait_for_timeout(800)
    after = ev("(k) => { const V = window.SURVIVOR_SCORE.scoreView(null, true); return [V.tribes[k] && V.tribes[k].fire, V.tribes[k] && V.tribes[k].name, Object.keys(V.tribes).length]; }", k)
    ok("renamed, the same tribe keeps its fire, under its new name (%s)" % after, after[0] is not None and after[0] >= before[0] and after[1] == 'SHARKS', after)
    ok("and no second tribe appeared", after[2] == len(tribes), after)
    ok("no page errors", not errs, errs[:3])
    b.close()
print("\ntribe colour: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
