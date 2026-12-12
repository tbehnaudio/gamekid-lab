"""Computer players sleep and sit (Tom, 2026-12-07: schedules "that mirror what human play would be on all spectrums of grinder to
casual"; "Off its schedule, it is gone ... unless sitting or sleeping"; computer players do every mechanic a real player can).
They weave a mat (machete, 3 fronds, the machete walked back), log off at the end of their hours where they earn most, are paid for
sleep and sitting as a player is, and come back when their hours begin. With no mat and no chair they are gone from the island."""
from playwright.sync_api import sync_playwright
import datetime
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:400] if d != "" else ""), flush=True)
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
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; if (c.dials) Object.keys(c.dials).forEach(k => { c.dials[k] = 0; }); }); CREWVIEW.crew.ground = (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock'); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    ev("() => { const G = document.querySelector('#game').contentWindow.G, st = (CREWVIEW.crew.stones = CREWVIEW.crew.stones || {}), t = Date.now(); G.ISLAND_SET.boat.filter(q => /CAMP/.test(q.name)).forEach(q => { const c = G.islandBeach(q.name); for (let y = c.y - 75; y <= c.y + 75; y++) for (let x = c.x - 75; x <= c.x + 75; x++) { const g = G.islandGround(x, y); if (g === 'z' || g === 'zg') st[x + ',' + y] = [1, t]; } }); }")   # no loose stones left: this test is not about ringing a fire pit (2026-12-09)
    t0 = [q for q in ev("() => CREWVIEW.bots()") if q["tribe"] == 0]; A, B2, C3 = t0[0]["who"], t0[1]["who"], t0[2]["who"]
    def idle(n, secs=150):
        for k in range(secs):
            pg.wait_for_timeout(1000)
            if not ev("(n) => CREWVIEW.botJob(n)", n): return k + 1
        return None
    off = lambda n: ev("(n) => CREWVIEW.botOff(n)", n)
    # 1. WEAVING THE MAT
    ev("(n) => { const w = CREWVIEW.whereIs(n), C = CREWVIEW.crew; C.ground = (C.ground || []).filter(g => g.item !== 'machete'); C.things.forEach(c => { if (Array.isArray(c.slots)) c.slots = c.slots.filter(q => !q || q[0] !== 'machete'); if (Array.isArray(c.spots)) c.spots = c.spots.filter(k => k !== 'machete'); }); const s = CREWVIEW.botSpot(n); C.ground.push({ map: 'world', x: s.x, y: s.y, item: 'machete', by: 'TRIBE' }); }", A)
    mach = ev("() => CREWVIEW.crew.ground.filter(g => g.item === 'machete').map(g => [g.x, g.y])")
    ev("([n, k]) => (%s)(n, { rest: 1, tribe: 3 })" % ONLY, [A, "x"]); got = ev("(n) => CREWVIEW.botThink(n)", A); took = idle(A)
    o = off(A); pk = ev("(n) => CREWVIEW.botPack(n)", A)
    ok("Rest 1, no mat, the machete at camp: they set about a mat", got == "mat", got)
    ok("the mat is woven and laid near camp (after %s s)" % took, o and o["mat"] and not pk.get("mat") and not pk.get("leaf") and not pk.get("frond"), [o, pk])
    ok("the machete is back where it lay", ev("() => CREWVIEW.crew.ground.filter(g => g.item === 'machete').map(g => [g.x, g.y])") == mach and not pk.get("machete"), mach)
    ev("([n, k]) => (%s)(n, { rest: 0, tribe: 1 })" % ONLY, [B2, "x"])
    ok("Rest 0: never a mat", "mat" not in [q["kind"] for q in ev("(n) => CREWVIEW.botScores(n)", B2)], ev("(n) => CREWVIEW.botScores(n)", B2))
    # 2. HOURS OVER, NIGHT AHEAD: on its mat, asleep, paid
    hr = datetime.datetime.now().hour + datetime.datetime.now().minute / 60
    offhours = "(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sched = 'casual'; c.shift = Math.round((%f - 3) * 60); }" % hr   # 3 in the morning by its own clock: a casual is out until the evening
    ev("() => { CREWVIEW.crew.season.clock = { day: 1, night: 12, start: Date.now() - 3 * 3600000 }; }")   # deep in a long night
    ev(offhours, A)
    for k in range(60):
        pg.wait_for_timeout(1000); o = off(A)
        if o and o["off"]: break
    w = ev("(n) => CREWVIEW.whereIs(n)", A)
    ok("its hours over, more night than day ahead: it walks to its mat and logs off there, still to be seen", o and o["off"] and o["off"]["where"] == "mat" and [w["x"], w["y"]] == [o["mat"]["x"], o["mat"]["y"]] and o["seen"], [o, w])
    ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sleep = { v: 0, t: Date.now() - 2 * 3600000 }; }", A); ev("() => CREWVIEW.sleepTick()")
    z = ev("(n) => CREWVIEW.sleepOf(n)", A)
    ok("two hours of night on its mat: 0.5, as a player is paid", z and abs(z["v"] - 0.5) < 0.01 and z["asleep"], z)
    pg.wait_for_timeout(3000); w2 = ev("(n) => CREWVIEW.whereIs(n)", A)
    ok("logged off, it stays still (no wandering off the mat)", [w2["x"], w2["y"]] == [w["x"], w["y"]] and not ev("(n) => CREWVIEW.botJob(n)", A), w2)
    # 3. MORE DAY AHEAD, A CHAIR AT CAMP: in the chair
    ev("(n) => { const s = CREWVIEW.botSpot(n); CREWVIEW.crew.things.push({ id: 'tchair', map: 'world', x: s.x, y: s.y, kind: 'chair', holds: null, found: null }); }", C3)
    ev("() => { CREWVIEW.crew.season.clock = { day: 12, night: 1, start: Date.now() - 3 * 3600000 }; }")
    ev("([n, k]) => (%s)(n, { rest: 1, tribe: 1 })" % ONLY, [C3, "x"]); ev("(n) => { CREWVIEW.crew.season.cast.find(q => q.name === n).bot.matAt = { map: 'world', x: CREWVIEW.whereIs(n).home.x, y: CREWVIEW.whereIs(n).home.y + 1 }; }", C3)
    ev(offhours, C3)
    for k in range(60):
        pg.wait_for_timeout(1000); o = off(C3)
        if o and o["off"]: break
    ok("more day than night ahead and a free chair: it logs off sitting in the chair", o and o["off"] and o["off"]["where"] == "chair" and o["seen"], o)
    ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.sit = { v: 0, t: Date.now() - 2 * 3600000 }; }", C3); ev("() => CREWVIEW.sleepTick()")
    s = ev("(n) => CREWVIEW.sitOf(n)", C3)
    ok("two hours of day in the chair: 0.5", s and abs(s["v"] - 0.5) < 0.01 and s["sitting"], s)
    # 4. NO MAT, NO CHAIR: gone
    ev("() => { CREWVIEW.crew.things = CREWVIEW.crew.things.filter(c => c.kind !== 'chair'); }")
    ev("([n, k]) => (%s)(n, { rest: 0, tribe: 1 })" % ONLY, [B2, "x"]); ev(offhours, B2)
    for k in range(30):
        pg.wait_for_timeout(1000); o = off(B2)
        if o and o["off"]: break
    ok("no mat and no chair: it logs off where it stands and is gone from the island", o and o["off"] and not o["off"]["where"] and not o["seen"], o)
    # 5. ITS HOURS BEGIN: back
    ev("(n) => { CREWVIEW.crew.season.cast.find(q => q.name === n).sched = 'always'; }", B2); ev("(n) => { CREWVIEW.crew.season.cast.find(q => q.name === n).sched = 'always'; }", A)
    pg.wait_for_timeout(2000); ob, oa = off(B2), off(A)
    ok("its hours begin: it is back on the island, logged on", ob and not ob["off"] and ob["seen"] and oa and not oa["off"], [ob, oa])
    # 6. THE HOST'S CARD: its schedule beside the dials
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(600)
    ev("() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Players' && b.offsetWidth).click()"); pg.wait_for_timeout(600)
    ev("(n) => document.querySelector('.prow[data-player=\"' + n + '\"] .ptop').click()", C3); pg.wait_for_timeout(600)
    seg = ev("() => [...document.querySelectorAll('.schedseg button')].map(b => [b.textContent, b.className.includes('on')])")
    ok("the card shows its schedule, Grinder Regular Casual Always, with its own lit (%s)" % seg, [q[0] for q in seg] == ["Grinder", "Regular", "Casual", "Always"] and [q[1] for q in seg] == [False, False, True, False], seg)
    # NO SPECIAL TREATMENT (Tom, 2026-12-12): its mat is in the shared list like a player's, and a player can take it
    ev("([n, k]) => (%s)(n, { rest: 1 })" % ONLY, [C3, "x"]); ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); c.bot.matAt = { map: 'world', x: CREWVIEW.whereIs(n).home.x + 2, y: CREWVIEW.whereIs(n).home.y + 1 }; c.bot.matT = Date.now() - 5000; CREWVIEW.botThink(n); }", C3)
    m = ev("(n) => (CREWVIEW.crew.mats || {})[n] || null", C3)
    ok("a computer player's laid mat is in the shared mat list, for players to see and take", bool(m), m)
    ev("(n) => { (CREWVIEW.crew.matGone = CREWVIEW.crew.matGone || {})[n] = Date.now(); delete CREWVIEW.crew.mats[n]; CREWVIEW.botThink(n); }", C3)
    g = ev("(n) => { const c = CREWVIEW.crew.season.cast.find(q => q.name === n); return [c.bot.matAt || null, (CREWVIEW.crew.mats || {})[n] || null]; }", C3)
    ok("a player took it: the computer player has no mat now, and it is not put back", g == [None, None], g)
    ev("() => { const s = document.querySelector('.schedseg'); if (s) s.scrollIntoView({ block: 'center' }); }"); pg.wait_for_timeout(400); pg.screenshot(path="/home/claude/shots/bot_sleep_card.png")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
