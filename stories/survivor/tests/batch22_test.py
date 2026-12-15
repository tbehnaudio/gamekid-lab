"""2026-12-15, 16:12: the Rules section is gone (Shot in the Dark: Good until), and the schedule builder: its own window from
Settings, events down one side and days down the other; tap an event then a day; tap one on a day, then another day to move it,
or Remove."""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/b22/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(300))
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500)
    ok("no Rules section; Shot in the Dark, Good until, Final 6 to begin with", not ev("() => !!document.querySelector('#set-rules')") and ev("() => !!document.querySelector('#shotuntil') && /Final 6/.test(document.querySelector('#shotuntil .on, #shotuntil [aria-pressed=true], #shotuntil button.on') ? document.querySelector('#shotuntil .on, #shotuntil button.on').textContent : '')"), ev("() => document.querySelector('#set-shot') ? document.querySelector('#set-shot').innerHTML.slice(0, 300) : ''"))
    ev("() => document.querySelector('#set-shot').scrollIntoView()"); pg.wait_for_timeout(200); pg.screenshot(path=SH + "1_settings.png")
    click("#schedbuild")
    ok("Build the schedule opens its own window", ev("() => !!document.querySelector('#schedb') && document.querySelectorAll('[data-sbkind]').length > 5 && document.querySelectorAll('[data-sbday]').length > 5"))
    click("[data-sbkind=swap]"); click("[data-sbday='3']")
    d3 = ev("() => CREWVIEW.crew.schedule.days.find(d => d.n === 3).events.map(e => e.kind)")
    ok("tap Tribe swap, then day 3: a swap on day 3", d3 == ["swap"], d3)
    pg.screenshot(path=SH + "2_builder.png")
    eid = ev("() => CREWVIEW.crew.schedule.days.find(d => d.n === 3).events[0].id")
    click("[data-sbev='%s']" % eid); click("[data-sbday='5']")
    mv = ev("() => [CREWVIEW.crew.schedule.days.find(d => d.n === 3).events.length, CREWVIEW.crew.schedule.days.find(d => d.n === 5).events.map(e => e.kind), CREWVIEW.crew.schedule.edited]")
    ok("tap it, then day 5: it moves", mv == [0, ["swap"], True], mv)
    eid = ev("() => CREWVIEW.crew.schedule.days.find(d => d.n === 5).events[0].id")
    click("[data-sbev='%s']" % eid); click("#sbremove")
    ok("tap it, Remove: gone", ev("() => CREWVIEW.crew.schedule.days.every(d => !d.events.length)"))
    click("[data-sbkind=auction]"); click("[data-sbday='4']"); click("#sbclose")
    ok("the X closes it", not ev("() => !!document.querySelector('#schedb')"))
    n0 = ev("() => CREWVIEW.crew.schedule.days.length")
    ev("() => { const b = [...document.querySelectorAll('#set-sched button')].find(q => q.textContent.trim() === '+'); b.click(); }"); pg.wait_for_timeout(300)
    kd = ev("() => [CREWVIEW.crew.schedule.days.length, CREWVIEW.crew.schedule.days.find(d => d.n === 4).events.map(e => e.kind)]")
    ok("Days changed after building: what was placed stays (%s)" % kd, kd[0] == n0 + 1 and kd[1] == ["auction"], kd)
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
