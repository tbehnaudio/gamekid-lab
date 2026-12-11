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
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ok("clean, before Begin: no Clear board to press (it joins the pinned row only when there is something to clear)", ev("() => { const z = document.querySelector('#resetall'); return !z || z.disabled; }"), ev("() => document.querySelector('#resetall') && document.querySelector('#resetall').textContent"))
    ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    m = ev("() => { const a = document.querySelector('#mailbtn0').getBoundingClientRect(), s = document.querySelector('.tcol .tscore').getBoundingClientRect(); return [document.querySelector('#mailbtn0').textContent, Math.round(a.height), Math.round(s.height), Math.round(a.width)]; }")
    ok("tree mail: palm and envelope, bigger; score bigger (%s)" % m, '🌴' in m[0] and m[1] >= 28 and m[2] >= 28)
    over = ev("() => [...document.querySelectorAll('.tcol')].some(c => { const r = c.getBoundingClientRect(); return [...c.querySelectorAll('.chead button')].some(b => { const q = b.getBoundingClientRect(); return q.right > r.right + 1; }); })")
    ok("the head buttons stay inside their column", not over)
    pg.screenshot(path="/home/claude/shots/small_ui.png")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => document.querySelector('#tabs [data-tab=cast]').click()"); pg.wait_for_timeout(300)
    ok("a season running: the tribes' starting crates are on the board (pot, machete, flint: 2026-12-11), so Clear board is ready", not ev("() => document.querySelector('#resetall').disabled") and ev("() => CREWVIEW.crew.things.some(c => c.kind === 'crate')"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
