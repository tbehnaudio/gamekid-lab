"""A camp point only for what players build, never a host gift (Tom, 2026-12-10, 18:15). A woven basket earns 1 camp point, one of
each kind at camp; a basket or build the host placed (gift) or a tribe started with (start) earns none."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(2500)
    put = """(list) => { const g = document.querySelector('#game').contentWindow.G, tr = CREWVIEW.crew.season.tribes[0], bch = g.islandBeach(tr.camp);
       list.forEach((q, i) => CREWVIEW.crew.things.push(Object.assign({ id: 'tb' + i + Math.random(), map: 'world', x: bch.x + 2 + i, y: bch.y + 1, holds: null, found: null, slots: [], cap: [3, 2] }, q))); }"""
    camp = lambda: sorted(q["key"].split(":")[-1] + "=" + str(q["v"]) for q in ev("() => CREWVIEW.scoreSources()") if q["cat"] == "camp" and q["tribe"] == ev("() => CREWVIEW.crew.season.tribes[0].name"))
    ok("nothing built: no camp points", camp() == [], camp())
    ev(put, [{"kind": "basket_s", "gift": True}, {"kind": "basket_l", "start": 0}, {"kind": "chair", "gift": True}])
    ok("a host's small basket, a big basket the tribe started with and a chair the host placed: none scores", camp() == [], camp())
    ev(put, [{"kind": "basket_s", "by": "ANA"}, {"kind": "basket_s", "by": "BEN"}, {"kind": "chair"}])
    ok("a woven small basket scores 1 (a second adds nothing); a chair players built scores", camp() == ["basket_s=1", "chair=1"], camp())
    ev(put, [{"kind": "basket_l", "by": "ANA"}])
    ok("a woven big basket scores 1 more", camp() == ["basket_l=1", "basket_s=1", "chair=1"], camp())
    src = open("/home/claude/gamekid-lab/stories/survivor/crew.js").read()
    ok("a thing the host drops from Items is marked a gift", "found: null, gift: true }" in src)
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
