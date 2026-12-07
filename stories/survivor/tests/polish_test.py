"""Map polish (2026-12-03): fresh page = map, nothing open, all in view; no eye chip; Sandbank named; small search card; labels steady."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH="/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(4000)
    ev = pg.evaluate
    ok("a fresh page: no tab open", ev("() => document.body.classList.contains('shut')"))
    pg.screenshot(path=SH+"polish_0_fresh.png")
    lab = ev("() => CREWVIEW.labels ? CREWVIEW.labels() : null"); print("labels:", lab)
    ok("the Sandbank has its name far out", lab and any(l.startswith('iSandbank') for l in lab), lab)
    ok("every island has its name far out", lab and sum(1 for l in lab if l.startswith('i')) >= 7, lab)
    # begin, follow someone: no eye chip
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(300); ev("() => CREWVIEW.skipOpening(true)")
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    if not ev("() => !!document.querySelector('#tab-cast [data-who]')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#tab-cast [data-who]').click()"); pg.wait_for_timeout(900)
    ok("following someone: no eye chip", not ev("() => !!document.querySelector('#following')"))
    pg.reload(); pg.wait_for_timeout(4000)
    ok("after a refresh with a season on: still nothing open", ev("() => document.body.classList.contains('shut')"))
    pg.click("#searchbar"); pg.wait_for_timeout(400)
    d = ev("() => { const r = document.querySelector('#searchdrop').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }"); ok("the search card is small (%s)" % d, d[0] <= 290 and d[1] <= 300)
    pg.screenshot(path=SH+"polish_1_search.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
