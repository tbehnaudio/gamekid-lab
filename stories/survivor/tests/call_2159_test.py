"""The 21:59 call (Tom, 2026-12-07): remove every computer player in one go; the whole North-East Pier is the North-East camp's;
one spawning rule (palms within 25, live rocks 10 to 40, five bamboo stands 20 to 50, the flint rock 50 to 60, 60 the most).
(Taller bamboo: bamboo_test.py. The views match: views_match_test.py.)"""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/call_2159_"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; G = "document.querySelector('#game').contentWindow.G"
    # THE SPAWNING RULE, camp by camp
    r = ev("""() => { const G = %s, out = {}; G.ISLAND_SET.bounds.filter(b => b.kind === 'camp').forEach(b => { const land = G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).map(q => G.islandBeach(q.name)).find(p => p && G.survivorCampOf(p.x, p.y) === b.name); if (!land) return;
        const far = (x, y) => Math.max(Math.abs(x - land.x), Math.abs(y - land.y)); let palms = [];
        for (let y = land.y - 400; y <= land.y + 400; y++) for (let x = land.x - 400; x <= land.x + 400; x++) { const t = G.islandGround(x, y); if ((t === 'P' || t === 'Pg') && G.survivorCampOf(x, y) === b.name) palms.push(far(x, y)); }
        const rocks = G.survivorLiveRocks(b.name).map(q => { const a = q.split(',').map(Number); return far(a[0], a[1]); }), st = G.islandStands(b.name).map(q => far(q[0], q[1]));
        const fl = []; for (let n = 1; n < 12; n++) { const s = G.survivorFlintSpot(b.name, n); if (s) fl.push(far(s.x, s.y)); }
        out[b.name] = { palms: [palms.length, Math.max(...palms)], rocks: [rocks.length, Math.min(...rocks), Math.max(...rocks)], stands: [st.length, Math.min(...st), Math.max(...st)], flint: [Math.min(...fl), Math.max(...fl)] }; }); return out; }""" % G)
    for k, v in r.items(): print("   ", k, v)
    cnt = ev("() => { const G = %s, o = {}; G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { o[q.name] = G.islandCount(q.name); }); return o; }" % G)
    ok("every camp: 48 coconut palms within 60 of its beach (2026-12-08; it was 24 within 25)", len(r) == 5 and all(c["palms"] == 48 for c in cnt.values()) and all(v["palms"][1] <= 60 for v in r.values()), cnt)
    ok("every camp: 24 live rocks, 10 to 40 out", all(v["rocks"][0] == 24 and v["rocks"][1] >= 10 and v["rocks"][2] <= 40 for v in r.values()))
    ok("every camp: 20 bamboo stands, 12 to 60 out (it was 5, 20 to 50)", all(c["bamboo"] == 20 for c in cnt.values()) and all(v["stands"][0] == 20 and v["stands"][1] >= 12 and v["stands"][2] <= 60 for v in r.values()), cnt)
    ok("every camp: the flint rock 90 to 110 out, the longest trip (2026-12-10; it was 50 to 60)", all(v["flint"][0] >= 90 and v["flint"][1] <= 110 for v in r.values()))
    # THE NORTH-EAST PIER is the North-East camp's
    pier = ev("() => { const G = %s, P = G.ISLAND_SET.piers[2]; const out = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k <= 10; k++) { const x = Math.round(P[i][0] + (P[i + 1][0] - P[i][0]) * k / 10), y = Math.round(P[i][1] + (P[i + 1][1] - P[i][1]) * k / 10); out.push(G.survivorCampOf(x, y)); } return out; }" % G)   # (every leg: since 2026-12-12 a pier is a 45-degree run and a straight one)
    ok("the whole North-East Pier is the North-East camp's ground, shore to end", all(q == "TAVUA: NORTH-EAST CAMP" for q in pier), pier)
    # REMOVE ALL COMPUTER PLAYERS, before a season
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => CREWVIEW.fillAll()"); pg.wait_for_timeout(400); ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(500)
    n0 = ev("() => CREWVIEW.crew.season.cast.filter(c => c.cpu).length")
    ok("filled: computer players on every tribe (%d)" % n0, n0 >= 12)
    ev("() => { const b = document.querySelector('#rmbots'); b.scrollIntoView(); }"); pg.wait_for_timeout(300); pg.screenshot(path=SH + "1_button.png")
    ok("the button is there, in words", ev("() => document.querySelector('#rmbots').textContent") == "Remove all computer players")
    ev("() => document.querySelector('#rmbots').click()"); pg.wait_for_timeout(300); pg.screenshot(path=SH + "2_ok.png")
    ok("one tap: it turns to OK? and nobody is removed yet", ev("() => document.querySelector('#rmbots').textContent") == "OK?" and ev("() => CREWVIEW.crew.season.cast.filter(c => c.cpu).length") == n0)
    pg.wait_for_timeout(4400)
    ok("left alone 4 seconds, it goes back", ev("() => document.querySelector('#rmbots').textContent") == "Remove all computer players")
    ev("() => document.querySelector('#rmbots').click()"); pg.wait_for_timeout(200); ev("() => document.querySelector('#rmbots').click()"); pg.wait_for_timeout(600)
    ok("OK: every computer player is gone, and the button with them", ev("() => CREWVIEW.crew.season.cast.filter(c => c.cpu).length") == 0 and not ev("() => !!document.querySelector('#rmbots')"))
    # and in a season: they leave the way Remove takes a player out (their torch goes too)
    ev("() => CREWVIEW.fillAll()"); pg.wait_for_timeout(300); ev("() => document.querySelector('#tabs [data-tab=cast]').click()"); pg.wait_for_timeout(300)
    ev("() => document.querySelector('#begin').click()"); pg.wait_for_timeout(800)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1000)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(500)
    ok("in a season the button is there too", ev("() => !!document.querySelector('#rmbots')"))
    ev("() => document.querySelector('#rmbots').click()"); pg.wait_for_timeout(200); ev("() => document.querySelector('#rmbots').click()"); pg.wait_for_timeout(800)
    ok("in a season: all of them out", ev("() => CREWVIEW.crew.season.cast.filter(c => c.cpu).length") == 0, ev("() => CREWVIEW.crew.season.cast.length"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
