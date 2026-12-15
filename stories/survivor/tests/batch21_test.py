"""Never back (Tom, 2026-12-15, 10:55): a step waiting on one missing player gets a host button to finish it for them.
Open their buff (Swap), Count now (the Exile ballot). (Open their scroll, a Shot in the Dark: batch17_test's window.)"""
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
    click("#buffout"); pg.wait_for_timeout(100)
    btns = ev("() => [...document.querySelectorAll('[data-buffopen]')].map(b => b.getAttribute('data-buffopen'))")
    ok("waiting buffs: an Open their buff button for each (%d)" % len(btns), len(btns) >= 1, btns)
    pg.screenshot(path=SH + "1_open_buff.png")
    if btns:
        n = btns[0]; ev("(n) => document.querySelector(`[data-buffopen='${n}']`).click()", n); pg.wait_for_timeout(200)
        o = ev("(n) => { const B = CREWVIEW.crew.buffs, p = CREWVIEW.people.find(q => q.who === n); return !B || B.open[p.cast.id] != null; }", n)
        ok("the host's tap opens it for them", o)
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
