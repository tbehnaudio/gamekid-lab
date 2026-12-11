"""Shore crabs (Tom, 2026-12-11, 03:28 to 03:31): at low tide (TUNE.crab.tide game hours into the day, for TUNE.crab.stay hours) TUNE.crab.perHead
a player come out round each tribe's camp on sand right beside the water; the tide takes those left. Net zero on food: they took the place of
half the rock grubs (the simulator). A crab picked up pays a doer point."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); pg.wait_for_timeout(800)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(2000)
    T = ev("() => window.SURVIVOR_CATALOG.TUNE.snail")
    T = ev("() => window.SURVIVOR_CATALOG.TUNE.crab"); G0 = ev("() => window.SURVIVOR_CATALOG.RESOURCES.rock.gives.grub.perHead"); DO = ev("() => window.SURVIVOR_CATALOG.TUNE.doer")
    ok("the catalogue: 0.35 a player, low tide 2 hours into the day for 2 hours, on sand by the water; grubs halved; a crab pays a doer point", T["perHead"] == 0.35 and T["tide"] == 2 and T["stay"] == 2 and T["ground"] == ["s"] and G0 == 0.5 and DO["crab"] > 0 and DO["snail"] > 0, [T, G0, DO])
    for k in range(30):
        if ev("() => { const G = document.querySelector('#game').contentWindow.G; return !!(G && G.islandBeach && G.islandGround); }"): break
        pg.wait_for_timeout(1000)
    CB = "() => (CREWVIEW.crew.ground || []).filter(g => g.crab).map(g => [g.x, g.y, g.crab])"
    H = 3600000
    t0 = ev("() => { const S = CREWVIEW.crew.season, t = Date.now(); window.SURVIVOR_SCHEDULE.islandTurn(S, 'day', t); return t; }")
    ev("(t) => CREWVIEW.snailTick(t)", t0 + 1 * H)
    ok("before low tide none are out", ev(CB) == [], ev(CB))
    ev("(t) => CREWVIEW.snailTick(t)", t0 + 2.5 * H); out = ev(CB)
    tribes = ev("() => CREWVIEW.crew.season.tribes.map((tr, ti) => [tr.name, CREWVIEW.crew.season.cast.filter(c => c.tribe === ti).length])")
    want = {n: round(0.35 * k) for n, k in tribes if k}
    got = {}
    for c in out: got[c[2]] = got.get(c[2], 0) + 1
    ok("at low tide the day's crabs are out (%s)" % got, got == want, [got, want])
    where = ev("(L) => { const G = document.querySelector('#game').contentWindow.G, CB = window.SURVIVOR_CATALOG.TUNE.crab; return L.map(([x, y, k]) => { const tr = CREWVIEW.crew.season.tribes.find(t => t.name === k), b = G.islandBeach(tr.camp); return [G.islandGround(x, y), Math.round(Math.hypot(x - b.x, y - b.y)), [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => CB.shore.includes(String(G.islandGround(x + i, y + j)).split('~')[0]))]; }); }", out)
    ok("each on sand beside the water, 5 to 80 tiles from its camp (%s)" % where, len(where) > 0 and all(g == "s" and wet and 4 <= d <= 81 for g, d, wet in where), where)
    ev("(t) => CREWVIEW.snailTick(t)", t0 + 4.5 * H)
    ok("the tide takes those left", ev(CB) == [], ev(CB))
    ev("(t) => CREWVIEW.snailTick(t)", t0 + 2.6 * H)
    ok("and they do not come back the same day", ev(CB) == [], ev(CB))
    # the next day's low tide, and a computer player who minds food picks one up
    t1 = ev("() => { const S = CREWVIEW.crew.season, t = Date.now() + 1000; window.SURVIVOR_SCHEDULE.islandTurn(S, 'night', t); window.SURVIVOR_SCHEDULE.islandTurn(S, 'day', t + 1000); return t + 1000; }")
    ev("(t) => CREWVIEW.snailTick(t)", t1 + 2.5 * H)
    ev("(t) => { const S = CREWVIEW.crew.season; window.SURVIVOR_SCHEDULE.islandTurn(S, 'day', Date.now() - 2.5 * 3600000); }", 0)
    ev("() => CREWVIEW.snailTick(Date.now())")
    A = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0][0]["who"]
    ev("() => { window.SURVIVOR_CATALOG.TUNE.snail.perHead = 0; }")   # (snails off here: this is about crabs)
    keep = ev("(n) => { const tr = CREWVIEW.crew.season.tribes[0].name; CREWVIEW.crew.ground = CREWVIEW.crew.ground.filter(g => !g.snail && (!g.crab || g.crab === tr)); return CREWVIEW.crew.ground.filter(g => g.crab).length; }", A)
    ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { food: 3, tribe: 1, lazy: 0 }); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; const w = CREWVIEW.whereIs(n); CREWVIEW.crew.ground.push({ map: 'world', x: w.home.x + 6, y: w.home.y + 3, item: 'snail', by: 'ISLAND', snail: 'T' }); }", A)
    jobs = []
    for round_ in range(4):
        ev("() => { CREWVIEW.crew.ground = CREWVIEW.crew.ground.filter(g => !g.snail); }")
        jobs.append(ev("(n) => CREWVIEW.botThink(n)", A))
        for k in range(120):
            pg.wait_for_timeout(1000)
            if not ev("(n) => CREWVIEW.botJob(n)", A): break
        if ev("(n) => (CREWVIEW.crew.season.cast.find(q => q.name === n).doer || {}).crab || 0", A): break
    got = "crab" if "crab" in jobs else jobs
    pk = ev("(n) => CREWVIEW.botPack(n)", A); doer = ev("(n) => (CREWVIEW.crew.season.cast.find(q => q.name === n).doer || {}).crab || 0", A)
    ok("a computer player who minds food walks out and picks one up, a doer point (%s, %d out)" % (got, keep), got == "crab" and doer >= 1, [got, keep, pk, doer])
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
