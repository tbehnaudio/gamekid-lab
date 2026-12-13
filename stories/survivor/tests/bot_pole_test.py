"""Computer players make a bamboo pole and fish with it (2026-12-09): with no spear in the tribe, those keen on food fetch the machete, cut
two canes, strip twine from the beach hibiscus, walk the machete back, make the pole, and fish with it when hungry."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:400] if d != "" else ""), flush=True)
    if not good: fails.append(name)
CLOCK = """(() => { const RD = Date; if (window === window.top) window.__vt = RD.now();
  function VD(...a) { if (!new.target) return new RD(window.top.__vt).toString(); return a.length ? new RD(...a) : new RD(window.top.__vt); }
  VD.now = () => window.top.__vt; VD.UTC = RD.UTC; VD.parse = RD.parse; VD.prototype = RD.prototype; window.Date = VD; })();"""
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; }"
HUNGRY = "(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.v = 0; c.bot.t = Date.now(); c.bot.next = 0; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); cx.add_init_script(CLOCK); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.crew.ground = (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock'); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    ev("() => { const G = document.querySelector('#game').contentWindow.G, st = (CREWVIEW.crew.stones = CREWVIEW.crew.stones || {}), t = Date.now(); G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { const c = G.islandBeach(q.name); for (let y = c.y - 75; y <= c.y + 75; y++) for (let x = c.x - 75; x <= c.x + 75; x++) { const g = G.islandGround(x, y); if (g === 'z' || g === 'zg') st[x + ',' + y] = [1, t]; } }); }")   # no loose stones left: this test is not about ringing a fire pit (2026-12-09)
    t0 = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0]; A, B2 = t0[0]["who"], t0[1]["who"]
    def run(ms): ev("(ms) => CREWVIEW.simRun(ms)", ms); pg.wait_for_timeout(150)
    cast = lambda n: ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); return { deeds: c.deeds || {}, pack: CREWVIEW.botPack(n), belly: CREWVIEW.bots().find(q => q.who === n).belly }; }", n)
    lying = lambda it: ev("(it) => (CREWVIEW.crew.ground || []).filter(g => g.item === it).length", it)
    ev("(n) => { const G = document.querySelector('#game').contentWindow.G, w = CREWVIEW.whereIs(n), camp = G.survivorCampOf(w.home.x, w.home.y), d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); CREWVIEW.crew.rocks = CREWVIEW.crew.rocks || {}; G.survivorLiveRocks(camp).forEach(k => { CREWVIEW.crew.rocks[k] = day; }); }", A)
    ev("(n) => { const at = CREWVIEW.botSpot(n); CREWVIEW.crew.ground.push({ map: 'world', x: at.x, y: at.y, item: 'machete', by: 'TRIBE' }); }", A)
    mach0 = lying("machete"); ok("the tribe has a machete and no spear", mach0 >= 1 and lying("fishgear") == 0, [mach0, lying("fishgear")])
    ev(ONLY, [A, {"food": 1}][0:1] + [{"food": 1}]) if False else ev("([n, on]) => (" + ONLY + ")(n, on)", [A, {"food": 1}])
    seen = set()
    for k in range(30):
        run(60000); j = ev("(n) => CREWVIEW.botJob(n)", A)
        if j: seen.add(j["kind"])
    ok("Food 1: no pole is made (it is for those who care most about food)", "pole" not in seen and not cast(A)["pack"].get("pole"), [sorted(seen), cast(A)["pack"]])
    ev("([n, on]) => (" + ONLY + ")(n, on)", [A, {"food": 3}])
    seen = set(); held = False; twine0 = ev("() => Object.keys(CREWVIEW.crew.vau || {}).length")
    for k in range(2500):
        ev("(ms) => CREWVIEW.simRun(ms)", 3000); j = ev("(n) => CREWVIEW.botJob(n)", A); c = cast(A)
        if j: seen.add(j["kind"])
        if c["pack"].get("machete"): held = True
        if c["pack"].get("pole"): break
    c = cast(A); ok("Food 3 and no spear: they make a pole (the machete fetched on the way)", "pole" in seen and c["pack"].get("pole") == 1 and held, [sorted(seen), c["pack"]])
    ok("what it took is spent: no bamboo or twine left over from it", not c["pack"].get("bamboo") and not c["pack"].get("twine"), c["pack"])
    v = ev("() => Object.values(CREWVIEW.crew.vau || {}).reduce((a, q) => a + q[0], 0)"); ok("three strips of bark are gone from the camp's beach hibiscus", v == 3, v)
    for k in range(20):
        if not cast(A)["pack"].get("machete"): break
        run(30000)
    ok("the machete is back on the ground", lying("machete") == mach0 and not cast(A)["pack"].get("machete"), [lying("machete"), cast(A)["pack"]])
    ok("making it counts as building", cast(A)["deeds"].get("build", 0) >= 1, cast(A)["deeds"])
    ev("() => { const C = window.SURVIVOR_CATALOG; C.TUNE.pole.wait = [20, 40]; C.TUNE.pole.quick = [20, 40]; CREWVIEW.botsCfg.poleHit = 1; }")
    ev("(n) => { const p = CREWVIEW.crew.palms = CREWVIEW.crew.palms || {}; const G = document.querySelector('#game').contentWindow.G; }", A)
    ev(HUNGRY, A); seen = set(); fished = False
    for k in range(240):
        run(15000); j = ev("(n) => CREWVIEW.botJob(n)", A); c = cast(A)
        if j: seen.add(j["kind"])
        if "polefish" in seen and c["belly"] >= 1 and not j: break
    c = cast(A); ok("hungry, with the pole: they fish with it", "polefish" in seen, sorted(seen))
    ok("the fish is eaten and counted as food found; the pole stays in their pack", c["belly"] >= 1 and c["deeds"].get("food", 0) >= 1 and c["pack"].get("pole") == 1 and not c["pack"].get("fish"), c)
    # THE RAFT, AS A PLAYER RIDES IT (2026-12-13, 07:09 and 09:22): backpack set down first, paddled out to the dark deep, fished, paddled back
    rf = ev("""(n) => { const w = CREWVIEW.whereIs(n), SH = ['w', 'v', 'vs', 'vw', 've'], G = document.querySelector('#game').contentWindow.G; window.SURVIVOR_CATALOG.TUNE.shoal.fish = 0; window.SURVIVOR_CATALOG.TUNE.raft.botStep = 20;
      for (let r = 1; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = w.home.x + dx, y = w.home.y + dy; if (SH.includes(String(G.islandGround(x, y))) && [[0,1],[0,-1],[1,0],[-1,0]].some(([i, j]) => 'sg'.includes(String(G.islandGround(x + i, y + j))))) { CREWVIEW.crew.things.push({ id: 'traft', kind: 'raft', map: 'world', x, y, holds: null, found: null, by: n }); return [x, y]; } } return null; }""", A)
    ev(HUNGRY, A); deep = False; packOff = False; rode = False; f0 = cast(A)["deeds"].get("food", 0)
    for k in range(900):
        ev("(ms) => CREWVIEW.simRun(ms)", 400); st = ev("""(n) => { const G = document.querySelector('#game').contentWindow.G, c = CREWVIEW.crew.things.find(q => q.id === 'traft'), p = CREWVIEW.people.find(q => q.who === n); return { rider: c.rider, at: [c.x, c.y], g: String(G.islandGround(c.x, c.y)), packAt: p.packAt || null, on: p.x === c.x && p.y === c.y }; }""", A)
        if st["rider"] == A and st["on"]:
            rode = True; packOff = packOff or st["packAt"] is not None
            if st["g"] == "W": deep = True
        if rode and deep and not st["rider"] and st["at"] == rf: break
    st2 = ev("(n) => { const p = CREWVIEW.people.find(q => q.who === n); return [p.packAt || null, p.pack !== false]; }", A)
    ok("on the raft: backpack set down first, paddled out over the dark deep (%s)" % st, rode and packOff and deep, [rf, st])
    ok("then paddled back to where it boarded, off the raft, backpack on again (%s, %s)" % (st["at"], st2), st["at"] == rf and not st["rider"] and st2 == [None, True], [rf, st, st2])
    ok("no page errors", not errs, errs); print("FAILS:", fails); b.close()
