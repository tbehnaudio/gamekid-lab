"""The host under the water (Tom, 2026-12-12): his own game opens a stretch of a camp's sea in side view (no breath), he steers, A hides the thing
there (in the sand, or in a wreck); a player diving there finds it with A, as at a wreck. The host's small console shows it."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500)
    ev("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")
    ev("() => document.querySelector('#bar [data-show=game]').click()"); pg.wait_for_timeout(300)
    for i in range(80):
        if ev("() => document.querySelector('main').classList.contains('bodyready')"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(1200)
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(800)
    fr = [f for f in pg.frames if 'host=1' in f.url][0]
    spot = fr.evaluate("""() => { const S = G.survivorSwim, B = G.ISLAND_SET.bounds.filter(q => q.kind === 'camp'); const R = S.regionOf(B[0].name); let k0 = null; R.area.forEach((d, k) => { if (!k0 && d >= 10 && G.islandGround(k % 65536, Math.floor(k / 65536)) === 'W') k0 = k; }); return [k0 % 65536, Math.floor(k0 / 65536), R.camp]; }""")
    fr.evaluate("""(s) => { window.__placed = null; G.runScript(() => G.survivorDive.hostDive(s[0], s[1], { place: { id: 'tdive1', kind: 'bush', holds: { type: 'idol' }, need: 2, found: null }, done: c => { window.__placed = c; } })); }""", spot); pg.wait_for_timeout(900)
    st = fr.evaluate("() => { const S = G.survivorDive.now(); return S ? [S.host, S.breath, G.busy] : null; }")
    ok("a tap on deep water: his own game opens the side view there, no breath (%s)" % (st,), st and st[0] is True and st[2], st)
    ok("on the Host side the small console shows it", not ev("() => document.querySelector('#hostcon').hidden"))
    bx = ev("() => { const r = document.querySelector('#hostcon [data-k=right]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }")
    x0 = fr.evaluate("() => G.survivorDive.now().x"); pg.mouse.move(bx[0], bx[1]); pg.mouse.down(); pg.wait_for_timeout(700); pg.mouse.up(); pg.wait_for_timeout(300)
    x1 = fr.evaluate("() => G.survivorDive.now().x")
    ok("he steers along with the console's arrows (%s to %s)" % (round(x0, 2), round(x1, 2)), x1 > x0)
    ab = ev("() => { const r = document.querySelector('#hostcon [data-k=a]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }")
    pg.mouse.click(ab[0], ab[1]); pg.wait_for_timeout(800)
    pl = fr.evaluate("() => window.__placed")
    ok("A hides it there: in the sand of that camp's sea, at that spot (%s)" % (pl,), pl and pl["map"] == "dive" and (pl.get("pool") == spot[2] or pl.get("wreck")) and not fr.evaluate("() => !!G.survivorDive.now()"), pl)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
