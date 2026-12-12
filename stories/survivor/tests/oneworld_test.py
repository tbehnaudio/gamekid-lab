"""One world: what lies on the set is one shared list (2026-12-03)."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; frames = lambda: [f for f in pg.frames if 'survivor.html' in f.url]
    frame = lambda: [f for f in frames() if 'host=1' not in f.url][0]
    pg.evaluate("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    pg.evaluate("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(500)
    spot = frame().evaluate("""() => { const m = G.map, P = G.player, PL = 'sgpeqyG';
      for (let r = 1; r < 40; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy;
        let okk = true; for (let j = -1; j <= 1 && okk; j++) for (let i = -1; i <= 1 && okk; i++) if (!m.t[y+j] || !PL.includes(m.t[y+j][x+i])) okk = false;
        if (okk && !G.npcs.some(n => Math.abs(n.tx - x) < 4 && Math.abs(n.ty - y) < 4)) return [x, y]; } return null; }""")
    frame().evaluate("(s) => { const P = G.player; P.tx = s[0]; P.ty = s[1]; P.moving = false; G.S.flags.handSeen = { coconut: 1 }; G.S.flags.hand = 'coconut'; G.player.dir = 'left'; G.survivorHands.setDown(); }", spot); pg.wait_for_timeout(800)
    n = ev("() => (CREWVIEW.crew.ground || []).length"); ok("a coconut set down in the game is in the one shared list the host reads", n == 1, n)
    other = [f for f in frames() if 'host=1' in f.url]
    if other:
        seen = other[0].evaluate("(s) => { const r = G.ISLAND.where('world', s[0] - 1, s[1]); return (G.survivorShared ? 1 : 0); }", spot)
    # host removes it
    g = ev("() => CREWVIEW.crew.ground[0]")
    ev("(g) => { CREWVIEW.selectGround && CREWVIEW.selectGround(g); }", g)
    ev("(g) => { const v = CREWVIEW.view, q = CREWVIEW.wpx('world', g.x, g.y); v.s = 3; v.x = innerWidth / 2 - (q[0] + 8) * 3; v.y = 250 - (q[1] + 8) * 3; }", g); pg.wait_for_timeout(300)
    ev("(g) => { const v = CREWVIEW.view, q = CREWVIEW.wpx('world', g.x, g.y); CREWVIEW.tap(v.x + (q[0] + 8 - 10) * v.s, v.y + (q[1] + 8) * v.s); }", g); pg.wait_for_timeout(400)
    ok("the host's card for it", "on the ground" in pg.inner_text("#card"), pg.inner_text("#card")[:100])
    ev("() => [...document.querySelectorAll('#card button')].find(b => b.textContent === 'Remove').click()"); pg.wait_for_timeout(900)
    t = frame().evaluate("(s) => G.map.t[s[1]][s[0] - 1]", spot); ok("Remove: gone from the game too", "+" not in str(t) and ev("() => (CREWVIEW.crew.ground || []).length") == 0, t)
    # the mat is shared, and reset clears it all
    frame().evaluate("() => { G.S.flags.matAt = G.ISLAND.where(G.mapId, G.player.tx, G.player.ty + 1); G.syncIsland(); }"); pg.wait_for_timeout(1500)
    ok("the player's mat is in the shared list", ev("() => Object.keys(CREWVIEW.crew.mats || {}).length") == 1, ev("() => JSON.stringify(CREWVIEW.crew.mats)"))
    frame().evaluate("() => { G.S.flags.hand = 'coconut'; G.player.dir = 'left'; G.survivorHands.setDown(); }"); pg.wait_for_timeout(800)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(400); print("SET", errs[:3], ev("() => document.querySelector('#tab-cast').innerHTML.length + ' ' + getComputedStyle(document.querySelector('#tab-cast')).display"), ev("() => [document.body.className, [...document.querySelectorAll('#tabs [data-tab]')].map(b => b.dataset.tab + (b.classList.contains('on') ? '*' : '')), !!document.querySelector('#resetall'), document.querySelector('#panel') && document.querySelector('#panel').innerText.slice(0, 200)]")); ev("() => { const t = document.querySelector('#tabs [data-tab=cast]'); if (t) t.click(); }"); pg.wait_for_timeout(300); ev("() => document.querySelector('#resetall').click()"); pg.wait_for_timeout(300); ev("() => document.querySelector('#resetall').click()"); pg.wait_for_timeout(2500)   # Clear board, then OK (2026-12-07)
    for i in range(40):
        try:
            if frame().evaluate("() => !!(window.G && G.S && G.S.flags && G.state.scene === 'world')"): break
        except Exception: pass
        try: frame().locator("body").press("z")
        except Exception: pass
        pg.wait_for_timeout(250)
    st = frame().evaluate("() => [G.S.flags.matAt, (JSON.parse(localStorage.getItem('survivor-crew-v1')).ground || []).length]")
    ok("Reset everything: no mat, nothing lying, everywhere", st == [None, 0] and not ev("() => Object.keys(CREWVIEW.crew.mats || {}).length"), st)
    # iso is gone
    ok("no iso view in the menu", frame().evaluate("() => !G.story.menuExtra().some(r => /VIEW/.test(r.label)) && !G.isIso()"))
    ok("the player's own reset is in the menu", frame().evaluate("() => G.story.menuExtra().some(r => r.label === 'RESET THIS GAME')"))
    ok("no page errors", not errs, errs); b.close()
print("FAILS:", fails)
