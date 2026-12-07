"""As many stumps as were sent to Tribal (Tom, 2026-12-04: "it would know how many got sent. So that would be how many stools get placed")."""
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
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    GJ = "document.querySelector('#game').contentWindow.G"
    st = ev("() => { const T = %s.TRIBAL_SET; return [T.seats.length, T.allSeats.length, T.allSeats.filter(q => %s.islandGround(q.x, q.y).indexOf('Qs') === 0).length]; }" % (GJ, GJ))
    g = ev("() => CREWVIEW.gath()")
    ok("one tribe of six sent: six stumps stand, of twenty", st == [6, 20, 6], st)
    ok("all six are sitting", len(g["marks"]) == 6 and all(m[6] for m in g["marks"]), g["marks"])
    ok("it is kept: a reload would show the same", ev("() => JSON.parse(localStorage.getItem('survivor-crew-v1')).tribalSeats[0]") == 6)
    ev("() => { const v = CREWVIEW.view, T = %s.TRIBAL_SET, q = CREWVIEW.wpx('world', T.c.x, T.c.y), r = document.querySelector('#map').getBoundingClientRect(); v.s = 1.1; v.x = r.width / 2 - q[0] * 1.1; v.y = r.height * 0.3 - q[1] * 1.1; }" % GJ); pg.wait_for_timeout(500); pg.screenshot(path=SH + "stools_6.png")
    # a second tribe joins: twelve stumps
    ev("() => CREWVIEW.openMove([1])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    st = ev("() => { const T = %s.TRIBAL_SET; return [T.seats.length, T.allSeats.filter(q => %s.islandGround(q.x, q.y).indexOf('Qs') === 0).length]; }" % (GJ, GJ)); g = ev("() => CREWVIEW.gath()")
    ok("a second tribe sent: twelve stumps", st == [12, 12], st)
    ok("all twelve are sitting, each on a stump of their own", len(g["marks"]) == 12 and all(m[6] for m in g["marks"]) and len(set((m[1], m[2]) for m in g["marks"])) == 12, [len(g["marks"])])
    pg.wait_for_timeout(400); pg.screenshot(path=SH + "stools_12.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
