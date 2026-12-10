"""Computer players cook rice (Tom, 2026-12-07): by the game's own pot rules; the tribe-minded ration it, the others lean on it."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:400] if d != "" else ""), flush=True)
    if not good: fails.append(name)
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; }"
HUNGRY = "(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.v = 0; c.bot.t = Date.now(); c.bot.next = 0; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.crew.ground = (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock'); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    ev("() => { const G = document.querySelector('#game').contentWindow.G, st = (CREWVIEW.crew.stones = CREWVIEW.crew.stones || {}), t = Date.now(); G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { const c = G.islandBeach(q.name); for (let y = c.y - 75; y <= c.y + 75; y++) for (let x = c.x - 75; x <= c.x + 75; x++) { const g = G.islandGround(x, y); if (g === 'z' || g === 'zg') st[x + ',' + y] = [1, t]; } }); }")   # no loose stones left: this test is not about ringing a fire pit (2026-12-09)
    t0 = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0]; A, B2 = t0[0]["who"], t0[1]["who"]
    def idle(n, secs=60):
        for k in range(secs):
            pg.wait_for_timeout(1000)
            if not ev("(n) => CREWVIEW.botJob(n)", n): return k + 1
        return None
    cast = lambda n: ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); return { deeds: c.deeds || {}, pack: CREWVIEW.botPack(n), belly: CREWVIEW.bots().find(q => q.who === n).belly }; }", n)
    palms = lambda: ev("() => Object.values(CREWVIEW.crew.palms || {}).reduce((a, q) => a + q[0], 0)")
    ev("(n) => { const G = window.G || document.querySelector('#game').contentWindow.G, w = CREWVIEW.whereIs(n), camp = G.survivorCampOf(w.home.x, w.home.y), d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); CREWVIEW.crew.rocks = CREWVIEW.crew.rocks || {}; G.survivorLiveRocks(camp).forEach(k => { CREWVIEW.crew.rocks[k] = day; }); G.SURVIVOR_FOOD.rice.cook = 0.2; }", A)   # rice cooks in 12 seconds here, not 5 minutes
    put = lambda thing: ev("([n, t]) => { const at = CREWVIEW.botSpot(n); if (t.item) CREWVIEW.crew.ground.push(Object.assign({ map: 'world', x: at.x, y: at.y }, t)); else CREWVIEW.crew.things.push(Object.assign({ map: 'world', x: at.x, y: at.y, holds: null, found: null }, t)); return [at.x, at.y]; }", [A, thing])
    put({"id": "tfire", "kind": "firepit", "until": ev("() => Date.now() + 5 * 3600000"), "wood": 0, "score": 0}); put({"id": "tsack", "kind": "sack", "need": 1, "cap": [1, 18], "slots": [["rice", 18]]}); put({"item": "pot", "by": "TRIBE"})
    FIRE = "() => { const f = CREWVIEW.crew.things.find(c => c.id === 'tfire'); return { pot: !!f.pot, food: (f.food || []).length, batch: !!f.batch }; }"; RICE = "() => (CREWVIEW.crew.things.find(c => c.id === 'tsack').slots[0] || [0, 0])[1]"
    # not tribe-minded: rice is their everyday food
    ev("([n, k]) => { (%s)(n, { food: 1, tribe: 0 }); (%s)(n); }" % (ONLY, HUNGRY), [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A)
    ok("hungry, not tribe-minded, rice in the sack and palms full of coconuts: they go to cook rice", got == "cook", got)
    seen = {}
    for k in range(140):
        pg.wait_for_timeout(1000); f = ev(FIRE); w = ev("(n) => CREWVIEW.botThirst(n)", A)
        if f["batch"] and "cooking" not in seen: seen["cooking"] = [k, f, w["can"], ev(RICE), ev("() => CREWVIEW.crew.ground.filter(g => g.item === 'pot').length")]
        if not ev("(n) => CREWVIEW.botJob(n)", A): break
    c = cast(A); f = ev(FIRE)
    ok("by the pot's rules: water fetched from the well, the pot put on the fire, the pot filled with two canteens, one portion in, and it cooks (%s)" % seen.get("cooking"), "cooking" in seen and seen["cooking"][1] == {"pot": True, "food": 1, "batch": True} and seen["cooking"][2] == 0 and seen["cooking"][3] == 17 and seen["cooking"][4] == 0, seen)
    ok("they stand by it, take it out cooked and eat: the belly at HALF HIGH (1.5), as cooked rice gives a player (after %d s)" % (k + 1), c["belly"] == 1.5 and f == {"pot": True, "food": 0, "batch": False} and c["deeds"].get("food") == 1, [c, f])
    ok("the pot stays on the fire; no coconut was touched", f["pot"] and palms() == 0 and not c["pack"].get("pot") and not c["pack"].get("rice"), [f, palms(), c["pack"]])
    # tribe-minded: rationed
    ev("([n, k]) => { (%s)(n, { food: 1, tribe: 3 }); (%s)(n); CREWVIEW.crew.season.cast.find(q => q.name === n).bot.w.can = 1; }" % (ONLY, HUNGRY), [B2, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", B2); idle(B2)
    ok("hungry and tribe-minded, with coconuts to be had: the rice is left alone (rationed)", got == "palm" and ev(RICE) == 17 and palms() >= 1, [got, ev(RICE), palms()])
    ev("([n, k]) => { CREWVIEW.crew.things.find(c => c.id === 'tfire').until = 0; (%s)(n); }" % HUNGRY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A)
    ok("the fire out: nobody tries to cook on it", got != "cook" and ev(RICE) == 17, got)
    # the tribe-minded cook for the tribe too: a lone cook stockpiles, one portion at a time
    ev("([n, k]) => { CREWVIEW.crew.things.find(c => c.id === 'tfire').until = Date.now() + 5 * 3600000; (%s)(n, { food: 1, tribe: 3 }); (%s)(n); }" % (ONLY, HUNGRY), [B2, "x"]); r0 = ev(RICE)
    ok("a tribe-minded one with nothing else to eat sets about the rice", ev("(n) => CREWVIEW.botCook(n)", B2))
    for k in range(140):
        pg.wait_for_timeout(1000)
        if not ev("(n) => CREWVIEW.botJob(n)", B2): break
    c = cast(B2); f = ev("() => { const f = CREWVIEW.crew.things.find(c => c.id === 'tfire'), G = window.G || document.querySelector('#game').contentWindow.G; return { food: (f.food || []).map(q => q.id), done: !!f.batch && G.survivorFire.done(f, Date.now()) }; }")
    ok("it eats its own portion, then cooks one more and leaves it in the pot, cooked, for the tribe (after %d s; rice %d to %d)" % (k + 1, r0, ev(RICE)), c["belly"] == 1.5 and f == {"food": ["rice"], "done": True} and ev(RICE) == r0 - 2 and c["deeds"].get("food", 0) >= 2, [c, f, ev(RICE)])
    ev("([n, k]) => { (%s)(n, { food: 1, tribe: 0 }); (%s)(n); CREWVIEW.crew.season.cast.find(q => q.name === n).bot.pack = {}; }" % (ONLY, HUNGRY), [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); idle(A); c = cast(A)
    ok("the next one hungry takes it from the pot and eats it; the pot is free again", got == "serve" and c["belly"] == 1.5 and ev(FIRE) == {"pot": True, "food": 0, "batch": False} and ev(RICE) == r0 - 2, [got, c, ev(FIRE)])
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
