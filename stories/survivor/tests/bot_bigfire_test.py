"""Computer players build the big fire (catalog.js, BUILDS.bigfire): with it on their list and a fire pit at home, a builder starts it going up
on the pit, then carries stones to it an armful a trip until it is big; the small fire burns all the while."""
import sys; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); window.SURVIVOR_CATALOG.BOTS.body.torchRegular = window.SURVIVOR_CATALOG.BOTS.body.torchCasual; Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { CREWVIEW.fillAll(); document.querySelector('#begin').click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    A = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0][0]["who"]
    ev("([n, k]) => (%s)(n, { build: 3 })" % ONLY, [A, "x"])
    ev("() => { CREWVIEW.brain.want = ['bigfire']; }")   # (only the big fire on the build list)
    ev("(n) => { const w = CREWVIEW.whereIs(n), c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.matAt = { map: 'world', x: w.home.x - 2, y: w.home.y + 2 }; c.bot.torches = 3; (CREWVIEW.crew.ground = CREWVIEW.crew.ground || []).push({ map: 'world', x: w.home.x + 1, y: w.home.y + 2, item: 'machete', by: 'TRIBE' }); }", A)
    ev("(n) => { const at = CREWVIEW.botSpot(n); CREWVIEW.crew.things.push({ id: 'tpit', kind: 'firepit', map: 'world', x: at.x, y: at.y + 3, holds: null, found: null, until: Date.now() + 6 * 3600000, wood: 0, food: [] }); }", A)
    def run(secs=240):
        for k in range(secs):
            pg.wait_for_timeout(1000)
            if not ev("(n) => CREWVIEW.botJob(n)", A): return k + 1
        return None
    pit = lambda: ev("() => { const c = CREWVIEW.crew.things.find(q => q.id === 'tpit'); return { up: c.up ? c.up.got.stone || 0 : null, big: !!c.big, lit: c.until > Date.now() }; }")
    ev("(n) => { const w = CREWVIEW.whereIs(n); ['basket_s', 'basket_l'].forEach((k, i) => CREWVIEW.crew.things.push({ id: 'tb' + i, kind: k, map: 'world', x: w.home.x - 3 + i, y: w.home.y - 2, by: 'X', slots: [], cap: [3, 2] })); }", A)   # (its baskets woven already)
    got = ev("(n) => CREWVIEW.botThink(n)", A); run()
    ok("a builder starts the big fire going up on the pit, and brings its first stones", got == "bigstones" and (pit()["up"] or 0) > 0, [got, pit()])
    jobs = []
    for i in range(12):
        g = ev("(n) => CREWVIEW.botThink(n)", A); jobs.append(g)
        if g is None and "aged" not in jobs:   # the stones near camp are used up: a week passes and the beach brings more in
            jobs.append("aged"); ev("() => { const S = CREWVIEW.crew.stones || {}; Object.keys(S).forEach(k => { if (S[k] && S[k][1]) S[k][1] -= 8 * 86400000; }); }"); continue
        if g != "bigstones": break
        run(); 
        if pit()["big"]: break
    q = pit()
    ok("it carries stones to it until it is big (%s trips), and the small fire burned all the while" % len(jobs), q["big"] and q["up"] is None and q["lit"], [jobs, q])
    # THE RAFT: with no shoal to fish (open water), a computer player fishes from the tribe's raft (the deep water: quicker, and big ones)
    w0 = ev("(n) => CREWVIEW.botWater(n, true)", A)
    rf = ev("(n) => { const w = CREWVIEW.whereIs(n), SH = ['w', 'v', 'vs', 'vw', 've']; const G = document.querySelector('#game').contentWindow.G; for (let r = 1; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = w.home.x + dx, y = w.home.y + dy; if (SH.includes(CREWVIEW.tiles(x, y, x, y)[0][0][0]) && [[0,1],[0,-1],[1,0],[-1,0]].some(([i, j]) => 'sg'.includes(G.islandGround(x + i, y + j)))) { CREWVIEW.crew.things.push({ id: 'traft', kind: 'raft', map: 'world', x, y, holds: null, found: null, by: n }); return [x, y]; } } return null; }", A)
    w1 = ev("(n) => CREWVIEW.botWater(n, true)", A)
    ok("with a raft at camp they fish from it, and it can be stood on (%s, then %s)" % (w0, w1), rf and not w0["raft"] and w1 and w1["raft"] and w1["shore"] == rf and w1["walk"], [rf, w0, w1])
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
