"""Leaving the game (Tom, 2026-12-04): after "It's time for you to go" the voted-out player stands at the end of the boardwalk
until the host boots them; then they are off the island and their screen is the logo. A removed player's torch goes with them."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/boot_"
def tribal(p, real=False):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(8)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); pg.click("#evtalkdone"); pg.wait_for_timeout(500)
    return b, pg, ev, errs
def vote_out(ev, pg, name):
    who = ev("() => CREWVIEW.tc().voters"); other = [w for w in who if w != name][0]
    for w in who: ev("([b, f]) => CREWVIEW.voteAs(b, f)", [w, other if w == name else name])
    pg.wait_for_timeout(300); ev("() => document.querySelector('#evtally').click()"); pg.wait_for_timeout(500)
    for i in range(30):
        if ev("() => !!document.querySelector('#evout')"): break
        ev("() => { const r = document.querySelector('#readnext'); if (r) r.click(); }"); pg.wait_for_timeout(150)
    pg.click("#evout")
    for i in range(80):
        if ev("() => !!document.querySelector('#evsnuff')"): break
        pg.wait_for_timeout(250)
    pg.click("#evsnuff"); pg.wait_for_timeout(500)
with sync_playwright() as p:
    b, pg, ev, errs = tribal(p); who = ev("() => CREWVIEW.tc().voters"); X = who[-1]
    torches0 = ev("() => CREWVIEW.crew.ground.filter(g => /^torch(_l)?$/.test(g.item)).length")
    vote_out(ev, pg, X); pg.click("#evgo"); pg.wait_for_timeout(500)
    ok("after It's time for you to go: a Boot button, and no torch button again", ev("() => !!document.querySelector('#evboot') && !document.querySelector('#evout') && !document.querySelector('#evgo')"), pg.inner_text("#tab-live")[-200:])
    ok("it says where they are", X in pg.inner_text("#bootstat") and "boardwalk" in pg.inner_text("#bootstat"), pg.inner_text("#bootstat"))
    ok("no dead stop the other way: Send home stays locked until they are booted", ev("() => document.querySelector('#tab-live [data-stage=home]').disabled"))
    for i in range(40):
        at = ev("(n) => { const q = CREWVIEW.people.find(p => p.who === n), S = document.querySelector('#game').contentWindow.G.TRIBAL_SET; return [q.x, q.y, S.outEnd.x, S.outEnd.y, !!q.away]; }", X)
        if at[0] == at[2] and at[1] == at[3]: break
        pg.wait_for_timeout(300)
    ok("they walk to the end of the boardwalk and stand there, still on the map", at[0] == at[2] and at[1] == at[3] and not at[4], at); pg.screenshot(path=SH+"1_waiting.png")
    pg.click("#evboot"); pg.wait_for_timeout(600)
    st = ev("(n) => { const q = CREWVIEW.people.find(p => p.who === n); return [!!q.away, !!q.cast.gone, !!q.cast.out]; }", X)
    ok("Boot: they are off the map and out of the game", st == [True, True, True], st)
    ok("the trail moves on: Send home is open", not ev("() => document.querySelector('#tab-live [data-stage=home]').disabled")); pg.screenshot(path=SH+"2_booted.png")
    ok("their snuffed torch still stands on the set", ev("(n) => CREWVIEW.crew.ground.some(g => g.item === 'torch_x' && g.name === n)", X))
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    if "Tribes" not in ev("() => document.querySelector('#ptitle').textContent"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    ok("in Tribes they are marked Gone", ev("(n) => [...document.querySelectorAll('#tab-cast .tag')].some(t => t.textContent === 'Gone')", X))
    pg.reload(); pg.wait_for_timeout(3000)
    st = ev("(n) => { const q = CREWVIEW.people.find(p => p.who === n); return [!!q.away, !!q.cast.gone]; }", X); ok("it is kept: after the page loads again they are still gone", st == [True, True], st)
    ok("no page errors (boot)", not errs, errs); b.close()
    # Back a step after a boot brings them back
    b, pg, ev, errs = tribal(p); who = ev("() => CREWVIEW.tc().voters"); X = who[-1]
    vote_out(ev, pg, X); pg.click("#evgo"); pg.wait_for_timeout(400); pg.click("#evboot"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-stage=read]") if ev("() => !!document.querySelector('#tab-live [data-stage=read]') && !document.querySelector('#tab-live [data-stage=read]').disabled") else None; pg.wait_for_timeout(300)
    if ev("() => !!document.querySelector('#tab-live .stb.done')"):
        ev("() => { if (!document.querySelector('#stepgo')) [...document.querySelectorAll('#tab-live .stb.done')].pop().click(); const g = document.querySelector('#stepgo'); g.click(); document.querySelector('#stepgo').click(); }"); pg.wait_for_timeout(900)
        st = ev("(n) => { const q = CREWVIEW.people.find(p => p.who === n); return [!!q.away, !!q.cast.gone, !!q.cast.out]; }", X)
        ok("Back a step after a boot: they are back in the game, on the map", st == [False, False, False], st)
    else: ok("Back a step is offered after a boot", False, pg.inner_text("#tab-live")[-200:])
    ok("no page errors (back)", not errs, errs); b.close()
    # the booted player's own screen is the logo
    b, pg, ev, errs = tribal(p); fr = [f for f in pg.frames if 'survivor.html' in f.url and 'host=1' not in f.url][0]
    who = ev("() => CREWVIEW.tc().voters"); X = who[-1]; Y = who[0]
    vote_out(ev, pg, X); pg.click("#evgo"); pg.wait_for_timeout(400); pg.click("#evboot"); pg.wait_for_timeout(500)
    seat = lambda n: (ev("(n) => { const S = CREWVIEW.crew.season; S.me = S.cast.find(c => c.name === n).id; CREWVIEW.setSeat('cast'); CREWVIEW.tellGame(); }", n), pg.wait_for_timeout(1500))
    seat(Y); ok("a player still in the game: their screen is the game", fr.evaluate("() => !G.inQueue()"))
    seat(X); ok("the booted player: their screen is held at the logo", fr.evaluate("() => G.inQueue()")); pg.evaluate("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(1200); pg.screenshot(path=SH+"3_logo.png")
    ok("no page errors (logo)", not errs, errs); b.close()
    # removed by the host: the torch goes too, with no snuffed record
    b, pg, ev, errs = tribal(p); who = ev("() => CREWVIEW.tc().voters"); X = who[0]
    n0 = ev("() => [CREWVIEW.torchCount(), CREWVIEW.crew.season.cast.filter(c => !c.out).length, CREWVIEW.crew.ground.filter(g => g.item === 'torch_x').length]")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600); ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(500)
    ev("(w) => { const r = document.querySelector('[data-player=\"' + w + '\"]'); if (r && !r.classList.contains('open')) r.querySelector('.ptop').click(); }", X); pg.wait_for_timeout(300)
    ok("Remove is in Settings, on the player's row", ev("(n) => { const r = document.querySelector('[data-remove=\"' + n + '\"]'); if (!r) return false; r.scrollIntoView(); r.click(); return true; }", X)); pg.wait_for_timeout(300)
    ev("(n) => document.querySelector('[data-remove=\"' + n + '\"]').click()", X); pg.wait_for_timeout(600)
    n1 = ev("() => [CREWVIEW.torchCount(), CREWVIEW.crew.season.cast.filter(c => !c.out).length, CREWVIEW.crew.ground.filter(g => g.item === 'torch_x').length]")
    ok("removed: one player fewer and one torch fewer in the world (%s -> %s)" % (n0[:2], n1[:2]), n1[1] == n0[1] - 1 and n1[0] == n0[0] - 1 and n1[0] <= n1[1], [n0, n1])
    ok("removed: no snuffed torch is left as a record", n1[2] == n0[2] == 0, [n0, n1])
    ok("removed: they are off the map and the cast", ev("(n) => !CREWVIEW.people.some(p => p.who === n) && !CREWVIEW.crew.season.cast.some(c => c.name === n)", X))
    ok("no page errors (remove)", not errs, errs); b.close()
print("FAILS:", fails)
