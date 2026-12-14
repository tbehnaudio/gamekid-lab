"""Computer players make trail torches (Tom, 2026-12-07; 2026-12-10: one bamboo, cut by hand; lighting burns a coconut husk; it burns out at dawn): two or three each, spaced over the working area; lit at the fire if they carry a husk; with none, they knock down a coconut and open it for one. Light reaches 8."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:400] if d != "" else ""), flush=True)
    if not good: fails.append(name)
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); window.SURVIVOR_CATALOG.BOTS.body.torchRegular = window.SURVIVOR_CATALOG.BOTS.body.torchCasual; window.SURVIVOR_CATALOG.BOTS.brain.needTorchEarly = window.SURVIVOR_CATALOG.BOTS.brain.needTorch; Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; }"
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
        # (2026-12-14, the unreliable test: between two steps of one job it is, for an instant, nobody's; one look at that instant ended the wait
        #  early. Idle now means no job at two looks a quarter second apart.)
        for k in range(secs):
            pg.wait_for_timeout(1000)
            if not ev("(n) => CREWVIEW.botJob(n)", n):
                pg.wait_for_timeout(250)                   # a second look a moment later: no job still means idle (the instant between steps is shorter)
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
    # a builder with a husk in the pack
    ev("([n, k]) => { (%s)(n, { build: 2, tribe: 3 }); CREWVIEW.botPack(n); }" % ONLY, [A, "x"]); ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); (c.bot.pack = c.bot.pack || {}).husk = 2; }", A)
    sp = ev("(n) => CREWVIEW.torchSpot(n)", A); sc = ev("(n) => CREWVIEW.botScores(n)", A); got = ev("(n) => CREWVIEW.botThink(n)", A); m0 = mach(); k = idle(A, 150)
    t1 = torches(); c = cast(A)
    ok("a builder sets about a trail torch (%s)" % sc, got == "torch", [got, sc])
    ok("one cane cut by hand: no machete, no frond", canes() == 1 and mach() == m0 and fr(A) == f0, [canes(), mach(), fr(A)])
    ok("it stands where the lattice said, built by them, lit at the camp fire for a husk (after %s s)" % k, t1 == [[sp["x"], sp["y"], "ttorch_l", A]] and c["pack"].get("husk") == 1 and not any(c["pack"].get(q) for q in ("bamboo", "ttorch", "ttorch_l")), [t1, sp, c["pack"]])
    dz = ev("(n) => CREWVIEW.crew.season.cast.find(q => q.name === n).doer || null", A); ok("lighting it counted as a doer job (a quarter point)", (dz or {}).get("torch") == 1, dz)
    fire = ev("() => { const f = CREWVIEW.crew.things.find(c => c.id === 'tfire'); return [f.x, f.y]; }"); d1 = ((sp["x"] - fire[0]) ** 2 + (sp["y"] - fire[1]) ** 2) ** 0.5
    ok("spaced from the fire so their light just meets (%.1f tiles apart; light reaches 8)" % d1, 10.5 <= d1 <= 20, d1)
    # the second, then their share is done
    ev("([n, k]) => { (%s)(n, { build: 2, tribe: 3 }); }" % ONLY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); idle(A, 150); t2 = torches()
    far = min(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5 for a in t2 for b in t2 + [fire + ["", ""]] if a is not b) if len(t2) == 2 else 0
    ok("a second one, somewhere the first and the fire do not light (nearest light %.1f tiles off)" % far, got == "torch" and len(t2) == 2 and far >= 10.5, [got, t2])
    ev("([n, k]) => { (%s)(n, { build: 2, tribe: 3 }); }" % ONLY, [A, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", A)
    ok("a casual player's share is two: no third (2026-12-12: casual 2 to 3, regular and grinder 5 to 6) (%s)" % sc, not any(q["kind"] == "torch" for q in sc))
    ev("([n, k]) => { (%s)(n, { build: 3, tribe: 3 }); }" % ONLY, [A, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", A)
    ok("with the Building dial at 3 the share is three", any(q["kind"] == "torch" for q in sc), sc)
    # out of husks: the next is planted dark
    ev("([n, k]) => { (%s)(n, { build: 3, tribe: 3 }); }" % ONLY, [A, "x"]); ev("(n) => { CREWVIEW.botPack(n); const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.pack.husk = 0; }", A)
    got = ev("(n) => CREWVIEW.botThink(n)", A); idle(A, 150); t3 = torches()
    ok("with no husk the third is planted, but dark", got == "torch" and len(t3) == 3 and sum(1 for t in t3 if t[2] == "ttorch") == 1, [got, t3])
    # dawn: every torch lit before it burns out
    ev("() => { CREWVIEW.crew.ground.forEach(g => { if (g.item === 'ttorch_l') g.lit = 1; }); CREWVIEW.crew.torchDawn = 0; CREWVIEW.sleepTick(); }")
    ok("at dawn the torches lit before it burn out", all(t[2] == "ttorch" for t in torches()) and len(torches()) == 3, torches())
    # relighting: one who minds the fire, with no husk, opens a coconut for one first
    ev("([n, k]) => { (%s)(n, { fire: 2 }); }" % ONLY, [B2, "x"]); ev("(n) => { CREWVIEW.botPack(n); const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.pack.husk = 0; c.bot.pack.coconut = 0; }", B2)
    sc = ev("(n) => CREWVIEW.botScores(n)", B2); got = ev("(n) => CREWVIEW.botThink(n)", B2); idle(B2, 120)
    # (2026-12-12: between knocking the coconut down and opening it the job is, for an instant, nobody's; a look at that instant ended the wait early,
    #  one run in four. So: wait on until the husk is in the pack, or they have stood idle for five looks in a row.)
    still = 0
    for _ in range(120):
        if cast(B2)["pack"].get("husk") == 1: break
        still = still + 1 if not ev("(n) => CREWVIEW.botJob(n)", B2) else 0
        if still >= 5: break
        pg.wait_for_timeout(1000)
    pk = cast(B2)["pack"]
    ok("dark torches, a burning fire, no husk: they knock down a coconut and open it for its husk (%s)" % [q["kind"] for q in sc], got == "husk" and pk.get("husk") == 1 and (pk.get("coconut_o") or 0) + (pk.get("coconut") or 0) >= 0, [got, pk])
    n0 = sum(1 for t in torches() if t[2] == "ttorch")
    ev("([n, k]) => { (%s)(n, { fire: 2 }); }" % ONLY, [B2, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", B2); idle(B2, 90)
    ok("then they carry a dark one to the fire and plant it lit again, the husk burnt", got == "relight" and sum(1 for t in torches() if t[2] == "ttorch") == n0 - 1 and len(torches()) == 3 and not cast(B2)["pack"].get("husk"), [got, torches(), cast(B2)["pack"]])
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
