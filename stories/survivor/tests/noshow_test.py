"""A no-show at Tribal (Tom, 2026-12-14, 14:28): marked Away in the vote list; their seat empty, their torch not lit; the host casts their
vote: Cast (the vote they sent), 🎲 Random, or No vote. Minimal checks."""
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(8)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); pg.click("#evtalkdone"); pg.wait_for_timeout(500)
    who = ev("() => CREWVIEW.tc().voters"); ok("six at Tribal", len(who) == 6, who)
    A, B, C = who[0], who[1], who[2]
    for n in (A, B, C): ev("(n) => document.querySelector('#tab-live [data-away=\"' + n + '\"]').click()", n); pg.wait_for_timeout(250)
    s = ev("(n) => CREWVIEW.noShowOf(n)", A)
    ok("Away: off the set (an empty seat), and no torch asked of them", s["away"] and s["noshow"] and A not in s["unlit"], s)
    pg.screenshot(path="/home/claude/shots/noshow_list.png")
    ev("(n) => document.querySelector('#tab-live [data-awaycast=\"' + n + '\"]').click()", A); pg.wait_for_timeout(250)
    names = ev("() => [...document.querySelectorAll('#tab-live [data-castname]')].map(b => b.getAttribute('data-castname'))")
    ok("Cast lists who they could vote for, not themselves", len(names) == 5 and A not in names, names)
    ev("(n) => document.querySelector('#tab-live [data-castname=\"' + n + '\"]').click()", who[3]); pg.wait_for_timeout(250)
    ev("(n) => document.querySelector('#tab-live [data-awayrandom=\"' + n + '\"]').click()", B); pg.wait_for_timeout(250)
    ev("(n) => document.querySelector('#tab-live [data-awaynone=\"' + n + '\"]').click()", C); pg.wait_for_timeout(250)
    t = ev("() => CREWVIEW.tc()")
    ok("Cast and Random are votes; No vote is none (%s)" % t.get("voters"), C not in t["voters"] and len(t["voters"]) == 5, t)
    for v in who[3:]: ev("([b, f]) => CREWVIEW.voteAs(b, f)", [v, A])
    pg.wait_for_timeout(300)
    ok("everyone has voted: the tally opens", ev("() => { const b = document.querySelector('#evtally'); return !!b && !b.disabled; }"))
    ev("() => document.querySelector('#evtally').click()"); pg.wait_for_timeout(500)
    t = ev("() => CREWVIEW.tc()"); ok("the no-show can be voted out (3 of 5 votes on them)", t["out"] == A, t)
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
