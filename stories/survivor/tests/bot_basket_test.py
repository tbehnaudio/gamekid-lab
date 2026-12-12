"""Computer players weave the tribe's baskets (Tom, 2026-12-10: woven from screw pine leaves, 6 small, 12 big; worth a camp point, one of
each kind). A builder with its mat fetches the tribe's machete, cuts the leaves, walks the machete straight back, and sets the basket
down at camp, empty; then the other kind; then no more."""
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
    ev("() => { CREWVIEW.brain.want = []; }")   # (nothing else on the build list: this test is the baskets')
    ev("(n) => { const w = CREWVIEW.whereIs(n), c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.matAt = { map: 'world', x: w.home.x - 2, y: w.home.y + 2 }; c.bot.torches = 3;   /* (its mat woven and its torches made already) */ (CREWVIEW.crew.ground = CREWVIEW.crew.ground || []).push({ map: 'world', x: w.home.x + 1, y: w.home.y + 2, item: 'machete', by: 'TRIBE' }); }", A)
    ev("(n) => { const at = CREWVIEW.botSpot(n); CREWVIEW.crew.things.push({ id: 'tpit', kind: 'firepit', map: 'world', x: at.x, y: at.y + 3, holds: null, found: null, until: Date.now() + 6 * 3600000, wood: 0, food: [] }); }", A)
    def run(secs=240):
        for k in range(secs):
            pg.wait_for_timeout(1000)
            if not ev("(n) => CREWVIEW.botJob(n)", A): return k + 1
        return None
    baskets = lambda: ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'basket_s' || c.kind === 'basket_l').map(c => [c.kind, c.by, (c.slots || []).length])")
    got = ev("(n) => CREWVIEW.botThink(n)", A); k = run(); pk = ev("(n) => CREWVIEW.botPack(n)", A)
    ok("a builder with its mat weaves a small basket and sets it down at camp, empty (after %s s)" % k, got == "basket" and baskets() == [["basket_s", A, 0]], [got, baskets()])
    ok("6 leaves went into it, and the machete went back", not pk.get("machete") and not pk.get("leaf") and ev("() => (CREWVIEW.crew.ground || []).some(g => g.item === 'machete')"), pk)
    got = ev("(n) => CREWVIEW.botThink(n)", A); k = run()
    site = ev("() => CREWVIEW.crew.things.filter(c => c.kind === 'site' && c.makes === 'basket_l').map(c => [c.need, c.got])")
    ok("then the big basket, the marker's way (2026-12-11): a load is ten, so the first trip leaves its marker with 10 of 12 leaves (after %s s)" % k, got == "basket" and site == [[{"leaf": 12}, {"leaf": 10}]], [got, site])
    got = ev("(n) => CREWVIEW.botThink(n)", A); k = run()
    ok("a second trip finishes it (after %s s)" % k, got == "basket" and sorted(baskets()) == [["basket_l", A, 0], ["basket_s", A, 0]], [got, baskets()])
    got = ev("(n) => CREWVIEW.botThink(n)", A)
    ok("with one of each at camp, no more baskets", got != "basket", got)
    tr = ev("() => CREWVIEW.crew.season.tribes[0].name")
    camp = sorted(q["key"].split(":")[-1] for q in ev("() => CREWVIEW.scoreSources()") if q["cat"] == "camp" and q["tribe"] == tr)
    ok("both score a camp point for the tribe", "basket_s" in camp and "basket_l" in camp, camp)
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
