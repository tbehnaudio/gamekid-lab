"""Clean host (2026-12-03): no castaway is 'you'; no Use on the map; roam buttons clear of the zoom; Reset starts clean."""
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
    ok("before a season: nobody is 'YOU' on the map", ev("() => !CREWVIEW.people.some(p => p.real)"))
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(1500); ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(3000)
    pg.evaluate("() => window.CREWVIEW && CREWVIEW.skipOpening && CREWVIEW.skipOpening(true)")  # the opening is opening_test's
    ok("in a season: no castaway is 'you' (no 'last seen' ghost)", ev("() => !CREWVIEW.people.some(p => p.real)"), ev("() => CREWVIEW.people.filter(p => p.real).map(p => p.who)"))
    ev("() => document.querySelector('#bar [data-show=game]').click()")
    for i in range(80):
        if ev("() => document.querySelector('main').classList.contains('bodyready')"): break
        pg.wait_for_timeout(250)
    ev("() => document.querySelector('#bar [data-show=crew]').click()"); pg.wait_for_timeout(800)
    pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=players]"); pg.wait_for_timeout(700)
    ids = ev("() => [...document.querySelectorAll('#rooms button, #roambox button')].map(b => b.id)")   # (on the chips' row since 2026-12-07)
    ok("map buttons: Roam, Reframe, Out; no Use (%s)" % ids, 'roamuse' not in ids and 'roamout' in ids)
    clash = ev("() => { const z = document.querySelector('#zoom').getBoundingClientRect(); return [...document.querySelectorAll('#roambox button')].some(b => { const r = b.getBoundingClientRect(); return r.width && r.left < z.right && r.right > z.left && r.top < z.bottom && r.bottom > z.top; }); }")
    ok("with the panel up, the roam buttons and the zoom do not touch", not clash)
    pg.screenshot(path="/home/claude/shots/clean_1.png")
    # reset: clean start
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ev("() => document.querySelector('#tabs [data-tab=cast]').click()"); pg.wait_for_timeout(400)
    ev("() => { CREWVIEW.crew.things.push({ id: 'tx', map: 'world', x: 1, y: 1, kind: 'bush', holds: null }); }"); ev("() => document.querySelector('#tabs [data-tab=roster]').click()"); pg.wait_for_timeout(300); ev("() => document.querySelector('#tabs [data-tab=cast]').click()"); pg.wait_for_timeout(300)
    ok("the button says Clear board", ev("() => document.querySelector('#resetall').textContent") == 'Clear board', ev("() => document.querySelector('#resetall').textContent"))
    ev("() => { const z = document.querySelector('#resetall'); z.scrollIntoView(); z.click(); }"); pg.wait_for_timeout(300); ev("() => document.querySelector('#resetall').click()")
    pg.wait_for_timeout(4500)
    ok("Clear board: the board is empty, the season carries on, the saves stay", ev("() => !CREWVIEW.crew.things.some(c => !c.fixed) && CREWVIEW.crew.season.begun && !!localStorage.getItem('survivor-host-save-v1')"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
