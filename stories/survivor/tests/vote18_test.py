"""All 18 at Tribal: the vote and reading the votes, the way Tom ran it (2026-12-04). The snuff in the show's order, three host steps (Tom, 2026-12-04): Bring your torch, Snuff the torch, It's time for you to go."""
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
    ev("() => CREWVIEW.openMove()"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(20)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); pg.click("#evtalkdone"); pg.wait_for_timeout(500)   # Done talking opens the vote: no second button
    ev("() => { const b = [...document.querySelectorAll('#tab-live .send')].find(b => !b.disabled); b.click(); }")
    faced = None
    for i in range(60):
        faced = ev("() => { const S = document.querySelector('#game').contentWindow.G.TRIBAL_SET.booth.stand, p = CREWVIEW.people.find(q => q.x === S.x && q.y === S.y && !q.moving); return p ? [p.dir, S.face] : null; }")
        if faced: break
        pg.wait_for_timeout(150)
    ok("in the booth the voter faces the parchment", faced and faced[0] == faced[1], faced)
    for i in range(400):
        n = ev("() => { const b = [...document.querySelectorAll('#tab-live .send')].find(b => !b.disabled); if (b) { b.click(); return 1; } return 0; }")
        left = ev("() => document.querySelectorAll('#tab-live .send').length")
        if not left: break
        pg.wait_for_timeout(400)
    for i in range(40):
        if ev("() => { const d = document.querySelector('#votestat'); return d && /Everyone/.test(d.textContent); }"): break
        pg.wait_for_timeout(300)
    ev("() => { const t = document.querySelector('#evtally'); t.click(); }"); pg.wait_for_timeout(600)
    n = ev("() => document.querySelectorAll('#tab-live .vrow').length")
    ok("the host sees every vote laid out (18)", n == 18, n)
    if ev("() => !document.querySelector('#tab-live .vrow.boot')"):   # a tie this time (the pretend voters pick at random): nothing more to check here
        print("TIE: the Revote is offered (tie_test covers it); the rest of this run is skipped"); print("FAILS:", fails); raise SystemExit
    ok("the boot is marked, once", ev("() => document.querySelectorAll('#tab-live .vrow.boot').length") == 1)
    ok("the tally and the hint are in the fixed margin, not in the scrolling list", ev("() => !!document.querySelector('#tab-live .cfoot #tallyline') && !document.querySelector('#tab-live .cbody #tallyline')"))
    ok("nothing read yet: 0 of 18", "0 of 18" in ev("() => document.querySelector('#tallyline').textContent"))
    pg.screenshot(path=SH + "v18_1_laid_out.png")
    boot = ev("() => +document.querySelector('#tab-live .vrow.boot').dataset.vote")
    # read in order by tapping the lit row; scroll must stay where it is (no flicker)
    tops = []
    for k in range(boot + 1):
        before = ev("() => { const b = document.querySelector('#tab-live .c3det .cbody'); return b.scrollTop; }")
        ev("() => { const r = document.querySelector('#readnext'); r.scrollIntoView({ block: 'center' }); }"); before = ev("() => document.querySelector('#tab-live .c3det .cbody').scrollTop")
        ev("() => document.querySelector('#readnext').click()")
        after = ev("() => document.querySelector('#tab-live .c3det .cbody').scrollTop"); tops.append(abs(after - before))
        pg.wait_for_timeout(120)
    ok("the list holds its place on every tap (no jump to the top)", max(tops) <= 2, tops)
    ok("stopped at the boot: the result is in the margin", ev("() => !!document.querySelector('#tab-live .cfoot #resultline') && /voted out/.test(document.querySelector('#resultline').textContent)"), ev("() => document.querySelector('#tab-live .cfoot').innerText"))
    ok("nothing left to press in the list", ev("() => !document.querySelector('#readnext') && [...document.querySelectorAll('#tab-live .vrow')].every(r => r.disabled)"))
    ok("the votes after the boot stay unread", ev("() => document.querySelectorAll('#tab-live .vrow.past:not(.read)').length") == 18 - boot - 1, [boot])
    ok("the tally counts what was read", ("%d of 18" % (boot + 1)) in ev("() => document.querySelector('#tallyline').textContent"), ev("() => document.querySelector('#tallyline').textContent"))
    ok("Bring your torch is the next thing", ev("() => (document.querySelector('#evout') || {}).textContent || ''").find('Bring your torch') >= 0)
    pg.screenshot(path=SH + "v18_2_sealed.png")
    ok("no page errors", not errs, errs)
print("FAILS:", fails)
