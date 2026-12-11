"""Food is per player (Tom, 2026-12-09). A camp's size is its tribe's at Begin. A palm's coconut comes back in 8 days for 6 players, sooner for
more and later for fewer; one grub a head hides each day, on four live rocks a head (of the 24 that stand at a camp)."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    sz = ev("() => CREWVIEW.crew.season.sizes"); cast = ev("() => CREWVIEW.crew.season.tribes.map((t, i) => CREWVIEW.crew.season.cast.filter(c => c.tribe === i).length)")
    ok("Begin writes down how many live at each camp", sz == cast and all(n > 0 for n in sz), [sz, cast])
    LOOK = """() => { const G = document.querySelector('#game').contentWindow.G, S = G.survivorCrew().season, P = window.SURVIVOR_CATALOG.RESOURCES.palm.gives.coconut.gaps;
      return S.tribes.map((t, i) => { const c = G.islandBeach(t.camp), camp = G.survivorCampOf(c.x, c.y), live = G.survivorLiveRocks(camp).map(q => q.split(',').map(Number)); let palm = null;
        for (let r = 0; r < 60 && !palm; r++) for (let dy = -r; dy <= r && !palm; dy++) for (let dx = -r; dx <= r; dx++) { const t = G.islandGround(c.x + dx, c.y + dy); if (t === 'P' || t === 'Pg') { palm = [c.x + dx, c.y + dy]; break; } }
        return { size: G.survivorSizeAt(c.x, c.y), gaps: G.survivorPalmGaps(palm[0], palm[1]), base: P, live: live.length, grubs: live.filter(q => G.survivorGrubToday(q[0], q[1])).length }; }); }"""
    r = ev(LOOK)
    ok("tribes of six: a coconut back in 8 days, 24 live rocks, 3 grubs a day (half a grub a player since the crabs, 2026-12-11)", all(q["size"] == 6 and q["gaps"] == q["base"] == [8] and q["live"] == 24 and q["grubs"] == 3 for q in r), r)
    ev("() => { const G = document.querySelector('#game').contentWindow.G; CREWVIEW.crew.season.sizes = [3, 6, 12]; G.survivorCrew().season.sizes = [3, 6, 12]; }"); pg.wait_for_timeout(300)
    r = ev(LOOK)
    ok("a tribe of three: a coconut takes 16 days; 12 live rocks, 2 grubs a day (1.5, rounded)", r[0]["size"] == 3 and r[0]["gaps"] == [16] and r[0]["live"] == 12 and r[0]["grubs"] == 2, r[0])
    ok("a tribe of six beside it: unchanged", r[1]["size"] == 6 and r[1]["gaps"] == [8] and r[1]["live"] == 24 and r[1]["grubs"] == 3, r[1])
    ok("a tribe of twelve: a coconut takes 4 days; 6 grubs a day (on the 24 rocks that stand there)", r[2]["size"] == 12 and r[2]["gaps"] == [4] and r[2]["live"] == 24 and r[2]["grubs"] == 6, r[2])
    per = [[48 / q["gaps"][0] / q["size"], q["grubs"] / q["size"]] for q in r]
    ok("so every player has the same: one coconut and about half a grub a day each, at any size (a tribe of three rounds up)", all(abs(a - 1) < 1e-9 and 0.49 < g < 0.68 for a, g in per), per)
    ok("no page errors", not errs, errs)
    b.close()
print("\nRESULT:", "ALL PASS" if not fails else "FAILED: " + ", ".join(fails))
