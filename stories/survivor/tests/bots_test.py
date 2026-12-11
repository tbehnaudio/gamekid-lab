"""Computer players (Tom, 2026-12-04: "very basic instructions for them to execute that emulated play very simple"):
hungry, they fetch food by the island's own rules and eat; the fire low, they fetch wood; otherwise they wander near camp."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/bots_"
def start(p, mode=None):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    return b, pg, ev, errs
def begin(pg, ev):
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); CREWVIEW.crew.season.rules.startItems = []; const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.assign(c.dials, { water: 0, build: 0, explore: 0, company: 0, rest: 0, lazy: 1 }); }); CREWVIEW.crew.ground = (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock'); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)   # no flint rocks either (bot_flint_test has the hunt). This test is food and fire: the other dials are off (brain_test has them)
    ev("() => { const G = document.querySelector('#game').contentWindow.G, st = (CREWVIEW.crew.stones = CREWVIEW.crew.stones || {}), t = Date.now(); G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { const c = G.islandBeach(q.name); for (let y = c.y - 75; y <= c.y + 75; y++) for (let x = c.x - 75; x <= c.x + 75; x++) { const g = G.islandGround(x, y); if (g === 'z' || g === 'zg') st[x + ',' + y] = [1, t]; } }); }")   # no loose stones left: this test is not about ringing a fire pit (2026-12-09)
def settle(pg, ev, secs=40):
    for k in range(secs):
        pg.wait_for_timeout(1000); bs = ev("() => CREWVIEW.bots()")
        if not any(q["job"] for q in bs) and k > 3: return bs
    return ev("() => CREWVIEW.bots()")
with sync_playwright() as p:
    b, pg, ev, errs = start(p)
    ok("the Players page has the Computer players switch (moved there 2026-12-07), on Use the island", ev("() => { document.querySelector('#tabs [data-tab=roster]').click(); const s = document.querySelector('#botsmode'), r = !!s && s.querySelector('.on').textContent === 'Use the island' && s.querySelectorAll('button').length === 3; document.querySelector('#tabs [data-tab=cast]').click(); return r; }"))
    begin(pg, ev); bs = ev("() => CREWVIEW.bots()"); n = len(bs)
    ok("every pretend player is one (%d)" % n, n >= 17 and all(q["free"] for q in bs), n)
    pg.wait_for_timeout(4000); bs = ev("() => CREWVIEW.bots()")
    ok("a new season: bellies empty, and nobody rushes off at once (they eat about twice a day)", all((q["belly"] or 0) == 0 for q in bs) and sum(1 for q in bs if q["job"]) <= 4, [q["job"] for q in bs if q["job"]])
    land = [ev("(i) => CREWVIEW.botLand(i)", i) for i in range(3)]; ok("each camp has palms, live rocks and trees in reach", all(l and l["palms"] > 0 and l["rocks"] > 0 and l["trees"] > 0 for l in land), land)
    # time to eat
    palms0 = ev("() => JSON.stringify(CREWVIEW.crew.palms || {})"); ev("() => { CREWVIEW.botHungry(1); CREWVIEW.botHurry(40); }"); pg.wait_for_timeout(1500)
    mid = ev("() => CREWVIEW.bots()"); ok("hungry: they set off for food, each to a palm or rock of its own", sum(1 for q in mid if q["job"]) >= n - 3, [q["job"] for q in mid]); pg.screenshot(path=SH+"1_off_to_eat.png")
    bs = settle(pg, ev); fedn = sum(1 for q in bs if q["belly"] == 1); took = ev("() => [Object.values(CREWVIEW.crew.palms || {}).reduce((a, q) => a + q[0], 0), Object.keys(CREWVIEW.crew.rocks || {}).length]")
    ok("they eat: most bellies are at LOW now (%d of %d; a turned rock may have had no grub)" % (fedn, n), fedn >= n * 0.6, [q["belly"] for q in bs])
    ok("by the island's rules: every meal is a coconut off a palm or a grub from a rock (%d coconuts, %d rocks turned, %d fed)" % (took[0], took[1], fedn), took[0] + took[1] >= fedn and took[0] - ev("() => CREWVIEW.bots().reduce((a, q) => a + (CREWVIEW.botPack(q.who).coconut || 0), 0)") <= fedn and took[0] > 0, took)   # (a second coconut kept in a backpack for later is not a meal yet: 2026-12-07)
    ok("a rock they turn is turned for the day", ev("() => { const d = new Date(), k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); return Object.values(CREWVIEW.crew.rocks || {}).every(v => v === k); }"))
    far = max(max(abs(q["x"] - q["home"]["x"]), abs(q["y"] - q["home"]["y"])) for q in bs); ok("then they are back at camp (furthest is %d steps from home)" % far, far <= 9, far)
    pg.wait_for_timeout(2500); bs2 = ev("() => CREWVIEW.bots()"); ok("fed, they do not go again", not any(q["job"] and not q["job"].endswith("home") for q in bs2 if q["belly"] == 1), [q["job"] for q in bs2])
    # their food scores for the tribe
    ev("() => CREWVIEW.botHungry(2)"); pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    if "Tribes" not in ev("() => document.querySelector('#ptitle').textContent"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    pg.wait_for_timeout(1500); tot = ev("() => [...document.querySelectorAll('#tab-cast .tscore b')].map(e => parseFloat(e.textContent))")
    ok("their food earns for the tribe, as a player's does (tribe scores %s)" % tot, len(tot) >= 3 and all(t > 0 for t in tot), tot); pg.screenshot(path=SH+"2_scores.png")
    # the fire
    h = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0][0]["home"]; rows = ev("([x, y]) => CREWVIEW.tiles(x - 4, y - 4, x + 4, y + 4)", [h["x"], h["y"]])
    spot = next([h["x"] - 4 + i, h["y"] - 4 + j] for j in range(1, 8) for i in range(1, 8) if rows[j][i][1] and all(rows[j + dj][i + di][1] for dj in (-1, 0, 1) for di in (-1, 0, 1)) and (i, j) != (4, 4))   # open sand with open sand all round it, by camp
    ev("([x, y]) => { CREWVIEW.crew.things.push({ id: 'tfire1', map: 'world', x, y, kind: 'firepit', until: Date.now() + 1.5 * 3600000, wood: 0, score: 0 }); CREWVIEW.botHurry(40); }", spot)
    went = None
    for k in range(30):
        pg.wait_for_timeout(700); js = [q for q in ev("() => CREWVIEW.bots()") if q["job"] and q["job"].startswith("wood")]
        if js: went = js; break
    ok("the fire is low: one of that tribe goes for wood, and only one", went is not None and len(went) == 1 and went[0]["tribe"] == 0, went); pg.screenshot(path=SH+"3_wood.png")
    hrs = 0
    for k in range(60):
        pg.wait_for_timeout(1000); hrs = ev("() => (CREWVIEW.crew.things.find(c => c.id === 'tfire1').until - Date.now()) / 3600000")
        if hrs > 3: break
    ok("the sticks go on: the fire has about %.1f hours of wood, up from 1.5" % hrs, 5 <= hrs <= 6, hrs)
    pg.wait_for_timeout(4000); ok("fed and warm, nobody fetches more", not any(q["job"] and q["job"].startswith("wood") for q in ev("() => CREWVIEW.bots()")))
    # a cold fire is laid and lit
    ev("() => { const n = CREWVIEW.bots().find(q => q.tribe === 0).who, at = CREWVIEW.botSpot(n); CREWVIEW.crew.ground.push({ map: 'world', x: at.x, y: at.y, item: 'flint', by: 'TRIBE' }); CREWVIEW.crew.things.find(c => c.id === 'tfire1').until = 0; CREWVIEW.botHurry(40); }")   # the tribe's flint lies at camp (2026-12-07: only flint lights a fire, for them too)
    for k in range(90):
        pg.wait_for_timeout(1000); hrs = ev("() => (CREWVIEW.crew.things.find(c => c.id === 'tfire1').until - Date.now()) / 3600000")
        if hrs > 0: break
    ok("a cold fire, and the tribe's flint at camp: they fetch it, lay sticks and light it (%.1f hours of wood)" % hrs, 3.5 <= hrs <= 4.1, hrs)
    # the host has them: jobs are dropped
    ev("() => { CREWVIEW.botHungry(9); CREWVIEW.botHurry(20); }"); pg.wait_for_timeout(1500)
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.click("#gather"); pg.wait_for_timeout(2500)
    t0 = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0]; ok("sent to Tribal: that tribe drops what it was doing and is left alone", all(not q["job"] and not q["free"] for q in t0), [(q["job"], q["free"]) for q in t0])
    pg.wait_for_timeout(5000); t0 = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0]; ok("and stays put at Tribal, hungry or not", all(not q["job"] for q in t0))
    ok("no page errors", not errs, errs); b.close()
    # Eat for free: the island is not touched. Off: they only wander.
    b, pg, ev, errs = start(p); ev("() => { document.querySelector('#tabs [data-tab=roster]').click(); [...document.querySelectorAll('#botsmode button')].find(x => x.textContent === 'Eat for free').click(); document.querySelector('#tabs [data-tab=cast]').click(); }"); pg.wait_for_timeout(300); begin(pg, ev)
    ev("() => { CREWVIEW.botHungry(1); CREWVIEW.botHurry(40); }"); pg.wait_for_timeout(1000); bs = settle(pg, ev, 20); took = ev("() => [Object.keys(CREWVIEW.crew.palms || {}).length, Object.keys(CREWVIEW.crew.rocks || {}).length]")
    ok("Eat for free: everyone eats and no palm or rock is touched", all(q["belly"] == 1 for q in bs) and took == [0, 0], [took, [q["belly"] for q in bs]])
    ok("no page errors (free)", not errs, errs); b.close()
    b, pg, ev, errs = start(p); ev("() => { document.querySelector('#tabs [data-tab=roster]').click(); [...document.querySelectorAll('#botsmode button')].find(x => x.textContent === 'Off').click(); document.querySelector('#tabs [data-tab=cast]').click(); }"); pg.wait_for_timeout(300); begin(pg, ev)
    ev("() => { CREWVIEW.botHungry(1); CREWVIEW.botHurry(40); }"); pg.wait_for_timeout(6000); bs = ev("() => CREWVIEW.bots()")
    ok("Off: nobody does anything but wander", not any(q["job"] for q in bs) and ev("() => Object.keys(CREWVIEW.crew.palms || {}).length") == 0, [q["job"] for q in bs])
    ok("no page errors (off)", not errs, errs); b.close()
print("FAILS:", fails)
