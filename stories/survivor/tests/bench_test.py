"""The bench (Tom, 2026-12-04): "seats two, each gets the chair rate"; "a bench should be a piece of furniture where you both have to put in
the resources"; sitting with a friend "you both can get a little boost to your score", capped: both seats filled each earns 0.50 an hour, not
0.25, for at most 2 hours a day. 20 bamboo and 4 twine (C; 18 until the price ladder, 2026-12-10), 2 points. Two tiles wide."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/bench/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(800)
B = ev("() => G.SURVIVOR_BUILDS.bench"); ids = ev("() => Object.keys(G.SURVIVOR_BUILDS)")
check("BENCH is on the BUILD list: 20 bamboo and 4 twine, 2 points", B and B["needs"] == {"bamboo": 20, "twine": 4} and B["pts"] == 2, B)
def close():
    for i in range(10):
        if not ev("() => !!(G.busy || G.dlg || G.listUI)"): break
        pg.keyboard.press("x"); pg.wait_for_timeout(300)
things = lambda: ev("() => G.survivorCrew().things.filter(c => /site|bench/.test(c.kind)).map(c => ({ kind: c.kind, x: c.x, y: c.y, of: c.of || null, got: c.got || null, gave: c.gave || null }))")
# a clear place: sand with two clear tiles to his right
spot = ev("""() => { const r = G.map.world, P = G.player, x0 = r.x0 + P.tx, y0 = r.y0 + P.ty, ok = (x, y) => 'sg'.includes(G.islandGround(x, y)); for (let q = 0; q < 30; q++) for (let dy = -q; dy <= q; dy++) for (let dx = -q; dx <= q; dx++) { const x = x0 + dx, y = y0 + dy; if ([0, 1, 2, 3].every(i => ok(x + i, y)) && [0, 1, 2, 3].every(i => ok(x + i, y + 1))) return [x, y]; } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); G.player.dir = 'right'; const f = G.S.flags; f.hand = null; f.bamboo = 20; f.twine = 4; }", spot); pg.wait_for_timeout(900)
ev("() => { G.runScript(G.survivorBuild); }"); pg.wait_for_timeout(700)
for k in range(ids.index("bench")): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(120)
pg.keyboard.press("z"); pg.wait_for_timeout(600); pg.keyboard.press("z"); pg.wait_for_timeout(900); close()
t = things(); L.shot(o + "1_site.png")
check("placed: the site takes two tiles side by side", len(t) == 2 and sorted(q["kind"] for q in t) == ["site", "siteend"] and abs(t[0]["x"] - t[1]["x"]) == 1 and t[0]["y"] == t[1]["y"], t)
F = lambda k: ev("(k) => G.S.flags[k] || 0", k)
ev("() => { G.player.dir = 'right'; }"); pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(900); close()
site = [q for q in things() if q["kind"] == "site"][0]
check("he has all 20 bamboo and 4 twine, but only half goes in: 10 and 2", site["got"] == {"bamboo": 10, "twine": 2} and F("bamboo") == 10 and F("twine") == 2, [site, F("bamboo"), F("twine")])
pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(900); close(); site = [q for q in things() if q["kind"] == "site"][0]
check("pressing again gives no more: his half is in", site["got"] == {"bamboo": 10, "twine": 2} and F("bamboo") == 10, site)
ev("() => { G.S.flags.me = Object.assign({}, G.S.flags.me || {}, { id: 'other', name: 'SECOND' }); }"); who = ev("() => G.survivorCrew().things.find(c => c.kind === 'site').gave")
pg.keyboard.down("z"); pg.wait_for_timeout(420); pg.keyboard.up("z"); pg.wait_for_timeout(1200); close(); t = things()
check("a second player gives the other half: BUILT, both tiles are the bench", len(t) == 2 and all(q["kind"] == "bench" for q in t), [t, who]); L.shot(o + "2_bench.png")
ev("() => { G.player.dir = 'right'; }"); pg.keyboard.press("z"); pg.wait_for_timeout(1200); ch = ev("() => G.S.flags.chair")
check("A facing it: he steps onto the near seat and sits", bool(ch), ch); L.shot(o + "3_sitting.png")
check("no page errors in the game", not errs, errs)
L.close()

from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); hp = cx.new_page(); herr = []
    hp.on("pageerror", lambda e: herr.append(str(e)[:300]))
    hp.goto("http://localhost:8811/survivor_crew.html"); hp.wait_for_timeout(2200); hp.evaluate("() => localStorage.clear()"); hp.reload(); hp.wait_for_timeout(2800)
    hev = hp.evaluate
    hp.click("#tools [data-tool=gear]"); hp.wait_for_timeout(500)
    hev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); hp.wait_for_timeout(600)
    hev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.skipOpening(true); }"); hp.wait_for_timeout(1200)
    t0 = [q for q in hev("() => CREWVIEW.bots()") if q["tribe"] == 0]; A, M = t0[0]["who"], t0[1]["who"]
    clock = lambda h: hev("(h) => { CREWVIEW.crew.season.clock = { day: 7, night: 5, start: Date.now() - h * 3600000 }; }", h)
    since = lambda n, h: hev("([n, h]) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sit = Object.assign(c.sit || {}, { v: 0, t: Date.now() - h * 3600000 }); }", [n, h])
    check("two of a tribe, out of the game, side by side on a bench", hev("([n, m]) => CREWVIEW.benchPair(n, m)", [A, M]))
    clock(4); since(A, 1); since(M, 1); hev("() => CREWVIEW.sleepTick()"); s = hev("(n) => CREWVIEW.sitOf(n)", A); s2 = hev("(n) => CREWVIEW.sitOf(n)", M)
    PAIR = hev("() => window.SURVIVOR_CATALOG.TUNE.sleep.pair"); check("the dial: two on a bench earn 1 an hour each (2026-12-11; it was 0.5)", PAIR == 1, PAIR)
    check("one hour together: the pair rate each, not the chair's 0.25", s and abs(s["v"] - PAIR) < 0.01 and s2 and abs(s2["v"] - PAIR) < 0.01, [s, s2])
    clock(5); since(A, 3); since(M, 3); hev("() => CREWVIEW.sleepTick()"); s = hev("(n) => CREWVIEW.sitOf(n)", A)
    check("three hours more the same day: sitting pays 2 hours a day in all (2026-12-10), so one more hour, at the pair rate", s and abs(s["v"] - PAIR) < 0.01, s)
    hev("(m) => CREWVIEW.benchUp(m)", M); clock(4); hev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sit = { v: 0, t: Date.now() - 2 * 3600000 }; }", A); hev("() => CREWVIEW.sleepTick()"); s = hev("(n) => CREWVIEW.sitOf(n)", A)
    check("alone on the bench: the chair's rate, 0.25 an hour", s and abs(s["v"] - 0.5) < 0.01, s)
    check("no page errors on the host's page", not herr, herr)
    b.close()
print("FAILS:", fails)
