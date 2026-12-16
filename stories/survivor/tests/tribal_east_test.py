"""At the EAST Tribal site (Tom, 2026-12-04: two sites, the host picks). The snuff in the show's order, three host steps (Tom, 2026-12-04): Bring your torch, Snuff the torch, It's time for you to go."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); ev("() => CREWVIEW.pickArea('MANA: TRIBAL COUNCIL EAST')"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    g = ev("() => { const g = CREWVIEW.gath(), E = CREWVIEW.HGsets ? null : null; return g; }"); E = ev("() => { const f = document.querySelector('#game').contentWindow.G.TRIBAL_SETS[1]; return [f.c.x, f.c.y]; }")
    ok("gathered at the east set: it is a Tribal, gates shut", g and g["set"] and g["shut"], g and [g["set"], g["shut"]])
    ok("everyone is seated inside the east ring", all(m[1] is not None and abs(m[1] - E[0]) < 10 and abs(m[2] - E[1]) < 10 for m in g["marks"]), [E, g["marks"][:2]])
    ev("() => { const v = CREWVIEW.view, q = CREWVIEW.wpx('world', %d, %d), r = document.querySelector('#map').getBoundingClientRect(); v.s = 1.6; v.x = r.width / 2 - q[0] * 1.6; v.y = r.height * 0.35 - q[1] * 1.6; }" % (E[0], E[1])); pg.wait_for_timeout(500); pg.screenshot(path=SH + "tribal_east_host.png")
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); pg.click("#evtalkdone"); pg.wait_for_timeout(500)   # Done talking opens the vote: no second button
    for i in range(80):
        n = ev("() => { const b = [...document.querySelectorAll('#tab-live .send')].find(b => !b.disabled); if (b) { b.click(); return 1; } return 0; }")
        left = ev("() => document.querySelectorAll('#tab-live .send').length")
        if not left: break
        pg.wait_for_timeout(700)
    for i in range(40):
        if ev("() => { const d = document.querySelector('#votestat'); return d && /Everyone/.test(d.textContent); }"): break
        pg.wait_for_timeout(300)
    ev("() => { const t = document.querySelector('#evtally'); t.click(); }"); pg.wait_for_timeout(600)
    for i in range(30):
        if ev("() => !!document.querySelector('#evout')"): break
        ev("() => { const r = document.querySelector('#readnext'); if (r) r.click(); }"); pg.wait_for_timeout(250)
    if ev("() => !!document.querySelector('#evrevote, #evagree, #tiestat')"):   # a tie this time (the pretend voters pick at random): nothing more to check here
        print("TIE: the Revote is offered (tie_test covers it); the rest of this run is skipped"); print("FAILS:", fails); raise SystemExit
    ok("after the last vote is read: Bring your torch", ev("() => (document.querySelector('#evout') || {}).textContent || ''").find('Bring your torch') >= 0)
    ok("the step trail: Send home still locked", ev("() => document.querySelector('#tab-live [data-stage=home]').disabled"))
    out = ev("() => CREWVIEW.gath().marks.length")
    pg.click("#evout"); pg.wait_for_timeout(300)
    ok("while they walk up: no Snuff yet", not ev("() => !!document.querySelector('#evsnuff')"))
    for i in range(60):
        if ev("() => !!document.querySelector('#evsnuff')"): break
        pg.wait_for_timeout(250)
    ok("at the pebbles: Snuff the torch", ev("() => !!document.querySelector('#evsnuff')"))
    pg.screenshot(path=SH + "sse_1_at_pebbles.png")
    pg.click("#evsnuff"); pg.wait_for_timeout(400)
    ok("snuffed: It's time for you to go", ev("() => (document.querySelector('#evgo') || {}).textContent || ''").find('time for you to go') >= 0)
    ok("still standing there until you send them", ev("() => CREWVIEW.gath().marks.length") == out)
    pg.screenshot(path=SH + "sse_2_snuffed.png")
    pg.click("#evgo"); pg.wait_for_timeout(600)
    ok("walked out: off Tribal's list, and Boot is the next button (Send home waits for it)", ev("() => CREWVIEW.gath().marks.length") == out - 1 and ev("() => !!document.querySelector('#evboot')") and ev("() => document.querySelector('#tab-live [data-stage=home]').disabled"))
    pg.wait_for_timeout(4000); pg.screenshot(path=SH + "sse_3_gone.png")
    ok("a finished step can be tapped to go back", ev("() => !!document.querySelector('#tab-live .stb.done')"))
    ev("() => { if (!document.querySelector('#stepgo')) [...document.querySelectorAll('#tab-live .stb.done')].pop().click(); const g = document.querySelector('#stepgo'); g.click(); document.querySelector('#stepgo').click(); }"); pg.wait_for_timeout(900)
    g = ev("() => CREWVIEW.gath()")
    ok("Back a step: they are back on Tribal's list", len(g["marks"]) == out, len(g["marks"]))
    ok("Back a step: everyone is sitting again", all(m[6] for m in g["marks"]), [m[0] for m in g["marks"] if not m[6]])
    ok("Back a step: nobody is marked out", ev("() => CREWVIEW.crew.season.cast.every(c => !c.out)"))
    ok("Back a step: the votes can be read again", ev("() => !!document.querySelector('#readnext') || !!document.querySelector('#evtally')"), ev("() => [...document.querySelectorAll('#tab-live button')].map(b => b.id).filter(Boolean).join(' ')"))
    pg.screenshot(path=SH + "sse_4_back.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
