"""Player card actions open their tool (2026-12-03)."""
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
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    def player():
        pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
        if not ev("() => document.querySelector('#tools [data-tool=players]').classList.contains('on')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
        ev("() => { document.querySelectorAll('[id^=cardx]').forEach(b => b.click()); }"); pg.wait_for_timeout(300); ev("() => document.querySelectorAll('#tab-cast .tcol .item')[2].click()"); pg.wait_for_timeout(1200)
    player()
    ok("the player's card opens in their column, not over the map", ev("() => !!document.querySelector('.tcol .pcard') && document.querySelector('#card').hidden"))
    acts = ev("() => [...document.querySelectorAll('.tcol .pcard .acts button')].map(b => b.textContent)")
    ok("no Follow button on the card (tapping already follows)", not any("Follow" in a for a in acts), acts)
    pg.click("#pitem"); pg.wait_for_timeout(700)
    ok("Item opens Items, panel up and lit, into their backpack", ev("() => !document.body.classList.contains('shut') && /🎒/.test(document.querySelector('#tab-place').innerText) && document.querySelector('#tools [data-tool=items]').classList.contains('on')"))
    player(); pg.click("#pcall"); pg.wait_for_timeout(500)
    ok("Call shows it is calling, and is not kept", "Calling" in ev("() => document.querySelector('#pcall') ? document.querySelector('#pcall').textContent : ''") and not ev("() => (CREWVIEW.crew.season.talk || []).some(e => e.kind === 'call')"))
    player(); pg.click("#pmove"); pg.wait_for_timeout(500)
    ok("Move opens the move panel with just them", ev("() => !!document.querySelector('#gather') && document.querySelectorAll('[data-untick]').length === 1"))
    ev("() => document.querySelector('#moveback').click()"); pg.wait_for_timeout(300)
    # tapping the same tool again: the map's middle stays put
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(600)
    mid = lambda: ev("() => { const v = CREWVIEW.view, m = document.querySelector('#map').getBoundingClientRect(); return [Math.round((m.width / 2 - v.x) / v.s), Math.round((m.height / 2 - v.y) / v.s)]; }")
    m0 = mid(); pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700); m1 = mid(); pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700); m2 = mid()
    ok("opening and shutting the panel does not move the map (%s %s %s)" % (m0, m1, m2), max(abs(m0[0] - m2[0]), abs(m0[1] - m2[1])) < 120 and max(abs(m0[0] - m1[0]), abs(m0[1] - m1[1])) < 120)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
