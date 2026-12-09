"""Computer players make trail torches (Tom, 2026-12-07): machete fetched and put back, a frond cut by the Tribe-minded dial, never the last; two or three each, spaced over the working area; lit at the fire. Light reaches 8."""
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
    GG = "(window.G || document.querySelector('#game').contentWindow.G)"
    ok("a fire and a lit trail torch light 8 tiles of the map (it was 5)", ev("() => %s.SURVIVOR_LIGHT.r" % GG) == 8)
    put = lambda n, thing: ev("([n, t]) => { const at = CREWVIEW.botSpot(n); if (t.item) CREWVIEW.crew.ground.push(Object.assign({ map: 'world', x: at.x, y: at.y }, t)); else CREWVIEW.crew.things.push(Object.assign({ map: 'world', x: at.x, y: at.y, holds: null, found: null }, t)); return [at.x, at.y]; }", [n, thing])
    put(A, {"id": "tfire", "kind": "firepit", "until": ev("() => Date.now() + 6 * 3600000"), "wood": 0, "score": 0}); mat = put(A, {"item": "machete", "by": "TRIBE"})
    torches = lambda: ev("() => CREWVIEW.crew.ground.filter(g => g.item === 'ttorch' || g.item === 'ttorch_l').map(g => [g.x, g.y, g.item, g.by])")
    mach = lambda: ev("() => CREWVIEW.crew.ground.filter(g => g.item === 'machete').map(g => [g.x, g.y])")
    fr = lambda n: ev("(n) => { const o = {}; CREWVIEW.botPalms(n).forEach(q => { const f = CREWVIEW.frondsOf(q[0] + ',' + q[1]); o[f] = (o[f] || 0) + 1; }); return o; }", n)
    canes = lambda: ev("() => Object.values(CREWVIEW.crew.bamboo || {}).reduce((a, q) => a + q[0], 0)")
    f0 = fr(A)
    # tribe-minded builder
    ev("([n, k]) => { (%s)(n, { build: 2, tribe: 3 }); }" % ONLY, [A, "x"]); sp = ev("(n) => CREWVIEW.torchSpot(n)", A); sc = ev("(n) => CREWVIEW.botScores(n)", A); got = ev("(n) => CREWVIEW.botThink(n)", A)
    seen = []
    for k in range(150):
        pg.wait_for_timeout(1000); t = ev("(n) => CREWVIEW.toolsOf(n).tools", A)
        if t and t.get("machete") and "held" not in seen: seen.append("held")
        if "held" in seen and mach() == [mat] and "back" not in seen: seen.append("back"); seen.append(len(torches()))
        if not ev("(n) => CREWVIEW.botJob(n)", A): break
    t1 = torches(); c = cast(A)
    ok("a builder sets about a trail torch (%s)" % sc, got == "torch", [got, sc])
    ok("the tribe's machete is fetched, used, and walked straight back before the torch is built (%s)" % seen, seen[:2] == ["held", "back"] and seen[2] == 0 and mach() == [mat], [seen, mach(), mat])
    ok("one frond from a palm that had all three, one cane (palms by fronds left: %s to %s)" % (f0, fr(A)), fr(A).get("2") == 1 and fr(A).get("3") == f0.get("3") - 1 and canes() == 1, [f0, fr(A), canes()])
    ok("it stands where the lattice said, built by them, and lit at the camp fire (after %d s)" % (k + 1), t1 == [[sp["x"], sp["y"], "ttorch_l", A]] and not any(c["pack"].get(q) for q in ("frond", "bamboo", "ttorch", "ttorch_l", "machete")), [t1, sp, c["pack"]])
    fire = ev("() => { const f = CREWVIEW.crew.things.find(c => c.id === 'tfire'); return [f.x, f.y]; }"); d1 = ((sp["x"] - fire[0]) ** 2 + (sp["y"] - fire[1]) ** 2) ** 0.5
    ok("spaced from the fire so their light just meets (%.1f tiles apart; light reaches 8)" % d1, 10.5 <= d1 <= 20, d1)
    # the second, then their share is done
    ev("([n, k]) => { (%s)(n, { build: 2, tribe: 3 }); }" % ONLY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); idle(A, 150); t2 = torches()
    far = min(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5 for a in t2 for b in t2 + [fire + ["", ""]] if a is not b) if len(t2) == 2 else 0
    ok("a second one, somewhere the first and the fire do not light (nearest light %.1f tiles off)" % far, got == "torch" and len(t2) == 2 and far >= 10.5 and all(max(abs(t[0] - c0["home"]["x"]), abs(t[1] - c0["home"]["y"])) <= 36 for t in t2 for c0 in [ev("(n) => CREWVIEW.whereIs(n)", A)]), [got, t2, far])
    ev("([n, k]) => { (%s)(n, { build: 2, tribe: 3 }); }" % ONLY, [A, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", A)
    ok("two is their share: no third (%s)" % sc, not any(q["kind"] == "torch" for q in sc))
    ev("([n, k]) => { (%s)(n, { build: 3, tribe: 3 }); }" % ONLY, [A, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", A)
    ok("with the Building dial at 3 the share is three", any(q["kind"] == "torch" for q in sc), sc)
    # fronds, by the Tribe-minded dial
    ev("(n) => { const t = Date.now(); CREWVIEW.botPalms(n).forEach(q => { const k = q[0] + ',' + q[1], o = (CREWVIEW.crew.palms || (CREWVIEW.crew.palms = {}))[k] || [0, 0]; CREWVIEW.crew.palms[k] = [o[0], o[1], 1, t, 0]; }); }", A); ev("(n) => { const t = Date.now(); CREWVIEW.botPalms(n).forEach(q => { const k = q[0] + ',' + q[1], o = CREWVIEW.crew.palms[k] || [0, 0]; CREWVIEW.crew.palms[k] = [o[0], o[1], 1, t, 0]; }); }", B2)
    sc = ev("(n) => CREWVIEW.botScores(n)", A); ok("every palm down to two fronds: the tribe-minded will not cut", not any(q["kind"] == "torch" for q in sc), sc)
    ev("([n, k]) => { (%s)(n, { build: 3, tribe: 0 }); }" % ONLY, [B2, "x"]); ev("(n) => { CREWVIEW.crew.season.cast.forEach(c => { if (c.name !== n) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.crew.bamboo = {}; }", B2)   # the rest of the tribe stands still and the stands are whole: a stand holds three canes now (2026-12-08), and a tribemate cutting for a building could empty the one this torch needs
    got = ev("(n) => CREWVIEW.botThink(n)", B2); idle(B2, 150)
    ok("one who is not tribe-minded takes a palm down to one frond for theirs", got == "torch" and fr(B2).get("1") == 1 and len(torches()) == 3, [got, fr(B2), len(torches())])
    ev("(n) => { const t = Date.now(); CREWVIEW.botPalms(n).forEach(q => { const k = q[0] + ',' + q[1], o = CREWVIEW.crew.palms[k] || [0, 0]; CREWVIEW.crew.palms[k] = [o[0], o[1], 2, t, 0]; }); }", A); ev("(n) => { const t = Date.now(); CREWVIEW.botPalms(n).forEach(q => { const k = q[0] + ',' + q[1], o = CREWVIEW.crew.palms[k] || [0, 0]; CREWVIEW.crew.palms[k] = [o[0], o[1], 2, t, 0]; }); }", B2)
    ev("([n, k]) => { (%s)(n, { build: 3, tribe: 0 }); }" % ONLY, [B2, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", B2)
    ok("every palm on its last frond: nobody cuts, ever", not any(q["kind"] == "torch" for q in sc) and not ev("(n) => CREWVIEW.botPalms(n).some(q => (CREWVIEW.crew.palms[q[0] + ',' + q[1]] || [])[4])", A), sc)
    # an unlit torch is lit when the fire burns
    ev("() => { CREWVIEW.crew.ground.forEach(g => { if (g.item === 'ttorch_l') g.item = 'ttorch'; }); }"); n0 = sum(1 for t in torches() if t[2] == "ttorch")
    ev("([n, k]) => { (%s)(n, { fire: 2 }); }" % ONLY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); idle(A, 60)
    ok("torches gone dark and the fire burning: one who minds the fire carries one to it and plants it lit again", got == "relight" and sum(1 for t in torches() if t[2] == "ttorch") == n0 - 1 and len(torches()) == 3, [got, torches()])
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
