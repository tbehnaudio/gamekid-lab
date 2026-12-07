"""SURVIVE with no internet (Tom, 2026-12-04): once opened with a line, the whole game is kept on the phone and plays offline."""
from playwright.sync_api import sync_playwright
out="/home/claude/shots/offline_"; fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:240] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2500)
    ev = pg.evaluate
    for i in range(40):
        n = ev("async () => { const r = await navigator.serviceWorker.getRegistration(); if (!r || !r.active) return 0; const c = await caches.open('survive-offline-v1'); return (await c.keys()).length; }")
        if n >= 40: break
        pg.wait_for_timeout(500)
    ok("with a line: the game is stored on the phone (%d files)" % n, n >= 40, n)
    keys = ev("async () => (await (await caches.open('survive-offline-v1')).keys()).map(r => new URL(r.url).pathname)")
    ok("both pages, the engine and the story are in the store", all(k in keys for k in ["/survivor_crew.html", "/survivor.html", "/src/core.js", "/stories/survivor/crew.js", "/stories/survivor/world.js", "/stories/survivor/set_chart.js", "/art/drawn.js"]), [k for k in keys if 'surv' not in k][:8])
    ok("only Survivor's files: no other story is stored", not any(s in k for k in keys for s in ["noah", "chili", "wimpy", "squirrel", "mockingbird", "dawntreader", "devroom", "index.html"]), keys)
    ok("the home screen: its own name, full screen, an icon drawn from the emblem", ev("() => document.querySelector('link[rel=manifest]').getAttribute('href') === 'survivor.webmanifest' && !!document.querySelector('meta[name=apple-mobile-web-app-capable]') && document.querySelector('#touchicon').href.indexOf('data:image/png') === 0"))
    pg.reload(); pg.wait_for_timeout(2500); ok("the stored copy is in charge of the page", ev("() => !!navigator.serviceWorker.controller"))
    # the line goes
    import time
    cx.set_offline(True); errs.clear(); t0 = time.time(); pg.reload(); pg.wait_for_function("() => !!window.CREWVIEW && !!document.querySelector('#tools')", timeout=20000); took = time.time() - t0
    ok("no internet: it opens without sitting and spinning (%.1f seconds)" % took, took < 5, took); pg.wait_for_timeout(3000)
    frame = lambda: [f for f in pg.frames if 'survivor.html' in f.url][0]
    ok("no internet: the host page opens", ev("() => !!window.CREWVIEW && !!document.querySelector('#tools')"))
    ev("() => { CREWVIEW.setSeat('cast'); document.querySelector('#bar [data-show=game]').click(); }"); pg.wait_for_timeout(400)
    for i in range(60):
        if frame().evaluate("() => !!window.G && !G.busy && !G.dlg && G.state && G.state.scene === 'world' && G.map && !!G.map.world"): break
        frame().locator("body").press("z"); pg.wait_for_timeout(200)
    ok("no internet: the game inside it plays, out on the island", frame().evaluate("() => G.state.scene === 'world' && !!G.map.world")); pg.screenshot(path=out+"1_game.png")
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(800)
    n = ev("() => CREWVIEW.people.filter(p => p.cast && p.seen).length"); ok("no internet: a season begins and the tribes are on the map (%d)" % n, n >= 17, n); pg.screenshot(path=out+"2_host.png")
    ok("no internet: no page errors", not errs, errs)
    # back on a line: another story's page is untouched
    cx.set_offline(False); p2 = cx.new_page(); e2 = []; p2.on("pageerror", lambda e: e2.append(str(e)[:200])); p2.goto("http://localhost:8811/noah.html"); p2.wait_for_timeout(2500)
    ok("another story (Noah) still loads as before, and is not stored", p2.evaluate("() => !!window.G") and not e2 and not any('noah' in k for k in p2.evaluate("async () => (await (await caches.open('survive-offline-v1')).keys()).map(r => r.url)")), e2)
print("FAILS:", fails)
