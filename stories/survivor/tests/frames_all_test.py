"""Every tool as frames; island fit and narrowing zoom (2026-12-03)."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
FRAMED = """(sel) => { const t = document.querySelector(sel); const fr = [...t.querySelectorAll('.frame')]; return [t.classList.contains('colmode'), fr.length, fr.every(f => f.querySelector(':scope > .chead') && f.querySelector(':scope > .cbody')), t.scrollHeight <= t.clientHeight + 1]; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    def tool(t):
        pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(900)
        if not ev("(t) => document.querySelector('#tools [data-tool=' + t + ']').classList.contains('on')", t): pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(900)
    for t, sel, n in [("run", "#tab-live", 3), ("items", "#tab-place", 3), ("players", "#tab-cast", 3), ("talk", "#tab-talk", 2), ("areas", "#tab-cast", 3)]:
        (ev("() => CREWVIEW.openMove()") or pg.wait_for_timeout(900)) if t == "areas" else tool(t); f = ev(FRAMED, sel)
        ok("%s: frames (%d), each a fixed head over its own body; the tab itself does not scroll" % (t, f[1]), f[0] and f[1] >= n and f[2] and f[3], f)
        pg.screenshot(path="/home/claude/shots/fa_%s.png" % t)
    tool("run")
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(700); ok("Move: who, where, and the Send button", ev("() => !!document.querySelector('#tripto') && !!document.querySelector('#gather')"))
    # narrowing zoom
    def inview(box):
        return ev("""(b) => { const v = CREWVIEW.view, T = 16, m = document.querySelector('#map').getBoundingClientRect(); const x0 = v.x + b[0] * T * v.s, y0 = v.y + b[1] * T * v.s, x1 = v.x + (b[2] + 1) * T * v.s, y1 = v.y + (b[3] + 1) * T * v.s; return [x0 >= -2 && y0 >= -2 && x1 <= m.width + 2 && y1 <= m.height + 2, Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), Math.round(m.width), Math.round(m.height)]; }""", box)
    for isle in ["Mana", "Tavua", "Monuriki", "Monu"]:
        ev("(i) => { const b = document.querySelector('#tab-cast [data-isle=' + i + ']'); if (!b.classList.contains('open')) b.click(); }", isle); pg.wait_for_timeout(1500)
        box = ev("(i) => document.querySelector('#game').contentWindow.G.ISLAND_SET.isles.find(q => q.name === i.toUpperCase()).box", isle)
        r = inview(box); ok("%s: the whole island is in view" % isle, r[0], r)
    s0 = ev("() => CREWVIEW.view.s")
    pg.click("#tab-cast [data-kind=camp]"); pg.wait_for_timeout(1500); s1 = ev("() => CREWVIEW.view.s")
    pg.click("#tab-cast .placeb >> nth=0"); pg.wait_for_timeout(1500); s2 = ev("() => CREWVIEW.view.s")
    ok("narrowing in zooms in step by step: island %.3f, type %.3f, place %.3f" % (s0, s1, s2), s0 < s1 <= s2 or (s0 < s1 and s1 < s2 * 1.01))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
