"""The host takes away things players left lying, one by one, and resets everything (2026-12-02)."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frame = lambda: [f for f in pg.frames if 'survivor.html' in f.url][0]
    pg.evaluate("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    pg.evaluate("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    pg.evaluate("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(500)
    for i in range(40):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world'"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    # the player drops three things and lays the mat
    spot = frame().evaluate("""() => { const m = G.map, P = G.player, PL = 'sgpeqyG';
      for (let r = 1; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy;
        let okk = true; for (let j = -2; j <= 2 && okk; j++) for (let i = -2; i <= 2 && okk; i++) if (!m.t[y+j] || !PL.includes(m.t[y+j][x+i])) okk = false;
        if (okk && !G.npcs.some(n => Math.abs(n.tx - x) < 4 && Math.abs(n.ty - y) < 4)) return [x, y]; } return null; }""")
    frame().evaluate("(s) => { const P = G.player; P.tx = s[0]; P.ty = s[1]; P.moving = false; G.S.flags.handSeen = { coconut: 1, grub: 1, wood: 1 }; }", spot)
    for item, d in [("coconut", "left"), ("grub", "right"), ("wood", "up")]:
        frame().evaluate(f"() => {{ G.S.flags.hand = '{item}'; G.player.dir = '{d}'; G.survivorHands.setDown(); }}"); pg.wait_for_timeout(500)
    frame().evaluate("() => { G.player.dir = 'down'; }")
    n0 = frame().evaluate("() => G.survivorGround().filter(g => g.item !== 'flintrock').length"); ok("the player left 3 things lying", n0 == 3, n0)
    pg.evaluate("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(1500)
    got = ev("() => (CREWVIEW.crew.ground || []).filter(g => g.item !== 'flintrock').length"); ok("the host sees them", got == 3, got)
    # tap one on the map, a little off
    g = ev("() => { const q = CREWVIEW.crew.ground.find(o => o.item === 'coconut'); return [q.x, q.y, q.item]; }")
    ev("(g) => { const T = 16, v = CREWVIEW.view; CREWVIEW.view.s = 3; }", g)
    pt = ev("(g) => { const v = CREWVIEW.view, q = CREWVIEW.wpx('world', g[0], g[1]); return [v.x + (q[0] + 8 - 14) * v.s, v.y + (q[1] + 8) * v.s]; }", g)
    ev("(pt) => CREWVIEW.tap(pt[0], pt[1])", pt); pg.wait_for_timeout(400)
    print("CARD", ev("() => document.querySelector('#card').innerHTML.slice(0, 400)"), pt, ev("() => [CREWVIEW.view.x, CREWVIEW.view.y, CREWVIEW.view.s]")); ok("a tap a little off opens its card", "on the ground" in pg.inner_text("#card"), pg.inner_text("#card")[:120])
    pg.screenshot(path="/home/claude/shots/reset_1_card.png")
    ev("() => [...document.querySelectorAll('#card button')].find(b => b.textContent === 'Remove').click()"); pg.wait_for_timeout(800)
    n1 = frame().evaluate("() => G.survivorGround().filter(g => g.item !== 'flintrock').length"); ok("Remove takes that one away in the game", n1 == 2, n1)
    # reset everything
    frame().evaluate("() => { G.S.flags.coconut = 4; G.S.flags.hand = 'fish'; }")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#resetall').click()"); pg.wait_for_timeout(200)
    ev("() => { const c = CREWVIEW.crew.season.cast.find(q => q.cpu !== false); c.bot = c.bot || { v: 1, t: Date.now(), fed: 0 }; c.bot.pack = { flintrock: 1, pole: 1, net: 1, twine: 5 }; }")
    ok("Clear board turns to OK? (no password: 2026-12-07)", ev("() => document.querySelector('#resetall').textContent") == "OK?" and not ev("() => !!document.querySelector('#hostpw')"))
    pg.screenshot(path="/home/claude/shots/reset_2_confirm.png")
    ev("() => document.querySelector('#resetall').click()"); pg.wait_for_timeout(2500)
    for i in range(40):
        try:
            if frame().evaluate("() => !!(window.G && G.S && G.S.flags && G.state.scene === 'world')"): break
        except Exception: pass
        try: frame().locator("body").press("z")
        except Exception: pass
        pg.wait_for_timeout(250)
    st = frame().evaluate("() => [G.survivorGround().filter(g => g.item !== 'flintrock').length, G.S.flags.coconut, G.S.flags.hand, G.S.flags.matAt, G.S.flags.packAt]")
    ok("the game is emptied: nothing lying but the flint rocks, nothing carried", st == [0, 0, None, None, None], st)
    ok("the computer players' packs are emptied too: no flint rock, pole or net left in one (2026-12-09)", ev("() => CREWVIEW.crew.season.cast.every(c => !c.bot || !c.bot.pack || Object.keys(c.bot.pack).every(k => !(c.bot.pack[k] > 0)))"))
    ok("one flint rock lies at each camp that has a tribe, and no more", ev("() => { const g = CREWVIEW.crew.ground.filter(q => q.item === 'flintrock'), camps = new Set(g.map(q => q.flint)); return g.length === camps.size && g.length >= 1; }"), ev("() => CREWVIEW.crew.ground.filter(q => q.item === 'flintrock').map(q => q.flint)"))
    ok("placed things, palms and rocks are gone; the season carries on", ev("() => CREWVIEW.crew.things.filter(c => !c.fixed).length === 0 && CREWVIEW.crew.season.begun && Object.keys(CREWVIEW.crew.palms || {}).length === 0"))
    ok("no page errors", not errs, errs); b.close()
print("FAILS:", fails)
