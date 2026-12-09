"""Computer players make a twine net and cast it, two together (2026-12-09). First:: with no spear in the tribe, those keen on food fetch the machete, cut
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
    ev("([n, m, on]) => { (" + ONLY + ")(n, on); const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.pack = c.bot.pack || {}; c.bot.pack.twine = 28; c.bot.pack.pole = 1; const v = CREWVIEW.crew.vau; Object.keys(v).forEach(k => { v[k] = [0, 0]; }); }", [A, B2, {"food": 3}])
    seen = set()
    for k in range(2500):
        ev("(ms) => CREWVIEW.simRun(ms)", 3000); j = ev("(n) => CREWVIEW.botJob(n)", A); c = cast(A)
        if j: seen.add(j["kind"])
        if c["pack"].get("net"): break
    c = cast(A); ok("with a pole, no net in the tribe and 28 twine: they strip more and make the net", "net" in seen and c["pack"].get("net") == 1 and (c["pack"].get("twine") or 0) < 30, [sorted(seen), c["pack"]])
    for k in range(40):
        if not cast(A)["pack"].get("machete"): break
        ev("(ms) => CREWVIEW.simRun(ms)", 30000)
    ok("the machete is back on the ground", lying("machete") == mach0, lying("machete"))
    ev("() => { CREWVIEW.botsCfg.poleHit = 1; }"); ev(HUNGRY, A); seen = set(); helped = False
    for k in range(1500):
        ev("(ms) => CREWVIEW.simRun(ms)", 3000); j = ev("(n) => CREWVIEW.botJob(n)", A); jm = [ev("(n) => CREWVIEW.botJob(n)", q["who"]) for q in t0[1:]]
        if j: seen.add(j["kind"])
        if any(x and x["kind"] == "nethelp" for x in jm): helped = True
        if "netfish" in seen and not j and cast(A)["belly"] >= 1: break
    c = cast(A); nets = ev("() => CREWVIEW.crew.shoals || {}")
    ok("hungry, with the net: they cast it, and one of the tribe comes to the shore to help", "netfish" in seen and helped, [sorted(seen), helped])
    ok("the fish came off a shoal by the camp", any(2 <= v[1] <= 6 for v in nets.values()), nets)
    ok("the caster eats; the fish went to the two of them", c["belly"] >= 1 and c["deeds"].get("food", 0) >= 1, c)
    ok("no page errors", not errs, errs); print("FAILS:", fails); b.close()
