"""A player with no vote, on their own screen (Tom, 2026-12-11): the host switches No vote on for them and sends them up; they walk to the
booth like anyone, read YOU HAVE NO VOTE, press OK when they choose, and walk back; nothing is counted. (The walk in: tribal_play_test.)"""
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
    gf().evaluate("(d) => { G.ISLAND.go({ x: d.x, y: d.y }, false); G.player.dir = d.face; }", d); pg.wait_for_timeout(900)
    press_a(); pg.wait_for_timeout(300)
    ok("before the host's word the fire does not take it (the ceremony, 2026-12-14)", gf().evaluate("() => G.S.flags.hand") == 'torch')
    while gf().evaluate("() => !!G.dlg"): press_a(); pg.wait_for_timeout(250)
    pg.evaluate("() => CREWVIEW.lightNow()"); pg.wait_for_timeout(900)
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
    # the host's side: Talk done, Vote: send this player to the booth
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300)
    pg.click("#evtalkdone"); pg.wait_for_timeout(500)
    me = ev("() => CREWVIEW.people.find(p => p.real).who")
    ev("(n) => document.querySelector('#tab-live [data-novote=\"' + n + '\"]').click()", me); pg.wait_for_timeout(300)
    ok("No vote is switched on for this player", ev("(n) => document.querySelector('#tab-live [data-novote=\"' + n + '\"]').classList.contains('on')", me))
    ev("(n) => { const row = [...document.querySelectorAll('#tab-live .item')].find(r => r.textContent.includes(n)); row.querySelector('.send').click(); }", me); pg.wait_for_timeout(300)
    stand = gf().evaluate("() => G.TRIBAL_SET.booth.stand")
    for i in range(80):
        at = gf().evaluate("() => G.islandPlace()")
        if at['x'] == stand['x'] and at['y'] == stand['y']: break
        pg.wait_for_timeout(200)
    pg.wait_for_timeout(900)
    at = gf().evaluate("() => G.islandPlace()")
    ok("they walk from the seat to the booth, like anyone", at['x'] == stand['x'] and at['y'] == stand['y'], (at, stand))
    said = gf().evaluate("() => { const d = G.dlg || G.dialog || null; return d ? JSON.stringify(d).slice(0, 300) : null; }")
    gshot("nv_1_booth.png")
    ok("at the booth: YOU HAVE NO VOTE, and no parchment to write on (%s)" % said, said and "NO VOTE" in said, said)
    pg.wait_for_timeout(1500)
    ok("it waits for them: still at the booth until they press", gf().evaluate("() => G.islandPlace()")['x'] == stand['x'] and "At the booth" in pg.inner_text("#tab-live"))
    press_a(); pg.wait_for_timeout(500)
    for i in range(12):
        if gf().evaluate("() => !!G.listUI && G.listUI.items.join() === 'CONFESSIONAL,DONE'"): break
        if gf().evaluate("() => !!G.dlg"): press_a()
        pg.wait_for_timeout(200)
    ok("then the booth confessional is offered, even with no vote (2026-12-15)", gf().evaluate("() => !!G.listUI && G.listUI.items.join() === 'CONFESSIONAL,DONE'"), gf().evaluate("() => JSON.stringify([G.dlg && G.dlg.lines, G.listUI && G.listUI.items])"))
    gf().evaluate("() => { G.input.press('t:down', 'down'); setTimeout(() => G.input.release('t:down'), 90); }"); pg.wait_for_timeout(300); press_a(); pg.wait_for_timeout(500)   # DONE
    for i in range(40):
        at = gf().evaluate("() => G.islandPlace()")
        if at['x'] == free['s']['x'] and at['y'] == free['s']['y']: break
        pg.wait_for_timeout(250)
    ok("OK, and they walk back to their own stump", at['x'] == free['s']['x'] and at['y'] == free['s']['y'], at)
    row = ev("(n) => [...document.querySelectorAll('#tab-live .list.vote .item')].find(r => r.textContent.includes(n)).textContent", me)
    ok("no vote was counted: their row says No vote (%s)" % row, "No vote" in row and "Voted" not in row and ev("() => document.querySelectorAll('#tab-live .tag.found').length") == 0, row)
    pg.screenshot(path=SH + "nv_2_host_after.png")
    # ---- the real player's backpack, as the host sees it (the game reports what it truly holds)
    def tool(t):
        pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
    gf().evaluate("() => { const f = G.S.flags; f.coconut = (f.coconut || 0) + 2; (f.finds = f.finds || []).push({ name: 'LOST VOTE', text: 'You cannot vote at the next Tribal Council.', item: 'lost' }); G.survivorTellHost && G.survivorTellHost(); }")
    for i in range(30):
        h = ev("() => (CREWVIEW.people.find(p => p.real).holds || []).map(q => [q.k, q.n])")
        if any(q[0] == "coconut" for q in h): break
        pg.wait_for_timeout(300)
    ok("the player's game tells the host what it holds (%s)" % h, any(q == ["coconut", 2] for q in h) and any(q[0] == "find:LOST VOTE" for q in h), h)
    tool("items"); ev("() => document.querySelector('#tab-place [data-icat=\"In play\"]').click()"); pg.wait_for_timeout(300)
    ev("() => document.querySelector('#tab-place [data-item=\"k:coconut\"]').click()"); pg.wait_for_timeout(300)
    ev("(n) => [...document.querySelectorAll('#tab-place .inplay')].find(b => b.querySelector('.t').textContent.includes(n)).querySelector('[data-play=take]').click()", me); pg.wait_for_timeout(900)
    left = gf().evaluate("() => G.S.flags.coconut"); hp = ev("() => (CREWVIEW.crew.hostPack || []).map(h => [h.k, h.n])")
    ok("Take, from In play: one coconut leaves the player's own backpack for the host's (%s left, host %s)" % (left, hp), left == 1 and ["coconut", 1] in hp, [left, hp])
    ev("() => document.querySelector('#tab-place [data-item=\"k:find:LOST VOTE\"]').click()"); pg.wait_for_timeout(300)
    ok("a LOST VOTE is in play too, with that player, among the gear and advantages", ev("(n) => [...document.querySelectorAll('#tab-place .inplay .t')].some(t => t.textContent.includes(n))", me))
    ok("no page errors", not errs, errs)
    b.close()
print("\nno vote, the player's side: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
