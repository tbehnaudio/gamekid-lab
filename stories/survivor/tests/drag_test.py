"""The host page itself never moves under a finger (2026-12-02)."""
from playwright.sync_api import sync_playwright
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:200] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800); ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(600)
    cdp = cx.new_cdp_session(pg)
    def drag(x, y, dy, dx=0):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        for i in range(1, 9): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + dx * i / 8, "y": y + dy * i / 8}]}); pg.wait_for_timeout(20)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(350)
    stopped = lambda sel, y: ev("""([sel, y]) => new Promise(done => { const el = document.querySelector(sel), r = el.getBoundingClientRect(); const t = new Touch({ identifier: 1, target: el, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); const e = new TouchEvent('touchmove', { touches: [t], changedTouches: [t], bubbles: true, cancelable: true }); el.dispatchEvent(e); done(e.defaultPrevented); })""", [sel, y])
    ok("a drag on the bottom tools is swallowed", stopped("#tools [data-tool=talk]", 0))
    ok("a drag on the panel's title is swallowed", stopped("#phead", 0))
    ok("a drag on the top bar is swallowed", stopped("#bar", 0))
    ev("() => { const b = document.querySelector('#tab-cast [data-isle=Mana]'); if (!b.classList.contains('open')) b.click(); }"); pg.wait_for_timeout(1200)
    ok("a drag in a long column is let through", not stopped("#tab-cast .placeb", 0))
    ok("a drag on the map is let through to the map", not stopped("#map", 0))
    col = ev("() => { const r = document.querySelectorAll('#tab-cast .c3')[1].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height - 30]; }")
    t0 = ev("() => document.querySelectorAll('#tab-cast .c3 > .cbody')[1].scrollTop"); drag(col[0], col[1], -150); t1 = ev("() => document.querySelectorAll('#tab-cast .c3 > .cbody')[1].scrollTop"); ok("a long column still scrolls under a finger", t1 > t0, [t0, t1])
    drag(195, 810, -300); ok("after dragging up on the tools the page has not moved", ev("() => window.scrollY === 0 && document.documentElement.scrollTop === 0 && document.body.scrollTop === 0 && Math.round(document.querySelector('#tools').getBoundingClientRect().bottom) === window.innerHeight"), ev("() => [window.scrollY, document.querySelector('#tools').getBoundingClientRect().bottom, window.innerHeight]"))
    ok("no page errors", not errs, errs); b.close()
print("FAILS:", fails)
