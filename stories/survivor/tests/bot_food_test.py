"""Computer players and food, by the game's own steps (Tom, 2026-12-07: "computer players do everything a real player can").
A coconut is opened before it is eaten: six bashes on a rock, or the tribe's machete at once, whichever is quicker, and the machete
stays where it lay. A grub or a fish goes in the pot when the fire and the pot allow (worth 2), else it is eaten raw (worth 1).
Fishing needs the tribe's spear; it is walked straight back. Bamboo: the machete is fetched when it saves time, and walked back."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:400] if d != "" else ""), flush=True)
    if not good: fails.append(name)
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); window.SURVIVOR_CATALOG.BOTS.body.torchRegular = window.SURVIVOR_CATALOG.BOTS.body.torchCasual; Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; }"
HUNGRY = "(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.v = 0; c.bot.t = Date.now(); c.bot.next = 0; }"
STRIP = "(id) => { const C = CREWVIEW.crew; C.ground = (C.ground || []).filter(g => g.item !== id); C.things.forEach(c => { if (Array.isArray(c.slots)) c.slots = c.slots.filter(q => !q || q[0] !== id); if (Array.isArray(c.spots)) c.spots = c.spots.filter(k => k !== id); }); }"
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
    t0 = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0]; A, B2, C3 = t0[0]["who"], t0[1]["who"], t0[2]["who"]
    G = "(window.G || document.querySelector('#game').contentWindow.G)"
    def idle(n, secs=90):
        for k in range(secs):
            pg.wait_for_timeout(1000)
            if not ev("(n) => CREWVIEW.botJob(n)", n): return k + 1
        return None
    cast = lambda n: ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); return { deeds: c.deeds || {}, pack: CREWVIEW.botPack(n), belly: CREWVIEW.bots().find(q => q.who === n).belly, opened: c.bot.opened || null }; }", n)
    lying = lambda id: ev("(id) => (CREWVIEW.crew.ground || []).filter(g => g.item === id).map(g => [g.x, g.y])", id)
    land = ev("(n) => CREWVIEW.botLand2(n)", A)
    ok("the camp's survey has rocks to bash on and shore to fish from", land and land["stones"] > 0 and land["shore"] > 0, land)
    ev("(n) => { const w = CREWVIEW.whereIs(n), G = %s, camp = G.survivorCampOf(w.home.x, w.home.y), d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); CREWVIEW.crew.rocks = CREWVIEW.crew.rocks || {}; G.survivorLiveRocks(camp).forEach(k => { CREWVIEW.crew.rocks[k] = day; }); G.SURVIVOR_FOOD.grub.cook = 0.2; G.SURVIVOR_FOOD.fish.cook = 0.2; }" % G, A)   # every grub rock turned for today; a find cooks in 12 seconds here
    for t in ["machete", "fishgear"]: ev(STRIP, t)
    ev("() => { CREWVIEW.crew.things.forEach(c => { if (Array.isArray(c.slots)) c.slots = c.slots.filter(q => !q || q[0] !== 'rice'); }); }")   # no rice: nothing to cook in place of a coconut

    # 1. A COCONUT OPENED ON A ROCK: no machete anywhere
    ev("([n, k]) => { (%s)(n, { food: 1, tribe: 0 }); (%s)(n); }" % (ONLY, HUNGRY), [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); took = idle(A); c = cast(A)
    ok("hungry, no machete: off to a palm", got == "palm", got)
    ok("the coconut is bashed open on a rock and eaten: belly LOW (1) (after %s s)" % took, c["opened"] == "rock" and c["belly"] == 1, c)
    ok("not tribe-minded: the second coconut stays whole in the pack", c["pack"].get("coconut") == 1, c["pack"])

    # 2. THE MACHETE AT HAND: opened at once, and it stays where it lay
    at = ev("(n) => { const w = CREWVIEW.whereIs(n); CREWVIEW.crew.ground.push({ map: 'world', x: w.x, y: w.y, item: 'machete', by: 'TRIBE' }); return [w.x, w.y]; }", A)
    ev("([n, k]) => { (%s)(n); CREWVIEW.crew.season.cast.find(q => q.name === n).bot.opened = null; }" % HUNGRY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); idle(A); c = cast(A)
    ok("hungry with a whole coconut in the pack: they eat from it", got == "eat", got)
    ok("the machete was nearer than a rock: opened with it, eaten, none left", c["opened"] == "machete" and c["belly"] == 1 and not c["pack"].get("coconut"), c)
    ok("the machete is where it lay, not in their pack", lying("machete") == [at] and not c["pack"].get("machete"), [lying("machete"), at, c["pack"]])

    # 3. A GRUB COOKED: the fire burns, the pot lies by camp
    spot = ev("(n) => { const s = CREWVIEW.botSpot(n); CREWVIEW.crew.things.push({ id: 'tfire', map: 'world', x: s.x, y: s.y, kind: 'firepit', until: Date.now() + 5 * 3600000, wood: 0, score: 0, holds: null, found: null }); return [s.x, s.y]; }", A)
    ev("(n) => { const s = CREWVIEW.botSpot(n); CREWVIEW.crew.ground.push({ map: 'world', x: s.x, y: s.y, item: 'pot', by: 'TRIBE' }); }", A)
    FIRE = "() => { const f = CREWVIEW.crew.things.find(c => c.id === 'tfire'); return { pot: !!f.pot, food: (f.food || []).length, batch: !!f.batch }; }"
    ev("([n, k]) => { (%s)(n); CREWVIEW.crew.season.cast.find(q => q.name === n).bot.pack = { grub: 1 }; }" % HUNGRY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A)
    seen = None
    for k in range(90):
        pg.wait_for_timeout(1000)
        if ev(FIRE)["batch"] and not seen: seen = ev(FIRE)
        if not ev("(n) => CREWVIEW.botJob(n)", A): break
    c = cast(A)
    ok("a grub in the pack and the fire burning: the pot fetched, put on the fire, the grub cooked (%s)" % seen, seen == {"pot": True, "food": 1, "batch": True}, seen)
    ok("eaten cooked: belly FULL (2), the pot left on the fire, nothing in the pack", c["belly"] == 2 and ev(FIRE) == {"pot": True, "food": 0, "batch": False} and not c["pack"].get("grub") and not c["pack"].get("pot"), [c, ev(FIRE)])

    # 4. A GRUB RAW: the fire out
    ev("() => { CREWVIEW.crew.things.find(c => c.id === 'tfire').until = 0; }")
    ev("([n, k]) => { (%s)(n); CREWVIEW.crew.season.cast.find(q => q.name === n).bot.pack = { grub: 1 }; }" % HUNGRY, [A, "x"]); ev("(n) => CREWVIEW.botThink(n)", A); idle(A); c = cast(A)
    ok("the fire out: the grub is eaten raw, belly LOW (1)", c["belly"] == 1 and not c["pack"].get("grub") and ev(FIRE)["food"] == 0, [c, ev(FIRE)])

    # 5. FISHING: the tribe's spear, a shadow, a fish, the spear back, the fish cooked
    ev("() => { CREWVIEW.crew.things.find(c => c.id === 'tfire').until = Date.now() + 5 * 3600000; }")
    sp = ev("(n) => { const s = CREWVIEW.botSpot(n); CREWVIEW.crew.ground.push({ map: 'world', x: s.x, y: s.y, item: 'fishgear', by: 'TRIBE' }); return [s.x, s.y]; }", B2)
    ev("() => { const G = %s; G.SURVIVOR_FISH.gap = [2, 4]; CREWVIEW.botsCfg.fishHit = 1; }" % G)
    ev("([n, k]) => { (%s)(n, { food: 3, tribe: 1 }); (%s)(n); CREWVIEW.crew.season.cast.find(q => q.name === n).bot.pack = {}; }" % (ONLY, HUNGRY), [B2, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", B2)
    held, shore = False, False
    for k in range(120):
        pg.wait_for_timeout(1000)
        pk = ev("(n) => CREWVIEW.botPack(n)", B2); j = ev("(n) => CREWVIEW.botJob(n)", B2)
        if pk.get("fishgear"): held = True
        if j and j["kind"] == "fish" and j["stage"] == "work" and pk.get("fishgear"):
            w = ev("(n) => CREWVIEW.whereIs(n)", B2); shore = shore or any(ev("([x, y]) => { const t = CREWVIEW.tiles(x, y, x, y)[0][0][0]; return typeof t === 'string' && ['w', 'v', 'vs', 'vw', 've', 'L', 'W', 'K', 'R'].includes(t.split('~')[0]); }", [w["x"] + i, w["y"] + jj]) for i, jj in [[1, 0], [-1, 0], [0, 1], [0, -1]])
        if not j: break
    c = cast(B2)
    ok("hungry, Food 3, the tribe has a spear: they go fishing", got == "fish", got)
    ok("the spear is carried to the water's edge and thrown from there", held and shore, [held, shore])
    ok("a fish, cooked and eaten: belly FULL (2), counted as food found (after %d s)" % (k + 1), c["belly"] == 2 and c["deeds"].get("food", 0) >= 1 and not c["pack"].get("fish"), c)
    ok("the spear is back where it lay", lying("fishgear") == [sp] and not c["pack"].get("fishgear"), [lying("fishgear"), sp])

    # 6. THE MACHETE ON BAMBOO: lying by the stand, it is fetched, used and walked back
    ev(STRIP, "machete"); L = ev("(n) => CREWVIEW.botLand2(n)", C3)
    ok("there is a bamboo stand in reach, with room beside it", L["cane"] and L["beside"], L)
    ev("(at) => { CREWVIEW.crew.ground.push({ map: 'world', x: at[0], y: at[1], item: 'machete', by: 'TRIBE' }); }", L["beside"])
    ev("([n, k]) => { (%s)(n, { build: 3, tribe: 1 }); CREWVIEW.crew.season.cast.find(q => q.name === n).bot.torches = 3; }" % ONLY, [C3, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", C3)   # its trail torches already made
    held = False
    for k in range(120):
        pg.wait_for_timeout(1000)
        if ev("(n) => CREWVIEW.botPack(n)", C3).get("machete"): held = True
        if not ev("(n) => CREWVIEW.botJob(n)", C3): break
    site = ev("(n) => CREWVIEW.crew.things.filter(c => c.by === n).map(c => ({ kind: c.kind, got: c.got || null }))", C3)
    ok("Building 3: they set about building", got == "build", got)
    ok("the machete is fetched for the canes", held, held)
    ok("it is back where it lay, and the bamboo went into the build (%s)" % site, lying("machete") == [L["beside"]] and not cast(C3)["pack"].get("machete") and any(s["kind"] == "woodrack" or (s["got"] or {}).get("bamboo") for s in site), [lying("machete"), site])
    pg.screenshot(path="/home/claude/shots/bot_food.png")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
