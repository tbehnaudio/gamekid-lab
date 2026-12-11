"""Computer players build and repair everything (Tom, 2026-12-10, 12:40: "Teach the computer players to build and repair. because they're
supposed to be able to do everything that a normal non computer player can do."). Bamboo from the stands; twine and fronds with the tribe's
machete, walked straight back; a heap after Break is filled like any site; a roof goes up on a platform; the bench takes half from each;
a new trap is started in the shallows, close to shore; the platform is laid three wide."""
import sys; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    A = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0][0]["who"]
    ev("([n, k]) => (%s)(n, { build: 3 })" % ONLY, [A, "x"])
    T = lambda i: ev("(i) => { const c = CREWVIEW.crew.things.find(q => q.id === i); return c ? { kind: c.kind, got: c.got, up: c.up ? { makes: c.up.makes, got: c.up.got } : null, wear: c.wear } : null; }", i)
    def run(secs=200):
        for k in range(secs):
            pg.wait_for_timeout(1000)
            if not ev("(n) => CREWVIEW.botJob(n)", A): return k + 1
        return None
    def clear():
        ev("() => { CREWVIEW.crew.things = CREWVIEW.crew.things.filter(c => !/^t[a-z]/.test(c.id)); }")
    # a fire pit, lit, so the ring and the fire do not call (the firepit counts as built)
    ev("(n) => { const w = CREWVIEW.whereIs(n); (CREWVIEW.crew.ground = CREWVIEW.crew.ground || []).push({ map: 'world', x: w.home.x + 1, y: w.home.y + 2, item: 'machete', by: 'TRIBE' }); }", A)   # the tribe's machete, by camp
    ev("(n) => { const at = CREWVIEW.botSpot(n); CREWVIEW.crew.things.push({ id: 'tpit', kind: 'firepit', map: 'world', x: at.x, y: at.y + 3, holds: null, found: null, until: Date.now() + 6 * 3600000, wood: 0, food: [] }); }", A)
    # 1. a heap after Break: a chair broken, 2 bamboo short
    ev("(n) => { const at = CREWVIEW.botSpot(n); CREWVIEW.crew.things.push({ id: 'theap', kind: 'site', makes: 'chair', heap: true, map: 'world', x: at.x, y: at.y, need: { bamboo: 3 }, got: { bamboo: 1 }, holds: null, found: null, by: 'BREAK' }); }", A)
    got = ev("(n) => CREWVIEW.botThink(n)", A); k = run()
    ok("a heap after Break: a builder fills it, and it is a chair again (after %s s)" % k, got == "build" and (T("theap") or {}).get("kind") == "chair", [got, T("theap")])
    # 2. a platform, three wide, short 4 fronds: the machete, fronds, the machete back
    ev("(n) => { const at = CREWVIEW.botSpot(n), C = CREWVIEW.crew; C.things.push({ id: 'tplat', kind: 'site', makes: 'platform', map: 'world', x: at.x, y: at.y, need: { bamboo: 20, frond: 30 }, got: { bamboo: 20, frond: 26 }, holds: null, found: null, by: n }); [1, 2].forEach(i => C.things.push({ id: 'tplat' + 'r' + (i > 1 ? i : ''), map: 'world', x: at.x + i, y: at.y, kind: 'siteend', of: 'tplat', n: i, holds: null, found: null })); }", A)
    got = ev("(n) => CREWVIEW.botThink(n)", A); k = run(); pk = ev("(n) => CREWVIEW.botPack(n)", A)
    parts = ev("() => CREWVIEW.crew.things.filter(c => c.of === 'tplat').map(c => c.kind)")
    ok("a platform short of fronds: cut with the machete, carried in, built, all three tiles (after %s s)" % k, got == "build" and (T("tplat") or {}).get("kind") == "platform" and parts == ["platform", "platform"], [got, T("tplat"), parts])
    ok("and the machete went back", not pk.get("machete") and ev("() => (CREWVIEW.crew.ground || []).some(g => g.item === 'machete') || CREWVIEW.crew.things.some(c => (c.slots || []).some(s => s && s[0] === 'machete') || (c.spots || []).includes('machete'))"), pk)
    # 3. the roof goes up on it, short 3 twine
    ev("() => { const c = CREWVIEW.crew.things.find(q => q.id === 'tplat'); c.up = { makes: 'shelter', need: { bamboo: 20, frond: 60, twine: 30 }, got: { bamboo: 20, frond: 60, twine: 27 }, by: 'x' }; }")
    got = ev("(n) => CREWVIEW.botThink(n)", A); k = run(); t = T("tplat")
    ok("a roof going up, short of twine: twine cut, the roof is on, its wear starts at none (after %s s)" % k, got == "build" and t and t["kind"] == "shelter" and not t["up"] and t["wear"] and t["wear"]["v"] == 0, [got, t])
    # 4. the bench: one player gives no more than half
    ev("(n) => { const at = CREWVIEW.botSpot(n); const C = CREWVIEW.crew; C.things.push({ id: 'tbench', kind: 'site', makes: 'bench', map: 'world', x: at.x, y: at.y, need: Object.assign({}, window.SURVIVOR_CATALOG.BUILDS.bench.needs), got: {}, holds: null, found: null, by: n }); C.things.push({ id: 'tbenchr', map: 'world', x: at.x + 1, y: at.y, kind: 'siteend', of: 'tbench', n: 1, holds: null, found: null }); }", A)
    need = ev("() => window.SURVIVOR_CATALOG.BUILDS.bench.needs")
    for i in range(12):
        if ev("(n) => CREWVIEW.botThink(n)", A) != "build": break
        run()
    t = T("tbench"); half = {k2: -(-v // 2) for k2, v in need.items()}
    ok("the bench: one player alone puts in half of each and no more (%s of %s)" % (t and t["got"], need), t and t["kind"] == "site" and all((t["got"] or {}).get(k2, 0) == half[k2] for k2 in half if k2 in ("bamboo", "twine", "frond")), t)
    # 5. a new trap: started in the shallows, close to shore
    c = ev("(n) => { const c = CREWVIEW.botPlace(n, 'trap'); return c && [c.x, c.y, c.kind, c.makes]; }", A)
    tile = ev("([x, y]) => { const G = document.querySelector('#game') ? document.querySelector('#game').contentWindow.G : window.G; return G.islandGround(x, y); }", c[:2]) if c else None
    ok("a new trap is marked out in the shallows (%s, ground %s)" % (c, tile), c and c[2] == "site" and c[3] == "trap" and tile not in ("s", "g", "e", "p"), [c, tile])
    # 6. a new platform: three tiles wide on clear ground
    c = ev("(n) => { const c = CREWVIEW.botPlace(n, 'platform'); return c && [c.id, CREWVIEW.crew.things.filter(q => q.of === c.id).length]; }", A)
    ok("a new platform is marked out three wide", c and c[1] == 2, c)
    ok("the list they build from runs on to the platform, bench, trap, walls, roof, big fire and raft (the drying rack dropped, 2026-12-11)", ev("() => window.SURVIVOR_CATALOG.BOTS.brain.want.slice(-7)") == ["platform", "bench", "trap", "walls", "shelter", "bigfire", "raft"])
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
