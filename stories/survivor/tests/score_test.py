"""Host scoreboard (2026-12-03): tribes side by side, by category, a feed, running totals."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(800)
    if "Tribes" not in ev("() => document.querySelector('#ptitle').textContent"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(800)
    cols = ev("() => [...document.querySelectorAll('#tab-cast .tcol .thead h2')].map(e => e.querySelector('.tnm').textContent.trim())")
    tribes = ev("() => CREWVIEW.crew.season.tribes.map(t => t.name)")
    ok("one column a tribe, side by side (%s)" % cols, cols == tribes and len(cols) >= 2)
    # a fire at the first tribe's camp, lit full (high)
    ev("""() => { const tr = CREWVIEW.crew.season.tribes[0], bch = G0().islandBeach(tr.camp); }""".replace("G0()", "document.querySelector('#game').contentWindow.G")) if False else None
    ev("""() => { const g = window.G || document.querySelector('#game').contentWindow.G; const tr = CREWVIEW.crew.season.tribes[0], bch = g.islandBeach(tr.camp);
       CREWVIEW.crew.things.push({ id: 'tfire1', map: 'world', x: bch.x + 2, y: bch.y, kind: 'firepit', until: Date.now() + 8 * 3600000, wood: 0, score: 0 }); }""")
    pg.wait_for_timeout(2500)
    pg.click("#tab-cast [data-score='0']"); pg.wait_for_timeout(600)
    t0 = pg.inner_text("#tab-cast .tcol")
    ok("the first tribe's fire shows, earning 3 an hour", "+3/h" in t0, t0)
    ok("the feed says the fire went high", ("went high" in pg.inner_text("#tab-cast") or "lit, high") and "lit, high" in pg.inner_text("#tab-cast"), pg.inner_text("#tab-cast"))
    ev("() => { const S = CREWVIEW.crew.season, n = 'c' + S.tribes[0].color; CREWVIEW.scoreSources(); S.firePaid[n].v = 2.4; }"); pg.wait_for_timeout(1500)   # (one fire pays a tribe, 2026-12-08: a tribe's fire points are its own ledger, not each fire's)
    f = pg.inner_text("#tab-cast")
    ok("a whole point landing shows in the feed (+2)", "+2" in f, f)
    tot = ev("() => document.querySelector('#tab-cast .tcol .tscore b').textContent")
    ok("the running total adds it up (%s)" % tot, float(tot) >= 2.4)
    t1 = pg.inner_text("#tab-cast .tcol:nth-child(2) .tscore")
    ok("the other tribe is not credited", "0.0" in t1, t1)
    pg.screenshot(path="/home/claude/shots/score_1.png")
    ev("() => { const c = CREWVIEW.crew.things.find(q => q.id === 'tfire1'); c.until = 0; }"); pg.wait_for_timeout(1500)
    ok("putting it out shows in the feed", "went out" in pg.inner_text("#tab-cast"))
    w = ev("() => document.documentElement.scrollWidth")
    ok("nothing wider than the phone (%d)" % w, w <= 390)
    tools = ev("() => [...document.querySelectorAll('#tools button')].filter(b => b.offsetWidth).map(b => [b.textContent.trim(), b.getBoundingClientRect().right])")
    ok("all the tools fit along the bottom", all(r <= 390 for _, r in tools), tools)
    pg.screenshot(path="/home/claude/shots/score_2.png")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
