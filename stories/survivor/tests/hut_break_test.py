"""The host's Break and the hut (Tom, 2026-12-11, 08:49: "the walls, if I press break, would break just like the chairs would. And maybe the
only thing left standing would be the platform because it's low"): the roof and the walls come off, the platform stays; the walls are
owed first, then the roof, each for the Break's share of its price. Walled with no roof yet: the walls fall. Rain never touches walls."""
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
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => document.querySelector('#demo').click()"); pg.wait_for_timeout(2500)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { c.dials = Object.assign({}, c.dials, { build: 0 }); }); }")   # (nobody mends while we look)
    C = ev("() => ({ B: window.SURVIVOR_CATALOG.BUILDS, K: window.SURVIVOR_CATALOG.TUNE.storm.repair })"); B = C["B"]
    half = lambda n: {k: int(-(-v * C["K"] // 1)) for k, v in n.items()}
    at = ev("""() => { const c = CREWVIEW.crew, P = CREWVIEW.people.find(q => q.cast), x = P.x + 6, y = P.y + 6, mk = (id, dx, more) => Object.assign({ id, map: 'world', x: x + dx, y, kind: 'shelter', holds: null, found: null, by: 'TEST' }, more || {});
      c.things.push(mk('hut1', 0, { walls: true, wear: { v: 0, t: Date.now() } }), mk('hut1r', 1, { of: 'hut1', n: 1 }), mk('hut1r2', 2, { of: 'hut1', n: 2 }));
      c.things.push(Object.assign(mk('wal1', 0, { walls: true }), { y: y + 4, kind: 'platform' }), Object.assign(mk('wal1r', 1, { of: 'wal1', n: 1 }), { y: y + 4, kind: 'platform' }), Object.assign(mk('wal1r2', 2, { of: 'wal1', n: 2 }), { y: y + 4, kind: 'platform' }));
      c.things.push(Object.assign(mk('old1', 0, { wear: { v: 0, t: Date.now() } }), { y: y + 8 }), Object.assign(mk('old1r', 1, { of: 'old1', n: 1 }), { y: y + 8 }), Object.assign(mk('old1r2', 2, { of: 'old1', n: 2 }), { y: y + 8 })); return [x, y]; }""")
    T = lambda i: ev("(i) => CREWVIEW.crew.things.find(c => c.id === i)", i)
    ev("() => { CREWVIEW.rain(true); }"); pg.wait_for_timeout(800); ev("() => { CREWVIEW.rain(false); }")
    ok("rain leaves the walls alone: only the roof wears", T("hut1")["walls"] is True and T("wal1")["walls"] is True)
    # inside the hut before it breaks: two players' mats, a backpack set down, and a computer player lying on its own mat
    ev("""(at) => { const c = CREWVIEW.crew, [x, y] = at; c.mats = Object.assign(c.mats || {}, { GHOST1: { map: 'world', x, y }, GHOST2: { map: 'world', x: x + 1, y } }); c.packs = Object.assign(c.packs || {}, { GHOST1: { map: 'world', x: x + 2, y, inside: 'A coconut' } });
      const P = CREWVIEW.people.find(q => q.cast); window.__bot = P.who; P.x = x + 1; P.y = y; P.seen = true; (P.cast.bot = P.cast.bot || {}).matAt = { map: 'world', x: x + 2, y }; P.matAt = P.cast.bot.matAt; }""", at)
    ev("() => { const P = CREWVIEW.people.find(q => q.who === window.__bot); P.botWait = 1e9; P.job = null; P.route = null; P.then = null; }")   # it stands still while the spill is checked (it would walk off to a job)
    did = ev("() => CREWVIEW.brk()"); pg.wait_for_timeout(500)
    sp = ev("""(at) => { const c = CREWVIEW.crew, [x, y] = at, on = m => !!m && m.y === y && m.x >= x && m.x <= x + 2, P = CREWVIEW.people.find(q => q.who === window.__bot);
      const all = [c.mats.GHOST1, c.mats.GHOST2, c.packs.GHOST1, P.cast.bot.matAt, { x: P.x, y: P.y }]; return { on: all.map(on), far: all.map(m => Math.max(Math.abs(m.x - (x + 1)), Math.abs(m.y - y))), same: new Set(all.map(m => m.x + ',' + m.y)).size, inside: c.packs.GHOST1.inside }; }""", at)
    ok("everything spills out: the two mats, the backpack and the computer player's mat are off the platform, and it is stood beside it (%s)" % sp, not any(sp["on"]), sp)
    ok("each on its own free square near by, nothing lost (what was in the backpack is still in it)", sp["same"] == 5 and max(sp["far"]) <= 6 and sp["inside"] == "A coconut", sp)
    h = T("hut1"); ends = ev("() => CREWVIEW.crew.things.filter(c => c.of === 'hut1').map(c => c.kind)")
    ok("Break on a hut: the roof and the walls are gone, the platform stays, all three tiles of it", h["kind"] == "platform" and h["walls"] is False and "wear" not in h and ends == ["platform", "platform"], [h, ends])
    ok("the walls are what goes back first, for half (%s)" % half(B["walls"]["needs"]), h["up"]["makes"] == "walls" and h["up"]["need"] == half(B["walls"]["needs"]) and h["up"]["got"] == {} and h["up"].get("fix"), h.get("up"))
    ok("and the roof is owed after them, for half (%s)" % half(B["shelter"]["needs"]), len(h.get("owes") or []) == 1 and h["owes"][0]["makes"] == "shelter" and h["owes"][0]["need"] == half(B["shelter"]["needs"]), h.get("owes"))
    w = T("wal1")
    ok("Break on a walled platform with no roof: the walls fall, and are owed for half", w["kind"] == "platform" and w["walls"] is False and w["up"]["makes"] == "walls" and w["up"]["need"] == half(B["walls"]["needs"]) and not w.get("owes"), w)
    o = T("old1")
    ok("a roof from before there were walls: it comes off as it always did, the roof alone is owed", o["kind"] == "platform" and o["up"]["makes"] == "shelter" and o["up"]["need"] == half(B["shelter"]["needs"]) and not o.get("owes") and not o.get("walls"), o)
    ok("no page errors", not errs, errs)
    b.close()
print("\nthe hut and Break: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
