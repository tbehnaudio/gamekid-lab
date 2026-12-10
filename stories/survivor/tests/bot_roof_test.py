"""Computer players mend the roof (Tom, 2026-12-10, 07:11: computer players do "everything that a real player would do"). When the tribe's
roof shows wear, one who cares for building fetches the machete, cuts 6 fronds, walks the machete back and mends a step."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
ONLY = "(n, on) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); Object.assign(c.dials, { tribe: 1, lazy: 0 }, on); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.v = 1; c.bot.t = Date.now(); c.bot.w = { v: 1, t: Date.now(), fed: 0, can: 0 }; c.bot.at = { explore: Date.now(), company: Date.now(), rest: Date.now() }; }"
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
    ev("(n) => { const at = CREWVIEW.botSpot(n), C = CREWVIEW.crew, now = Date.now(); const at2 = CREWVIEW.botSpot(n); C.things.push({ id: 'bp0', kind: 'firepit', map: 'world', x: at2.x, y: at2.y + 2, holds: null, found: null, until: now + 6 * 3600000, wood: 0, food: [] }); C.things.push({ id: 'br0', kind: 'shelter', map: 'world', x: at.x, y: at.y, holds: null, found: null, wear: { v: 1.4, t: now } }); C.weather = { rain: [], storm: [] }; C.ground = (C.ground || []).concat([{ map: 'world', x: at2.x + 2, y: at2.y + 2, item: 'machete', by: 'TRIBE' }]); }", A)
    wear = lambda: ev("() => { const c = CREWVIEW.crew.things.find(q => q.id === 'br0'); return c.wear.v; }")
    ev("([n, k]) => (%s)(n, { build: 3 })" % ONLY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A)
    ok("a builder sees the roof a little sparse and goes to mend it", got == "roof", got)
    for k in range(150):
        pg.wait_for_timeout(1000)
        if not ev("(n) => CREWVIEW.botJob(n)", A): break
    w = wear(); pk = ev("(n) => CREWVIEW.botPack(n)", A)
    ok("a step mended (1.4 to 0.4): fronds cut, the machete back, the fronds spent (after %d s)" % (k + 1), abs(w - 0.4) < 0.05 and not pk.get("machete") and not pk.get("frond"), [w, pk])
    got = ev("(n) => CREWVIEW.botThink(n)", A)
    ok("a roof that is full again is left alone", got != "roof", got)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
