"""One host (Tom, 2026-12-03: "There's two of me still"): the opening played from the Host side, then the Player side."""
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
    hosts = lambda: ev("() => CREWVIEW.people.filter(p => p.host).map(p => [p.who, p.x, p.y])")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=opening]"); pg.wait_for_timeout(400); pg.click("#evopening"); pg.wait_for_timeout(300)
    gap = ev("() => CREWVIEW.opening().gap")
    for i in range(300):
        if not ev("() => CREWVIEW.opening()"): break
        pg.wait_for_timeout(80)
    h = hosts(); ok("after the opening on the Host side: one host, at his spot", len(h) == 1 and (h[0][1], h[0][2]) == (gap['x'], gap['y']), (h, gap))
    ev("() => document.querySelector('#bar [data-show=game], #show [data-show=game]').click()"); pg.wait_for_timeout(9000)
    h = hosts(); ok("on the Player side: still one host, his own body, on the same spot", len(h) == 1 and 'you' in h[0][0].lower() and abs(h[0][1]-gap['x']) <= 1 and abs(h[0][2]-gap['y']) <= 1, (h, gap))
    hf = [f for f in pg.frames if 'host=1' in f.url][0]
    hf.evaluate("(g) => G.ISLAND.go({ x: g.x + 6, y: g.y }, false)", gap); pg.wait_for_timeout(1500)
    ev("() => document.querySelector('#bar [data-show=crew], #show [data-show=crew]').click()"); pg.wait_for_timeout(800)
    h = hosts(); ok("moved in the game: the map shows one host, where he went", len(h) == 1 and h[0][1] != gap['x'], (h, gap))
    pg.screenshot(path="/home/claude/shots/one_host.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
