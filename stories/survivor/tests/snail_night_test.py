"""Night snails (Tom, 2026-12-11): each night TUNE.snail.perHead a player come out round each tribe's camp, one by one through the night,
at random on damp shaded ground (open ground beside a bush, a tree or bamboo) between 10 and 60 tiles of the camp's beach; at dawn those left crawl away."""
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
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); CREWVIEW.crew.season.rules.startItems = []; document.querySelector('#begin').click(); }"); pg.wait_for_timeout(800)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(2000)
    T = ev("() => window.SURVIVOR_CATALOG.TUNE.snail")
    ok("the catalogue: 0.35 a player a night, 20 to 80 tiles out, on open ground beside a bush, a tree or bamboo", T["perHead"] == 0.35 and T["band"] == [20, 80] and "g" in T["ground"] and "b" in T["shade"], T)
    SN = "() => (CREWVIEW.crew.ground || []).filter(g => g.snail).map(g => [g.x, g.y, g.snail])"
    H = 3600000; t0 = ev("() => Date.now()")
    ev("() => { const S = CREWVIEW.crew.season; window.SURVIVOR_SCHEDULE.islandTurn(S, 'day', Date.now()); }"); ev("() => CREWVIEW.snailTick(Date.now() + 1000)")
    ok("by day none come out", ev(SN) == [], ev(SN))
    t0 = ev("() => { const S = CREWVIEW.crew.season, t = Date.now(); window.SURVIVOR_SCHEDULE.islandTurn(S, 'night', t); return t; }")
    ev("(t) => CREWVIEW.snailTick(t)", t0 + 60000); early = ev(SN)
    ev("(t) => CREWVIEW.snailTick(t)", t0 + 4.9 * H); late = ev(SN)
    tribes = ev("() => CREWVIEW.crew.season.tribes.map((tr, ti) => [tr.name, CREWVIEW.crew.season.cast.filter(c => c.tribe === ti).length])")
    want = {n: round(0.35 * k) for n, k in tribes if k}
    got = {}
    for s in late: got[s[2]] = got.get(s[2], 0) + 1
    ok("one by one through the night: a few at first (%d), the night's share by its end (%s)" % (len(early), got), len(early) < len(late) and got == want, [early, got, want])
    where = ev("(L) => { const G = document.querySelector('#game').contentWindow.G; return L.map(([x, y, k]) => { const tr = CREWVIEW.crew.season.tribes.find(t => t.name === k), b = G.islandBeach(tr.camp); const SN = window.SURVIVOR_CATALOG.TUNE.snail; return [G.islandGround(x, y), Math.round(Math.hypot(x - b.x, y - b.y)), [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => SN.shade.includes(G.islandGround(x + i, y + j)))]; }); }", late)
    ok("each on open ground beside a bush, tree or bamboo, 20 to 80 tiles from its camp (%s)" % where, len(where) > 0 and all(g in ("g", "G", "q", "y") and sh and 20 <= d <= 81 for g, d, sh in where), where)
    ev("() => { const S = CREWVIEW.crew.season; window.SURVIVOR_SCHEDULE.islandTurn(S, 'day', Date.now()); }"); ev("(t) => CREWVIEW.snailTick(t)", t0 + 5.5 * H)
    ok("at dawn those left crawl away", ev(SN) == [], ev(SN))
    # a computer player who minds food picks one up
    A = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0][0]["who"]
    ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { food: 3, tribe: 1, lazy: 0 }); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; const w = CREWVIEW.whereIs(n); CREWVIEW.crew.ground.push({ map: 'world', x: w.home.x + 6, y: w.home.y + 3, item: 'snail', by: 'ISLAND', snail: 'T' }); }", A)
    got = ev("(n) => CREWVIEW.botThink(n)", A)
    for off in [[3, 6], [-6, 3], [6, -3], [-3, -6], [8, 0], [0, 8], [-8, 0]]:   # (a square near camp that can be walked to: the spot at +6,+3 may be a palm now, 2026-12-14)
        if got == "snail": break
        ev("([n, o]) => { const g = CREWVIEW.crew.ground.find(q => q.snail === 'T'); const w = CREWVIEW.whereIs(n); g.x = w.home.x + o[0]; g.y = w.home.y + o[1]; }", [A, off])
        got = ev("(n) => CREWVIEW.botThink(n)", A)
    for k in range(90):
        pg.wait_for_timeout(1000)
        if not ev("(n) => CREWVIEW.botJob(n)", A): break
    pk = ev("(n) => CREWVIEW.botPack(n)", A); left = ev("() => CREWVIEW.crew.ground.filter(g => g.snail).length")
    ok("a computer player who minds food walks out and picks it up (%s)" % got, got == "snail" and left == 0, [got, left, pk])
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
