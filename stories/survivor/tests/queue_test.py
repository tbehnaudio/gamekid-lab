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
    r = ev("() => { const a = document.querySelector('#fitall').getBoundingClientRect(), m = document.querySelector('#map').getBoundingClientRect(); return [Math.round(a.top - m.top), getComputedStyle(document.querySelector('#zoom')).display]; }")
    ok("All is up top with Bounds; the old corner is empty (%s)" % r, r[0] < 60 and r[1] == 'none')
    pg.screenshot(path="/home/claude/shots/q_top.png")
    # Events: pick a challenge area
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=challenge]"); pg.wait_for_timeout(300)
    st = ev("() => [...document.querySelectorAll('#tab-live [data-stage]')].map(b => b.textContent)"); ok("Events, Challenge: Set up, Bring them in, Who won and Send home (Bring them in is back: 2026-12-08) (%s)" % st, len(st) == 5 and 'Set up' in st[0] and 'Bring them in' in st[1] and 'Play' in st[2] and 'Who won' in st[3] and 'Send home' in st[4])   # (Play: 2026-12-11)
    pg.screenshot(path="/home/claude/shots/q_challenge.png")
    # give banner
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    ev("() => document.querySelectorAll('#tab-cast .tcol .item')[1].click()"); pg.wait_for_timeout(600); pg.click("#pitem"); pg.wait_for_timeout(500)
    h = ev("() => { const g = document.querySelector('.givebar'); return g ? [Math.round(g.getBoundingClientRect().height), g.textContent] : null; }")
    ok("Items: the backpack banner is one thin line (%s)" % h, h and h[0] <= 40 and 'Tap any' not in h[1])
    pg.screenshot(path="/home/claude/shots/q_give.png")
    # head buttons narrower
    pg.click("#givecancel"); pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(400)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    ev("() => document.querySelectorAll('[id^=cardx]').forEach(b => b.click())"); pg.wait_for_timeout(300)
    w = ev("() => [Math.round(document.querySelector('.tcol [data-score]').getBoundingClientRect().width), Math.round(document.querySelector('#mailbtn0').getBoundingClientRect().width)]")
    ok("score and tree mail just fit what is on them (%s)" % w, w[0] < 60 and w[1] < 52)
    # password
    ev("() => CREWVIEW.crew.things.push({ id: 'tx', map: 'world', x: 1, y: 1, kind: 'bush', holds: null })")
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => document.querySelector('#tabs [data-tab=cast]').click()"); pg.wait_for_timeout(300)
    ev("() => { const z = document.querySelector('#resetall'); z.scrollIntoView(); z.click(); }"); pg.wait_for_timeout(300)
    ok("one tap turns Clear board to OK? and clears nothing yet (no password: Tom, 2026-12-07)", ev("() => document.querySelector('#resetall').textContent") == "OK?" and ev("() => CREWVIEW.crew.things.some(c => c.id === 'tx')") and not ev("() => !!document.querySelector('#hostpw')"))
    pg.wait_for_timeout(4600); ok("left alone, it turns back", ev("() => document.querySelector('#resetall').textContent") == "Clear board")
    ev("() => document.querySelector('#resetall').click()"); pg.wait_for_timeout(300); ev("() => document.querySelector('#resetall').click()"); pg.wait_for_timeout(500); ok("OK clears the board (the camp wells are part of the set and stay)", ev("() => CREWVIEW.crew.things.filter(c => !c.fixed).length") == 0 and ev("() => CREWVIEW.crew.things.every(c => c.kind === 'well')") and ev("() => CREWVIEW.crew.season.begun"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
