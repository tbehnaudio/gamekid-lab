"""A tie, the show's way (Tom, 2026-12-04): a revote without the tied players, then a deadlock, then they agree or draw rocks."""
from playwright.sync_api import sync_playwright
import sys
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""))
    if not good: fails.append(name)
SH = "/home/claude/shots/tie_"
def tribal(p):
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { window.CREWVIEW && CREWVIEW.fillAll && CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1200)
    ev("() => CREWVIEW.openMove([0])"); pg.wait_for_timeout(400); pg.click("#tab-cast [data-quick='1']"); pg.wait_for_timeout(200)     # one tribe of six, as Tom ran it
    ev("() => [...document.querySelectorAll('#tab-cast .seg button')].find(b => /Snap/.test(b.textContent)).click()"); ev("() => CREWVIEW.torchesOut(8)"); pg.click("#gather"); pg.wait_for_timeout(2500)
    pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    if ev("() => document.body.classList.contains('shut')"): pg.click("#tools [data-tool=run]"); pg.wait_for_timeout(500)
    pg.click("#tab-live [data-ev=tribal]"); pg.wait_for_timeout(300); pg.click("#evtalkdone"); pg.wait_for_timeout(500)
    return b, pg, ev, errs
def vote(ev, pg, plan):                                    # plan: {voter: name}
    for by, f in plan.items(): ev("([b, f]) => CREWVIEW.voteAs(b, f)", [by, f])
    pg.wait_for_timeout(300); ev("() => document.querySelector('#evtally').click()"); pg.wait_for_timeout(500)
    for i in range(30):
        if not ev("() => { const b = document.querySelector('#readnext'); if (b) b.click(); return !!b; }"): break
        pg.wait_for_timeout(120)
    pg.wait_for_timeout(300)
