"""The computer players' brain (Tom, 2026-12-07): needs and scores, all eight dials; they build by the beach; what each values in the others, and the vote."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:400] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/brain_"
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); window.SURVIVOR_CATALOG.BOTS.body.torchRegular = window.SURVIVOR_CATALOG.BOTS.body.torchCasual; Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: on.water ? 0 : 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { water: Date.now() - 9e7, explore: Date.now() - 9e7, company: Date.now() - 9e7, rest: Date.now() - 9e7 }; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(400)
    ev("() => document.querySelector('[data-fill]').click()"); pg.wait_for_timeout(500)
    cast = ev("() => CREWVIEW.crew.season.cast.map(c => ({ name: c.name, style: c.style, likes: c.likes, tribe: c.tribe }))")
    ok("each computer player is given what it values in others, 0 to 3 on six things, and rest at 0 or 1", len(cast) == 6 and all(c["likes"] and sorted(c["likes"].keys()) == ["build", "company", "explore", "fire", "food", "rest", "water"] and c["likes"]["rest"] <= 1 and all(0 <= v <= 3 for v in c["likes"].values()) and any(v > 0 for v in c["likes"].values()) for c in cast), cast[:2])
    ok("and they are not all alike", len(set(str(sorted(c["likes"].items())) for c in cast)) >= 4)
    # the view: open one
    ev("() => { const r = [...document.querySelectorAll('#tab-roster .item, #tab-roster .prow, #tab-roster [data-player]')].find(x => /PLAYER 1/.test(x.textContent)); (r.querySelector('.ptop') || r.firstElementChild || r).click(); }"); pg.wait_for_timeout(500)
    rows = ev("() => [...document.querySelectorAll('.dials [data-like]')].map(r => [r.getAttribute('data-like'), r.querySelectorAll('.pip.on:not(.zero)').length, r.querySelector('.grow').textContent])")
    ok("open one: under its dials, VALUES IN OTHERS, seven rows that read as the dials do", len(rows) == 7 and ev("() => (document.querySelector('.dials .dvhead') || {}).textContent") == "Values in others", rows)
    c0 = ev("() => CREWVIEW.crew.season.cast.find(c => c.name === 'PLAYER 1').likes")
    ok("the rows show what it holds", all(r[1] == c0[r[0]] for r in rows), [rows, c0])
    ev("() => document.querySelector('.dials [data-like=build]').scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(300); pg.screenshot(path=SH+"1_values.png")
    ev("() => document.querySelectorAll('.dials [data-like=build] .pip')[3].click()"); pg.wait_for_timeout(300)
    ok("a tap sets one", ev("() => CREWVIEW.crew.season.cast.find(c => c.name === 'PLAYER 1').likes.build") == 3)
    ok("nothing runs off the side at phone width", ev("() => document.documentElement.scrollWidth <= 390 && [...document.querySelectorAll('.dials .dial')].every(r => r.getBoundingClientRect().right <= 390)"))
    # begin
    ev("() => { CREWVIEW.fillAll(); document.querySelector('#tabs [data-tab=cast]').click(); }"); pg.wait_for_timeout(400)
    ev("() => { CREWVIEW.crew.season.rules.startItems = []; const b = document.querySelector('#begin'); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.crew.ground = (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock'); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    ev("() => { const G = document.querySelector('#game').contentWindow.G, st = (CREWVIEW.crew.stones = CREWVIEW.crew.stones || {}), t = Date.now(); G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { const c = G.islandBeach(q.name); for (let y = c.y - 75; y <= c.y + 75; y++) for (let x = c.x - 75; x <= c.x + 75; x++) { const g = G.islandGround(x, y); if (g === 'z' || g === 'zg') st[x + ',' + y] = [1, t]; } }); }")   # no loose stones left: this test is not about ringing a fire pit (2026-12-09)
    bs = ev("() => CREWVIEW.bots()"); t0 = [q for q in bs if q["tribe"] == 0]; A, B2, C3 = t0[0]["who"], t0[1]["who"], t0[2]["who"]
    ok("every dial at 0: nothing is worth doing", ev("(n) => CREWVIEW.botScores(n)", A) == [], ev("(n) => CREWVIEW.botScores(n)", A))
    # one dial at a time
    for kind, job in [("water", "water"), ("explore", "explore"), ("company", "company"), ("rest", "rest")]:
        ev(ONLY, [A, {kind: 2}][0], ) if False else ev("([n, k]) => { (%s)(n, { [k]: 2 }); }" % ONLY, [A, kind])
        sc = ev("(n) => CREWVIEW.botScores(n)", A); got = ev("(n) => CREWVIEW.botThink(n)", A)
        ok("only %s turned up, and it is due: that is the job they take (%s)" % (kind, sc), [q["kind"] for q in sc] == [kind] and got == job, [sc, got])
    ev("([n, k]) => { (%s)(n, { water: 1 }); const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.w.v = 0.5; }" % ONLY, [A, "x"])
    sc = ev("(n) => CREWVIEW.botScores(n)", A); ok("an ordinary dial, thirst at MEDIUM: not yet (water scores %s, goes at 1)" % sc, len(sc) == 1 and sc[0]["score"] < 1 and ev("(n) => CREWVIEW.botThink(n)", A) is None, sc)
    ev("([n, k]) => { (%s)(n, { water: 3 }); const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.w.v = 0.5; }" % ONLY, [A, "x"])
    ok("the same thirst with the dial at 3: they go", ev("(n) => CREWVIEW.botThink(n)", A) == "water")
    # hunger first
    ev("([n, k]) => { (%s)(n, { food: 1, explore: 3, rest: 3 }); const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.v = 0; c.bot.next = 0; }" % ONLY, [A, "x"])
    got = ev("(n) => CREWVIEW.botThink(n)", A); ok("an empty belly comes before a walk or a rest", got in ("palm", "rock"), got)
    # the walk to the well and back
    ev("([n, k]) => { (%s)(n, { water: 2 }); }" % ONLY, [A, "x"]); ev("(n) => CREWVIEW.botThink(n)", A); d0 = ev("(n) => (CREWVIEW.crew.season.cast.find(q => q.name === n).deeds || {}).water || 0", A)
    for k in range(150):
        pg.wait_for_timeout(1000)
        if ev("(n) => (CREWVIEW.crew.season.cast.find(q => q.name === n).deeds || {}).water || 0", A) > d0: break
    ok("they walk to the camp's well, and it is counted (after %d s)" % (k + 1), ev("(n) => (CREWVIEW.crew.season.cast.find(q => q.name === n).deeds || {}).water || 0", A) == d0 + 1)
    w = ev("(n) => CREWVIEW.botThirst(n)", A); ok("their own thirst, the game's: at the well they drink (HIGH) and leave with the canteen full", w["lvl"] == 3 and w["can"] == 1, w)
    ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.w.t -= 7 * 3600000; }", A); w0 = ev("(n) => CREWVIEW.botThirst(n)", A)
    got = ev("(n) => CREWVIEW.botThink(n)", A); w1 = ev("(n) => CREWVIEW.botThirst(n)", A)
    ok("seven hours on it is EMPTY, and it paid as a player's does (%.2f points); with water in the canteen they drink where they stand, no walk" % w0["fed"], w0["lvl"] == 0 and 1.1 <= w0["fed"] <= 1.3 and got is None and w1["lvl"] == 3 and w1["can"] == 0, [w0, got, w1])
    ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.w.t -= 7 * 3600000; }", A); ok("empty again, and the canteen empty: back to the well", ev("(n) => CREWVIEW.botThink(n)", A) == "water")
    ev("([n, k]) => { (%s)(n, {}); }" % ONLY, [A, "x"]); ev("(n) => CREWVIEW.botThink(n)", A)
    # BUILDING, by the beach
    # FIRST THINGS FIRST (Tom, 2026-12-12): with no fire pit and no roofed shelter at camp, a torch pulls only needTorchEarly
    ev("([n, k]) => { (%s)(n, { build: 3 }); const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.torches = 0; CREWVIEW.crew.things = CREWVIEW.crew.things.filter(q => q.kind !== 'firepit' && q.kind !== 'shelter'); }" % ONLY, [B2, "x"])
    sc0 = ev("(n) => CREWVIEW.botScores(n)", B2); tq = [q for q in sc0 if q["kind"] == "torch"]; early = ev("() => window.SURVIVOR_CATALOG.BOTS.brain.needTorchEarly")
    ok("no fire pit and no roofed shelter yet: a torch pulls only a little (%s), less than starting a build" % sc0, (not tq or tq[0]["need"] == early) and (not tq or all(tq[0]["score"] < q["score"] for q in sc0 if q["kind"] == "build")), sc0)
    ev("([n, k]) => { (%s)(n, { build: 3 }); const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.torches = 3; }" % ONLY, [B2, "x"]); sc = ev("(n) => CREWVIEW.botScores(n)", B2); got = ev("(n) => CREWVIEW.botThink(n)", B2)   # (its torches made already: since 2026-12-10 a torch needs no machete, and would come first)
    site = ev("() => CREWVIEW.crew.things.find(c => c.kind === 'site')")
    me = ev("(n) => CREWVIEW.whereIs(n)", B2)
    ok("a builder with nothing built: they start the first thing the camp lacks, a firewood rack (%s)" % sc, got == "build" and site and site["makes"] == "woodrack" and site["by"] == B2, [got, site])
    if site:
        far = max(abs(site["x"] - me["home"]["x"]), abs(site["y"] - me["home"]["y"])); tl = ev("([x, y]) => CREWVIEW.tiles(x, y, x, y)[0][0]", [site["x"], site["y"]])
        ok("the site is by the beach they landed on: %d steps from their place, on open ground (%s)" % (far, tl), 2 <= far <= 9, [far, tl])
        ok("a step clear of everything else", ev("([x, y, id]) => !CREWVIEW.crew.things.some(c => c.id !== id && c.map === 'world' && Math.max(Math.abs(c.x - x), Math.abs(c.y - y)) <= 1)", [site["x"], site["y"], site["id"]]))
        st0 = ev("() => JSON.stringify(CREWVIEW.crew.bamboo || {})")
        for k in range(150):
            pg.wait_for_timeout(1000)
            if ev("(id) => (CREWVIEW.crew.things.find(c => c.id === id) || {}).kind", site["id"]) == "woodrack": break
        rack = ev("(id) => CREWVIEW.crew.things.find(c => c.id === id)", site["id"]); pg.screenshot(path=SH+"2_rack.png")
        ok("they cut bamboo from a stand and carry it there: the rack is built (after %d s)" % (k + 1), rack and rack["kind"] == "woodrack" and rack.get("wood") == 0 and "need" not in rack, rack)
        cut = ev("() => Object.values(CREWVIEW.crew.bamboo || {}).reduce((a, q) => a + q[0], 0)"); ok("the bamboo came off the island: 4 canes cut", cut == 4, cut)
        ok("and it is counted as theirs (build: 4)", ev("(n) => (CREWVIEW.crew.season.cast.find(q => q.name === n).deeds || {}).build", B2) == 4)
        pg.wait_for_timeout(1500); nxt = ev("(n) => CREWVIEW.botThink(n)", B2); s2 = ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'site').map(c => [c.makes, c.need])")
        ok("next the torch stand, 20 bamboo: one of each thing, not a second rack", nxt == "build" and s2 == [["torchstand", {"bamboo": 20}]], [nxt, s2])
        ev("([n, k]) => { (%s)(n, {}); }" % ONLY, [B2, "x"]); ev("(n) => CREWVIEW.botThink(n)", B2)
        ev("([n, k]) => { (%s)(n, { build: 1, tribe: 0 }); }" % ONLY, [C3, "x"]); ok("an ordinary builder who is not tribe-minded leaves it", ev("(n) => CREWVIEW.botThink(n)", C3) is None, ev("(n) => CREWVIEW.botScores(n)", C3))
        ev("([n, k]) => { (%s)(n, { build: 1, tribe: 1 }); }" % ONLY, [C3, "x"]); ok("an ordinary one who is: helps with the site that is waiting", ev("(n) => CREWVIEW.botThink(n)", C3) == "build")
        ev("([n, k]) => { (%s)(n, {}); }" % ONLY, [C3, "x"]); ev("(n) => CREWVIEW.botThink(n)", C3)
    # THE VOTE
    names = [q["who"] for q in t0]
    ev("""([ns]) => { const S = CREWVIEW.crew.season; ns.forEach((n, i) => { const c = S.cast.find(q => q.name === n); c.deeds = { food: [9, 1, 5, 5, 5, 5][i], build: [0, 9, 5, 5, 5, 5][i], fire: 5, water: 5, explore: 5, company: 5 }; c.dials.fickle = 0; c.fond = {}; ns.forEach(m => { c.fond[m] = 0; }); });
        S.cast.find(q => q.name === ns[2]).likes = { food: 3, build: 0, fire: 0, water: 0, explore: 0, company: 0, rest: 0 }; S.cast.find(q => q.name === ns[3]).likes = { food: 0, build: 3, fire: 0, water: 0, explore: 0, company: 0, rest: 0 }; }""", [names])
    others = lambda n: [x for x in names if x != n]
    v1 = ev("([n, o]) => CREWVIEW.botPick(n, o)", [names[2], others(names[2])]); v2 = ev("([n, o]) => CREWVIEW.botPick(n, o)", [names[3], others(names[3])])
    ok("one who values food votes for whoever finds least of it (%s)" % v1, v1 == names[1], ev("([n, o]) => CREWVIEW.botRegard(n, o)", [names[2], others(names[2])]))
    ok("one who values building votes for whoever builds least (%s): two voters, two different names" % v2, v2 == names[0])
    ev("([n]) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.cpu = false; c.deeds = { food: 0 }; }", [names[5]])
    v3 = ev("([n, o]) => CREWVIEW.botPick(n, o)", [names[2], others(names[2])]); ok("a real player is measured the same way: one who has done nothing gets the vote", v3 == names[5], v3)
    ev("([ns]) => { ns.forEach(n => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); delete c.deeds; delete c.fond; }); }", [names])
    seen = set(ev("([n, o]) => CREWVIEW.botPick(n, o)", [names[2], others(names[2])]) for i in range(30))
    ok("nobody has done anything yet: only its own small likes and dislikes decide, so it is the same name each time (fickle 0)", len(seen) == 1, seen)
    fond = ev("([n]) => CREWVIEW.crew.season.cast.find(q => q.name === n).fond", [names[2]]); ok("a small like or dislike of each tribemate, half a point either way, kept", fond and len(fond) == 5 and all(-0.5 <= v <= 0.5 for v in fond.values()), fond)
    # the view, mid-season
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(400)
    ev("(n) => { const r = [...document.querySelectorAll('#tab-roster .prow')].find(x => x.querySelector('.ptop').textContent.includes(n)); r.querySelector('.ptop').click(); }", names[2]); pg.wait_for_timeout(500)
    th = ev("() => [...document.querySelectorAll('.dials [data-thinks]')].map(r => [r.getAttribute('data-thinks'), r.querySelector('.think i').getBoundingClientRect().width, r.querySelector('.think').classList.contains('low')])")
    ok("open one mid-season: THINKS OF, a bar for each of its five tribemates", len(th) == 5 and sorted(t[0] for t in th) == sorted(others(names[2])), th)
    ok("one bar is the shortest and red: who it would vote for today", sum(1 for t in th if t[2]) == 1 and min(th, key=lambda t: t[1])[2], th)
    ok("and that is who it votes for", ev("([n, o]) => CREWVIEW.botPick(n, o)", [names[2], others(names[2])]) == [t[0] for t in th if t[2]][0])
    ok("nothing more to open inside it, nothing off the side", ev("() => !document.querySelector('.dials [data-thinks] button, .dials [data-thinks] .chev') && [...document.querySelectorAll('.dials .dial')].every(r => r.getBoundingClientRect().right <= 390)"))
    ev("() => document.querySelector('.dials [data-thinks]').scrollIntoView({ block: 'center' })"); pg.wait_for_timeout(300); pg.screenshot(path=SH+"3_thinks.png")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
