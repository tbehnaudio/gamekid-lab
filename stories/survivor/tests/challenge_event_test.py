"""The Challenge event picks it all (Tom, 2026-12-04): the game, what it is for, and the prizes in three boxes
(handed over, at camp, a trip away); then who won, and the prizes are put out."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/chal_"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=challenge]"); pg.wait_for_timeout(400)
    st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => [b.getAttribute('data-stage'), b.disabled])")
    ok("the steps: Set up (open with nobody there), Bring them in, Sit out (open to tap, 2026-12-14), Who won and Send home (locked) (Bring them in is back: 2026-12-08)", st == [["setup", False], ["in", True], ["sit", False], ["play", True], ["result", True], ["home", True]], st)   # (Play: 2026-12-11)
    click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(250))
    click("#evgame"); n = ev("() => document.querySelectorAll('#evgames [data-game]').length"); ok("Game: Pick opens the games as chips (%d)" % n, n >= 10, n)
    ev("() => [...document.querySelectorAll('#evgamekinds button')].find(b => b.textContent === 'Race').click()"); pg.wait_for_timeout(250); g = ev("() => [...document.querySelectorAll('#evgames [data-game]')].map(b => b.textContent)")
    ok("the kinds filter the games (Race: %s)" % g, 1 <= len(g) < n and "Course and puzzle" in g, g)
    click("#evgames [data-game=course]"); ok("tap one: it is the game, and the list folds away", ev("() => document.querySelector('#evgame').textContent") == "Course and puzzle" and not ev("() => !!document.querySelector('#evgames')"))
    ok("For: Reward, Immunity or Both, on Both", ev("() => [...document.querySelectorAll('#evkind button')].map(b => b.textContent).join() === 'Reward,Immunity,Both' && document.querySelector('#evkind .on').textContent === 'Both'"))
    bx = ev("() => [...document.querySelectorAll('#tab-live .pbox')].map(f => f.getAttribute('data-box') + ':' + f.querySelector('span').textContent)"); ok("three boxes for the prizes", bx == ["hand:Handed over", "camp:At camp", "trip:A trip away"], bx)
    click("#evaddprize"); ids = ev("() => [...document.querySelectorAll('#evprizegrid [data-addprize]')].map(b => b.getAttribute('data-addprize'))")
    ok("Add a prize: reward items, advantages and trips; never a torch (%d)" % len(ids), all(x in ids for x in ["machete", "flint", "tarp", "coconut", "idol", "advantage", "trip:feast"]) and "torch" not in ids, ids)
    for x in ["machete", "coconut", "trip:feast", "idol"]: click("#evprizegrid [data-addprize='%s']" % x)
    where = lambda: ev("() => Object.fromEntries([...document.querySelectorAll('#tab-live .pbox')].map(f => [f.getAttribute('data-box'), [...f.querySelectorAll('[data-prize]')].map(b => b.getAttribute('data-prize'))]))")
    w = where(); ok("each prize starts in the box the show would use", w == {"hand": ["machete", "idol"], "camp": ["coconut"], "trip": ["trip:feast"]}, w); pg.screenshot(path=SH+"1_setup.png")
    click("#evaddprize"); click("#tab-live [data-prize=machete]"); mv = ev("() => [...document.querySelectorAll('#tab-live .moveto button')].map(b => b.textContent)")
    ok("tap a prize: move it to the other box, or take it off (an item cannot be a trip)", len(mv) == 2 and "At camp" in mv[0] and "Take off" in mv[1], mv); pg.screenshot(path=SH+"2_move.png")
    click("#tab-live .moveto [data-move=camp]"); w = where(); ok("moved: the machete waits at camp now", sorted(w["camp"]) == ["coconut", "machete"] and w["hand"] == ["idol"], w)
    click("#tab-live [data-prize=machete]"); click("#tab-live .moveto [data-move=hand]")
    click("#evkind button:nth-child(2)"); ok("Immunity only: no prize boxes", not ev("() => !!document.querySelector('#tab-live .pbox')")); click("#evkind button:nth-child(3)"); w = where(); ok("back to Both: the prizes were kept", w["hand"] == ["idol", "machete"] or w["hand"] == ["machete", "idol"], w)
    # advantages follow the season's rules
    ev("() => { CREWVIEW.crew.season.rules.idols = false; }"); click("#evaddprize"); ids = ev("() => [...document.querySelectorAll('#evprizegrid [data-addprize]')].map(b => b.getAttribute('data-addprize'))"); ok("a season without idols does not offer one as a prize", "idol" not in ids and "advantage" in ids, ids); ev("() => { CREWVIEW.crew.season.rules.idols = true; }"); click("#evaddprize")
    click("#evready"); st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => [b.getAttribute('data-stage'), b.disabled, b.classList.contains('done')])")
    ok("Ready: Set up is ticked; Bring them in opens; Who won waits until they are at a challenge", st == [["setup", False, True], ["in", False, False], ["sit", False, True], ["play", True, False], ["result", True, False], ["home", True, False]], st)   # (Play: ticked by itself, a game on the call)
    # send them
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='0']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.click("#gather"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    ok("at the challenge: Who won is open, and the choices were kept", ev("() => !document.querySelector('#tab-live [data-stage=result]').disabled && !!document.querySelector('#evwon')") and "Course and puzzle" in pg.inner_text("#tab-live"), pg.inner_text("#tab-live")[-200:])
    g0 = ev("() => (CREWVIEW.crew.ground || []).length"); click("#evwon [data-won='0']"); ok("tap the winner: it says what they won, and offers the prizes", "reward and immunity" in pg.inner_text("#wonstat") and ev("() => document.querySelector('#evgive').textContent") == "Give the prizes", pg.inner_text("#wonstat")); pg.screenshot(path=SH+"3_won.png")
    click("#evgive"); pg.wait_for_timeout(400)   # (it moves on to Send home by itself, where the line stays in view)
    put = ev("""() => { const S = CREWVIEW.crew.season, g = document.querySelector('#game').contentWindow.G, win = CREWVIEW.people.filter(p => p.cast && p.cast.tribe === 0), cx = win.reduce((a, p) => a + p.x, 0) / win.length, cy = win.reduce((a, p) => a + p.y, 0) / win.length, camp = g.islandBeach(S.tribes[0].camp);
       return (CREWVIEW.crew.ground || []).filter(q => ['machete', 'idol', 'coconut'].includes(q.item)).map(q => [q.item, Math.round(Math.max(Math.abs(q.x - cx), Math.abs(q.y - cy))), Math.round(Math.max(Math.abs(q.x - camp.x), Math.abs(q.y - camp.y)))]); }""")
    d = {q[0]: q for q in put}
    ok("handed over: the machete and the idol lie by the winners at the challenge", "machete" in d and "idol" in d and d["machete"][1] <= 10 and d["idol"][1] <= 10 and d["machete"][2] > 100, put)
    ok("at camp: the coconut waits at the winners' camp", "coconut" in d and d["coconut"][2] <= 16 and d["coconut"][1] > 100, put)
    ok("a trip puts nothing out, and the line says so", ev("() => (CREWVIEW.crew.ground || []).length") == g0 + 3 and "Feast" in pg.inner_text("#givenstat") and "3 prizes" in pg.inner_text("#givenstat"), pg.inner_text("#givenstat")); pg.screenshot(path=SH+"4_given.png")
    ok("the winner is fixed once the prizes are out, and the step is ticked", ev("() => [...document.querySelectorAll('#evwon button')].every(b => b.disabled) && document.querySelector('#tab-live [data-stage=result]').classList.contains('done')"))
    ev("() => { if (!document.querySelector('#stepgo')) [...document.querySelectorAll('#tab-live .stb.done')].pop().click(); const g = document.querySelector('#stepgo'); g.click(); document.querySelector('#stepgo').click(); }"); ok("Back a step: the prizes come back off the ground, and the winner can be picked again", ev("() => (CREWVIEW.crew.ground || []).length") == g0 and ev("() => !document.querySelector('#evwon button').disabled"), ev("() => (CREWVIEW.crew.ground || []).length"))
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
