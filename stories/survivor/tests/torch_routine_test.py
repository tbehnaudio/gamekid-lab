"""Pretend players do the whole torch routine; the snuff shows on the host's map; Let them roam; the voted-out player stays behind (Tom's Tribal run, 2026-12-04)."""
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
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    pg.click("#gather")                                            # cinematic: by boat, then on foot
    G = lambda: ev("() => CREWVIEW.gath()")
    for i in range(120):
        g = G()
        if g and len(g["marks"]) == 6: break
        pg.wait_for_timeout(1000)
    world = lambda: ev("() => (CREWVIEW.crew.ground || []).filter(g => /^torch(_l)?$/.test(g.item)).length")
    T = lambda: ev("() => CREWVIEW.people.filter(p => p.cast && p.cast.tribe === 0).map(p => [p.who, p.torch || null, !!p.sat])")
    n0 = world() + sum(1 for q in T() if q[1]); ok("six sent: six torches are in the world for them, like the stumps", n0 == 6, [world(), T()])
    behind = ev("() => { const S = document.querySelector('#game').contentWindow.G.TRIBAL_SET, v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }; return (CREWVIEW.crew.ground || []).filter(g => g.item === 'torch').every(g => S.seats.some(q => q.x - v[q.face][0] === g.x && q.y - v[q.face][1] === g.y)); }")
    ok("each torch stands behind a stump, as on the show", behind)
    pg.wait_for_timeout(1500); pg.screenshot(path=SH + "tr_2_fetching.png")
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(400)
    for i in range(40):
        if all(q[1] == "unlit" for q in T()) or any(q[2] for q in T()): break
        pg.wait_for_timeout(1000)
    pg.wait_for_timeout(3000)
    ok("the fire-lighting ceremony: before the host's word they hold their torches unlit, nobody sits (2026-12-14)", not any(q[1] == "lit" or q[2] for q in T()), T())
    ok("Light the torches is the stage after Bring them in", ev("() => !!document.querySelector('#evlight')") or ev("() => [...document.querySelectorAll('#tab-live .stb')].some(b => /Light the torches/.test(b.textContent))"))
    ev("() => { const b = [...document.querySelectorAll('#tab-live .stb')].find(b => /Light the torches/.test(b.textContent)); if (b) b.click(); }"); pg.wait_for_timeout(400)
    ok("the stage is open while they stand: its button is there", ev("() => !!document.querySelector('#evlight')"))
    pg.screenshot(path="/home/claude/shots/b13_light.png")
    pg.click("#evlight")
    for i in range(60):
        if all(t[2] for t in T()): break
        pg.wait_for_timeout(1000)
    t = T(); ok("each picks one up, lights it and sits", all(q[1] == "lit" and q[2] for q in t), t)
    ok("the torches left the ground of this set", ev("() => { const S = document.querySelector('#game').contentWindow.G.TRIBAL_SET; return (CREWVIEW.crew.ground || []).filter(g => S.near(g.x, g.y, 20)).length; }") == 0)
    pg.wait_for_timeout(600); pg.screenshot(path=SH + "tr_3_seated.png")
    # the snuff, straight
    who = t[2][0]; ev("(n) => CREWVIEW.snuffWalk(n)", who)
    seen = False
    for i in range(80):
        st = [q for q in T() if q[0] == who][0]
        if st[1] == "out": seen = True; pg.wait_for_timeout(350); pg.screenshot(path=SH + "tr_4_snuffed.png"); break
        pg.wait_for_timeout(150)
    ok("the voted-out player carried the torch up, and it is out", seen)
    pg.wait_for_timeout(5000)
    ok("they are off Tribal's list", len(G()["marks"]) == 5)
    rec = ev("() => (CREWVIEW.crew.ground || []).filter(g => g.item === 'torch_x').map(g => g.name)")
    ok("the snuffed torch stays on the set, with their name; they left without it", rec == [who] and [q for q in T() if q[0] == who][0][1] is None, [rec, T()])
    pg.wait_for_timeout(500); pg.screenshot(path=SH + "tr_4b_record.png")
    ev("(n) => { CREWVIEW.crew.season.cast.find(c => c.name === n).out = true; }", who)
    # let them roam: everyone stands up
    seats = {q[0]: (q[3], q[4]) for q in G()["marks"]}
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    ok("Roam and Home are no longer on the tribe's head (they are in Events: Tom, 2026-12-07)", not ev("() => !!document.querySelector('#tab-cast .tcol [data-roam]')"))
    ok("the head is just the tribe's name (no beach, no island)", ev("() => !document.querySelector('#tab-cast .tcol h2 small')"))
    pg.screenshot(path=SH + "tr_5_tribes.png")
    ev("() => CREWVIEW.tripGo('Tribal', 'roam')"); pg.wait_for_timeout(2500)   # as Events' Let them roam does
    now = ev("() => CREWVIEW.people.filter(p => p.cast && p.cast.tribe === 0 && !p.cast.out).map(p => [p.who, p.x, p.y, !!p.sat, !!p.hold])")
    ok("Let them roam: everyone is up off their stump and free", all((q[1], q[2]) != seats.get(q[0]) and not q[3] and not q[4] for q in now), now)
    pg.screenshot(path=SH + "tr_6_roam.png")
    # home with Move: the voted-out one is not taken
    ok("the voted-out player's tick is off", ev("(n) => [...document.querySelectorAll('#tab-cast [data-tp]')].find(b => b.getAttribute('data-tp') === n).disabled", who))
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='camp']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.click("#gather"); pg.wait_for_timeout(2500)
    S = ev("() => { const S = document.querySelector('#game').contentWindow.G.TRIBAL_SET; return [S.c.x, S.c.y]; }")
    far = ev("() => CREWVIEW.people.filter(p => p.cast && p.cast.tribe === 0).map(p => [p.who, p.x, p.y])")
    ok("Move home: the tribe went, the voted-out player did not", all((abs(q[1] - S[0]) > 60) != (q[0] == who) for q in far), [who, far])
    # sent to Tribal again: every one of them has a torch in the world already, so none appear
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200); pg.click("#gather"); pg.wait_for_timeout(2500)
    ok("the second time: no new torches come into the world", world() == 0, world())
    # another tribe, at the other site: theirs appear there
    ev("() => { CREWVIEW.openMove([1]); CREWVIEW.pickArea('MANA: TRIBAL COUNCIL EAST'); }"); pg.wait_for_timeout(300); pg.click("#gather"); pg.wait_for_timeout(2500)
    E = ev("() => { const S = document.querySelector('#game').contentWindow.G.TRIBAL_SETS[1]; return (CREWVIEW.crew.ground || []).filter(g => /^torch/.test(g.item) && S.near(g.x, g.y, 20)).length; }")
    ok("another tribe sent to the east site: six torches there", E + sum(1 for q in ev("() => CREWVIEW.people.filter(p => p.cast && p.cast.tribe === 1).map(p => [p.who, p.torch || null])") if q[1]) == 6, E)
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
