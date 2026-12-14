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
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    r = ev("() => { const s = document.querySelector('.tcol [data-score]'), m = document.querySelector('#mailbtn0'), a = s.getBoundingClientRect(), c = m.getBoundingClientRect(); return [s.textContent, Math.round(c.left - a.right), Math.round(Math.abs(a.top - c.top)), s.parentElement === m.parentElement]; }")
    ok("score and tree mail side by side, no rate (%s)" % r, '/h' not in r[0] and r[3] and abs(r[1]) <= 6 and r[2] <= 3)
    pg.screenshot(path="/home/claude/shots/tribe_head.png")
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    e = ev("() => { const b = document.querySelector('#tab-live [data-ev=challenge]'), n = b.querySelector('.evn').getBoundingClientRect(), i = b.querySelector('.evi').getBoundingClientRect(); return [Math.round(i.left - n.right), Math.round(Math.abs((n.top + n.bottom) / 2 - (i.top + i.bottom) / 2))]; }")
    ok("Events: the icon is to the right of the word, on its line (%s)" % e, e[0] >= 0 and e[1] <= 4)
    pg.screenshot(path="/home/claude/shots/events_icons.png")
    # Talk opens once a tribe sits at Tribal (the step trail): send them with Move first
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(500)
    pg.click("#tab-cast [data-tt='0']"); pg.wait_for_timeout(150); pg.click("#movego"); pg.wait_for_timeout(300); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather")
    for i in range(80):
        g = ev("() => CREWVIEW.gath()")
        if g and g['phase'] == 'locked': break
        pg.wait_for_timeout(250)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); pg.click("#tab-live [data-stage=talk]"); pg.wait_for_timeout(300)
    ok("Talk at Tribal is voice only: no typing box (Tom, 2026-12-04); the mic is the call box's (2026-12-13)", ev("() => !document.querySelector('#tab-live #sayline') && !!document.querySelector('#callbtn')"))
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(400)
    who = ev("() => document.querySelector('[data-player]').getAttribute('data-player')"); n0 = ev("() => CREWVIEW.crew.season.cast.length")
    ev("(w) => { const r = document.querySelector('[data-player=\"' + w + '\"]'); if (r && !r.classList.contains('open')) r.querySelector('.ptop').click(); }", who); pg.wait_for_timeout(300)

    ev("(w) => document.querySelector('[data-remove=\"' + w + '\"]').click()", who); pg.wait_for_timeout(200)
    ok("one tap only asks (%s)" % who, ev("() => CREWVIEW.crew.season.cast.length") == n0 and 'Tap again' in ev("(w) => document.querySelector('[data-remove=\"' + w + '\"]').textContent", who))
    ev("(w) => document.querySelector('[data-remove=\"' + w + '\"]').click()", who); pg.wait_for_timeout(400)
    ok("the second tap removes them from the game altogether", ev("() => CREWVIEW.crew.season.cast.length") == n0 - 1 and not ev("(w) => !!CREWVIEW.person(w)", who) and ev("(w) => CREWVIEW.crew.season.removed.some(r => r.name === w)", who))
    pg.screenshot(path="/home/claude/shots/removed.png")
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
