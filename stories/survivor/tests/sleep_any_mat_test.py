"""Lie on any laid mat, first come (Tom, 2026-12-11, 09:05): sleep is paid to whoever lies where a mat lies, whoever wove it; no more
sleepers than mats; under a hut's roof with a mat anywhere in the hut."""
from playwright.sync_api import sync_playwright
fails = []
def check(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:320] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    hp = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    hev = hp.evaluate
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    hev("() => { CREWVIEW.fillAll(); CREWVIEW.crew.season.rules.startItems = []; document.querySelector('#begin').click(); }"); hp.wait_for_timeout(600)
    hev("() => { CREWVIEW.crew.season.rules.bots = 'off'; CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); hp.wait_for_timeout(1200)
    Q = hev("() => CREWVIEW.bots()"); A, Bn, home = Q[0]["who"], Q[1]["who"], Q[0]["home"]
    S = hev("() => window.SURVIVOR_CATALOG.TUNE.sleep")
    def night2(who):   # two dry hours of night just gone
        hev("() => { const S = CREWVIEW.crew.season, now = Date.now(); S.clock = { day: 7, night: 5, start: now - 10 * 3600000 }; CREWVIEW.crew.weather = { rain: [] }; }")
        hev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sleep = { v: 0, t: Date.now() - 2 * 3600000 }; }", who)
        hev("() => CREWVIEW.sleepTick()"); return hev("(n) => CREWVIEW.sleepOf(n)", who)["v"]
    hev("(n) => CREWVIEW.sleeper(n)", A)
    v = night2(A); check("on its own mat on the ground, two hours of night: %s" % (2 * S["mat"]), abs(v - 2 * S["mat"]) < 0.01, v)
    hev("(n) => { const P = CREWVIEW.people.find(q => q.who === n); P.cast.bot.matAt = null; P.matAt = null; }", A)
    v = night2(A); check("with no mat under it: nothing", v == 0, v)
    hev("([n, h]) => { CREWVIEW.crew.mats = { SOMEONE: { map: 'world', x: h.x, y: h.y } }; }", [A, home])
    v = night2(A); check("lying on a mat another player left laid: it is paid all the same (\"they could just lay on that\")", abs(v - 2 * S["mat"]) < 0.01, v)
    hev("([n, h]) => { CREWVIEW.crew.mats = {}; (CREWVIEW.crew.ground = CREWVIEW.crew.ground || []).push({ map: 'world', x: h.x, y: h.y, item: 'mat', by: 'X' }); }", [A, home])
    v = night2(A); check("or on a mat left loose on the ground", abs(v - 2 * S["mat"]) < 0.01, v)
    # in a hut: a mat anywhere inside serves whoever lies inside, up to the number of mats
    hev("""([h, a, b]) => { const C = CREWVIEW.crew; C.ground = C.ground.filter(g => g.item !== 'mat'); const mk = (id, dx, more) => Object.assign({ id, map: 'world', x: h.x + dx, y: h.y, kind: 'shelter', holds: null, found: null }, more || {});
      C.things.push(mk('thut', 0, { walls: true, wear: { v: 0, t: Date.now() } }), mk('thutr', 1, { of: 'thut', n: 1 }), mk('thutr2', 2, { of: 'thut', n: 2 })); C.mats = { SOMEONE: { map: 'world', x: h.x + 2, y: h.y } };
      const B = CREWVIEW.people.find(q => q.who === b); B.x = h.x + 1; B.y = h.y; B.cast.bot = B.cast.bot || {}; B.cast.bot.matAt = null; B.matAt = null; }""", [home, A, Bn])
    hev("([n, h]) => { const P = CREWVIEW.people.find(q => q.who === n); P.x = h.x + 1; P.y = h.y; P.cast.bot = P.cast.bot || {}; P.cast.bot.matAt = null; P.matAt = null; }", [Bn, home])
    on = lambda: hev("([a, b]) => [a, b].map(n => window.SURVIVOR_SCORE.onOwnMat(CREWVIEW.people.find(q => q.who === n)))", [A, Bn])
    o1 = on(); va = night2(A)
    check("in a hut with one mat in it, two lying inside: the first has it (and the roof's rate, %s), the other has none" % va, o1 == [True, False] and abs(va - 2 * S["roof"]) < 0.01, [o1, va])
    hev("(h) => { CREWVIEW.crew.mats.ANOTHER = { map: 'world', x: h.x, y: h.y }; }", home)
    check("with two mats in it, both are on a mat", on() == [True, True], on())
    check("no page errors on the host's page", not herr, herr)
    b.close()
print("\nlie on any laid mat: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
