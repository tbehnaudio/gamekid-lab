"""The host's controls after going back and forth (Tom, 2026-12-12, 18:38: "when I go back and forth between the player and the host view,
the navigation in host view gets messed up ... make sure that there's nothing that can prevent them from working"): tap to walk on land,
in the water, and the small console's arrows under the water."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300] + " @ " + (e.stack or "")[:600]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500)
    ev("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")
    ev("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(300)
    for i in range(80):
        if ev("() => document.querySelector('main').classList.contains('bodyready')"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500)
    fr = [f for f in pg.frames if 'host=1' in f.url][0]
    def state(tag):
        print(tag, 'VIEW', ev("() => [CREWVIEW.view.s, CREWVIEW.view.x, CREWVIEW.view.y]"))
        print(tag, ev("""() => { const V = CREWVIEW, H = V.HG; return { roamer: V.roamerAt, con: document.querySelector('#hostcon').hidden, chips: [...document.querySelectorAll('#rooms button')].map(b => b.id), busy: H && !!(H.busy || H.dlg || H.listUI), scene: H && H.state.scene, solid: H && (H.SOLID === H.SWIM_SOLID ? 'swim' : 'foot') }; }"""))
    def tapnear(dx, dy, tag):
        ev("() => document.querySelector('#reframe') && document.querySelector('#reframe').click()"); pg.wait_for_timeout(1500)
        before = ev("() => CREWVIEW.roamerAt")
        xy = ev("([dx, dy]) => { const v = CREWVIEW.view, r = CREWVIEW.roamerAt, c = document.querySelector('#map').getBoundingClientRect(); return [c.left + v.x + (r[0] + dx + 0.5) * 16 * v.s, c.top + v.y + (r[1] + dy + 0.5) * 16 * v.s]; }", [dx, dy])
        pg.touchscreen.tap(xy[0], xy[1])
        for k in range(8):
            pg.wait_for_timeout(250); print('  t', k, ev("([dx, dy]) => { const r = CREWVIEW.roamerAt, H = CREWVIEW.HG, P = H.player; return [r, P.tx + H.map.world.x0, P.ty + H.map.world.y0, P.moving, P.dir, H.input.held ? ['left','right','up','down'].filter(d => H.input.held(d)) : null, document.querySelector('#toast').textContent]; }", [dx, dy]))
        pg.wait_for_timeout(2000)
        after = ev("() => CREWVIEW.roamerAt")
        print(tag, 'tap', before, '->', after); return before != after
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(1000)
    if not ev("() => document.querySelector('#roam').classList.contains('on')"): ev("() => document.querySelector('#roam').click()"); pg.wait_for_timeout(500)
    state('host1'); ok('on land: a tap walks him', tapnear(2, 0, 'host1'))
    # player side: into the water (the camp's swim area), then back
    ev("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(1200)
    d = fr.evaluate("""() => { G.S.flags.packAt = { map: 'world', x: 4470, y: 2560 }; const S = G.survivorSwim, R = S.regionOf(G.ISLAND_SET.bounds.filter(q => q.kind === 'camp')[0].name);
       for (const [k, dd] of R.area) { if (dd !== 0) continue; const x = k % 65536, y = Math.floor(k / 65536); for (const [dir, ax, ay] of [['up', 0, 1], ['down', 0, -1], ['left', 1, 0], ['right', -1, 0]]) { const g = G.islandGround(x + ax, y + ay); if (g === 's' || g === 'e' || g === 'g') { G.ISLAND.go({ x: x + ax, y: y + ay }, false); return dir; } } } }""")
    pg.wait_for_timeout(1500)
    fr.evaluate("(d) => G.input.press('k:' + d, d)", d); pg.wait_for_timeout(4000); fr.evaluate("(d) => G.input.release('k:' + d)", d)
    print('water', d, fr.evaluate("() => { const w = G.map.world, P = G.player; return [w.x0 + P.tx, w.y0 + P.ty, G.islandGround(w.x0 + P.tx, w.y0 + P.ty), G.survivorSwim.swimming()]; }"))
    pg.wait_for_timeout(1500)
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(1500)
    print('dbg', ev("() => { const H = CREWVIEW.HG, r = CREWVIEW.roamerAt, w = H.map.world, out = []; for (const [dx, dy] of [[0,-1],[0,1],[-1,0],[1,0],[0,0]]) { const x = r[0] + dx, y = r[1] + dy; out.push([dx, dy, H.islandGround(x, y), H.SOLID.has(H.islandGround(x, y)), H.things.blocked(H.mapId, x - w.x0, y - w.y0), H.survivorSwim.areaFor(x, y) ? 1 : 0]); } return [H.HOSTMODE, H.S.flags.packAt, out]; }"))
    print('view', ev('() => CREWVIEW.view'), ev("() => { const c = document.querySelector('#map').getBoundingClientRect(); return [c.left, c.top, c.width, c.height]; }"))
    print('fp', ev("() => { const r = CREWVIEW.roamerAt; return [CREWVIEW.findPath({x: r[0], y: r[1]}, {x: r[0], y: r[1] + 1}), CREWVIEW.hgOpen(r[0], r[1] + 1)]; }"))
    state('swim'); ok('in the water: taps swim him about', sum([tapnear(0, -2, 'swim-out'), tapnear(0, 1, 'swim-down1'), tapnear(-2, 0, 'swim-left2'), tapnear(0, 3, 'swim-in')]) >= 3); state('after')
    # player side: dive, then switch while under
    ev("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(1200)
    print('dive', fr.evaluate("""() => { const S = G.survivorSwim, B = G.ISLAND_SET.bounds.filter(q => q.kind === 'camp'); for (const b of B) { const R = S.regionOf(b.name); if (!R) continue;
       for (const [k, d] of R.area) if (d === 12 && G.islandGround(k % 65536, Math.floor(k / 65536)) === 'W') { const x = k % 65536, y = Math.floor(k / 65536), w = G.map.world, P = G.player; P.tx = x - w.x0; P.ty = y - w.y0; return [x, y]; } } }"""))
    pg.wait_for_timeout(800)
    fr.evaluate("() => { G.input.press('k:b2', 'b2'); setTimeout(() => G.input.release('k:b2'), 120); }"); pg.wait_for_timeout(2500)
    print('diving', fr.evaluate("() => !!G.survivorDive.now()"))
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(1500)
    state('dive'); tapnear(0, -2, 'dive')
    ev("() => document.querySelector('#reframe').click()"); pg.wait_for_timeout(1500); state('after reframe')
    x0 = fr.evaluate("() => G.survivorDive.now().x")
    bx = ev("() => { const r = document.querySelector('#hostcon [data-k=right]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }")
    pg.mouse.move(bx[0], bx[1]); pg.mouse.down(); pg.wait_for_timeout(1200); pg.mouse.up(); pg.wait_for_timeout(500)
    x1 = fr.evaluate("() => G.survivorDive.now() && G.survivorDive.now().x")
    ok('under the water, from the Host side: the small console has all four arrows, held to swim (%s to %s)' % (x0, x1), x1 is not None and x1 > x0 + 1 and ev("() => document.querySelectorAll('#hostcon [data-k]').length") == 6)
    pg.screenshot(path="/home/claude/shots/host_controls_dive.png")
    ok('no page errors', not errs, errs)
    b.close()
print('FAILS:', fails)
