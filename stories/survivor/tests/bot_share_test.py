"""Computer players share or keep (Tom, 2026-12-07): the Tribe-minded dial decides where food and firewood go; they eat from their own pack, then the tribe's table, then the island."""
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
    # every rock of the camp is turned for today: food is the palms
    ev("(n) => { const G = window.G || document.querySelector('#game').contentWindow.G, w = CREWVIEW.whereIs(n), camp = G.survivorCampOf(w.home.x, w.home.y), d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); CREWVIEW.crew.rocks = CREWVIEW.crew.rocks || {}; G.survivorLiveRocks(camp).forEach(k => { CREWVIEW.crew.rocks[k] = day; }); }", A)
    at = ev("(n) => CREWVIEW.botSpot(n)", A); ev("([x, y]) => { CREWVIEW.crew.things.push({ id: 'ttab', map: 'world', x, y, kind: 'table', holds: null, found: null, spots: [] }); }", [at["x"], at["y"]])
    TAB = "() => CREWVIEW.crew.things.find(c => c.id === 'ttab').spots"
    # tribe-minded: one eaten, one for the table
    ev("([n, k]) => { (%s)(n, { food: 1, tribe: 3 }); (%s)(n); }" % (ONLY, HUNGRY), [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); k = idle(A); c = cast(A)
    ok("hungry and tribe-minded: a coconut eaten at the palm, and a second carried to the tribe's table (after %s s)" % k, got == "palm" and c["belly"] >= 1 and ev(TAB) == ["coconut"] and palms() == 2 and not c["pack"].get("coconut"), [got, c, ev(TAB), palms()])
    ok("both are counted as food found (2)", c["deeds"].get("food") == 2, c["deeds"])
    # what the tribe has put by is eaten before anyone goes to a palm
    ev("([n, k]) => { (%s)(n, { food: 1, tribe: 0 }); (%s)(n); }" % (ONLY, HUNGRY), [B2, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", B2); k = idle(B2); c = cast(B2)
    ok("another, hungry: eats what is on the table before going to a palm", got == "larder" and c["belly"] >= 1 and ev(TAB) == [] and palms() == 2, [got, c, ev(TAB), palms()])
    # not tribe-minded: the second one is kept
    ev("(n) => { (%s)(n); }" % HUNGRY, B2); got = ev("(n) => CREWVIEW.botThink(n)", B2); k = idle(B2); c = cast(B2)
    ok("hungry and not tribe-minded, the table bare: one eaten at the palm, a second kept in their own backpack", got == "palm" and c["belly"] >= 1 and ev(TAB) == [] and c["pack"].get("coconut") == 1 and palms() == 4, [got, c, ev(TAB), palms()])
    ev("(n) => { (%s)(n); }" % HUNGRY, B2); got = ev("(n) => CREWVIEW.botThink(n)", B2); k = idle(B2); c = cast(B2)
    ok("hungry again: they eat from their own backpack first, where they stand", got == "eat" and c["belly"] >= 1 and not c["pack"].get("coconut") and palms() == 4, [got, c, palms()])
    ev("() => { CREWVIEW.crew.things.find(c => c.id === 'ttab').spots = ['coconut', 'coconut', 'coconut', 'coconut', 'coconut', 'coconut', 'machete']; }")
    ev("([n, k]) => { (%s)(n, { food: 1, tribe: 3 }); (%s)(n); }" % (ONLY, HUNGRY), [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); idle(A)
    ok("six coconuts put by is enough: nobody strips the palms to pile up more", got == "larder" and ev(TAB).count("coconut") == 5 and palms() == 4 and "machete" in ev(TAB), [got, ev(TAB), palms()])
    # THE FIREWOOD RACK
    sp = ev("(n) => CREWVIEW.botSpot(n)", A); ev("([x, y]) => { CREWVIEW.crew.things.push({ id: 'track', map: 'world', x, y, kind: 'woodrack', holds: null, found: null, wood: 0 }); }", [sp["x"], sp["y"]])
    RACK = "() => CREWVIEW.crew.things.find(c => c.id === 'track').wood"
    ev("([n, k]) => { (%s)(n, { tribe: 3 }); }" % ONLY, [A, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", A); got = ev("(n) => CREWVIEW.botThink(n)", A); k = idle(A)
    ok("an empty firewood rack and a tribe-minded player: four sticks fetched and put on it (%s)" % sc, got == "stock" and ev(RACK) == 4 and cast(A)["deeds"].get("fire") == 4, [got, ev(RACK), cast(A)["deeds"]])
    ev("([n, k]) => { (%s)(n, { tribe: 0, fire: 3 }); }" % ONLY, [B2, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", B2)
    ok("one who is not tribe-minded never stocks it (%s)" % sc, not any(q["kind"] == "stock" for q in sc))
    ev("() => { CREWVIEW.crew.things.find(c => c.id === 'track').wood = 12; }"); sc = ev("(n) => CREWVIEW.botScores(n)", A)
    ok("three quarters full: left alone, even by the keenest (%s)" % sc, not any(q["kind"] == "stock" and q["score"] >= 1 for q in sc))
    # the fire is fed from the rack
    fp = ev("(n) => CREWVIEW.botSpot(n)", A); ev("([x, y]) => { CREWVIEW.crew.things.push({ id: 'tfire', map: 'world', x, y, kind: 'firepit', until: Date.now() + 1.5 * 3600000, wood: 0, score: 0 }); }", [fp["x"], fp["y"]])
    ev("([n, k]) => { (%s)(n, { fire: 2, tribe: 1 }); }" % ONLY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); k = idle(A)
    hrs = (ev("() => CREWVIEW.crew.things.find(c => c.id === 'tfire').until") - ev("() => Date.now()")) / 3600000
    ok("the fire low and wood on the rack: the sticks come off the rack, not from the trees (rack %s, fire %.1f hours)" % (ev(RACK), hrs), got == "wood" and ev(RACK) == 8 and 5 <= hrs <= 5.6, [got, ev(RACK), hrs])
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
