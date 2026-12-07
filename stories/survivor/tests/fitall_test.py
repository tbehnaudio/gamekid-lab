from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:200] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    LAND = """() => { const G = document.querySelector('#game').contentWindow.G, CH = G.islandChart, k = G.islandScale.across / CH[0].length, v = CREWVIEW.view, m = document.querySelector('#map').getBoundingClientRect(), pn = document.querySelector('#panel').getBoundingClientRect(), shut = document.body.classList.contains('shut'), bottom = shut ? m.bottom : Math.min(m.bottom, pn.top);
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const M = (G.ISLAND_SET.isles.find(q => q.name === 'MALOLO') || { box: [1e9, 1e9, -1, -1] }).box, off = (i, j) => (i + 0.5) * k >= M[0] - 60 && (i + 0.5) * k <= M[2] + 60 && (j + 0.5) * k >= M[1] - 60 && (j + 0.5) * k <= M[3] + 60; CH.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (!'~ulw'.includes(r[i]) && !off(i, j)) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } });
      const X = t => m.left + v.x + t * k * 16 * v.s, Y = t => m.top + v.y + t * k * 16 * v.s; return [X(x0) >= m.left - 1 && X(x1 + 1) <= m.right + 1 && Y(y0) >= m.top - 1 && Y(y1 + 1) <= bottom + 1, Math.round(Y(y1 + 1)), Math.round(bottom), Math.round((X(x1 + 1) - X(x0)) / m.width * 100)]; }"""
    for panel in [True, False]:
        pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
        if ev("() => document.body.classList.contains('shut')") == panel: pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
        pg.click("#fitall"); pg.wait_for_timeout(1500)
        r = ev(LAND); ok("All, panel %s: every bit of the filming islands in the part of the map you can see, Malolo left out (%s)" % ("up" if panel else "down", r), r[0] and r[3] > 80)
        pg.screenshot(path="/home/claude/shots/fitall_%s.png" % ("up" if panel else "down"))
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=mail]"); pg.wait_for_timeout(300); pg.fill("#mailall", "Pack your things."); pg.click("#mailallgo"); pg.wait_for_timeout(400)
    ok("Events, Tree mail: one letter to everyone, kept in Talk", ev("() => (CREWVIEW.crew.season.talk || []).some(e => e.kind === 'mail' && e.to === 'Everyone' && /Pack/.test(e.text))"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