has = lambda ev, q: ev("(q) => { const b = document.querySelector(q); return !!b && !b.disabled; }", q)
with sync_playwright() as p:
    # 1. tie, revote still tied, they agree
    b, pg, ev, errs = tribal(p); who = ev("() => CREWVIEW.tc().voters"); A, B = who[0], who[1]; rest = who[2:]
    ok("six sit at Tribal", len(who) == 6, who)
    vote(ev, pg, {A: B, B: A, rest[0]: A, rest[1]: A, rest[2]: B, rest[3]: B})
    t = ev("() => CREWVIEW.tc()"); ok("three votes each: a tie, and nobody is out", t["out"] is None and sorted(t["tie"]) == sorted([A, B]), t)
    ok("a tie offers the Revote, and no torch to bring", has(ev, "#evrevote") and not has(ev, "#evout") and not has(ev, "#evagain"), pg.inner_text("#tab-live")[-200:]); pg.screenshot(path=SH+"1_tie.png")
    pg.click("#evrevote"); pg.wait_for_timeout(600); t = ev("() => CREWVIEW.tc()")
    ok("the revote: the tied two do not vote, the other four do", t["round"] == 2 and sorted(t["voters"]) == sorted(rest) and sorted(t["tied"]) == sorted([A, B]), t)
    rows = ev("() => [...document.querySelectorAll('#tab-live .list.vote .item')].map(r => r.textContent)"); sends = ev("() => document.querySelectorAll('#tab-live .send').length")
    ok("the list says so: two marked Tied, four to send", sum('Tied: no vote' in r for r in rows) == 2 and sends == 4, rows); pg.screenshot(path=SH+"2_revote.png")
    # one of them walks to the booth for real: a pretend voter can only write a tied name
    ev("() => document.querySelector('#tab-live .send').click()")
    for i in range(80):
        if ev("() => CREWVIEW.tc().votes") >= 1: break
        pg.wait_for_timeout(250)
    v = ev("() => CREWVIEW.tc().votes"); ok("a voter walks to the booth and votes in the revote", v == 1, v)
    pg.reload() if False else None
    b.close()
    b, pg, ev, errs = tribal(p); who = ev("() => CREWVIEW.tc().voters"); A, B = who[0], who[1]; rest = who[2:]
    vote(ev, pg, {A: B, B: A, rest[0]: A, rest[1]: A, rest[2]: B, rest[3]: B}); pg.click("#evrevote"); pg.wait_for_timeout(600)
    vote(ev, pg, {rest[0]: A, rest[1]: A, rest[2]: B, rest[3]: B}); t = ev("() => CREWVIEW.tc()")
    ok("the revote is tied too: a deadlock", t["round"] == 2 and t["out"] is None and has(ev, "#evagree") and has(ev, "#evrocks") and not has(ev, "#evrevote"), [t, pg.inner_text("#tab-live")[-260:]]); pg.screenshot(path=SH+"3_deadlock.png")
    pg.click("#evagree"); pg.wait_for_timeout(300); names = ev("() => [...document.querySelectorAll('#tab-live [data-agree]')].map(r => r.getAttribute('data-agree'))")
    ok("They agreed: only the tied two can be picked", sorted(names) == sorted([A, B]), names); pg.screenshot(path=SH+"4_agree.png")
    pg.click("#evdeadback"); pg.wait_for_timeout(200); ok("Back returns to the two choices", has(ev, "#evagree") and has(ev, "#evrocks"))
    pg.click("#evagree"); pg.wait_for_timeout(200); ev("(n) => document.querySelector('#tab-live [data-agree=\"' + n + '\"]').click()", B); pg.wait_for_timeout(500); t = ev("() => CREWVIEW.tc()")
    ok("the one they agreed on goes", t["out"] == B and t["how"] == "agreed" and "agreed" in pg.inner_text("#resultline"), [t, pg.inner_text("#resultline")])
    ok("and the torch routine follows as usual", has(ev, "#evout"), pg.inner_text("#tab-live")[-160:]); pg.screenshot(path=SH+"5_out.png")
    pg.click("#evout"); pg.wait_for_timeout(600); ok("Bring your torch works after a tie (it used to do nothing)", ev("() => !!document.querySelector('#snuffstat, #evsnuff')"), pg.inner_text("#tab-live")[-160:])
    ok("no page errors (agree)", not errs, errs); b.close()
    # 2. deadlock, rocks: the tied are safe, an immune player is kept out
    b, pg, ev, errs = tribal(p); who = ev("() => CREWVIEW.tc().voters"); A, B = who[0], who[1]; rest = who[2:]
    vote(ev, pg, {A: B, B: A, rest[0]: A, rest[1]: A, rest[2]: B, rest[3]: B}); pg.click("#evrevote"); pg.wait_for_timeout(600)
    vote(ev, pg, {rest[0]: A, rest[1]: A, rest[2]: B, rest[3]: B}); pg.click("#evrocks"); pg.wait_for_timeout(300)
    dr = ev("() => [...document.querySelectorAll('#tab-live [data-rock]')].map(r => r.getAttribute('data-rock'))"); ok("rocks: the four who are not tied draw", sorted(dr) == sorted(rest), dr)
    for n in rest[:3]: ev("(n) => document.querySelector('#tab-live [data-rock=\"' + n + '\"]').click()", n); pg.wait_for_timeout(150)
    t = ev("() => CREWVIEW.tc()"); ok("tapping a name keeps them out of the draw (immunity)", sorted(t["safe"]) == sorted(rest[:3]) and "1 draws" in pg.inner_text("#tiestat"), [t["safe"], pg.inner_text("#tiestat")]); pg.screenshot(path=SH+"6_rocks.png")
    pg.click("#evdraw"); pg.wait_for_timeout(500); t = ev("() => CREWVIEW.tc()")
    ok("the odd rock goes to someone who drew: never the tied, never the immune", t["out"] == rest[3] and t["how"] == "rocks" and "odd rock" in pg.inner_text("#resultline"), [t, pg.inner_text("#resultline")])
    ok("and their torch is next", has(ev, "#evout")); ok("no page errors (rocks)", not errs, errs); b.close()
    # 3. the revote breaks the tie: an ordinary result
    b, pg, ev, errs = tribal(p); who = ev("() => CREWVIEW.tc().voters"); A, B = who[0], who[1]; rest = who[2:]
    vote(ev, pg, {A: B, B: A, rest[0]: A, rest[1]: A, rest[2]: B, rest[3]: B}); pg.click("#evrevote"); pg.wait_for_timeout(600)
    vote(ev, pg, {rest[0]: A, rest[1]: A, rest[2]: A, rest[3]: B}); t = ev("() => CREWVIEW.tc()")
    ok("a revote that breaks the tie: that one is voted out", t["out"] == A and t["how"] is None and has(ev, "#evout") and "voted out" in pg.inner_text("#resultline"), [t, pg.inner_text("#resultline")])
    ok("no page errors (revote)", not errs, errs); b.close()
print("FAILS:", fails)
