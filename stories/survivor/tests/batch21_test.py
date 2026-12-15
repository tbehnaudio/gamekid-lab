"""Never back (Tom, 2026-12-15, 10:55): a step waiting on one missing player gets a host button to finish it for them.
Swap: Next without waiting, on leave dealt in; the dig; Count now (the Exile ballot). (Open their scroll, a Shot in the Dark: batch17_test's window.)"""
from playwright.sync_api import sync_playwright
import os
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/b21/"; os.makedirs(SH, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate; click = lambda sel: (ev("(s) => document.querySelector(s).click()", sel), pg.wait_for_timeout(350))
    def tool(t):
        pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
        if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=%s]" % t); pg.wait_for_timeout(500)
    tool("gear"); click("#demo"); pg.wait_for_timeout(2500)
    tool("run"); click("#tab-live [data-ev=swap]")
    ev("() => [...document.querySelectorAll('#tab-live .seg button')].find(b => /Snap/.test(b.textContent)).click()"); pg.wait_for_timeout(200); click("#evbring"); pg.wait_for_timeout(3500)
    click("#tab-live [data-stage=drop]"); click("#evmerge"); pg.wait_for_timeout(600); click("#buffcollect"); click("#buffnext")
    lv = ev("() => { const S = CREWVIEW.crew.season, c = S.cast[0]; S.leave = S.leave || {}; S.leave[c.id] = true; return c.id; }")
    click("#buffout"); pg.wait_for_timeout(100)
    ok("on leave, still dealt a buff (everyone still in the game, 12:38)", ev("(id) => CREWVIEW.crew.buffs.who.includes(id)", lv))
    ok("nothing waits: Next is there at once", ev("() => !!document.querySelector('#buffgo')"))
    pg.screenshot(path=SH + "1_buff_next.png")
    click("#buffgo"); pg.wait_for_timeout(300)
    st = ev("() => [!CREWVIEW.crew.buffs, !!document.querySelector('#buffnext2'), document.querySelector('#tab-live .c3det') ? document.querySelector('#tab-live .c3det').innerText.slice(0,120) : '']")
    ok("Next: the new tribes stand, unopened or not (%s)" % st, st[0], st)
    ev("() => { delete CREWVIEW.crew.season.leave; }")
    # ---- the dig: risked, no result, after time and grace: the vote is lost
    n = ev("() => CREWVIEW.people.find(p => p.cast).who")
    ev("(n) => { const T = window.SURVIVOR_CATALOG.TUNE.dig.secs; CREWVIEW.crew.jour = { id: 'jt', who: [n], answers: { [n]: 'risk' }, result: {}, phase: 'over', t0: Date.now() - (T + 7) * 1000 }; }", n)
    for i in range(20):
        pg.wait_for_timeout(300)
        if ev("() => CREWVIEW.crew.jour.result && Object.keys(CREWVIEW.crew.jour.result).length"): break
    ok("the dig: risked and silent, time up: LOST VOTE", ev("(n) => CREWVIEW.crew.jour.result[n] === 'lost' && CREWVIEW.people.find(p => p.who === n).cast.lostVote === true", n))
    ev("() => { CREWVIEW.crew.jour = null; }")
    # ---- the Exile ballot, Count now
    tool("run"); pg.click("#tab-live [data-ev=exile]"); pg.wait_for_timeout(300); pg.click("#tab-live [data-stage=decide]"); pg.wait_for_timeout(300)
    pg.click("#exballot"); seen = False
    for i in range(30):
        pg.wait_for_timeout(150); t = pg.inner_text("#tab-live")
        if ev("() => !!document.querySelector('#exbcount')"): seen = True; break
    ok("some in, not all: Count now shows", seen, t[-160:])
    pg.screenshot(path=SH + "2_count_now.png")
    if seen:
        pg.click("#exbcount"); pg.wait_for_timeout(300)
        ok("Count now: the most goes, or the host picks a tie", ev("() => !!document.querySelector('#exbwin') || !!document.querySelector('[data-expick]')"))
    ok("no page errors", not errs, errs)
    b.close()
print("FAILS:", fails)
