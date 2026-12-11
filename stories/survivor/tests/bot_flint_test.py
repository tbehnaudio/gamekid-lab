"""Computer players and the flint (Tom, 2026-12-07): only flint lights a fire, for them too; the tribe's flint is fetched and put back; the flint rock is hunted, kept and spent."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:400] if d != "" else ""), flush=True)
    if not good: fails.append(name)
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; }"
FIRE = "() => CREWVIEW.crew.things.find(c => c.id === 'tfire')"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); CREWVIEW.crew.season.rules.startItems = []; document.querySelector('#begin').click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    ev("() => { const G = document.querySelector('#game').contentWindow.G, st = (CREWVIEW.crew.stones = CREWVIEW.crew.stones || {}), t = Date.now(); G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { const c = G.islandBeach(q.name); for (let y = c.y - 75; y <= c.y + 75; y++) for (let x = c.x - 75; x <= c.x + 75; x++) { const g = G.islandGround(x, y); if (g === 'z' || g === 'zg') st[x + ',' + y] = [1, t]; } }); }")   # no loose stones left: this test is not about ringing a fire pit (2026-12-09)
    t0 = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0]; A = t0[0]["who"]
    def wait(cond, secs=60):
        for k in range(secs):
            pg.wait_for_timeout(1000)
            if ev(cond): return k + 1
        return None
    idle = "() => !CREWVIEW.botJob('%s')" % A
    rocks0 = ev("() => (CREWVIEW.crew.ground || []).filter(g => g.item === 'flintrock').map(g => [g.flint, g.x, g.y])"); camp = None
    ev("() => { CREWVIEW.crew.ground = (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock'); }")
    at = ev("(n) => CREWVIEW.botSpot(n)", A)
    ev("([x, y]) => { CREWVIEW.crew.things.push({ id: 'tfire', map: 'world', x, y, kind: 'firepit', until: 0, wood: 0, score: 0 }); }", [at["x"], at["y"]])
    ev("([n, k]) => { (%s)(n, { fire: 2 }); }" % ONLY, [A, "x"])
    # no flint anywhere
    got = ev("(n) => CREWVIEW.botThink(n)", A); k = wait(idle); f = ev(FIRE)
    ok("a cold pit and no flint anywhere: they lay the sticks, and it stays cold (no more rubbing sticks)", got == "wood" and f["wood"] == 4 and not f["until"] > 0, [got, f])
    ok("and they do not keep piling sticks on", ev("(n) => CREWVIEW.botThink(n)", A) is None, ev("(n) => CREWVIEW.botScores(n)", A))
    # the tribe's flint, on the ground
    sp = ev("(n) => CREWVIEW.botSpot(n)", A); ev("([x, y]) => { CREWVIEW.crew.ground.push({ map: 'world', x, y, item: 'flint', by: 'TRIBE' }); }", [sp["x"], sp["y"]])
    got = ev("(n) => CREWVIEW.botThink(n)", A); k1 = wait("() => CREWVIEW.crew.things.find(c => c.id === 'tfire').until > Date.now()")
    ok("the tribe's flint lies at camp: they fetch it, fetch wood, and the fire is lit (after %s s)" % k1, got == "wood" and k1 is not None, ev(FIRE))
    mid = ev("(n) => [CREWVIEW.botPack(n), CREWVIEW.toolsOf ? CREWVIEW.toolsOf(n) : null]", A); k2 = wait(idle)
    g = ev("() => (CREWVIEW.crew.ground || []).filter(q => q.item === 'flint').map(q => [q.x, q.y, q.by])")
    ok("then they walk the flint back to the very spot it lay (%s)" % g, g == [[sp["x"], sp["y"], "TRIBE"]] and not ev("(n) => CREWVIEW.botPack(n).flint", A), [mid, g])
    hrs = (ev(FIRE)["until"] - ev("() => Date.now()")) / 3600000; ok("the fire has its eight hours of sticks (%.1f)" % hrs, 7.5 <= hrs <= 8.01, hrs)
    # in a crate
    ev("([x, y]) => { const c = CREWVIEW.crew; c.ground = c.ground.filter(q => q.item !== 'flint'); c.things.push({ id: 'tcr', map: 'world', x, y, kind: 'crate', holds: null, need: 1, found: null, cap: [4, 1], slots: [['coconut', 1], ['flint', 1]] }); const f = c.things.find(q => q.id === 'tfire'); f.until = 0; f.wood = 0; CREWVIEW.crew.sticks = {}; }", [sp["x"], sp["y"]])
    got = ev("(n) => CREWVIEW.botThink(n)", A); k1 = wait("() => CREWVIEW.crew.things.find(c => c.id === 'tfire').until > Date.now()"); k2 = wait(idle)
    cr = ev("() => CREWVIEW.crew.things.find(c => c.id === 'tcr').slots")
    ok("the flint in a crate: taken out, used, and put back in the crate", k1 is not None and sorted(cr) == [["coconut", 1], ["flint", 1]], cr)
    # cut short while holding it
    ev("() => { const f = CREWVIEW.crew.things.find(q => q.id === 'tfire'); f.until = 0; f.wood = 0; CREWVIEW.crew.sticks = {}; }"); ev("(n) => CREWVIEW.botThink(n)", A)
    k = wait("() => CREWVIEW.botPack('%s').flint > 0" % A, 30); ev("(n) => CREWVIEW.botDrop(n)", A); pg.wait_for_timeout(300)
    g = ev("() => (CREWVIEW.crew.ground || []).filter(q => q.item === 'flint').map(q => q.by)"); cr = ev("() => CREWVIEW.crew.things.find(c => c.id === 'tcr').slots")
    ok("the job cut short with the flint in hand: it is never left with them, it goes to the tribe's landing", k is not None and g == ["TRIBE"] and cr == [["coconut", 1]] and not ev("(n) => CREWVIEW.botPack(n).flint", A), [k, g, cr])
    # the flint rock
    camp = ev("(n) => { const w = CREWVIEW.whereIs(n); const G = window.G || document.querySelector('#game').contentWindow.G; return G.survivorCampOf(w.home.x, w.home.y); }", A)
    ev("([n, camp]) => { const c = CREWVIEW.crew, w = CREWVIEW.whereIs(n); c.ground = c.ground.filter(q => q.item !== 'flint'); c.things = c.things.filter(q => q.id !== 'tcr'); const f = c.things.find(q => q.id === 'tfire'); f.until = 0; f.wood = 0; CREWVIEW.crew.sticks = {}; c.ground.push({ map: 'world', x: w.home.x + 3, y: w.home.y + 20, item: 'flintrock', by: 'ISLAND', flint: camp }); CREWVIEW.brain.sight = 80; }", [A, camp])
    sc = ev("(n) => CREWVIEW.botScores(n)", A); got = ev("(n) => CREWVIEW.botThink(n)", A)
    ok("the fire cold, no flint, a flint rock somewhere round camp: the hunt comes first (%s)" % sc, got == "hunt" and max(sc, key=lambda q: q["score"])["kind"] == "hunt", [sc, got])
    k = wait("() => CREWVIEW.botPack('%s').flintrock > 0" % A, 120);   # (the rock lies 50 to 60 out since the 21:59 call: a longer walk) ok("they come on it and keep it (after %s s)" % k, k is not None and not ev("() => CREWVIEW.crew.ground.some(g => g.item === 'flintrock')"), ev("(n) => CREWVIEW.botPack(n)", A))
    wait(idle, 90); got = ev("(n) => CREWVIEW.botThink(n)", A); k1 = wait("() => CREWVIEW.crew.things.find(c => c.id === 'tfire').until > Date.now()"); wait(idle, 30)
    after = ev("() => CREWVIEW.crew.ground.filter(g => g.item === 'flintrock').map(g => [g.flint, g.by])")
    ok("with the rock they light the fire; it is spent, and another turns up in that camp", got == "wood" and k1 is not None and not ev("(n) => CREWVIEW.botPack(n).flintrock", A) and after == [[camp, "ISLAND"]], [got, k1, after])
    # keen on fire, the fire burning, the tribe has no need: still out looking
    ev("([n, k]) => { (%s)(n, { fire: 3 }); CREWVIEW.brain.sight = 10; }" % ONLY, [A, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", A)
    ok("the keenest on fire hunt for the rock even with the fire burning (%s)" % sc, any(q["kind"] == "hunt" and q["score"] >= 1 for q in sc))
    ev("([n, k]) => { (%s)(n, { fire: 1 }); }" % ONLY, [A, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", A)
    ok("an ordinary one does not, while the fire burns (%s)" % sc, not any(q["kind"] == "hunt" and q["score"] >= 1 for q in sc))
    ev("([n, k]) => { (%s)(n, {}); const f = CREWVIEW.crew.things.find(q => q.id === 'tfire'); f.until = 0; f.wood = 0; CREWVIEW.crew.sticks = {}; }" % ONLY, [A, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", A)
    ok("the fire out and no flint: even one with no interest in fire helps look (%s)" % sc, [q["kind"] for q in sc if q["score"] >= 1] == ["hunt"])
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
