"""Idols and advantages at Tribal (Tom, 2026-12-14, 15:00 to 16:01): the window buttons, prompts, the game counting Steal, an extra vote, an
idol (DOES NOT COUNT read first) and Shot in the Dark. Minimal checks; players with a device are stood in for by setting real and holds."""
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
    ok("the builder's effects, windows and good-until are in the catalogue", ev("() => { const P = window.SURVIVOR_CATALOG.POWERS; return Object.keys(P.effects).length === 9 && P.when.length === 4 && P.until.length === 3 && P.effects.block.when === 'pretc' && P.effects.block.revote === true && P.effects.extra.revote === false; }"))
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(8)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); pg.click("#evtalkdone"); pg.wait_for_timeout(500)
    who = ev("() => CREWVIEW.tc().voters"); A, B, C, D, E, F = who
    hold = """([n, item, name, eff, when]) => { const p = CREWVIEW.people.find(q => q.who === n); p.real = true; p.holds = [{ k: 'find:' + name, name, n: 1, find: { item, name, text: '', pw: { eff, when, until: 'f5' } } }]; }"""
    ev(hold, [A, "advantage", "Steal a vote", "steal", "before"]); ev(hold, [B, "idol", "Hidden immunity idol", "idol", "after"]); ev(hold, [C, "advantage", "Extra vote", "extra", "booth"])
    pg.wait_for_timeout(300); pg.click("#tab-live [data-stage=vote]"); pg.wait_for_timeout(300)
    btn = ev("() => (document.querySelector('#evbefore') || {}).textContent || ''")
    ok("before the vote: its button, one holder (%s)" % btn, "Before the vote (1)" in btn, btn)
    pg.click("#evbefore"); pg.wait_for_timeout(300)
    ok("pressed: the holder is asked, the host waits on them", ev("() => CREWVIEW.tcx().win.wait") == [A])
    ev("([a, d]) => CREWVIEW.powerPlay(a, 'STEAL A VOTE', d)", [A, D]); pg.wait_for_timeout(300)
    x = ev("() => CREWVIEW.tcx()"); ok("Steal: D has no vote, A an extra one", x["none"].get(D) and x["extra"].get(A) == 1 and not x["win"]["wait"], x)
    for by, f in [(A, B), (A, B), (C, B), (B, E), (E, B)]: ev("([b, f]) => CREWVIEW.voteAs(b, f)", [by, f])
    ev("(n) => CREWVIEW.sitdTake(n)", F); pg.wait_for_timeout(300)
    ok("everyone has voted (two ballots from one voter count once; the Shot is no vote)", "Everyone has voted" in pg.inner_text("#tab-live"), pg.inner_text("#tab-live")[-160:])
    pg.click("#evtally"); pg.wait_for_timeout(500)
    ok("after the votes: Idols and advantages counts the idol and the Shot in the Dark; no Shot button of its own (05:14)", "(2)" in ev("() => (document.querySelector('#evafter') || {}).textContent || ''") and not ev("() => !!document.querySelector('#evsitd')"))
    pg.screenshot(path="/home/claude/shots/powers_read.png")
    pg.click("#evafter"); pg.wait_for_timeout(300); ev("([b]) => CREWVIEW.powerPlay(b, 'HIDDEN IMMUNITY IDOL', b)", [B]); pg.wait_for_timeout(300)
    pg.wait_for_timeout(900)
    ok("the Shot in the Dark is shown at the idol call, the scroll opened for F", ev("(n) => !!CREWVIEW.tcx().sitdSeen[n]", F))
    x = ev("() => CREWVIEW.tcx()")
    ok("the idol: the four votes on B are read first, DOES NOT COUNT; E goes (%s)" % x["order"], x["order"][:4] == [[B, True]] * 4 and x["out"] == E, x)
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
