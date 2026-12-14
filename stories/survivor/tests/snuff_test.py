"""The snuff at Tribal (2026-12-04): voted out, up with your torch, snuffed before the host, out the back gate."""
import base64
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
    gf = lambda: [f for f in pg.frames if f.url.split('?')[0].endswith('/survivor.html') and 'host=1' not in f.url][0]
    def gshot(name):
        url = gf().evaluate("() => G.cv.toDataURL()"); open(SH + name, "wb").write(base64.b64decode(url.split(",")[1]))
    def press_a(n=1):
        for i in range(n): gf().evaluate("() => { G.input.press('t:a', 'a'); setTimeout(() => G.input.release('t:a'), 90); }"); pg.wait_for_timeout(260)
    # a season, this device's castaway, the game in the world
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    cid = ev("() => CREWVIEW.crew.season.cast[0].id"); tribe = ev("() => CREWVIEW.crew.season.cast[0].tribe")
    ev("(id) => { const m = document.querySelector('#me'); m.value = id; m.dispatchEvent(new Event('change')); }", cid); pg.wait_for_timeout(600)
    ev("() => document.querySelector('#bar [data-show=game], #show [data-show=game]').click()"); pg.wait_for_timeout(800)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)   # straight past the opening: everyone at camp
    for i in range(60):
        if gf().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world && !G.inQueue()"): break
        press_a()
    pg.wait_for_timeout(1500)
    ok("nobody starts with a torch", gf().evaluate("() => !(G.S.flags.torch > 0) && !G.S.flags.hand"))
    # Move the tribe to Tribal Council (snap)
    ev("() => document.querySelector('#bar [data-show=crew], #show [data-show=crew]').click()"); pg.wait_for_timeout(400)
    ev("(t) => CREWVIEW.openMove([t])", tribe); pg.wait_for_timeout(400)
    pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    g = ev("() => CREWVIEW.gath()"); ok("a Tribal at the set", g and g['set'], g)
    sims = [m for m in (g['marks'] if g else []) if not m[5]]
    ok("the others took stumps by themselves", sims and all(m[6] and m[1] is not None and (m[1], m[2]) == (m[3], m[4]) for m in sims), sims[:3])
    ok("not locked yet: this player has not sat", g and g['phase'] == 'walking')
    T = gf().evaluate("() => { const T = G.TRIBAL_SET; return { c: T.c, arrive: T.arrive, dip: T.dipAt[0], seats: T.seats }; }")
    here = gf().evaluate("() => G.islandPlace()"); ok("they landed at the gate, outside", here and abs(here['x'] - T['arrive']['x']) <= 4 and abs(here['y'] - T['arrive']['y']) <= 4, (here, T['arrive']))
    ok("free to walk", not gf().evaluate("() => G.busy"))
    ok("the gates are open until everyone is in", not ev("() => CREWVIEW.gath().shut"))
    gshot("tp_1_gate.png")
    # in, to the fire
    d = T['dip']; gf().evaluate("(d) => { G.ISLAND.go({ x: d.x, y: d.y }, false); G.player.dir = d.face; }", d); pg.wait_for_timeout(1200)
    ok("inside, the gates shut behind them", ev("() => CREWVIEW.gath().shut") and gf().evaluate("() => G.SOLID.has('Qg')"))
    press_a(); pg.wait_for_timeout(400)
    txt = gf().evaluate("() => G.dlg ? JSON.stringify(G.dlg).slice(0, 200) : ''"); ok("dipping without the torch in hand: the fire speaks, and says to take it out", 'fire represents' in txt.lower(), txt)
    for i in range(6):
        if not gf().evaluate("() => !!G.dlg"): break
        press_a()
    # THE HOST PUTS A TORCH IN THE GROUND, by hand: Items, Torch, On the ground, tap the square. The player picks it up.
    spot = gf().evaluate("() => { const T = G.TRIBAL_SET; return { x: T.c.x - 3, y: T.c.y + 2 }; }")
    ev("() => document.querySelector('#bar [data-show=crew], #show [data-show=crew]').click()"); pg.wait_for_timeout(300)
    pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(900)
    if not ev("() => !!document.querySelector('#tab-place .items3')"): pg.click("#tools [data-tool=items]"); pg.wait_for_timeout(900)
    ev("() => { const c = [...document.querySelectorAll('#tab-place .items3 .c3:first-child button')].find(b => /Gear/.test(b.textContent)); if (c) c.click(); }"); pg.wait_for_timeout(400)
    pg.click("#tab-place [data-item=torch]"); pg.wait_for_timeout(400)
    ok("Torch is in the catalogue, On the ground picked for it", ev("() => document.querySelector('#hidein').value") == 'ground')
    pg.click("#itemgo"); pg.wait_for_timeout(500)
    ev("(g) => { const v = CREWVIEW.view, q = CREWVIEW.wpx('world', g.x, g.y); v.s = 3; v.x = innerWidth / 2 - (q[0] + 8) * 3; v.y = 250 - (q[1] + 8) * 3; }", spot); pg.wait_for_timeout(300)
    ev("(g) => { const v = CREWVIEW.view, q = CREWVIEW.wpx('world', g.x, g.y); CREWVIEW.tap(v.x + (q[0] + 8) * v.s, v.y + (q[1] + 8) * v.s); }", spot); pg.wait_for_timeout(700)
    ok("tap a square: a torch stands there", ev("(g) => (CREWVIEW.crew.ground || []).some(o => o.x === g.x && o.y === g.y && o.item === 'torch')", spot), ev("() => JSON.stringify(CREWVIEW.crew.ground)"))
    pg.screenshot(path=SH + "tt_1_host_torch.png")
    ev("() => document.querySelector('#bar [data-show=game], #show [data-show=game]').click()"); pg.wait_for_timeout(500)
    gf().evaluate("(g) => { G.ISLAND.go({ x: g.x - 1, y: g.y }, false); G.player.dir = 'right'; }", spot); pg.wait_for_timeout(900)
    gshot("tt_2_torch_ground.png")
    gf().evaluate("() => G.survivorHands.grab ? G.survivorHands.grab() : (G.input.press('t:a2', 'a2'), setTimeout(() => G.input.release('t:a2'), 90))"); pg.wait_for_timeout(900)
    ok("the player picks it up: in their hands", gf().evaluate("() => G.S.flags.hand") == 'torch', gf().evaluate("() => G.S.flags.hand"))
    pg.evaluate("() => CREWVIEW.lightNow()"); pg.wait_for_timeout(900)   # the host's word: the torches are lit together (2026-12-14)
    gf().evaluate("(d) => { G.ISLAND.go({ x: d.x, y: d.y }, false); G.player.dir = d.face; }", d); pg.wait_for_timeout(900)
    press_a(); pg.wait_for_timeout(300)
    ok("A at the fire lights the torch", gf().evaluate("() => G.S.flags.hand") == 'torch_l')
    gshot("tp_2_dip.png")
    # a free stump: stand next to it, facing it
    free = gf().evaluate("""() => { const T = G.TRIBAL_SET, w = G.map.world, taken = s => G.npcs.some(n => n.cast && n.map === G.mapId && w.x0 + n.tx === s.x && w.y0 + n.ty === s.y);
      for (const s of T.seats) { if (taken(s)) continue; for (const [dx, dy, f] of [[-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down'], [0, 1, 'up']]) { const t = G.islandGround(s.x + dx, s.y + dy); if (t === 'Qd') return { s, x: s.x + dx, y: s.y + dy, f }; } } return null; }""")
    ok("a free stump to sit on", bool(free), free)
    gf().evaluate("(q) => { G.ISLAND.go({ x: q.x, y: q.y }, false); G.player.dir = q.f; }", free); pg.wait_for_timeout(800)
    press_a(); pg.wait_for_timeout(400)
    ok("first A: the torch goes in the holder", gf().evaluate("() => !!G.S.flags.torchSet && !G.S.flags.hand && !G.S.flags.seat"))
    gshot("tp_3_holder.png")
    for i in range(3):
        if not gf().evaluate("() => !!G.dlg"): break
        press_a()
    press_a(); pg.wait_for_timeout(1200)
    st = gf().evaluate("() => ({ at: G.islandPlace(), seat: G.S.flags.seat, held: G.castHeld() })")
    ok("second A: they sit on the stump and are held", st['seat'] and st['held'] and st['at']['x'] == free['s']['x'] and st['at']['y'] == free['s']['y'], st)
    gshot("tp_4_seated.png")
    ev("() => { document.querySelector('#bar [data-show=crew], #show [data-show=crew]').click(); const d = document.querySelector('#armed button'); if (d && !document.querySelector('#armed').hidden) d.click(); }"); pg.wait_for_timeout(400)
    for i in range(20):
        g = ev("() => CREWVIEW.gath()")
        if g and g['phase'] == 'locked': break
        pg.wait_for_timeout(200)
    ok("everyone seated: Tribal is locked (the host's steps open)", g and g['phase'] == 'locked', g and g['phase'])
    # THE SNUFF: first one of the pretend players, then this device's player
    S = gf().evaluate("() => { const T = G.TRIBAL_SET; return { snuff: T.snuff, out: T.outEnd }; }")
    sim = [m for m in ev("() => CREWVIEW.gath().marks") if not m[5]][0][0]
    gf().evaluate("() => { window.__puffs = 0; new BroadcastChannel('survivor-island').onmessage = e => { if (e.data && e.data.t === 'snuff') window.__puffs++; }; }")
    ev("(n) => CREWVIEW.snuffWalk(n)", sim)
    seen_spot = False
    for i in range(60):
        q = ev("(n) => { const p = CREWVIEW.people.find(q => q.who === n); return [p.x, p.y]; }", sim)
        if q == [S['snuff']['x'], S['snuff']['y']]: seen_spot = True
        if q == [S['out']['x'], S['out']['y']]: break
        if seen_spot and i % 5 == 0 and not gf().evaluate("() => window.__shot1"): gshot("sn_1_sim_spot.png"); gf().evaluate("() => { window.__shot1 = 1; }")
        pg.wait_for_timeout(200)
    ok("a voted-out player walks from their stump to the pebbles in front of the host", seen_spot)
    ok("snuffed (smoke on the players' screens)", gf().evaluate("() => window.__puffs") >= 1)
    ok("then out of the back gate, off the set", q == [S['out']['x'], S['out']['y']], (q, S['out']))
    ok("off Tribal's list; the rest stay seated and held", sim not in [m[0] for m in ev("() => CREWVIEW.gath().marks")] and gf().evaluate("() => G.castHeld()"))
    ok("the gates are shut again behind them", gf().evaluate("() => G.SOLID.has('Qg')"))
    for i in range(10):
        pg.wait_for_timeout(300)
        if gf().evaluate("() => !!G.dlg"):
            if not gf().evaluate("() => window.__said1"): gf().evaluate("() => { window.__said1 = JSON.stringify(G.dlg).slice(0, 160); }")
            press_a()
    ok("the host's line popped up for the others, on its own", 'tribe has' in (gf().evaluate("() => window.__said1 || ''") or '').lower(), gf().evaluate("() => window.__said1 || ''"))
    pg.wait_for_timeout(4000)
    me = ev("() => CREWVIEW.people.find(p => p.real).who")
    ev("(n) => CREWVIEW.snuffWalk(n)", me); pg.wait_for_timeout(700)
    ok("this player, voted out: up from the stump with their torch, lit, in hand", gf().evaluate("() => G.S.flags.hand") == 'torch_l' and not gf().evaluate("() => G.S.flags.seat"))
    got = False
    for i in range(60):
        at = gf().evaluate("() => G.islandPlace()")
        if (at['x'], at['y']) == (S['snuff']['x'], S['snuff']['y']) and not got: got = True; pg.wait_for_timeout(900); gshot("sn_2_me_snuffed.png")
        if (at['x'], at['y']) == (S['out']['x'], S['out']['y']): break
        if gf().evaluate("() => !!G.dlg"):
            if not gf().evaluate("() => window.__said"): gf().evaluate("() => { window.__said = JSON.stringify(G.dlg).slice(0, 160); }"); gshot("sn_3_spoken.png")
            press_a()
        pg.wait_for_timeout(250)
    ok("walked to the pebbles, no control of their own", got)
    ok("the torch is snuffed: gone from their hands, left at Tribal", gf().evaluate("() => !G.S.flags.hand && !G.S.flags.torchSet"))
    ok("the host's line popped up by itself", 'tribe has' in (gf().evaluate("() => window.__said || ''") or '').lower(), gf().evaluate("() => window.__said || ''"))
    ok("walked out the back, still held", (at['x'], at['y']) == (S['out']['x'], S['out']['y']) and gf().evaluate("() => G.castHeld()"), at)
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
